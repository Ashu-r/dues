import { sql } from 'drizzle-orm';
import { int, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const usersTable = sqliteTable('users', {
  id: int().primaryKey({ autoIncrement: true }),
  name: text().notNull(),
  email: text().unique(),
  mobile: text(),
  isDeleted: int().notNull().default(0), // 0 = false, 1 = true
});

export const transactionsTable = sqliteTable('transactions', {
  id: int().primaryKey({ autoIncrement: true }),
  payer: int().references(() => usersTable.id),
  receiver: int().references(() => usersTable.id),
  amount: int().notNull(),
  description: text(),
  category: text().notNull().default('general'),
  splitId: text(),
  type: text().notNull().default('due'),
  createdAt: text()
    .notNull()
    .default(sql`(strftime('%Y-%m-%dT%H:%M:%fZ','now'))`),
  settled: int().notNull().default(0),
});
