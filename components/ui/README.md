# UI Components Documentation

This document describes the reusable UI components that have been extracted from the application.

## Components Overview

### 1. Button (`components/ui/Button.tsx`)

A versatile button component with multiple variants and sizes.

**Props:**

- `title: string` - Button text
- `variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'warning'` - Button style variant
- `size?: 'small' | 'medium' | 'large'` - Button size
- `fullWidth?: boolean` - Whether button takes full width
- All standard `PressableProps`

**Usage:**

```tsx
<Button title="Add Due" variant="primary" fullWidth onPress={handleAddDue} />
```

### 2. Card (`components/ui/Card.tsx`)

A container component with consistent styling for content grouping.

**Props:**

- `children: React.ReactNode` - Card content
- `padding?: 'none' | 'small' | 'medium' | 'large'` - Internal padding
- `margin?: 'none' | 'small' | 'medium' | 'large'` - External margin
- `shadow?: boolean` - Whether to show shadow

**Usage:**

```tsx
<Card>
  <Text>Card content</Text>
</Card>
```

### 3. ListItem (`components/ui/ListItem.tsx`)

A standardized list item component for consistent list layouts.

**Props:**

- `title: string` - Main text
- `subtitle?: string` - Secondary text
- `rightElement?: React.ReactNode` - Content on the right side
- `leftElement?: React.ReactNode` - Content on the left side
- `showChevron?: boolean` - Whether to show chevron indicator
- All standard `PressableProps`

**Usage:**

```tsx
<ListItem
  title="User Name"
  subtitle="user@example.com"
  showChevron
  onPress={() => navigateToUser()}
/>
```

### 4. LoadingState (`components/ui/LoadingState.tsx`)

A consistent loading indicator component.

**Props:**

- `message?: string` - Loading message (default: "Loading...")
- `size?: 'small' | 'medium' | 'large'` - Component size

**Usage:**

```tsx
<LoadingState message="Loading user details..." size="large" />
```

### 5. EmptyState (`components/ui/EmptyState.tsx`)

A component to display when no data is available.

**Props:**

- `title?: string` - Main heading
- `message?: string` - Descriptive message
- `icon?: React.ReactNode` - Optional icon
- `action?: React.ReactNode` - Optional action button

**Usage:**

```tsx
<EmptyState
  title="No users yet"
  message="Add your first user to start tracking dues"
/>
```

### 6. BalanceDisplay (`components/ui/BalanceDisplay.tsx`)

A specialized component for displaying monetary amounts with proper formatting.

**Props:**

- `amount: number` - The amount to display
- `label: string` - Descriptive label
- `isPositive?: boolean` - Whether amount is positive (affects color)
- `showCurrency?: boolean` - Whether to show currency symbol
- `currency?: string` - Currency symbol (default: ₹)
- `size?: 'small' | 'medium' | 'large'` - Text size

**Usage:**

```tsx
<BalanceDisplay amount={1500} label="You owe:" isPositive={false} />
```

### 7. DueItem (`components/ui/DueItem.tsx`)

A specialized component for displaying individual due/transaction items.

**Props:**

- `due: Transaction` - Transaction object
- `currentUserId: number` - Current user's ID
- `otherUserName: string` - Other user's name
- `onPress?: () => void` - Optional press handler

**Usage:**

```tsx
<DueItem
  due={transaction}
  currentUserId={currentUserId}
  otherUserName="John Doe"
/>
```

### 10. TransactionList (`components/ui/TransactionList.tsx`)

A component that displays a scrollable list of transactions using [`TransactionListItem`](./TransactionListItem.tsx).

**Props:**

- `transactions: Transaction[]` – Array of transaction objects to display.

**Usage:**

```tsx
<TransactionList transactions={transactions} />
```

### 11. TransactionListItem (`components/ui/TransactionListItem.tsx`)

Displays a single transaction's details in a list row.

**Props:**

- `transaction: Transaction` – The transaction object to display.

**Usage:**

```tsx
<TransactionListItem transaction={transaction} />
```

### 12. SearchBar (`components/ui/SearchBar.tsx`)

A controlled search input for filtering transactions.

**Props:**

- `value: string` – Current search value.
- `onChange: (value: string) => void` – Callback when the input changes.
- `placeholder?: string` – Optional placeholder text.

**Usage:**

```tsx
<SearchBar value={search} onChange={setSearch} placeholder="Search..." />
```

### 13. DateFilter (`components/ui/DateFilter.tsx`)

A UI for selecting a start and end date to filter transactions.

**Props:**

- `startDate: Date | null` – Selected start date.
- `endDate: Date | null` – Selected end date.
- `onStartDateChange: () => void` – Callback to change start date.
- `onEndDateChange: () => void` – Callback to change end date.

**Usage:**

```tsx
<DateFilter
  startDate={startDate}
  endDate={endDate}
  onStartDateChange={handleStart}
  onEndDateChange={handleEnd}
/>
```

---

### 14. FormContainer (`components/ui/FormContainer.tsx`)

A reusable container component that provides keyboard-aware scrolling for forms. Automatically scrolls to focused inputs and handles keyboard avoidance on both iOS and Android.

**Props:**

- `children: React.ReactNode` - Form content
- `bottomPadding?: number` - Additional padding at bottom (default: 32)
- `extraScrollHeight?: number` - Extra scroll height above keyboard (default: 80 on Android, 120 on iOS)
- `contentContainerStyle?: StyleProp<ViewStyle>` - Custom content container style
- `style?: StyleProp<ViewStyle>` - Custom style for the scroll view

**Usage:**

```tsx
<FormContainer>
  <InputController
    label="Email"
    name="email"
    control={control}
    returnKeyType="next"
  />
  <InputController
    label="Password"
    name="password"
    control={control}
    returnKeyType="done"
  />
  <Button title="Submit" variant="primary" onPress={handleSubmit} />
</FormContainer>
```

**Best Practices:**

- Use `returnKeyType="next"` on inputs to show "Next" on keyboard
- Use `returnKeyType="done"` on the last input to show "Done"
- Use `onSubmitEditing` to chain focus between inputs

---

## All Transactions Section

The "All Transactions" section provides a searchable and filterable list of all transactions. It combines the `SearchBar`, `DateFilter`, and `TransactionList` components to allow users to quickly find and review transactions by keyword or date range.

**Typical usage:**

```tsx
<SearchBar value={search} onChange={setSearch} />
<DateFilter
  startDate={startDate}
  endDate={endDate}
  onStartDateChange={handleStart}
  onEndDateChange={handleEnd}
/>
<TransactionList transactions={filteredTransactions} />
```

### 8. FloatingButton (`components/ui/FloatingButton.tsx`)

A floating action button component (existing component).

### 9. InputController (`components/ui/controllers/InputController.tsx`)

A form input component integrated with react-hook-form (existing component).

## Benefits of Component Extraction

1. **Consistency**: All buttons, cards, and list items now have consistent styling
2. **Reusability**: Components can be reused across different screens
3. **Maintainability**: Styling changes only need to be made in one place
4. **Type Safety**: All components are fully typed with TypeScript
5. **Flexibility**: Props allow customization while maintaining consistency

## Import Usage

All components can be imported from the main index file:

```tsx
import {
  Button,
  Card,
  ListItem,
  LoadingState,
  EmptyState,
  BalanceDisplay,
  DueItem,
  FloatingButton,
  InputController,
} from '@/components/ui';
```

## Refactored Screens

The following screens have been refactored to use these components:

1. **Details Screen** (`app/details/[id].tsx`):
   - Uses `Card` for content sections
   - Uses `Button` for action buttons
   - Uses `LoadingState` for loading screens
   - Uses `DueItem` for transaction display
   - Uses `BalanceDisplay` for monetary amounts

2. **Home Screen** (`app/(tabs)/index.tsx`):
   - Uses `ListItem` for user list
   - Uses `EmptyState` for empty user list
   - Uses `FloatingButton` for add action

3. **Add Screen** (`app/add/index.tsx`):
   - Uses `Button` instead of native Button component
   - Uses existing `InputController`

This refactoring significantly improves code maintainability and provides a solid foundation for future UI development.
