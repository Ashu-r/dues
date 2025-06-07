import { int, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const usersTable = sqliteTable('users', {
  id: int().primaryKey({ autoIncrement: true }),
  name: text().notNull(),
  email: text().unique(),
  mobile: text(),
});

export const transactionsTable = sqliteTable('transactions', {
  id: int().primaryKey({ autoIncrement: true }),
  payer: int().references(() => usersTable.id),
  receiver: int().references(() => usersTable.id),
  amount: int().notNull(),
  description: text(),
  type: text().notNull().default('due'),
  createdAt: text().notNull().default(new Date().toISOString()),
  settled: int().notNull().default(0),
});
