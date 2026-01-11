# Dues App - TODO

> Last updated: Dec 21, 2024

---

## 🔨 In Progress

<!-- Max 2 items here! -->

- [ ] **Categories** - Add expense categories to transactions
  - [ ] Schema + migration
  - [ ] CategoryPicker component
  - [ ] Integrate in DueForm
  - [ ] Filter by category

---

## 🎯 Up Next

- [ ] **Settlement UI** - Mark dues as settled (backend exists)
- [ ] **Quick filters** - Today, This Week, This Month buttons
- [ ] **Recurring Transactions** - Monthly rent, bills auto-create

---

## 📥 Backlog

- [ ] Partial payments (₹300 of ₹500 paid)
- [ ] Payment reminders (notifications)
- [ ] Receipt photo attachments
- [ ] Group expense splitting
- [ ] Analytics dashboard with charts
- [ ] Cloud backup (Google Drive)
- [ ] Multi-currency per transaction
- [ ] Import from Splitwise

---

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

---

## 🐛 Bugs / Issues

<!-- Add bugs as you find them -->

---

## 💡 Ideas

<!-- Random ideas to explore later -->

- Home screen widget?
- Haptic feedback on actions
- Swipe to settle/delete

---

## 📝 Notes

**Settlement clarification:**

- "Settle" = mark original transaction as paid (don't create new txn)
- Add `settledAt` timestamp when settling
- Partial payments = separate feature for later

**Recurring approach:**

- Check on app open (simple, no background service)
- Create transaction when `today >= nextDueDate`
