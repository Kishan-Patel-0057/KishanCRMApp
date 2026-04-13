# CRMApp

CRMApp is a monorepo starter for a sales-team CRM built with React, Node.js, PostgreSQL, and Pencil-driven design.

## Workspace layout

- `apps/web`: React frontend
- `apps/api`: Node.js REST API
- `packages/shared`: shared types, constants, and validation schemas
- `database`: PostgreSQL migrations and seed data
- `docs`: setup docs, API overview, and Pencil planning assets

## Local setup

1. Copy `.env.example` to `.env` and adjust values.
2. Create a PostgreSQL database named `crmapp`.
3. Install dependencies from the repository root:

```bash
npm install
```

4. Run the database schema and seed scripts:

```bash
npm run db:migrate
npm run seed
```

5. Start the API and frontend:

```bash
npm run dev
```

## Default credentials

- Admin: `admin@crmapp.local` / `Admin@123`
- Sales Rep: `rep@crmapp.local` / `Rep@1234`

## Important local setup

- Create a real `.env` file from `.env.example`
- Replace `DATABASE_URL` with your actual PostgreSQL username, password, host, port, and database
- Re-run `npm run db:migrate` and `npm run seed` after changing credentials or seed data

## Current implementation

- Role-based JWT authentication
- CRUD routes for leads, contacts, companies, deals, tasks, and notes
- Dashboard and reports endpoints
- React app shell, route guards, login page, dashboard, and CRUD workspaces
- SQL migration and seed scripts for PostgreSQL
- Pencil planning docs in `docs/design`

## Next recommended steps

- Install dependencies and run the stack locally
- Create actual Pencil `.pen` screens from `docs/design/wireframes.md`
- Add Docker after local validation
- Expand tests and CI

## Adding users

New users are now created through the backend, not by hardcoding credentials on the login page.

Example request:

```bash
curl -X POST http://localhost:4000/api/users \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -d "{\"fullName\":\"New Sales Rep\",\"email\":\"rep2@crmapp.local\",\"password\":\"StrongPass123\",\"role\":\"sales_rep\",\"isActive\":true}"
```

Use an admin login first to get a token, then create users with that token.
