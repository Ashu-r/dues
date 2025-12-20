export function formatTransactionDate(
  value: string | number | Date,
  locale?: string,
) {
  const d = new Date(value);
  const day = d.getDate();
  const month = d.toLocaleString(locale, { month: 'short' });
  const now = new Date();
  const yearPart =
    d.getFullYear() !== now.getFullYear() ? ` ${d.getFullYear()}` : '';
  const time = d.toLocaleTimeString(locale, {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
  return `${day} ${month}${yearPart}, ${time}`;
}

/**
 * Formats a date in short format (e.g., "25 Dec")
 * Used for filter chips and compact date displays.
 */
export function formatDateShort(date: Date | null, locale?: string): string {
  if (!date) return 'Select';
  return date.toLocaleDateString(locale, {
    day: 'numeric',
    month: 'short',
  });
}
