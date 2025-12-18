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
