# CLAUDE.md + Repo Hygiene Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Establish a single canonical `CLAUDE.md`, remove duplicate/stale AI-instruction files and an orphaned lockfile, and fix broken documentation links/content across the repo.

**Architecture:** This is a documentation and repo-hygiene change set — no application code, no runtime behavior change. Each task creates, deletes, or edits specific Markdown/config files. "Tests" are grep-based verification of file existence and absence of dangling references, plus the existing `npm run lint` / `npm run type-check` as a smoke check that nothing else broke.

**Tech Stack:** N/A (Markdown files only). Repo tooling: npm, ESLint, TypeScript (for the final smoke check only).

## Global Constraints

- Working branch: `chore/claude-md-repo-hygiene` (already checked out, branched from `dev`).
- npm is the canonical package manager for this repo (confirmed: `package-lock.json` last updated 2026-01-26, the most recent commit in the repo; CI and README both use `npm`).
- Do not touch: dependency versions, git branches other than the current one, `ROADMAP.md` backlog/priority content (only the dead link at the bottom), `docs/TODO.md` backlog items other than the Categories entry.
- Every deleted/renamed file must have zero remaining references anywhere in the repo (excluding `node_modules/`, `.git/`) by the end of the plan — verified in Task 8.
- Source spec: `docs/superpowers/specs/2026-07-16-claude-md-repo-hygiene-design.md`.

---

### Task 1: Create CLAUDE.md

**Files:**
- Create: `CLAUDE.md`

**Interfaces:**
- Produces: `CLAUDE.md` at repo root — referenced by `docs/README.md` in Task 2.

- [ ] **Step 1: Verify CLAUDE.md does not already exist**

Run: `test -f CLAUDE.md && echo EXISTS || echo MISSING`
Expected: `MISSING`

- [ ] **Step 2: Create CLAUDE.md with full content**

Create `CLAUDE.md`:

```markdown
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
```

- [ ] **Step 3: Verify the file was created with expected content**

Run: `grep -c "^## " CLAUDE.md`
Expected: `13` (13 level-2 headings)

- [ ] **Step 4: Commit**

```bash
git add CLAUDE.md
git commit -m "docs: add CLAUDE.md as canonical AI-agent instructions"
```

---

### Task 2: Remove duplicate AI-instruction files and repoint references

**Files:**
- Delete: `GEMINI.md`
- Delete: `.vscode/copilot-instructions.md`
- Modify: `docs/README.md:24`

**Interfaces:**
- Consumes: `CLAUDE.md` from Task 1 (must exist before this task repoints references to it).
- Produces: no remaining references to `GEMINI.md` or `copilot-instructions.md` outside this plan/spec's own docs.

- [ ] **Step 1: Confirm current references to the files being deleted**

Run: `grep -rln "GEMINI.md\|copilot-instructions" --include="*.md" --include="*.json" . | grep -v node_modules`
Expected:
```
./docs/README.md
./docs/superpowers/plans/2026-07-16-claude-md-repo-hygiene.md
./docs/superpowers/specs/2026-07-16-claude-md-repo-hygiene-design.md
```
(`docs/README.md` is the only real reference to fix; the plan and spec files legitimately discuss the files being removed and are expected to keep mentioning them.)

- [ ] **Step 2: Delete GEMINI.md**

```bash
git rm GEMINI.md
```

- [ ] **Step 3: Delete .vscode/copilot-instructions.md**

```bash
git rm .vscode/copilot-instructions.md
```

- [ ] **Step 4: Update docs/README.md to reference CLAUDE.md instead of GEMINI.md**

In `docs/README.md`, find:

```markdown
| [GEMINI.md](../GEMINI.md) | AI assistant context file |
```

Replace with:

```markdown
| [CLAUDE.md](../CLAUDE.md) | AI assistant context file |
```

- [ ] **Step 5: Verify no remaining references to the deleted files**

Run: `grep -rln "GEMINI.md\|copilot-instructions" --include="*.md" --include="*.json" . | grep -v node_modules | grep -v "docs/superpowers/"`
Expected: no output (empty) — the plan/spec files under `docs/superpowers/` are excluded since they legitimately discuss the removed files.

- [ ] **Step 6: Verify docs/README.md now references CLAUDE.md**

Run: `grep -n "CLAUDE.md" docs/README.md`
Expected: `24:| [CLAUDE.md](../CLAUDE.md) | AI assistant context file |` (line number may differ slightly, content must match)

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "chore: remove duplicate AI-instruction files, superseded by CLAUDE.md"
```

---

### Task 3: Remove orphaned pnpm-lock.yaml

**Files:**
- Delete: `pnpm-lock.yaml`

**Interfaces:**
- Consumes: none.
- Produces: `package-lock.json` remains the sole lockfile.

- [ ] **Step 1: Confirm no tooling references pnpm**

Run: `grep -rln "pnpm" --include="*.json" --include="*.yml" --include="*.yaml" . | grep -v node_modules | grep -v pnpm-lock.yaml`
Expected: no output (no `.npmrc`, no CI workflow, no `package.json` script references pnpm — already confirmed during spec research: CI uses `npm ci`, README uses `npm install`). Note: this check only covers JSON/YAML config files, not this plan's own Markdown, so it won't false-positive on this document.

- [ ] **Step 2: Delete the file**

```bash
git rm pnpm-lock.yaml
```

- [ ] **Step 3: Verify it's gone**

Run: `test -f pnpm-lock.yaml && echo EXISTS || echo MISSING`
Expected: `MISSING`

- [ ] **Step 4: Commit**

```bash
git commit -m "chore: remove orphaned pnpm-lock.yaml, npm is the canonical package manager"
```

---

### Task 4: Create PRIVACY_POLICY.md stub

**Files:**
- Create: `PRIVACY_POLICY.md`

**Interfaces:**
- Produces: `PRIVACY_POLICY.md` at repo root — referenced by `README.md` (already links to it) and `docs/README.md` (already links to it); both links become valid once this file exists.

- [ ] **Step 1: Verify PRIVACY_POLICY.md does not already exist**

Run: `test -f PRIVACY_POLICY.md && echo EXISTS || echo MISSING`
Expected: `MISSING`

- [ ] **Step 2: Create PRIVACY_POLICY.md**

Create `PRIVACY_POLICY.md`:

```markdown
# Privacy Policy

**Status: Draft — needs legal review before being relied on for Play Store compliance
or any other regulatory purpose.** This document describes what the app does today,
based on the codebase; it is not legal advice.

_Last updated: July 2026_

## Data Collection

openSplit (package: `dues`) does not collect, transmit, or store any data outside your
device. Specifically:

- All user, transaction, and category data is stored locally in a SQLite database on
  your device (see `db/schema.ts`).
- The app makes no network requests to any external server or analytics/tracking
  service as of this writing.
- No account, email, or sign-in is required to use the app.

## Data Export

The app includes a manual data export feature (JSON/CSV) that you control — see
Settings. Exported files are written to your device's storage and are not
automatically transmitted anywhere.

## Data Deletion

Deleting the app or clearing its storage removes all locally stored data. Deleting a
user within the app performs a soft delete (the record is marked deleted but retained
for transaction history integrity) rather than an immediate hard delete.

## Third-Party Services

None at this time. If third-party services (crash reporting, analytics, cloud backup,
etc.) are added in the future, this policy must be updated before release to disclose
them.

## Contact

For privacy questions, open an issue at the project's GitHub repository.
```

- [ ] **Step 3: Verify the file exists and has content**

Run: `test -s PRIVACY_POLICY.md && echo OK || echo EMPTY`
Expected: `OK`

- [ ] **Step 4: Commit**

```bash
git add PRIVACY_POLICY.md
git commit -m "docs: add privacy policy stub"
```

---

### Task 5: Fix FEATURE_ANALYSIS.md broken links

**Files:**
- Modify: `README.md:97-104`
- Modify: `CHANGELOG.md:74-79`
- Modify: `ROADMAP.md:118-124`
- Modify: `docs/README.md` (Documentation Index row, Features quick-links section, footer date)

**Interfaces:**
- Consumes: none.
- Produces: zero remaining references to `FEATURE_ANALYSIS.md` anywhere in the repo (verified in Task 8).

- [ ] **Step 1: Confirm current references**

Run: `grep -rln "FEATURE_ANALYSIS" --include="*.md" . | grep -v node_modules`
Expected: `README.md`, `CHANGELOG.md`, `ROADMAP.md`, `docs/README.md`

- [ ] **Step 2: Fix README.md**

In `README.md`, find:

```markdown
| Document | Description |
|----------|-------------|
| [Development Guide](docs/DEVELOPMENT.md) | Setup, workflow, and coding standards |
| [Deployment Guide](docs/DEPLOYMENT.md) | Building and publishing to app stores |
| [Feature Analysis](docs/FEATURE_ANALYSIS.md) | Detailed feature analysis and priorities |
| [Roadmap](ROADMAP.md) | High-level project roadmap |
| [Privacy Policy](PRIVACY_POLICY.md) | App privacy policy |
```

Replace with:

```markdown
| Document | Description |
|----------|-------------|
| [Development Guide](docs/DEVELOPMENT.md) | Setup, workflow, and coding standards |
| [Deployment Guide](docs/DEPLOYMENT.md) | Building and publishing to app stores |
| [Roadmap](ROADMAP.md) | High-level project roadmap |
| [Privacy Policy](PRIVACY_POLICY.md) | App privacy policy |
```

- [ ] **Step 3: Fix CHANGELOG.md**

In `CHANGELOG.md`, find:

```markdown
_For detailed feature planning, see [FEATURE_ANALYSIS.md](FEATURE_ANALYSIS.md)_
_For project roadmap, see [ROADMAP.md](ROADMAP.md)_
```

Replace with:

```markdown
_For project roadmap, see [ROADMAP.md](ROADMAP.md)_
```

- [ ] **Step 4: Fix ROADMAP.md**

In `ROADMAP.md`, find:

```markdown
_This roadmap is a living document. Priorities may shift based on user feedback._

_For detailed feature analysis, see [FEATURE_ANALYSIS.md](FEATURE_ANALYSIS.md)_

_Last Updated: December 2024_
```

Replace with:

```markdown
_This roadmap is a living document. Priorities may shift based on user feedback._

_Last Updated: December 2024_
```

- [ ] **Step 5: Fix docs/README.md — Documentation Index table**

In `docs/README.md`, find:

```markdown
| [DEVELOPMENT.md](DEVELOPMENT.md) | Development setup, workflow, and coding standards |
| [DEPLOYMENT.md](DEPLOYMENT.md) | Building and publishing to app stores |
| [FEATURE_ANALYSIS.md](FEATURE_ANALYSIS.md) | Detailed feature analysis with priorities |
```

Replace with:

```markdown
| [DEVELOPMENT.md](DEVELOPMENT.md) | Development setup, workflow, and coding standards |
| [DEPLOYMENT.md](DEPLOYMENT.md) | Building and publishing to app stores |
```

- [ ] **Step 6: Fix docs/README.md — remove Features quick-links section**

In `docs/README.md`, find:

```markdown
### Features
- [Current Features](FEATURE_ANALYSIS.md#current-app-capabilities-summary)
- [Planned Features](FEATURE_ANALYSIS.md#-priority-1-high-demand-high-impact-features)
- [Priority Matrix](FEATURE_ANALYSIS.md#-feature-priority-matrix)

---

*Last Updated: December 2024*
```

Replace with:

```markdown
---

*Last Updated: July 2026*
```

- [ ] **Step 7: Verify no remaining references**

Run: `grep -rln "FEATURE_ANALYSIS" --include="*.md" . | grep -v node_modules | grep -v "docs/superpowers/"`
Expected: no output (empty) — the plan/spec files under `docs/superpowers/` are excluded since they legitimately discuss the removed link.

- [ ] **Step 8: Commit**

```bash
git add README.md CHANGELOG.md ROADMAP.md docs/README.md
git commit -m "docs: remove dead links to nonexistent FEATURE_ANALYSIS.md"
```

---

### Task 6: Correct docs/TODO.md — Categories status

**Files:**
- Modify: `docs/TODO.md`

**Interfaces:**
- Consumes: verified codebase state — `db/schema.ts` has a `category` column, `drizzle/0003_melted_shockwave.sql` adds it, `components/ui/CategoryPicker.tsx` exists and is used in `components/ui/DueForm.tsx` and `components/ui/TransactionFilterPanel.tsx` (confirmed during spec research — all four Categories sub-items are actually done).
- Produces: none.

- [ ] **Step 1: Confirm current state of docs/TODO.md**

Run: `grep -n "Categories\|Last updated" docs/TODO.md`
Expected:
```
3:> Last updated: Dec 21, 2024
11:- [ ] **Categories** - Add expense categories to transactions
```

- [ ] **Step 2: Update the header date**

In `docs/TODO.md`, find:

```markdown
> Last updated: Dec 21, 2024
```

Replace with:

```markdown
> Last updated: Jul 16, 2026
```

- [ ] **Step 3: Remove Categories from In Progress**

In `docs/TODO.md`, find:

```markdown
## 🔨 In Progress

<!-- Max 2 items here! -->

- [ ] **Categories** - Add expense categories to transactions
  - [ ] Schema + migration
  - [ ] CategoryPicker component
  - [ ] Integrate in DueForm
  - [ ] Filter by category

---
```

Replace with:

```markdown
## 🔨 In Progress

<!-- Max 2 items here! -->

---
```

- [ ] **Step 4: Add Categories to Done**

In `docs/TODO.md`, find:

```markdown
## ✅ Done

- [x] Basic user management
- [x] Transaction tracking
- [x] Balance calculation
- [x] Dark mode
- [x] Currency selection
- [x] Data export (JSON/CSV)
- [x] Transaction filtering (user, date, search)
- [x] Pull-to-refresh
- [x] Home screen balance summary
```

Replace with:

```markdown
## ✅ Done

- [x] Basic user management
- [x] Transaction tracking
- [x] Balance calculation
- [x] Dark mode
- [x] Currency selection
- [x] Data export (JSON/CSV)
- [x] Transaction filtering (user, date, search)
- [x] Pull-to-refresh
- [x] Home screen balance summary
- [x] Expense categories (schema, CategoryPicker, DueForm integration, filter by category)
```

- [ ] **Step 5: Verify the changes**

Run: `grep -n "Categories\|Last updated" docs/TODO.md`
Expected:
```
3:> Last updated: Jul 16, 2026
50:- [x] Expense categories (schema, CategoryPicker, DueForm integration, filter by category)
```

- [ ] **Step 6: Commit**

```bash
git add docs/TODO.md
git commit -m "docs: mark Categories feature done in TODO.md, already shipped"
```

---

### Task 7: Correct docs/DEVELOPMENT.md schema snippet

**Files:**
- Modify: `docs/DEVELOPMENT.md:182-203`

**Interfaces:**
- Consumes: `db/schema.ts` (real schema, source of truth).
- Produces: none.

- [ ] **Step 1: Confirm the current (stale) snippet**

Run: `grep -n "category" docs/DEVELOPMENT.md`
Expected: no output (the field is currently missing from the doc's schema snippet)

- [ ] **Step 2: Update the schema snippet**

In `docs/DEVELOPMENT.md`, find:

```markdown
// Transactions
transactionsTable {
  id: int (PK, auto-increment)
  payer: int (FK → users.id)
  receiver: int (FK → users.id)
  amount: int (in smallest currency unit)
  description: text (optional)
  type: text (default: 'due')
  createdAt: text (ISO timestamp)
  settled: int (0 or 1)
}
```

Replace with:

```markdown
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

- [ ] **Step 3: Verify the change**

Run: `grep -n "category" docs/DEVELOPMENT.md`
Expected: `195:  category: text (default: 'general')` (line number may differ slightly, content must match)

- [ ] **Step 4: Commit**

```bash
git add docs/DEVELOPMENT.md
git commit -m "docs: add missing category field to schema snippet in DEVELOPMENT.md"
```

---

### Task 8: Final verification sweep

**Files:** none (verification only)

**Interfaces:**
- Consumes: final state of all files touched in Tasks 1–7.
- Produces: confirmation the repo is internally consistent.

- [ ] **Step 1: Confirm no dangling references to deleted files anywhere in the repo**

Run: `grep -rn "GEMINI.md\|copilot-instructions\|FEATURE_ANALYSIS" --include="*.md" --include="*.json" --include="*.yml" . | grep -v node_modules | grep -v "docs/superpowers/"`
Expected: no output (empty). (`docs/superpowers/specs/` and `docs/superpowers/plans/` are excluded since this plan and its source spec legitimately discuss the files being removed.)

- [ ] **Step 2: Confirm no reference to pnpm remains outside node_modules**

Run: `grep -rln "pnpm" --include="*.json" --include="*.md" --include="*.yml" . | grep -v node_modules | grep -v "docs/superpowers/"`
Expected: no output (empty) — the plan/spec files under `docs/superpowers/` are excluded since they legitimately discuss the removed lockfile.

- [ ] **Step 3: Confirm CLAUDE.md and PRIVACY_POLICY.md exist, GEMINI.md/copilot-instructions.md/pnpm-lock.yaml do not**

Run: `for f in CLAUDE.md PRIVACY_POLICY.md; do test -f "$f" && echo "OK: $f"; done; for f in GEMINI.md .vscode/copilot-instructions.md pnpm-lock.yaml; do test -f "$f" && echo "STILL EXISTS: $f"; done`
Expected:
```
OK: CLAUDE.md
OK: PRIVACY_POLICY.md
```
(no "STILL EXISTS" lines)

- [ ] **Step 4: Run lint and type-check as a smoke test**

Run: `npm run lint && npm run type-check`
Expected: both exit 0 with no errors (Markdown-only changes shouldn't affect either, this just confirms nothing else in the working tree is broken)

- [ ] **Step 5: Review full diff against dev**

Run: `git diff dev --stat`
Expected: shows exactly the files touched across Tasks 1–7 (`CLAUDE.md`, `PRIVACY_POLICY.md` added; `GEMINI.md`, `.vscode/copilot-instructions.md`, `pnpm-lock.yaml` deleted; `README.md`, `CHANGELOG.md`, `ROADMAP.md`, `docs/README.md`, `docs/TODO.md`, `docs/DEVELOPMENT.md` modified) plus this plan file (`docs/superpowers/plans/2026-07-16-claude-md-repo-hygiene.md`, committed separately before Task 1 began) — no unrelated changes. The spec file (`docs/superpowers/specs/2026-07-16-claude-md-repo-hygiene-design.md`) was already committed to `dev` before this branch was created, so it will not appear in this diff.

No commit for this task — it's verification only. If any check fails, fix the specific file and re-run that task's verification step, then commit the fix with a message describing what was wrong (e.g. `docs: fix dangling reference missed in earlier pass`).
