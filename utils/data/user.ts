import { usersTable } from '@/db/schema';
import db from '@/drizzle/db';
import logger from '@/utils/logger';
import { and, eq } from 'drizzle-orm';

export type User = typeof usersTable.$inferSelect;
export type UserInsert = typeof usersTable.$inferInsert;
export type UserUpdate = Partial<UserInsert>;

export const CURRENT_USER_ID = 0;
export const getAllUsers = async (limit = 10, offset = 0): Promise<User[]> => {
  try {
    const users = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.isDeleted, 0))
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
