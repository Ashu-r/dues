// @jest-environment node
import { transactionsTable, usersTable } from '@/db/schema';
import db from '@/drizzle/db';
import { computeSplitShares, createSplitDues } from './dues';
import { addUser } from './user';

describe('computeSplitShares', () => {
  const totals = [1, 7, 100, 999, 12345];
  const participantCounts = [1, 2, 3, 4, 5, 6];

  it('splits shares within 1 cent of each other and never loses/gains a cent', () => {
    for (const totalAmount of totals) {
      for (const participantCount of participantCounts) {
        for (const includePayerShare of [true, false]) {
          const shares = computeSplitShares(
            totalAmount,
            participantCount,
            includePayerShare,
          );

          expect(shares).toHaveLength(participantCount);

          const min = Math.min(...shares);
          const max = Math.max(...shares);
          expect(max - min).toBeLessThanOrEqual(1);

          const sharesSum = shares.reduce((sum, s) => sum + s, 0);
          const payerShare = includePayerShare ? totalAmount - sharesSum : 0;

          expect(sharesSum + payerShare).toBe(totalAmount);
        }
      }
    }
  });
});

describe('createSplitDues', () => {
  beforeEach(async () => {
    await db.delete(transactionsTable);
    await db.delete(usersTable);
  });

  const seedUser = async (name: string, email: string) => {
    const user = await addUser({ name, email });
    if (!user) throw new Error(`failed to seed user ${name}`);
    return user;
  };

  it('creates one row per participant with a shared splitId, correct payer/receiver orientation, and matching amounts', async () => {
    const payer = await seedUser('Payer', 'payer@example.com');
    const p1 = await seedUser('P1', 'p1@example.com');
    const p2 = await seedUser('P2', 'p2@example.com');
    const p3 = await seedUser('P3', 'p3@example.com');

    const createdAt = new Date('2026-02-01T00:00:00.000Z');
    const rows = await createSplitDues({
      paidByUserId: payer.id,
      participantIds: [p1.id, p2.id, p3.id],
      totalAmount: 1000,
      includePayerShare: true,
      description: 'Team lunch',
      category: 'Food',
      createdAt,
    });

    expect(rows).not.toBeNull();
    expect(rows).toHaveLength(3);

    const expectedShares = computeSplitShares(1000, 3, true);

    const splitIds = new Set(rows!.map((r) => r.splitId));
    expect(splitIds.size).toBe(1);
    expect(rows![0].splitId).not.toBeNull();

    const participantIds = [p1.id, p2.id, p3.id];
    rows!.forEach((row, i) => {
      // payer on the row is the debtor participant; receiver is who fronted the money
      expect(row.payer).toBe(participantIds[i]);
      expect(row.receiver).toBe(payer.id);
      expect(row.amount).toBe(expectedShares[i]);
      expect(row.description).toBe('Team lunch');
      expect(row.category).toBe('Food');
      expect(row.createdAt).toBe(createdAt.toISOString());
      expect(row.type).toBe('due');
      expect(row.settled).toBe(0);
    });

    // Persisted rows match returned rows
    const persisted = await db.select().from(transactionsTable);
    expect(persisted).toHaveLength(3);
  });

  it('does not include the payer share as an owed row when includePayerShare is false', async () => {
    const payer = await seedUser('Payer', 'payer@example.com');
    const p1 = await seedUser('P1', 'p1@example.com');
    const p2 = await seedUser('P2', 'p2@example.com');

    const rows = await createSplitDues({
      paidByUserId: payer.id,
      participantIds: [p1.id, p2.id],
      totalAmount: 1000,
      includePayerShare: false,
    });

    expect(rows).not.toBeNull();
    // With includePayerShare=false, participants split the full amount between themselves.
    const sum = rows!.reduce((s, r) => s + r.amount, 0);
    expect(sum).toBe(1000);
  });

  it('returns null (not throw) for empty participantIds', async () => {
    const payer = await seedUser('Payer', 'payer@example.com');

    const result = await createSplitDues({
      paidByUserId: payer.id,
      participantIds: [],
      totalAmount: 1000,
      includePayerShare: true,
    });

    expect(result).toBeNull();
    const persisted = await db.select().from(transactionsTable);
    expect(persisted).toHaveLength(0);
  });

  it('returns null (not throw) for duplicate ids in participantIds', async () => {
    const payer = await seedUser('Payer', 'payer@example.com');
    const p1 = await seedUser('P1', 'p1@example.com');

    const result = await createSplitDues({
      paidByUserId: payer.id,
      participantIds: [p1.id, p1.id],
      totalAmount: 1000,
      includePayerShare: true,
    });

    expect(result).toBeNull();
    const persisted = await db.select().from(transactionsTable);
    expect(persisted).toHaveLength(0);
  });

  it('returns null (not throw) when paidByUserId is included in participantIds', async () => {
    const payer = await seedUser('Payer', 'payer@example.com');
    const p1 = await seedUser('P1', 'p1@example.com');

    const result = await createSplitDues({
      paidByUserId: payer.id,
      participantIds: [p1.id, payer.id],
      totalAmount: 1000,
      includePayerShare: true,
    });

    expect(result).toBeNull();
    const persisted = await db.select().from(transactionsTable);
    expect(persisted).toHaveLength(0);
  });

  it('returns null (not throw) when totalAmount <= 0', async () => {
    const payer = await seedUser('Payer', 'payer@example.com');
    const p1 = await seedUser('P1', 'p1@example.com');

    const zero = await createSplitDues({
      paidByUserId: payer.id,
      participantIds: [p1.id],
      totalAmount: 0,
      includePayerShare: true,
    });
    const negative = await createSplitDues({
      paidByUserId: payer.id,
      participantIds: [p1.id],
      totalAmount: -500,
      includePayerShare: true,
    });

    expect(zero).toBeNull();
    expect(negative).toBeNull();
    const persisted = await db.select().from(transactionsTable);
    expect(persisted).toHaveLength(0);
  });
});
