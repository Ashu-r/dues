export type CategoryId =
  | 'general'
  | 'food'
  | 'transport'
  | 'entertainment'
  | 'shopping'
  | 'bills'
  | 'travel'
  | 'health'
  | 'education';

export interface Category {
  id: CategoryId;
  label: string;
  icon: string; // Using emojis for now as they are simplest to implement and cross-platform
}

export const CATEGORIES: Category[] = [
  { id: 'general', label: 'General', icon: '📝' },
  { id: 'food', label: 'Food', icon: '🍔' },
  { id: 'transport', label: 'Transport', icon: '🚗' },
  { id: 'entertainment', label: 'Fun', icon: '🎬' },
  { id: 'shopping', label: 'Shopping', icon: '🛍️' },
  { id: 'bills', label: 'Bills', icon: '🧾' },
  { id: 'travel', label: 'Travel', icon: '✈️' },
  { id: 'health', label: 'Health', icon: '💊' },
  { id: 'education', label: 'Education', icon: '📚' },
];

export const getCategory = (id: string): Category => {
  return (
    CATEGORIES.find((c) => c.id === id) ||
    CATEGORIES.find((c) => c.id === 'general')!
  );
};
