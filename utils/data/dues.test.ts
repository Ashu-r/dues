// @jest-environment node
import { transactionsTable, usersTable } from '@/db/schema';
import db from '@/drizzle/db';
import { eq } from 'drizzle-orm';
import {
  addDueWithValidation,
  deleteDue,
  formatAmount,
  getNetBalance,
  getTransactionsWithUsers,
  getUserDueSummary,
  getUsersWithDues,
  parseAmount,
  settleDuesBetweenUsers,
  updateDue,
} from './dues';
import { addUser } from './user';

describe('dues data-layer', () => {
  beforeEach(async () => {
    // transactions reference users, so clear transactions first
    await db.delete(transactionsTable);
    await db.delete(usersTable);
  });

  const seedUser = async (name: string, email: string) => {
    const user = await addUser({ name, email });
    if (!user) throw new Error(`failed to seed user ${name}`);
    return user;
  };

  describe('addDueWithValidation', () => {
    it('rejects when payer === receiver', async () => {
      const alice = await seedUser('Alice', 'alice@example.com');

      const result = await addDueWithValidation(alice.id, alice.id, 500);

      expect(result).toBeNull();
      const rows = await db.select().from(transactionsTable);
      expect(rows).toHaveLength(0);
    });

    it('rejects when amount <= 0', async () => {
      const alice = await seedUser('Alice', 'alice@example.com');
      const bob = await seedUser('Bob', 'bob@example.com');

      const zero = await addDueWithValidation(alice.id, bob.id, 0);
      const negative = await addDueWithValidation(alice.id, bob.id, -100);

      expect(zero).toBeNull();
      expect(negative).toBeNull();
      const rows = await db.select().from(transactionsTable);
      expect(rows).toHaveLength(0);
    });

    it('persists a due row with the exact amount/description on success', async () => {
      const alice = await seedUser('Alice', 'alice@example.com');
      const bob = await seedUser('Bob', 'bob@example.com');

      const result = await addDueWithValidation(
        alice.id,
        bob.id,
        1234,
        'Dinner',
        undefined,
        'Food',
      );

      expect(result).not.toBeNull();
      expect(result?.payer).toBe(alice.id);
      expect(result?.receiver).toBe(bob.id);
      expect(result?.amount).toBe(1234);
      expect(result?.description).toBe('Dinner');
      expect(result?.category).toBe('Food');
      expect(result?.type).toBe('due');
      expect(result?.settled).toBe(0);
    });
  });

  describe('updateDue / deleteDue', () => {
    it('updateDue only affects rows where type === "due"', async () => {
      const alice = await seedUser('Alice', 'alice@example.com');
      const bob = await seedUser('Bob', 'bob@example.com');

      const due = await addDueWithValidation(alice.id, bob.id, 500);
      expect(due).not.toBeNull();

      const [settlement] = await db
        .insert(transactionsTable)
        .values({
          payer: alice.id,
          receiver: bob.id,
          amount: 500,
          type: 'settlement',
          settled: 1,
        })
        .returning();

      const updatedDue = await updateDue(due!.id, { amount: 999 });
      expect(updatedDue).not.toBeNull();
      expect(updatedDue?.amount).toBe(999);

      const updatedSettlement = await updateDue(settlement.id, {
        amount: 111,
      });
      expect(updatedSettlement).toBeNull();

      const settlementRow = await db
        .select()
        .from(transactionsTable)
        .where(eqId(settlement.id));
      expect(settlementRow[0].amount).toBe(500); // unchanged
    });

    it('deleteDue only affects rows where type === "due"', async () => {
      const alice = await seedUser('Alice', 'alice@example.com');
      const bob = await seedUser('Bob', 'bob@example.com');

      const due = await addDueWithValidation(alice.id, bob.id, 500);
      expect(due).not.toBeNull();

      const [settlement] = await db
        .insert(transactionsTable)
        .values({
          payer: alice.id,
          receiver: bob.id,
          amount: 500,
          type: 'settlement',
          settled: 1,
        })
        .returning();

      const deletedSettlement = await deleteDue(settlement.id);
      expect(deletedSettlement).toBeNull();

      let rows = await db.select().from(transactionsTable);
      expect(rows).toHaveLength(2); // both still present

      const deletedDue = await deleteDue(due!.id);
      expect(deletedDue).not.toBeNull();
      expect(deletedDue?.id).toBe(due!.id);

      rows = await db.select().from(transactionsTable);
      expect(rows).toHaveLength(1);
      expect(rows[0].id).toBe(settlement.id);
    });
  });

  describe('getNetBalance', () => {
    it('computes youOwe/theyOwe/netBalance correctly, excluding settled rows', async () => {
      const alice = await seedUser('Alice', 'alice@example.com');
      const bob = await seedUser('Bob', 'bob@example.com');

      // alice owes bob 1000 + 500 = 1500
      await addDueWithValidation(alice.id, bob.id, 1000, 'a1');
      await addDueWithValidation(alice.id, bob.id, 500, 'a2');
      // bob owes alice 300
      await addDueWithValidation(bob.id, alice.id, 300, 'b1');
      // a settled due that should be excluded (bob owes alice 10000, settled)
      const settled = await addDueWithValidation(bob.id, alice.id, 10000, 's1');
      expect(settled).not.toBeNull();
      await db
        .update(transactionsTable)
        .set({ settled: 1 })
        .where(eqId(settled!.id));

      const relationship = await getNetBalance(alice.id, bob.id);

      expect(relationship.youOwe).toBe(1500);
      expect(relationship.theyOwe).toBe(300);
      expect(relationship.netBalance).toBe(300 - 1500);
      expect(relationship.otherUserId).toBe(bob.id);
    });
  });

  describe('getUserDueSummary and getUsersWithDues', () => {
    it('aggregates per-user and per-relationship balances correctly across 3 users', async () => {
      const alice = await seedUser('Alice', 'alice@example.com');
      const bob = await seedUser('Bob', 'bob@example.com');
      const carol = await seedUser('Carol', 'carol@example.com');

      // alice owes bob 1000
      await addDueWithValidation(alice.id, bob.id, 1000, 'a-owes-b');
      // carol owes alice 400
      await addDueWithValidation(carol.id, alice.id, 400, 'c-owes-a');
      // alice owes carol 100
      await addDueWithValidation(alice.id, carol.id, 100, 'a-owes-c');
      // settled row involving alice & bob should be excluded
      const settled = await addDueWithValidation(
        bob.id,
        alice.id,
        99999,
        'settled-b-owes-a',
      );
      await db
        .update(transactionsTable)
        .set({ settled: 1 })
        .where(eqId(settled!.id));

      const summary = await getUserDueSummary(alice.id);
      // alice owes: 1000 (to bob) + 100 (to carol) = 1100
      // alice owed: 400 (from carol)
      expect(summary.totalOwed).toBe(1100);
      expect(summary.totalOwing).toBe(400);
      expect(summary.netBalance).toBe(400 - 1100);

      const relationships = await getUsersWithDues(alice.id);
      expect(relationships).toHaveLength(2);

      const withBob = relationships.find((r) => r.otherUserId === bob.id);
      expect(withBob).toBeDefined();
      expect(withBob?.youOwe).toBe(1000);
      expect(withBob?.theyOwe).toBe(0);
      expect(withBob?.netBalance).toBe(-1000);

      const withCarol = relationships.find((r) => r.otherUserId === carol.id);
      expect(withCarol).toBeDefined();
      expect(withCarol?.youOwe).toBe(100);
      expect(withCarol?.theyOwe).toBe(400);
      expect(withCarol?.netBalance).toBe(300);
    });
  });

  describe('getTransactionsWithUsers', () => {
    const iso = (daysAgo: number, secondsOffset = 0) => {
      const d = new Date('2026-01-10T12:00:00.000Z');
      d.setDate(d.getDate() - daysAgo);
      d.setSeconds(d.getSeconds() + secondsOffset);
      return d.toISOString();
    };

    it('resolves payerName/receiverName and supports status/category/user/search/date/pagination filters', async () => {
      const alice = await seedUser('Alice', 'alice@example.com');
      const bob = await seedUser('Bob', 'bob@example.com');
      const carol = await seedUser('Carol', 'carol@example.com');

      // Distinct createdAt timestamps, oldest to newest by "daysAgo" desc.
      const rows: (typeof transactionsTable.$inferInsert)[] = [
        {
          payer: alice.id,
          receiver: bob.id,
          amount: 100,
          description: 'Groceries run',
          category: 'Food',
          type: 'due',
          settled: 0,
          createdAt: iso(5),
        },
        {
          payer: bob.id,
          receiver: alice.id,
          amount: 200,
          description: 'Taxi ride',
          category: 'Transport',
          type: 'due',
          settled: 0,
          createdAt: iso(4),
        },
        {
          payer: alice.id,
          receiver: carol.id,
          amount: 300,
          description: 'Movie night',
          category: 'Entertainment',
          type: 'due',
          settled: 1,
          createdAt: iso(3),
        },
        {
          payer: carol.id,
          receiver: alice.id,
          amount: 400,
          description: 'Groceries split',
          category: 'Food',
          type: 'due',
          settled: 0,
          createdAt: iso(2),
        },
        // not type 'due' -- should never appear
        {
          payer: alice.id,
          receiver: bob.id,
          amount: 999,
          description: 'Settlement row',
          category: 'Food',
          type: 'settlement',
          settled: 1,
          createdAt: iso(1),
        },
      ];
      await db.insert(transactionsTable).values(rows);

      // payerName/receiverName resolve correctly
      const all = await getTransactionsWithUsers(alice.id, 20, 0, 'all');
      expect(all).toHaveLength(4); // excludes the settlement-type row
      const groceries = all.find((t) => t.description === 'Groceries run');
      expect(groceries?.payerName).toBe('Alice');
      expect(groceries?.receiverName).toBe('Bob');

      // status filter
      const pending = await getTransactionsWithUsers(
        alice.id,
        20,
        0,
        'pending',
      );
      expect(pending.every((t) => t.settled === 0)).toBe(true);
      expect(pending).toHaveLength(3);

      const settledOnly = await getTransactionsWithUsers(
        alice.id,
        20,
        0,
        'settled',
      );
      expect(settledOnly).toHaveLength(1);
      expect(settledOnly[0].description).toBe('Movie night');

      // filterCategory
      const foodOnly = await getTransactionsWithUsers(
        alice.id,
        20,
        0,
        'all',
        '',
        undefined,
        null,
        null,
        'Food',
      );
      expect(foodOnly).toHaveLength(2);
      expect(foodOnly.every((t) => t.category === 'Food')).toBe(true);

      // filterUserId scopes to that pair (either direction)
      const withBobOnly = await getTransactionsWithUsers(
        alice.id,
        20,
        0,
        'all',
        '',
        bob.id,
      );
      expect(withBobOnly).toHaveLength(2);
      expect(withBobOnly.map((t) => t.description).sort()).toEqual(
        ['Groceries run', 'Taxi ride'].sort(),
      );

      const withCarolOnly = await getTransactionsWithUsers(
        alice.id,
        20,
        0,
        'all',
        '',
        carol.id,
      );
      expect(withCarolOnly).toHaveLength(2);
      expect(withCarolOnly.map((t) => t.description).sort()).toEqual(
        ['Groceries split', 'Movie night'].sort(),
      );

      // search LIKE match on description
      const searchResults = await getTransactionsWithUsers(
        alice.id,
        20,
        0,
        'all',
        'Groceries',
      );
      expect(searchResults).toHaveLength(2);
      expect(
        searchResults.every((t) => t.description?.includes('Groceries')),
      ).toBe(true);

      // startDate/endDate bound inclusively
      const startDate = new Date(iso(4));
      const endDate = new Date(iso(3));
      const dateRangeResults = await getTransactionsWithUsers(
        alice.id,
        20,
        0,
        'all',
        '',
        undefined,
        startDate,
        endDate,
      );
      expect(dateRangeResults).toHaveLength(2);
      expect(dateRangeResults.map((t) => t.description).sort()).toEqual(
        ['Movie night', 'Taxi ride'].sort(),
      );

      // pagination respects DESC-by-createdAt ordering
      const page1 = await getTransactionsWithUsers(alice.id, 2, 0, 'all');
      const page2 = await getTransactionsWithUsers(alice.id, 2, 2, 'all');
      expect(page1).toHaveLength(2);
      expect(page2).toHaveLength(2);
      // Newest first: Groceries split (iso(2)) then Movie night (iso(3))
      expect(page1[0].description).toBe('Groceries split');
      expect(page1[1].description).toBe('Movie night');
      // Next page continues DESC order: Taxi ride (iso(4)) then Groceries run (iso(5))
      expect(page2[0].description).toBe('Taxi ride');
      expect(page2[1].description).toBe('Groceries run');
    });
  });

  describe('settleDuesBetweenUsers', () => {
    it('marks prior dues settled and creates one settlement row in the correct direction', async () => {
      const alice = await seedUser('Alice', 'alice@example.com');
      const bob = await seedUser('Bob', 'bob@example.com');

      // alice owes bob 1000; bob owes alice 300 => net: alice owes bob 700
      const due1 = await addDueWithValidation(alice.id, bob.id, 1000, 'd1');
      const due2 = await addDueWithValidation(bob.id, alice.id, 300, 'd2');
      expect(due1).not.toBeNull();
      expect(due2).not.toBeNull();

      const ok = await settleDuesBetweenUsers(alice.id, bob.id, 'All settled');
      expect(ok).toBe(true);

      const allRows = await db.select().from(transactionsTable);
      const dueRows = allRows.filter((r) => r.type === 'due');
      expect(dueRows.every((r) => r.settled === 1)).toBe(true);

      const settlementRows = allRows.filter((r) => r.type === 'settlement');
      expect(settlementRows).toHaveLength(1);
      // alice's net balance relative to bob before settling is negative
      // (theyOwe 300 - youOwe 1000 = -700), so per settleDuesBetweenUsers,
      // netBalance < 0 means currentUserId (alice) is payer.
      expect(settlementRows[0].payer).toBe(alice.id);
      expect(settlementRows[0].receiver).toBe(bob.id);
      expect(settlementRows[0].amount).toBe(700);
      expect(settlementRows[0].settled).toBe(1);
      expect(settlementRows[0].description).toBe('All settled');
    });

    it('creates no settlement row when net balance is zero', async () => {
      const alice = await seedUser('Alice', 'alice@example.com');
      const bob = await seedUser('Bob', 'bob@example.com');

      await addDueWithValidation(alice.id, bob.id, 500, 'd1');
      await addDueWithValidation(bob.id, alice.id, 500, 'd2');

      const ok = await settleDuesBetweenUsers(alice.id, bob.id);
      expect(ok).toBe(true);

      const allRows = await db.select().from(transactionsTable);
      const settlementRows = allRows.filter((r) => r.type === 'settlement');
      expect(settlementRows).toHaveLength(0);

      const dueRows = allRows.filter((r) => r.type === 'due');
      expect(dueRows.every((r) => r.settled === 1)).toBe(true);
    });
  });

  describe('formatAmount / parseAmount', () => {
    it('formatAmount converts cents to a 2-decimal string', () => {
      expect(formatAmount(1)).toBe('0.01');
      expect(formatAmount(100)).toBe('1.00');
      expect(formatAmount(12345)).toBe('123.45');
      expect(formatAmount(0)).toBe('0.00');
    });

    it('parseAmount converts a decimal string to rounded cents', () => {
      expect(parseAmount('1.00')).toBe(100);
      expect(parseAmount('0.01')).toBe(1);
      expect(parseAmount('123.45')).toBe(12345);
      expect(parseAmount('10.005')).toBe(1001); // rounds sanely
    });

    it('round-trips formatAmount(parseAmount(x)) for clean values', () => {
      expect(formatAmount(parseAmount('42.50'))).toBe('42.50');
      expect(parseAmount(formatAmount(4250))).toBe(4250);
    });
  });
});

function eqId(id: number) {
  return eq(transactionsTable.id, id);
}
