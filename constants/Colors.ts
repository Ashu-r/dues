const tintColorLight = '#2f95dc';
const tintColorDark = '#fff';

export default {
  light: {
    text: '#000',
    background: '#fff',
    tint: tintColorLight,
    tabIconDefault: '#ccc',
    tabIconSelected: tintColorLight,
    headerBackground: '#1976D2',
    headerTint: '#fff',
    // List item colors
    listItemBackground: '#fff',
    listItemBorder: '#e5e7eb',
    listItemText: '#111827',
    listItemSubtext: '#6b7280',
    listItemChevron: '#9ca3af',
    listItemRipple: 'rgba(0, 0, 0, 0.08)',
    // Background colors
    screenBackground: '#f9fafb',
    // Due item specific colors
    dueItemBorder: '#e5e7eb',
    dueItemDescription: '#6b7280',
    dueItemDate: '#9ca3af',
    statusSettled: '#059669',
    statusPending: '#d97706',
  },
  dark: {
    text: '#fff',
    background: '#000',
    tint: tintColorDark,
    tabIconDefault: '#ccc',
    tabIconSelected: tintColorDark,
    headerBackground: '#0D47A1', // Darker blue for dark mode
    headerTint: '#fff',
    // List item colors
    listItemBackground: '#1f2937',
    listItemBorder: '#374151',
    listItemText: '#f9fafb',
    listItemSubtext: '#d1d5db',
    listItemChevron: '#9ca3af',
    listItemRipple: 'rgba(255, 255, 255, 0.1)',
    // Background colors
    screenBackground: '#111827',
    // Due item specific colors
    dueItemBorder: '#374151',
    dueItemDescription: '#d1d5db',
    dueItemDate: '#9ca3af',
    statusSettled: '#10b981',
    statusPending: '#f59e0b',
  },
};
