export interface CsvTransactionRow {
  id: number;
  payerName: string;
  receiverName: string;
  amount: number; // cents
  description: string | null;
  category: string | null;
  type: string;
  settled: number;
  createdAt: string;
}

export const CSV_HEADERS = [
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

/**
 * Escapes a single CSV field per the standard CSV rule: wrap in double quotes
 * and double up any internal double quotes, but only when the field contains
 * a comma, a double quote, or a newline. Plain fields are left untouched to
 * keep the output readable.
 */
export const escapeCsvField = (value: string): string => {
  if (/[",\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
};

/**
 * Builds the full CSV string for a list of transactions: header row followed
 * by one row per transaction. Every user-controlled text field is passed
 * through escapeCsvField so commas/quotes/newlines in names, descriptions,
 * or categories can't corrupt the CSV structure.
 */
export const buildTransactionsCsv = (rows: CsvTransactionRow[]): string => {
  const lines = rows.map((t) =>
    [
      t.id.toString(),
      escapeCsvField(t.payerName),
      escapeCsvField(t.receiverName),
      (t.amount / 100).toFixed(2),
      escapeCsvField(t.description || ''),
      escapeCsvField(t.category || ''),
      t.type,
      t.settled ? 'Settled' : 'Pending',
      t.createdAt,
    ].join(','),
  );

  return [CSV_HEADERS.join(','), ...lines].join('\n');
};
