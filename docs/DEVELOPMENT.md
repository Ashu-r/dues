# Development Guide

Complete guide for setting up and working on the Dues project.

## 🔧 Environment Setup

### Prerequisites

| Tool | Version | Purpose |
|------|---------|---------|
| Node.js | 18+ (20.x recommended) | JavaScript runtime |
| npm | 9+ | Package manager |
| Android Studio | Latest | Android development & emulator |
| VS Code | Latest | Recommended IDE |

### Initial Setup

```bash
# 1. Clone the repository
git clone https://github.com/Ashu-r/dues.git
cd dues

# 2. Install dependencies
npm install

# 3. Start development server
npm start

# 4. Run on Android (separate terminal)
npm run android
```

### VS Code Extensions (Recommended)

- ES7+ React/Redux/React-Native snippets
- Prettier - Code formatter
- ESLint
- GitLens
- React Native Tools
- Tailwind CSS IntelliSense

## 📁 Project Architecture

### Directory Structure

```
dues/
├── app/                    # Expo Router screens
│   ├── (drawer)/          # Drawer navigation wrapper
│   │   ├── (tabs)/        # Main tab screens
│   │   │   ├── index.tsx  # Home (People list)
│   │   │   └── transactions.tsx
│   │   └── settings/      # Settings screen
│   ├── add/               # Add user/transaction
│   ├── details/           # User details & history
│   └── _layout.tsx        # Root layout (fonts, themes, DB)
├── components/
│   ├── ui/               # Reusable UI components
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   ├── DueForm.tsx
│   │   ├── Typography.tsx
│   │   └── ...
│   ├── settings/         # Settings-specific components
│   └── *.tsx             # Shared components
├── db/
│   └── schema.ts         # Drizzle ORM schema
├── drizzle/
│   ├── db.ts            # Database connection
│   └── migrations/      # Auto-generated migrations
├── utils/
│   ├── data/            # Data access layer
│   │   ├── user.ts      # User CRUD & queries
│   │   └── dues.ts      # Transaction CRUD & queries
│   └── *.ts             # Other utilities
├── constants/
│   └── Colors.ts        # Theme colors
└── assets/              # Images, fonts
```

### Key Patterns

#### UI Components
Always use existing UI components from `@/components/ui`:

```tsx
// ✅ Correct
import { Button, Card, ListItem } from '@/components/ui';
import { TextPrimary, TextSecondary } from '@/components/ui/Typography';

// ❌ Wrong
import { Text, Pressable, View } from 'react-native';
```

#### Data Access
Use the data layer in `utils/data/`:

```tsx
import { addUser, getUser, getAllUsersWithBalance } from '@/utils/data/user';
import { addDue, getDuesBetweenUsers, getNetBalance } from '@/utils/data/dues';
```

## 🔄 Development Workflow

### Branch Strategy

```
main              # Production-ready code
├── dev           # Integration branch
├── feature/*     # New features
└── fix/*         # Bug fixes
```

### Commit Workflow

1. Create a feature branch
   ```bash
   git checkout -b feature/your-feature
   ```

2. Make atomic commits with conventional messages
   ```bash
   git commit -m "feat(transactions): add category filter"
   git commit -m "fix(ui): resolve dark mode text color"
   ```

3. Run checks before pushing
   ```bash
   npm run lint
   npm run pretty
   npm test
   ```

4. Push and create PR
   ```bash
   git push origin feature/your-feature
   ```

## 📦 Available Scripts

### Development

| Command | Description |
|---------|-------------|
| `npm start` | Start Expo development server |
| `npm run android` | Run on Android emulator/device |
| `npm run ios` | Run on iOS simulator (macOS only) |
| `npm run web` | Run in web browser |

### Code Quality

| Command | Description |
|---------|-------------|
| `npm run lint` | Run ESLint |
| `npm run lint:fix` | Fix ESLint issues |
| `npm run pretty` | Format with Prettier |
| `npm run type-check` | TypeScript type checking |
| `npm test` | Run tests (watch mode) |
| `npm run test:ci` | Run tests with coverage |

### Database

| Command | Description |
|---------|-------------|
| `npm run db:generate` | Generate migrations after schema change |
| `npm run db:studio` | Open Drizzle Studio GUI |

### Build

| Command | Description |
|---------|-------------|
| `eas build --platform android` | Build Android APK/AAB |
| `eas build --platform android --profile preview` | Build preview APK |

## 🗄️ Database

### Schema Location
`db/schema.ts`

### Current Schema

```typescript
// Users
usersTable {
  id: int (PK, auto-increment)
  name: text (required)
  email: text (unique, optional)
  mobile: text (optional)
  isDeleted: int (0 or 1, soft delete)
}

// Transactions
transactionsTable {
  id: int (PK, auto-increment)
  payer: int (FK → users.id)
  receiver: int (FK → users.id)
  amount: int (in smallest currency unit)
  description: text (optional)
  category: text (default: 'general')
  type: text (default: 'due')
  createdAt: text (ISO timestamp)
  settled: int (0 or 1)
}
```

### Making Schema Changes

1. Edit `db/schema.ts`
2. Generate migration:
   ```bash
   npm run db:generate
   ```
3. Migrations auto-run on app startup via `app/_layout.tsx`

## 🎨 Styling Guidelines

### NativeWind (Tailwind CSS)

```tsx
// Use className for styling
<View className="flex-1 bg-white dark:bg-gray-900 p-4">
  <TextPrimary className="text-lg font-bold">Title</TextPrimary>
</View>
```

### Theme Colors
Use colors from `useThemeColors()`:

```tsx
const colors = useThemeColors();

<View style={{ backgroundColor: colors.screenBackground }}>
  <Text style={{ color: colors.textPrimary }}>Hello</Text>
</View>
```

### Typography Components

| Component | Usage |
|-----------|-------|
| `TextPrimary` | Main content text |
| `TextSecondary` | Descriptions, subtitles |
| `TextMuted` | Disabled/subtle text |
| `TextLink` | Clickable links |
| `H1` | Large headings |
| `H2` | Section headings |

## 🧪 Testing

### Running Tests

```bash
npm test              # Watch mode
npm run test:ci       # Single run with coverage
```

### Test Location
Place tests in `__tests__/` folders alongside the code:

```
utils/data/
├── dues.ts
├── dues.test.ts
├── user.ts
└── user.test.ts
```

## 🐛 Debugging

### React Native Debugger
Press `j` in the terminal to open debugger.

### Expo Dev Tools
Press `?` in terminal to see all options.

### Common Issues

| Issue | Solution |
|-------|----------|
| Metro bundler crash | `npm run clean` then restart |
| Dependencies issue | `npm run reset` |
| Type errors | `npm run type-check` |

## 📝 Code Standards

### TypeScript
- Strict mode enabled
- No `any` types
- Define interfaces for all props and data

### Components
- Functional components only
- Named exports (not default)
- Keep components small and focused

### Comments
- Minimal comments
- Only for complex/non-obvious logic
- Code should be self-documenting

---

*For deployment instructions, see [DEPLOYMENT.md](DEPLOYMENT.md)*
