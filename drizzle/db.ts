import * as SQLite from 'expo-sqlite';
import { drizzle } from 'drizzle-orm/expo-sqlite';
import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';

import migrations from '../drizzle/migrations';

const expo = SQLite.openDatabaseSync('db.db');

const db = drizzle(expo);
useMigrations(db, migrations);

export default db;
