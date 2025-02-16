import { drizzle } from 'drizzle-orm/expo-sqlite';
import * as SQLite from 'expo-sqlite';
import * as schema from '../db/schema';

const expo = SQLite.openDatabaseSync('db.db');
const db = drizzle(expo, { schema });

export default db;
