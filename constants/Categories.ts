export interface Category {
  key: string;
  label: string;
  icon: string;
  color: string;
}

export const CATEGORIES: Category[] = [
  { key: 'food', label: 'Food', icon: 'fast-food-outline', color: '#F59E0B' },
  {
    key: 'transport',
    label: 'Transport',
    icon: 'car-outline',
    color: '#3B82F6',
  },
  {
    key: 'entertainment',
    label: 'Entertainment',
    icon: 'film-outline',
    color: '#A855F7',
  },
  {
    key: 'shopping',
    label: 'Shopping',
    icon: 'cart-outline',
    color: '#EC4899',
  },
  { key: 'bills', label: 'Bills', icon: 'receipt-outline', color: '#EF4444' },
  { key: 'health', label: 'Health', icon: 'medkit-outline', color: '#10B981' },
  {
    key: 'travel',
    label: 'Travel',
    icon: 'airplane-outline',
    color: '#06B6D4',
  },
  {
    key: 'other',
    label: 'Other',
    icon: 'ellipsis-horizontal-outline',
    color: '#6B7280',
  },
];

export const getCategory = (
  key: string | null | undefined,
): Category | undefined => CATEGORIES.find((c) => c.key === key);
