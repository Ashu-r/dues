import { transactionsTable, usersTable } from '@/db/schema';
import db from '@/drizzle/db';
import logger from '@/utils/logger';
import { and, desc, eq, gte, inArray, like, lte, or } from 'drizzle-orm';
import uuid from 'react-native-uuid';

export type Transaction = typeof transactionsTable.$inferSelect;
export type TransactionInsert = typeof transactionsTable.$inferInsert;
export type TransactionUpdate = Partial<TransactionInsert>;

// Enhanced types for dues management
export interface DueSummary {
  userId: number;
  totalOwed: number; // Amount this user owes to others
  totalOwing: number; // Amount others owe to this user
  netBalance: number; // Positive means others owe them, negative means they owe others
}

export interface UserDueRelationship {
  otherUserId: number;
  youOwe: number; // Amount current user owes to other user
  theyOwe: number; // Amount other user owes to current user
  netBalance: number; // Positive means other user owes current user
}

// Add a due transaction
export const addDue = async (
  due: TransactionInsert,
): Promise<Transaction | undefined> => {
  try {
    const result = await db.insert(transactionsTable).values(due).returning();
    return result[0];
  } catch (error) {
    logger.error('Error adding due:', error);
    throw error;
  }
};

export const updateDue = async (
  id: number,
  updates: TransactionUpdate,
): Promise<Transaction | null> => {
  try {
    const result = await db
      .update(transactionsTable)
      .set(updates)
      .where(
        and(eq(transactionsTable.id, id), eq(transactionsTable.type, 'due')),
      )
      .returning();

    return result[0] || null;
  } catch (error) {
    logger.error('Error updating due:', error);
    return null;
  }
};

export const deleteDue = async (id: number): Promise<Transaction | null> => {
  try {
    const result = await db
      .delete(transactionsTable)
      .where(
        and(eq(transactionsTable.id, id), eq(transactionsTable.type, 'due')),
      )
      .returning();

    return result[0] || null;
  } catch (error) {
    logger.error('Error deleting due:', error);
    return null;
  }
};

// Get all dues between two specific users
export const getDuesBetweenUsers = async (
  userId1: number,
  userId2: number,
  includeSettled = false,
  limit = 20,
  offset = 0,
  search = '',
): Promise<Transaction[]> => {
  try {
    const whereConditions = [
      eq(transactionsTable.type, 'due'),
      or(
        and(
          eq(transactionsTable.payer, userId1),
          eq(transactionsTable.receiver, userId2),
        ),
        and(
          eq(transactionsTable.payer, userId2),
          eq(transactionsTable.receiver, userId1),
        ),
      ),
    ];

    if (!includeSettled) {
      whereConditions.push(eq(transactionsTable.settled, 0));
    }

    if (search) {
      whereConditions.push(like(transactionsTable.description, `%${search}%`));
    }

    const dues = await db
      .select()
      .from(transactionsTable)
      .where(and(...whereConditions))
      .limit(limit)
      .offset(offset)
      .orderBy(desc(transactionsTable.createdAt));

    return dues;
  } catch (error) {
    logger.error('Error fetching dues between users:', error);
    return [];
  }
};

// Calculate net balance between two users
export const getNetBalance = async (
  currentUserId: number,
  otherUserId: number,
): Promise<UserDueRelationship> => {
  try {
    const dues = await db
      .select()
      .from(transactionsTable)
      .where(
        and(
          eq(transactionsTable.type, 'due'),
          eq(transactionsTable.settled, 0),
          or(
            and(
              eq(transactionsTable.payer, currentUserId),
              eq(transactionsTable.receiver, otherUserId),
            ),
            and(
              eq(transactionsTable.payer, otherUserId),
              eq(transactionsTable.receiver, currentUserId),
            ),
          ),
        ),
      );

    let youOwe = 0;
    let theyOwe = 0;

    dues.forEach((due) => {
      if (due.payer === currentUserId && due.receiver === otherUserId) {
        // Current user owes other user
        youOwe += due.amount;
      } else if (due.payer === otherUserId && due.receiver === currentUserId) {
        // Other user owes current user
        theyOwe += due.amount;
      }
    });

    const netBalance = theyOwe - youOwe;

    return {
      otherUserId,
      youOwe,
      theyOwe,
      netBalance,
    };
  } catch (error) {
    logger.error('Error calculating net balance:', error);
    return {
      otherUserId,
      youOwe: 0,
      theyOwe: 0,
      netBalance: 0,
    };
  }
};

// Get due summary for a user (their total relationships with all users)
export const getUserDueSummary = async (
  userId: number,
): Promise<DueSummary> => {
  try {
    const dues = await db
      .select()
      .from(transactionsTable)
      .where(
        and(
          eq(transactionsTable.type, 'due'),
          eq(transactionsTable.settled, 0),
          or(
            eq(transactionsTable.payer, userId),
            eq(transactionsTable.receiver, userId),
          ),
        ),
      );

    let totalOwed = 0; // Amount user owes to others
    let totalOwing = 0; // Amount others owe to user

    dues.forEach((due: Transaction) => {
      if (due.payer === userId) {
        // User owes money to someone
        totalOwed += due.amount;
      } else if (due.receiver === userId) {
        // Someone owes money to user
        totalOwing += due.amount;
      }
    });

    const netBalance = totalOwing - totalOwed;

    return {
      userId,
      totalOwed,
      totalOwing,
      netBalance,
    };
  } catch (error) {
    logger.error('Error getting user due summary:', error);
    return {
      userId,
      totalOwed: 0,
      totalOwing: 0,
      netBalance: 0,
    };
  }
};

// Get all users that have due relationships with the specified user
export const getUsersWithDues = async (
  userId: number,
): Promise<UserDueRelationship[]> => {
  try {
    const dues = await db
      .select()
      .from(transactionsTable)
      .where(
        and(
          eq(transactionsTable.type, 'due'),
          eq(transactionsTable.settled, 0),
          or(
            eq(transactionsTable.payer, userId),
            eq(transactionsTable.receiver, userId),
          ),
        ),
      );
    const userRelationships = new Map<number, UserDueRelationship>();

    dues.forEach((due: Transaction) => {
      const otherUserId = due.payer === userId ? due.receiver : due.payer;

      // Skip if other user ID is null
      if (otherUserId === null) return;

      if (!userRelationships.has(otherUserId)) {
        userRelationships.set(otherUserId, {
          otherUserId,
          youOwe: 0,
          theyOwe: 0,
          netBalance: 0,
        });
      }

      const relationship = userRelationships.get(otherUserId);
      if (!relationship) return;

      if (due.payer === userId) {
        relationship.youOwe += due.amount;
      } else {
        relationship.theyOwe += due.amount;
      }

      relationship.netBalance = relationship.theyOwe - relationship.youOwe;
    });

    return Array.from(userRelationships.values());
  } catch (error) {
    logger.error('Error getting users with dues:', error);
    return [];
  }
};

// Settle all dues between two users by creating settlement transactions
export const settleDuesBetweenUsers = async (
  currentUserId: number,
  otherUserId: number,
  settlementDescription?: string,
): Promise<boolean> => {
  try {
    const pendingDues = await getDuesBetweenUsers(
      currentUserId,
      otherUserId,
      false,
    );

    if (pendingDues.length === 0) {
      return true; // Nothing to settle
    }

    const relationship = await getNetBalance(currentUserId, otherUserId);

    // Mark all existing dues as settled
    const dueIds = pendingDues.map((due) => due.id);

    for (const dueId of dueIds) {
      await updateDue(dueId, { settled: 1 });
    }

    // Create a settlement transaction if there's a net balance
    if (relationship.netBalance !== 0) {
      const settlementTransaction: TransactionInsert = {
        payer: relationship.netBalance < 0 ? currentUserId : otherUserId,
        receiver: relationship.netBalance < 0 ? otherUserId : currentUserId,
        amount: Math.abs(relationship.netBalance),
        description: settlementDescription || 'Settlement of dues',
        type: 'settlement',
        settled: 1,
        createdAt: new Date().toISOString(),
      };

      await addDue(settlementTransaction);
    }

    return true;
  } catch (error) {
    logger.error('Error settling dues between users:', error);
    return false;
  }
};

// Mark a specific due as settled
export const settleDue = async (dueId: number): Promise<boolean> => {
  try {
    const result = await updateDue(dueId, { settled: 1 });
    return result !== null;
  } catch (error) {
    logger.error('Error settling due:', error);
    return false;
  }
};

// Get pending (unsettled) dues for a user
export const getPendingDues = async (
  userId: number,
  limit = 10,
  offset = 0,
): Promise<Transaction[]> => {
  try {
    const dues = await db
      .select()
      .from(transactionsTable)
      .where(
        and(
          eq(transactionsTable.type, 'due'),
          eq(transactionsTable.settled, 0),
          or(
            eq(transactionsTable.payer, userId),
            eq(transactionsTable.receiver, userId),
          ),
        ),
      )
      .limit(limit)
      .offset(offset)
      .orderBy(transactionsTable.createdAt);
    return dues;
  } catch (error) {
    logger.error('Error fetching pending dues:', error);
    return [];
  }
};

// Utility functions for transaction amounts and formatting
export const formatAmount = (amount: number): string => {
  return (amount / 100).toFixed(2); // Assuming amounts are stored in cents
};

export const parseAmount = (amount: string): number => {
  return Math.round(parseFloat(amount) * 100); // Convert to cents
};

// Add a due with proper validation
export const addDueWithValidation = async (
  payerUserId: number,
  receiverUserId: number,
  amount: number,
  description?: string,
  createdAt?: Date,
  category?: string,
): Promise<Transaction | null> => {
  try {
    // Validation
    if (payerUserId === receiverUserId) {
      throw new Error('Payer and receiver cannot be the same user');
    }

    if (amount <= 0) {
      throw new Error('Amount must be greater than 0');
    }

    const due: TransactionInsert = {
      payer: payerUserId,
      receiver: receiverUserId,
      amount,
      description: description,
      category: category,
      type: 'due',
      settled: 0,
      createdAt: (createdAt || new Date()).toISOString(),
    };
    const result = await addDue(due);
    return result || null;
  } catch (error) {
    logger.error('Error adding due with validation:', error);
    return null;
  }
};

export interface SplitDueInput {
  paidByUserId: number;
  participantIds: number[];
  totalAmount: number; // cents
  includePayerShare: boolean;
  description?: string;
  category?: string;
  createdAt?: Date;
}

// Split a bill's total across participants in whole cents (no rounding drift):
// each share is floor(total / divisor), and the first `remainder` participants
// get one extra cent so the shares sum exactly to totalAmount.
export const computeSplitShares = (
  totalAmount: number,
  participantCount: number,
  includePayerShare: boolean,
): number[] => {
  const divisor = participantCount + (includePayerShare ? 1 : 0);
  const base = Math.floor(totalAmount / divisor);
  const remainder = totalAmount - base * divisor;

  return Array.from({ length: participantCount }, (_, i) =>
    i < remainder ? base + 1 : base,
  );
};

// Create a due per participant for their share of a shared bill. Payer is the
// person who fronted the money (receiver on each row); participants are the
// people who owe their share (payer on each row). All rows share a splitId.
export const createSplitDues = async (
  input: SplitDueInput,
): Promise<Transaction[] | null> => {
  try {
    const {
      paidByUserId,
      participantIds,
      totalAmount,
      includePayerShare,
      description,
      category,
      createdAt,
    } = input;

    if (participantIds.length === 0) {
      throw new Error('Select at least one person to split with');
    }

    if (new Set(participantIds).size !== participantIds.length) {
      throw new Error('Duplicate participants are not allowed');
    }

    if (participantIds.includes(paidByUserId)) {
      throw new Error('Payer cannot also be a participant');
    }

    if (totalAmount <= 0) {
      throw new Error('Amount must be greater than 0');
    }

    const shares = computeSplitShares(
      totalAmount,
      participantIds.length,
      includePayerShare,
    );

    const payerShare = includePayerShare
      ? totalAmount - shares.reduce((sum, s) => sum + s, 0)
      : 0;

    if (shares.reduce((sum, s) => sum + s, 0) + payerShare !== totalAmount) {
      throw new Error('Split shares do not sum to the total amount');
    }

    const splitId = uuid.v4() as string;
    const isoCreatedAt = (createdAt || new Date()).toISOString();

    const rows: TransactionInsert[] = participantIds.map(
      (participantId, i) => ({
        payer: participantId,
        receiver: paidByUserId,
        amount: shares[i],
        description,
        category,
        type: 'due',
        settled: 0,
        splitId,
        createdAt: isoCreatedAt,
      }),
    );

    const result = await db.insert(transactionsTable).values(rows).returning();
    return result;
  } catch (error) {
    logger.error('Error creating split dues:', error);
    return null;
  }
};

// Get due by Id for editing support
export const getDueById = async (id: number): Promise<Transaction | null> => {
  try {
    const result = await db
      .select()
      .from(transactionsTable)
      .where(
        and(eq(transactionsTable.id, id), eq(transactionsTable.type, 'due')),
      );

    return result[0] || null;
  } catch (error) {
    logger.error('Error fetching due by id:', error);
    return null;
  }
};

export type TransactionWithUsers = Transaction & {
  payerName: string;
  receiverName: string;
};

// Get all transactions with user names, supporting filtering
export const getTransactionsWithUsers = async (
  userId: number,
  limit = 20,
  offset = 0,
  status: 'all' | 'pending' | 'settled' = 'all',
  search = '',
  filterUserId?: number,
  startDate?: Date | null,
  endDate?: Date | null,
  filterCategory?: string,
): Promise<TransactionWithUsers[]> => {
  try {
    const filters = [eq(transactionsTable.type, 'due')];

    // Filter by specific user relationship or all user's transactions
    if (filterUserId) {
      filters.push(
        or(
          and(
            eq(transactionsTable.payer, userId),
            eq(transactionsTable.receiver, filterUserId),
          ),
          and(
            eq(transactionsTable.payer, filterUserId),
            eq(transactionsTable.receiver, userId),
          ),
        )!,
      );
    } else {
      filters.push(
        or(
          eq(transactionsTable.payer, userId),
          eq(transactionsTable.receiver, userId),
        )!,
      );
    }

    if (status === 'pending') {
      filters.push(eq(transactionsTable.settled, 0));
    } else if (status === 'settled') {
      filters.push(eq(transactionsTable.settled, 1));
    }

    if (search) {
      filters.push(like(transactionsTable.description, `%${search}%`));
    }

    // Date range filtering (createdAt is stored as ISO string)
    if (startDate) {
      const startOfDay = new Date(startDate);
      startOfDay.setHours(0, 0, 0, 0);
      filters.push(gte(transactionsTable.createdAt, startOfDay.toISOString()));
    }

    if (endDate) {
      const endOfDay = new Date(endDate);
      endOfDay.setHours(23, 59, 59, 999);
      filters.push(lte(transactionsTable.createdAt, endOfDay.toISOString()));
    }

    if (filterCategory) {
      filters.push(eq(transactionsTable.category, filterCategory));
    }

    // 1. Fetch transactions (ordered by date DESC in DB for correct pagination)
    const txs = await db
      .select()
      .from(transactionsTable)
      .where(and(...filters))
      .orderBy(desc(transactionsTable.createdAt))
      .limit(limit)
      .offset(offset);

    // 2. Collect user IDs
    const userIds = new Set<number>();
    txs.forEach((tx) => {
      if (tx.payer) userIds.add(tx.payer);
      if (tx.receiver) userIds.add(tx.receiver);
    });

    // 3. Fetch users in one go

    // Handle case where no transactions found
    if (userIds.size === 0) {
      return [];
    }

    const users = await db
      .select()
      .from(usersTable)
      .where(inArray(usersTable.id, Array.from(userIds)));

    const userMap = new Map<number, string>();
    users.forEach((u) => userMap.set(u.id, u.name));

    // 4. Merge and return (already sorted by DB)
    return txs.map((tx) => ({
      ...tx,
      payerName: (tx.payer && userMap.get(tx.payer)) || 'Unknown',
      receiverName: (tx.receiver && userMap.get(tx.receiver)) || 'Unknown',
    }));
  } catch (error) {
    logger.error('Error fetching transactions with users:', error);
    return [];
  }
};
