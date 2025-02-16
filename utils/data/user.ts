import { usersTable } from '@/db/schema';
import db from '@/drizzle/db';
import logger from '@/utils/logger';
import { eq } from 'drizzle-orm';

export type User = typeof usersTable.$inferSelect;
export type UserInsert = typeof usersTable.$inferInsert;
export type UserUpdate = Partial<UserInsert>;

export const getAllUsers = async (limit = 10, offset = 0): Promise<User[]> => {
  try {
    const users = await db
      .select()
      .from(usersTable)
      .limit(limit)
      .offset(offset);
    return users;
  } catch (error) {
    logger.error('Error fetching users:', error);
    return [];
  }
};

export const getUser = async (id: number): Promise<User | null> => {
  try {
    const users = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.id, id))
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
      .delete(usersTable)
      .where(eq(usersTable.id, id))
      .returning();

    return result[0] || null;
  } catch (error) {
    logger.error('Error deleting user:', error);
    return null;
  }
};
