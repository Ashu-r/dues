// @jest-environment node
import { transactionsTable, usersTable } from '@/db/schema';
import db from '@/drizzle/db';
import {
  addUser,
  CURRENT_USER_ID,
  deleteUser,
  getAllUsers,
  getAllUsersWithBalance,
  getUser,
  restoreUser,
} from './user';

// Every test in this file gets a fresh in-memory db (per test FILE), but
// individual tests still leave rows behind for later tests in the same
// file. Clear the real tables before each test; the existing spy-based
// tests below never touch real rows (they fully mock db.update), so this
// is a no-op for them.
beforeEach(async () => {
  await db.delete(transactionsTable);
  await db.delete(usersTable);
});

describe('user data-layer', () => {
  const mockUser = { id: 1, name: 'Test User', email: 'test@example.com' };

  beforeEach(() => {
    jest.restoreAllMocks();
  });

  it('should delete a user and return the deleted user', async () => {
    // deleteUser is a soft delete: db.update(...).set({isDeleted:1}).where().returning()
    const returning = jest.fn().mockResolvedValue([mockUser]);
    const where = jest.fn().mockReturnValue({ returning });
    const updateSpy = jest.spyOn(db, 'update').mockReturnValue({
      set: () => ({ where, returning }),
    } as unknown as ReturnType<typeof db.update>);

    const result = await deleteUser(mockUser.id);
    expect(result).toEqual(mockUser);
    expect(updateSpy).toHaveBeenCalled();
    expect(where).toHaveBeenCalled();
    expect(returning).toHaveBeenCalled();
  });

  it('should return null if user not found during deletion', async () => {
    const returning = jest.fn().mockResolvedValue([]);
    const where = jest.fn().mockReturnValue({ returning });
    jest.spyOn(db, 'update').mockReturnValue({
      set: () => ({ where, returning }),
    } as unknown as ReturnType<typeof db.update>);

    const result = await deleteUser(999);
    expect(result).toBeNull();
    expect(where).toHaveBeenCalled();
    expect(returning).toHaveBeenCalled();
  });

  it('should handle errors during deletion gracefully', async () => {
    const returning = jest.fn().mockRejectedValue(new Error('DB error'));
    const where = jest.fn().mockReturnValue({ returning });
    jest.spyOn(db, 'update').mockReturnValue({
      set: () => ({ where, returning }),
    } as unknown as ReturnType<typeof db.update>);

    const result = await deleteUser(mockUser.id);
    expect(result).toBeNull();
    expect(where).toHaveBeenCalled();
    expect(returning).toHaveBeenCalled();
  });
  it('should restore a user and return the restored user', async () => {
    const mockUser = {
      id: 1,
      name: 'Test User',
      email: 'test@example.com',
      isDeleted: 0,
    };
    const returning = jest.fn().mockResolvedValue([mockUser]);
    const where = jest.fn().mockReturnValue({ returning });
    const updateSpy = jest.spyOn(db, 'update').mockReturnValue({
      set: () => ({
        where,
        returning,
      }),
    } as unknown as ReturnType<typeof db.update>);

    const result = await restoreUser(mockUser.id);
    expect(result).toEqual(mockUser);
    expect(updateSpy).toHaveBeenCalled();
    expect(where).toHaveBeenCalled();
    expect(returning).toHaveBeenCalled();
  });

  it('should return null if user not found during restore', async () => {
    const returning = jest.fn().mockResolvedValue([]);
    const where = jest.fn().mockReturnValue({ returning });
    jest.spyOn(db, 'update').mockReturnValue({
      set: () => ({
        where,
        returning,
      }),
    } as unknown as ReturnType<typeof db.update>);

    const result = await restoreUser(999);
    expect(result).toBeNull();
    expect(where).toHaveBeenCalled();
    expect(returning).toHaveBeenCalled();
  });

  it('should handle errors during restore gracefully', async () => {
    const returning = jest.fn().mockRejectedValue(new Error('DB error'));
    const where = jest.fn().mockReturnValue({ returning });
    jest.spyOn(db, 'update').mockReturnValue({
      set: () => ({
        where,
        returning,
      }),
    } as unknown as ReturnType<typeof db.update>);

    const result = await restoreUser(1);
    expect(result).toBeNull();
    expect(where).toHaveBeenCalled();
    expect(returning).toHaveBeenCalled();
  });
});

describe('user data-layer (real db)', () => {
  describe('addUser + getUser', () => {
    it('round-trips a newly added user', async () => {
      const added = await addUser({
        name: 'Dave',
        email: 'dave@example.com',
        mobile: '5551234567',
      });

      expect(added).toBeDefined();
      expect(added?.name).toBe('Dave');

      const fetched = await getUser(added!.id);
      expect(fetched).toEqual(added);
    });

    it('returns null for a soft-deleted user', async () => {
      const added = await addUser({
        name: 'Erin',
        email: 'erin@example.com',
        isDeleted: 1,
      });

      const fetched = await getUser(added!.id);
      expect(fetched).toBeNull();
    });
  });

  describe('getAllUsers search', () => {
    beforeEach(async () => {
      await db.insert(usersTable).values([
        {
          name: 'Alice Smith',
          email: 'alice@example.com',
          mobile: '1112223333',
        },
        { name: 'Bob Jones', email: 'bob@example.com', mobile: '4445556666' },
        {
          name: 'Carol Deleted',
          email: 'carol@example.com',
          mobile: '7778889999',
          isDeleted: 1,
        },
      ]);
    });

    it('matches on partial name', async () => {
      const results = await getAllUsers(10, 0, 'Ali');
      expect(results.map((u) => u.name)).toEqual(['Alice Smith']);
    });

    it('matches on partial email', async () => {
      const results = await getAllUsers(10, 0, 'bob@');
      expect(results.map((u) => u.name)).toEqual(['Bob Jones']);
    });

    it('matches on partial mobile', async () => {
      const results = await getAllUsers(10, 0, '111222');
      expect(results.map((u) => u.name)).toEqual(['Alice Smith']);
    });

    it('excludes soft-deleted users even when they match the search', async () => {
      const results = await getAllUsers(10, 0, 'Carol');
      expect(results).toEqual([]);
    });

    it('excludes soft-deleted users from an unfiltered listing', async () => {
      const results = await getAllUsers(10, 0, '');
      expect(results.map((u) => u.name).sort()).toEqual([
        'Alice Smith',
        'Bob Jones',
      ]);
    });
  });

  describe('getAllUsersWithBalance', () => {
    it('applies the sign convention: positive netBalance means the other user owes CURRENT_USER_ID', async () => {
      // transactions.payer/receiver are FK columns referencing users.id, and
      // CURRENT_USER_ID (0) is a sentinel with no real profile row. Seed a
      // placeholder row for it (soft-deleted so it's excluded from user
      // listings) purely to satisfy the FK constraint on inserts below.
      await db
        .insert(usersTable)
        .values({ id: CURRENT_USER_ID, name: 'Self', isDeleted: 1 });

      const [alice] = await db
        .insert(usersTable)
        .values({ name: 'Alice', email: 'alice2@example.com' })
        .returning();
      const [bob] = await db
        .insert(usersTable)
        .values({ name: 'Bob', email: 'bob2@example.com' })
        .returning();

      // CURRENT_USER_ID owes Alice 500 -> Alice's netBalance should be negative.
      await db.insert(transactionsTable).values({
        payer: CURRENT_USER_ID,
        receiver: alice.id,
        amount: 500,
        type: 'due',
        settled: 0,
      });

      // Bob owes CURRENT_USER_ID 300 -> Bob's netBalance should be positive.
      await db.insert(transactionsTable).values({
        payer: bob.id,
        receiver: CURRENT_USER_ID,
        amount: 300,
        type: 'due',
        settled: 0,
      });

      const all = await getAllUsersWithBalance(CURRENT_USER_ID);
      const aliceResult = all.find((u) => u.id === alice.id);
      const bobResult = all.find((u) => u.id === bob.id);

      expect(aliceResult?.netBalance).toBe(-500);
      expect(bobResult?.netBalance).toBe(300);

      const youOwe = await getAllUsersWithBalance(
        CURRENT_USER_ID,
        10,
        0,
        '',
        'you_owe',
      );
      expect(youOwe.map((u) => u.id)).toEqual([alice.id]);

      const owedToYou = await getAllUsersWithBalance(
        CURRENT_USER_ID,
        10,
        0,
        '',
        'owed_to_you',
      );
      expect(owedToYou.map((u) => u.id)).toEqual([bob.id]);

      const allFilter = await getAllUsersWithBalance(
        CURRENT_USER_ID,
        10,
        0,
        '',
        'all',
      );
      expect(allFilter.map((u) => u.id).sort((a, b) => a - b)).toEqual(
        [alice.id, bob.id].sort((a, b) => a - b),
      );
    });
  });
});
