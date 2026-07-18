import { transactionsTable, usersTable } from '@/db/schema';
import db from '@/drizzle/db';
import { eq } from 'drizzle-orm';
import { Directory, File, Paths } from 'expo-file-system';
import { isAvailableAsync, shareAsync } from 'expo-sharing';
import { Platform } from 'react-native';
import logger from './logger';

export interface ExportData {
  exportedAt: string;
  appVersion: string;
  users: {
    id: number;
    name: string;
    email: string | null;
    mobile: string | null;
  }[];
  transactions: {
    id: number;
    payerId: number | null;
    payerName: string;
    receiverId: number | null;
    receiverName: string;
    amount: number;
    description: string | null;
    category: string | null;
    type: string;
    settled: number;
    createdAt: string;
  }[];
  summary: {
    totalUsers: number;
    totalTransactions: number;
    pendingDues: number;
    settledDues: number;
  };
}

/**
 * Export all app data to a JSON file
 * @param shouldShare - If true, opens share dialog. If false, just saves.
 * @returns Object with success status and file path/name
 */
export const exportAllData = async (
  shouldShare: boolean = true,
): Promise<{ success: boolean; filePath?: string; fileName?: string }> => {
  try {
    // Fetch all active users
    const users = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.isDeleted, 0));

    // Create a user lookup map
    const userMap = new Map<number, string>();
    users.forEach((u) => userMap.set(u.id, u.name));

    // Fetch all transactions
    const transactions = await db.select().from(transactionsTable);

    // Calculate summary
    const pendingDues = transactions.filter(
      (t) => t.type === 'due' && t.settled === 0,
    ).length;
    const settledDues = transactions.filter(
      (t) => t.type === 'due' && t.settled === 1,
    ).length;

    const exportData: ExportData = {
      exportedAt: new Date().toISOString(),
      appVersion: '1.0.0',
      users: users.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        mobile: u.mobile,
      })),
      transactions: transactions.map((t) => ({
        id: t.id,
        payerId: t.payer,
        payerName: t.payer ? userMap.get(t.payer) || 'Unknown' : 'Unknown',
        receiverId: t.receiver,
        receiverName: t.receiver
          ? userMap.get(t.receiver) || 'Unknown'
          : 'Unknown',
        amount: t.amount,
        description: t.description,
        category: t.category,
        type: t.type,
        settled: t.settled,
        createdAt: t.createdAt,
      })),
      summary: {
        totalUsers: users.length,
        totalTransactions: transactions.length,
        pendingDues,
        settledDues,
      },
    };

    // Generate filename with date and time for uniqueness
    const now = new Date();
    const dateStr = now.toISOString().split('T')[0];
    const timeStr = now.toTimeString().split(' ')[0].replace(/:/g, '-');
    const filename = `dues_backup_${dateStr}_${timeStr}.json`;

    // Create file in document directory using new API
    // Note: create() and write() are synchronous in the new API
    const file = new File(Paths.document, filename);

    logger.info('Creating export file:', filename);

    // Create and write to file (synchronous methods)
    file.create({ overwrite: true });
    file.write(JSON.stringify(exportData, null, 2));

    // Verify file exists
    if (!file.exists) {
      logger.error('File was not created');
      return { success: false };
    }

    logger.info('File created successfully at:', file.uri);

    if (shouldShare) {
      if (await isAvailableAsync()) {
        await shareAsync(file.uri, {
          mimeType: 'application/json',
          dialogTitle: 'Export Dues Data',
          UTI: 'public.json',
        });
      }
    }

    return { success: true, filePath: file.uri, fileName: filename };
  } catch (error) {
    logger.error('Error exporting data:', error);
    return { success: false };
  }
};

/**
 * Generate a CSV export of transactions
 * @param shouldShare - If true, opens share dialog. If false, just saves.
 * @returns Object with success status and file path/name
 */
export const exportTransactionsCSV = async (
  shouldShare: boolean = true,
): Promise<{ success: boolean; filePath?: string; fileName?: string }> => {
  try {
    // Fetch all active users
    const users = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.isDeleted, 0));

    const userMap = new Map<number, string>();
    users.forEach((u) => userMap.set(u.id, u.name));

    // Fetch all transactions
    const transactions = await db.select().from(transactionsTable);

    // Create CSV content
    const headers = [
      'ID',
      'Payer',
      'Receiver',
      'Amount',
      'Description',
      'Category',
      'Type',
      'Status',
      'Date',
    ];
    const rows = transactions.map((t) => [
      t.id.toString(),
      t.payer ? userMap.get(t.payer) || 'Unknown' : 'Unknown',
      t.receiver ? userMap.get(t.receiver) || 'Unknown' : 'Unknown',
      (t.amount / 100).toFixed(2),
      `"${(t.description || '').replace(/"/g, '""')}"`,
      t.category || '',
      t.type,
      t.settled ? 'Settled' : 'Pending',
      t.createdAt,
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map((r) => r.join(',')),
    ].join('\n');

    // Generate filename with date and time
    const now = new Date();
    const dateStr = now.toISOString().split('T')[0];
    const timeStr = now.toTimeString().split(' ')[0].replace(/:/g, '-');
    const filename = `dues_transactions_${dateStr}_${timeStr}.csv`;

    // Create file in document directory using new API
    const file = new File(Paths.document, filename);

    logger.info('Creating CSV file:', filename);

    // Create and write to file (synchronous methods)
    file.create({ overwrite: true });
    file.write(csvContent);

    // Verify file exists
    if (!file.exists) {
      logger.error('CSV file was not created');
      return { success: false };
    }

    logger.info('CSV file created successfully at:', file.uri);

    if (shouldShare) {
      if (await isAvailableAsync()) {
        await shareAsync(file.uri, {
          mimeType: 'text/csv',
          dialogTitle: 'Export Transactions',
          UTI: 'public.comma-separated-values-text',
        });
      }
    }

    return { success: true, filePath: file.uri, fileName: filename };
  } catch (error) {
    logger.error('Error exporting CSV:', error);
    return { success: false };
  }
};

/**
 * Save a file to the device's storage
 * On Android: Uses Directory.pickDirectoryAsync() to let user pick a folder
 * On iOS: Uses shareAsync which allows "Save to Files"
 */
export const saveToDevice = async (
  filePath: string,
  fileName: string,
  mimeType: string,
): Promise<{ success: boolean; error?: string }> => {
  try {
    if (Platform.OS === 'android') {
      try {
        // Use the new Expo FileSystem API to pick a directory
        const selectedDirectory = await Directory.pickDirectoryAsync();

        if (selectedDirectory) {
          // Read the source file content
          const sourceFile = new File(filePath);
          const content = sourceFile.textSync();

          // Create a new file in the selected directory
          const destinationFile = selectedDirectory.createFile(
            fileName,
            mimeType,
          );
          destinationFile.write(content);

          logger.info('File saved to:', destinationFile.uri);
          return { success: true };
        }
        return { success: false, error: 'No directory selected' };
      } catch (e) {
        logger.error('Error with directory picker:', e);
        // Fallback to shareAsync if directory picker fails
      }

      // Fallback for Android if directory picker fails (users often have "Save to..." in share sheet)
      if (await isAvailableAsync()) {
        await shareAsync(filePath, {
          mimeType,
          dialogTitle: `Save ${fileName}`,
          UTI:
            mimeType === 'text/csv'
              ? 'public.comma-separated-values-text'
              : 'public.json',
        });
        return { success: true };
      }
      return { success: false, error: 'Sharing not available' };
    } else {
      // iOS - use shareAsync which provides "Save to Files" option
      if (await isAvailableAsync()) {
        await shareAsync(filePath, {
          mimeType,
          dialogTitle: `Save ${fileName}`,
          UTI:
            mimeType === 'text/csv'
              ? 'public.comma-separated-values-text'
              : 'public.json',
        });
        return { success: true };
      }
      return { success: false, error: 'Sharing not available' };
    }
  } catch (error) {
    logger.error('Error in saveToDevice:', error);
    return { success: false, error: 'Unknown component error' };
  }
};
