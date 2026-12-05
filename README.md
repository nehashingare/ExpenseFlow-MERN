# ExpenseFlow — Personal Expense Tracker

ExpenseFlow is a MERN application for managing personal income, expenses and monthly category budgets. It includes account registration/login, a user-specific dashboard, transaction CRUD, search and filters, budget tracking, analytics and a protected administrator dashboard.

## Technology
- Frontend: React 18, Vite, Axios, Recharts, Lucide React
- Backend: Node.js, Express 4
- Database: MongoDB with Mongoose
- Authentication: bcryptjs password hashing and JSON Web Tokens (JWT)

## Requirements
- Node.js 18.18+ (Node.js 20 LTS recommended)
- npm
- MongoDB local installation or MongoDB Atlas

## Setup and run

### 1. Backend
Open a terminal in the `ExpenseFlow` project folder:

```bash
cd backend
npm install
```

Copy `backend/.env.example` to `backend/.env` and configure it:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/expenseflow
CLIENT_URL=http://localhost:5173
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=1d
```

For MongoDB Atlas, use the Atlas connection URI for `MONGO_URI`. Generate a strong JWT secret; do not reuse the example placeholder. Keep `.env` private and never commit or share it.

Start the API:

```bash
npm run dev
```

The API runs at `http://localhost:5000`. Check `http://localhost:5000/api/health`.

### 2. Frontend
Open a second terminal in the project folder:

```bash
cd frontend
npm install
npm run dev
```

The frontend defaults to `http://localhost:5173` and the API defaults to `http://localhost:5000/api`. To change the API URL, copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_URL`.

### 3. Create an administrator
First register a normal account through the application. Then, from a backend terminal, promote that registered account:

```bash
cd backend
node scripts/makeAdmin.js your-registered-email@example.com
```

The script changes the matching account's role to `admin`. Public registration always creates a standard `user`; clients cannot choose their own role.

## Features
1. **Authentication:** register, login, restore a session and logout.
2. **My Account:** view account details and update the display name.
3. **Dashboard:** total income, total expenses, balance, recent activity and six-month cash-flow chart.
4. **Transactions:** create, view, edit and delete income/expense records.
5. **Search and filters:** search title/description and filter by type, category and date range.
6. **Budgets:** create, edit and delete monthly category budgets; view spent, remaining, progress and exceeded-budget warnings.
7. **Insights:** monthly income-versus-expense chart and current-month expense category breakdown.
8. **Admin dashboard:** view aggregate statistics and registered users; delete standard users and their associated transactions/budgets. Admin endpoints are role-protected.

## API overview
All endpoints except health, register and login require a valid `Authorization: Bearer <token>` header unless otherwise noted.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | API health |
| POST | `/api/auth/register` | Register a standard user |
| POST | `/api/auth/login` | Log in |
| GET | `/api/auth/me` | Get current account |
| PUT | `/api/auth/me` | Update account name |
| GET | `/api/transactions` | List own transactions; supports type/category/search/startDate/endDate |
| POST | `/api/transactions` | Create own transaction |
| GET | `/api/transactions/:id` | Get own transaction |
| PUT | `/api/transactions/:id` | Update own transaction |
| DELETE | `/api/transactions/:id` | Delete own transaction |
| GET | `/api/budgets` | List own budgets; optional month/year |
| POST | `/api/budgets` | Create own budget |
| PUT | `/api/budgets/:id` | Update own budget |
| DELETE | `/api/budgets/:id` | Delete own budget |
| GET | `/api/analytics/summary` | Own totals and recent activity |
| GET | `/api/analytics/monthly` | Own last-six-month income/expense totals |
| GET | `/api/analytics/categories` | Own current-month expense totals by category |
| GET | `/api/admin/stats` | Admin-only aggregate application statistics |
| GET | `/api/admin/users` | Admin-only user list |
| DELETE | `/api/admin/users/:id` | Admin-only deletion of a standard user and their data |

## Data model
- **User:** name, unique email, hashed password, role (`user` or `admin`), timestamps.
- **Transaction:** owner (`user` reference), title, positive amount, type (`income` or `expense`), category, optional description, date, timestamps.
- **Budget:** owner (`user` reference), category, positive monthly limit, month, year, timestamps. A budget is unique per user/category/month/year.

Transaction, budget and analytics queries are scoped to the authenticated user's ID. Admin endpoints require both authentication and the `admin` role.

## Project structure
```text
ExpenseFlow/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   ├── utils/
│   ├── .env.example
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── .env.example
├── PROJECT_CHECKLIST.md
└── README.md
```

## Security and demo notes
- Do not include `.env` files, database credentials, JWT secrets or `node_modules` in a submission ZIP or Git repository.
- Passwords are hashed with bcryptjs; the app uses bearer JWTs for API authentication.
- The frontend stores the JWT in `localStorage` for this classroom demo. This is simpler for demonstration but is less resistant to cross-site scripting than an appropriately configured HttpOnly, Secure cookie session. Do not use this classroom build for real financial data without a security review.
- Existing MongoDB records created before user ownership was added may not have a `user` field and will not appear in a user's views. Back up and deliberately migrate or remove old test records; do not drop the database blindly.
- If an older Budget collection already has a unique index on `{ category, month, year }`, inspect and migrate that index before relying on multiple users creating the same category/month/year budget. The current schema's intended unique index is `{ user, category, month, year }`.

## Team contribution guide
- **Backend/API:** Express routes, controllers, authentication/authorization, validation and analytics.
- **Frontend:** React pages, forms, filters, charts, account/admin UI and API integration.
- **Database:** MongoDB setup, Mongoose schemas, indexes and sample data. Each member should be able to explain their contribution in the viva.
