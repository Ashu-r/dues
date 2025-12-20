import { transactionsTable, usersTable } from '@/db/schema';
import db from '@/drizzle/db';
import logger from '@/utils/logger';
import { and, eq, like, or, SQL } from 'drizzle-orm';

export type User = typeof usersTable.$inferSelect;
export type UserInsert = typeof usersTable.$inferInsert;
export type UserUpdate = Partial<UserInsert>;

export type UserWithBalance = User & {
  netBalance: number;
};

export type BalanceFilter = 'all' | 'you_owe' | 'owed_to_you';

export const CURRENT_USER_ID = 0;

interface Transaction {
  payer: number | null;
  receiver: number | null;
  amount: number;
}

/**
 * Calculates per-user balance from a list of transactions.
 * Returns a Map of userId -> netBalance (positive = they owe us, negative = we owe them)
 */
const calculateUserBalances = (
  transactions: Transaction[],
  currentUserId: number,
  activeUserIds?: Set<number>,
): Map<number, number> => {
  const userBalanceMap = new Map<number, number>();

  for (const tx of transactions) {
    const otherUserId = tx.payer === currentUserId ? tx.receiver : tx.payer;
    if (otherUserId === null) continue;

    // Skip transactions with deleted users if activeUserIds provided
    if (activeUserIds && !activeUserIds.has(otherUserId)) continue;

    const current = userBalanceMap.get(otherUserId) || 0;
    // payer owes to receiver
    // if current user is payer -> current user owes (negative)
    // if other user is payer -> they owe us (positive)
    const delta = tx.payer === currentUserId ? -tx.amount : tx.amount;
    userBalanceMap.set(otherUserId, current + delta);
  }

  return userBalanceMap;
};
export const getAllUsers = async (
  limit = 10,
  offset = 0,
  search = '',
): Promise<User[]> => {
  try {
    const whereConditions = [eq(usersTable.isDeleted, 0)];

    if (search) {
      const searchPattern = `%${search}%`;
      whereConditions.push(
        or(
          like(usersTable.name, searchPattern),
          like(usersTable.email, searchPattern),
          like(usersTable.mobile, searchPattern),
        ) as SQL<boolean>,
      );
    }

    const users = await db
      .select()
      .from(usersTable)
      .where(and(...whereConditions))
      .limit(limit)
      .offset(offset);
    return users;
  } catch (error) {
    logger.error('Error fetching users:', error);
    return [];
  }
};

export const getUser: (id: number) => Promise<User | null> = async (
  id: number,
): Promise<User | null> => {
  try {
    const users = await db
      .select()
      .from(usersTable)
      .where(and(eq(usersTable.id, id), eq(usersTable.isDeleted, 0)))
      .limit(1);

    return users[0] || null;
  } catch (error) {
    logger.error('Error fetching user:', error);
    return null;
  }
};

export const addUser = async (user: UserInsert): Promise<User | undefined> => {
  try {
    const result = await db.insert(usersTable).values(user).returning();
    return result[0];
  } catch (error) {
    logger.error('Error adding user:', error);
    throw error;
  }
};

export const updateUser = async (
  id: number,
  updates: UserUpdate,
): Promise<User | null> => {
  try {
    const result = await db
      .update(usersTable)
      .set(updates)
      .where(eq(usersTable.id, id))
      .returning();

    return result[0] || null;
  } catch (error) {
    logger.error('Error updating user:', error);
    return null;
  }
};

export const deleteUser = async (id: number): Promise<User | null> => {
  try {
    const result = await db
      .update(usersTable)
      .set({ isDeleted: 1 })
      .where(eq(usersTable.id, id))
      .returning();

    return result[0] || null;
  } catch (error) {
    logger.error('Error soft deleting user:', error);
    return null;
  }
};

export const restoreUser = async (id: number): Promise<User | null> => {
  try {
    const result = await db
      .update(usersTable)
      .set({ isDeleted: 0 })
      .where(eq(usersTable.id, id))
      .returning();

    return result[0] || null;
  } catch (error) {
    logger.error('Error restoring user:', error);
    return null;
  }
};

export interface TotalBalanceSummary {
  totalOwed: number;
  totalOwing: number;
  netBalance: number;
  peopleYouOwe: number;
  peopleOweYou: number;
  totalPeople: number;
}

export const getTotalBalanceSummary = async (
  currentUserId: number,
): Promise<TotalBalanceSummary> => {
  try {
    const transactions = await db
      .select()
      .from(transactionsTable)
      .where(
        and(
          eq(transactionsTable.type, 'due'),
          eq(transactionsTable.settled, 0),
          or(
            eq(transactionsTable.payer, currentUserId),
            eq(transactionsTable.receiver, currentUserId),
          ),
        ),
      );

    // Get all active (non-deleted) users to filter transactions
    const activeUsers = await db
      .select({ id: usersTable.id })
      .from(usersTable)
      .where(eq(usersTable.isDeleted, 0));
    const activeUserIds = new Set(activeUsers.map((u) => u.id));

    const userBalances = calculateUserBalances(
      transactions,
      currentUserId,
      activeUserIds,
    );

    let totalOwed = 0;
    let totalOwing = 0;
    let peopleYouOwe = 0;
    let peopleOweYou = 0;

    userBalances.forEach((balance) => {
      if (balance < 0) {
        totalOwed += Math.abs(balance);
        peopleYouOwe++;
      } else if (balance > 0) {
        totalOwing += balance;
        peopleOweYou++;
      }
    });

    return {
      totalOwed,
      totalOwing,
      netBalance: totalOwing - totalOwed,
      peopleYouOwe,
      peopleOweYou,
      totalPeople: activeUsers.length,
    };
  } catch (error) {
    logger.error('Error fetching total balance summary:', error);
    return {
      totalOwed: 0,
      totalOwing: 0,
      netBalance: 0,
      peopleYouOwe: 0,
      peopleOweYou: 0,
      totalPeople: 0,
    };
  }
};

export const getAllUsersWithBalance = async (
  currentUserId: number,
  limit = 10,
  offset = 0,
  search = '',
  balanceFilter: BalanceFilter = 'all',
): Promise<UserWithBalance[]> => {
  try {
    // NOTE on efficiency:
    // For a personal expense app with <1000 transactions, this JS-based approach is fast enough.
    // For larger scale, consider:
    // 1. Using raw SQL with expo-sqlite directly for aggregation
    // 2. Caching balance data and updating on transaction changes
    // 3. Denormalizing balance into a separate column/table

    // Step 1: Fetch users with optional search filter
    const whereConditions = [eq(usersTable.isDeleted, 0)];

    if (search) {
      const searchPattern = `%${search}%`;
      whereConditions.push(
        or(
          like(usersTable.name, searchPattern),
          like(usersTable.email, searchPattern),
          like(usersTable.mobile, searchPattern),
        ) as SQL<boolean>,
      );
    }

    const users = await db
      .select()
      .from(usersTable)
      .where(and(...whereConditions));

    // Step 2: Fetch only unsettled transactions involving current user (single query)
    const transactions = await db
      .select()
      .from(transactionsTable)
      .where(
        and(
          eq(transactionsTable.type, 'due'),
          eq(transactionsTable.settled, 0),
          or(
            eq(transactionsTable.payer, currentUserId),
            eq(transactionsTable.receiver, currentUserId),
          ),
        ),
      );

    // Step 3: Calculate balance per user in memory
    // Since we only fetched active users in Step 1, deleted users won't appear in results
    const userBalanceMap = calculateUserBalances(transactions, currentUserId);

    // Step 4: Map users with balances and filter
    let result: UserWithBalance[] = users.map((user) => ({
      ...user,
      netBalance: userBalanceMap.get(user.id) || 0,
    }));

    // Apply balance filter
    if (balanceFilter === 'you_owe') {
      result = result.filter((u) => u.netBalance < 0);
    } else if (balanceFilter === 'owed_to_you') {
      result = result.filter((u) => u.netBalance > 0);
    }

    // Step 5: Sort by absolute balance (highest first)
    result.sort((a, b) => {
      const diff = Math.abs(b.netBalance) - Math.abs(a.netBalance);
      return diff !== 0 ? diff : a.name.localeCompare(b.name);
    });

    // Step 6: Apply pagination
    return result.slice(offset, offset + limit);
  } catch (error) {
    logger.error('Error fetching users with balance:', error);
    return [];
  }
};
