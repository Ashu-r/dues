# CLAUDE.md

Guidance for Claude Code (and other AI coding agents) working in this repository.

## Project Overview

**openSplit** (package name `dues`) is a privacy-focused React Native/Expo app for
tracking dues, credits, and debits between people. All data is stored locally on-device
via SQLite — there is no backend or sync layer.

- **Target platform:** Android primary (fully supported). iOS and Web are not actively
  tested — see `README.md` for current platform support status.

## Tech Stack

| Category | Technology |
|----------|------------|
| Framework | React Native with Expo (see `package.json` for exact SDK version) |
| Language | TypeScript (strict mode) |
| Routing | Expo Router (file-based) |
| Styling | NativeWind (Tailwind CSS for React Native) |
| Database | SQLite via Drizzle ORM |
| Forms | React Hook Form |
| Testing | Jest + React Native Testing Library |

Don't hardcode version numbers when describing the stack — `package.json` is the source
of truth and changes independently of this file.

## Coding Standards

- TypeScript strict mode. No `any` — use explicit types/interfaces.
- Functional components and hooks only.
- Named exports, not default exports.
- Prettier + ESLint must pass before committing (`npm run pretty`, `npm run lint`).
- Keep functions and components small and focused. Extract repeated JSX (2+ occurrences)
  into a reusable component.

## UI Conventions

**Always use existing UI components from `@/components/ui` instead of raw React Native
primitives** — e.g. `Button` instead of `Pressable`, `Card` instead of a styled `View`,
`ListItem` instead of a custom `Pressable` row.

- **Never use raw `Text` from `react-native`.** Use the typography components from
  `@/components/ui/Typography` (`TextPrimary`, `TextSecondary`, `TextMuted`, `TextLink`,
  `H1`, `H2`) for theming consistency. For one-off custom colors, use `Text` from
  `@/components/Themed` and override `style={{ color: ... }}`.
- **Import pattern:** `import { Button, Card, ListItem } from '@/components/ui';`
- **The current component list lives in `components/ui/index.ts` — check it rather than
  relying on a hand-maintained list here**, since new components get added and this file
  won't always be updated in the same PR.
- If a UI pattern repeats 2+ times across screens, extract it into a new component in
  `components/ui/` and export it from `components/ui/index.ts`.

## Data Access

Use the data layer in `utils/data/` (e.g. `utils/data/user.ts`, `utils/data/dues.ts`) —
don't write raw Drizzle queries directly in screens/components.

## Database Workflow

1. Edit `db/schema.ts`.
2. Run `npm run db:generate` to create a migration in `drizzle/`.
3. Migrations run automatically on app startup via `app/_layout.tsx` — no manual step
   needed beyond generating them.

## Package Manager

**npm is canonical.** Use `npm install` / `npm ci`. There is no pnpm or yarn lockfile in
this repo — if you see one, it's stale and should be removed, not used.

## Environment

`package.json` pins Node via `volta` (check the `volta.node` field for the exact
version) to match what CI (`.github/workflows/ci.yml`) uses. If your local Node version
differs, prefer the pinned version for reproducibility.

## Git Workflow

- Branch naming: `feature/<name>`, `fix/<name>`, `chore/<name>` off `dev` (the
  integration branch — not `master`).
- Commits use [Conventional Commits](https://www.conventionalcommits.org/):
  `feat:`, `fix:`, `docs:`, `style:`, `refactor:`, `test:`, `chore:`.

## Testing

- Write Jest tests for new features and bug fixes.
- Place tests in `__tests__/` folders alongside the code under test (e.g.
  `utils/data/dues.ts` → `utils/data/dues.test.ts`).

## Comments

- Minimal comments. Only add one when the *why* isn't obvious from the code itself (a
  workaround, a non-obvious constraint) — not to restate what the code does.

## File & Folder Guidelines

- UI components: `components/` (screen-specific) and `components/ui/` (reusable).
- Screens: `app/` (Expo Router file-based routing).
- Utilities: `utils/`.
- Database schema/migrations: `db/` and `drizzle/`.
- Don't edit `android/` unless working on native code.

## Security & Privacy

- Never commit secrets or store sensitive data in plain text.
- All user data stays local to the device — don't introduce network calls or analytics
  without an explicit product decision to do so.

## Docs

- If you're working on an item tracked in `docs/TODO.md`, update it as part of the same
  change.