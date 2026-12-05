# Before your lab demonstration

## Environment and startup
- [ ] Install Node.js 20 LTS (or another supported Node.js version).
- [ ] Configure MongoDB local or Atlas URI in `backend/.env`.
- [ ] Set a strong `JWT_SECRET` and `JWT_EXPIRES_IN` in `backend/.env`.
- [ ] Install backend dependencies with `npm install` and start with `npm run dev`.
- [ ] Install frontend dependencies with `npm install` and start with `npm run dev`.
- [ ] Confirm `GET /api/health` returns a successful response.

## Authentication and roles
- [ ] Register a new standard user.
- [ ] Log out and log in with that account.
- [ ] Refresh the page and confirm the session is restored.
- [ ] Update the name in My Account and confirm it persists after refresh.
- [ ] Promote a separate registered account to admin using `node scripts/makeAdmin.js email@example.com`.
- [ ] Confirm standard users cannot access admin API endpoints (expect HTTP 403).
- [ ] Confirm unauthenticated requests to protected APIs are rejected (expect HTTP 401).

## User-specific functionality
- [ ] Add at least 5 sample transactions, including income and expenses.
- [ ] Test transaction create, view, edit and delete.
- [ ] Test search, type, category and date filters.
- [ ] Add 2–3 category budgets and verify spent, remaining, progress and exceeded warnings.
- [ ] Verify dashboard totals, recent activity and charts update after transaction changes.
- [ ] Verify Insights monthly and category charts.
- [ ] Register a second standard user and confirm they cannot see or modify the first user's transactions or budgets.
- [ ] In the admin account, verify user list and aggregate statistics; test deleting a disposable standard test account only.

## Submission
- [ ] Capture genuine screenshots from the running application.
- [ ] Ensure the submission ZIP does not contain `.env`, secrets or `node_modules`.
- [ ] Each team member should understand and explain their contribution in the viva.

## Database migration caution
If the MongoDB database contains records created before user ownership was added, back up the database and plan a migration or deliberate cleanup. Older budget collections may also retain an obsolete unique index on `{ category, month, year }`; inspect indexes before multi-user budget testing. Do not drop a database or index without checking existing data first.
