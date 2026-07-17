import {
  buildTransactionsCsv,
  CSV_HEADERS,
  CsvTransactionRow,
  escapeCsvField,
} from './csv';

describe('escapeCsvField', () => {
  it('leaves plain text unchanged', () => {
    expect(escapeCsvField('groceries')).toBe('groceries');
  });

  it('quotes a field containing a comma', () => {
    expect(escapeCsvField('a,b')).toBe('"a,b"');
  });

  it('doubles internal double-quotes and quotes the field', () => {
    expect(escapeCsvField('He said "hi"')).toBe('"He said ""hi"""');
  });

  it('quotes a field containing a newline', () => {
    expect(escapeCsvField('line1\nline2')).toBe('"line1\nline2"');
  });

  it('leaves an empty string unchanged', () => {
    expect(escapeCsvField('')).toBe('');
  });

  it('quotes a name containing a comma (regression: bug fix)', () => {
    // Previously only `description` was escaped, so a name like this would
    // silently split into an extra CSV column.
    expect(escapeCsvField('Smith, Jr.')).toBe('"Smith, Jr."');
  });
});

describe('buildTransactionsCsv', () => {
  const baseRow: CsvTransactionRow = {
    id: 1,
    payerName: 'Alice',
    receiverName: 'Bob',
    amount: 1050,
    description: 'Lunch',
    category: 'Food',
    type: 'due',
    settled: 0,
    createdAt: '2026-01-01T00:00:00.000Z',
  };

  it('produces the correct header row', () => {
    const csv = buildTransactionsCsv([]);
    const [headerLine] = csv.split('\n');
    expect(headerLine).toBe(CSV_HEADERS.join(','));
  });

  it('produces a data row with the correct column count', () => {
    const csv = buildTransactionsCsv([baseRow]);
    const [, dataLine] = csv.split('\n');
    expect(dataLine.split(',')).toHaveLength(CSV_HEADERS.length);
  });

  it('formats amount in cents as a decimal string', () => {
    const csv = buildTransactionsCsv([baseRow]);
    const [, dataLine] = csv.split('\n');
    expect(dataLine.split(',')[3]).toBe('10.50');
  });

  it('formats settled=1 as Settled and settled=0 as Pending', () => {
    const settledRow = { ...baseRow, settled: 1 };
    const pendingRow = { ...baseRow, settled: 0 };
    const csv = buildTransactionsCsv([settledRow, pendingRow]);
    const [, settledLine, pendingLine] = csv.split('\n');
    expect(settledLine.split(',')[7]).toBe('Settled');
    expect(pendingLine.split(',')[7]).toBe('Pending');
  });

  it('quotes a payerName containing a comma so the row keeps the right column count', () => {
    const row = { ...baseRow, payerName: 'Smith, Jr.' };
    const csv = buildTransactionsCsv([row]);
    const [, dataLine] = csv.split('\n');
    expect(dataLine).toBe(
      [
        '1',
        '"Smith, Jr."',
        'Bob',
        '10.50',
        'Lunch',
        'Food',
        'due',
        'Pending',
        '2026-01-01T00:00:00.000Z',
      ].join(','),
    );
  });
});
