# Virtual Mall — React + Three.js + Node + PostgreSQL

A runnable starter project organized into four parts:

1. `frontend/` — React, Vite, React Three Fiber, Drei, React Router, Axios
2. `backend/` — Node.js, Express, PostgreSQL, optional Cloudinary and Stripe
3. `database/` — PostgreSQL schema and seed data
4. GitHub Actions CI — basic frontend/backend build checks

## Requirements

- Node.js 20+
- npm
- PostgreSQL 14+
- Optional: Cloudinary account for image uploads
- Optional: Stripe test account for payment intents

## 1. Create the database

Create a PostgreSQL database named `virtual_mall`, then run the schema and migrations in order:

```bash
psql -U postgres -d virtual_mall -f database/schema.sql
psql -U postgres -d virtual_mall -f database/stage3-migration.sql
psql -U postgres -d virtual_mall -f database/stage4-migration.sql
```

In pgAdmin or Supabase SQL Editor, execute those three files in the same order.

## 2. Configure the backend

```bash
cd backend
copy .env.example .env
npm install
```

Edit `backend/.env` and set your PostgreSQL credentials and a random `JWT_SECRET` of at least 32 characters. For Supabase email-code sign-in, also set `SUPABASE_URL` and `SUPABASE_ANON_KEY`. Cloudinary and Stripe variables are optional.

Start the backend:

```bash
npm run dev
```

API health check: http://localhost:5000/api/health

## 3. Configure and start the frontend

Open a second terminal at the project root:

```bash
cd frontend
copy .env.example .env
npm install
npm run dev
```

Open the URL printed by Vite (normally http://localhost:5173).

Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `frontend/.env` to enable Supabase email-code sign-in. Without these settings, local development uses the email/password flow.

## 4. GitHub

Create a new empty GitHub repository, then from this project root:

```bash
git init
git add .
git commit -m "Initial virtual mall project"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
git push -u origin main
```

The workflow in `.github/workflows/ci.yml` runs install/build checks on pushes and pull requests.

## Deploy to Render + Supabase

The repository includes a free Render staging Blueprint in `render.yaml`. Connect the GitHub repository to Render and select the Blueprint. The frontend is built as a static site; the API runs as a Node web service. The Blueprint generates `JWT_SECRET` and prompts for environment values without storing secrets in Git.

Create a Supabase project, then run `database/schema.sql`, `database/stage3-migration.sql`, and `database/stage4-migration.sql` in that order. Use the Supabase Session Pooler connection values for the API's `PGHOST`, `PGPORT`, `PGDATABASE`, `PGUSER`, and `PGPASSWORD` settings, with `PGSSL=true`.

Set the API's `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `FRONTEND_URL`. Set the frontend's `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and `VITE_API_URL` to the Supabase project URL, its public anon key, and the Render API URL ending in `/api`. If Render assigns different service URLs, use the actual URLs shown in its dashboard. Set the Supabase Auth Site URL to the Render frontend URL and include that URL in the allowed redirect URLs.

For code-based email sign-in, configure the Supabase email templates to include `{{ .Token }}`. Supabase's default email sender is limited to team addresses and low-volume testing; configure custom SMTP before allowing public sign-ups. See the [Supabase email OTP guide](https://supabase.com/docs/guides/auth/auth-email-passwordless) and [custom SMTP guide](https://supabase.com/docs/guides/auth/auth-smtp).

After your verified account is created, promote the intended store administrator in Supabase SQL Editor with `UPDATE users SET role = 'admin' WHERE email = 'your-verified-email';`. Keep Stripe and Cloudinary credentials unset for staging. The current checkout places COD/demo orders and does not collect online payment.

## Project structure

```text
virtual-mall/
├── .github/workflows/ci.yml
├── database/schema.sql
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── middleware/
│   │   ├── routes/
│   │   └── server.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
└── README.md
```

## Important security notes

- Never commit `.env` files or real API keys.
- Cloudinary credentials and Stripe secret keys belong only on the backend.
- The Stripe endpoint is not part of the current COD/demo checkout. Do not add live Stripe credentials until payment confirmation and webhook handling are implemented and reviewed.
- Use a production SMTP provider for public email OTP. Keep database credentials, `JWT_SECRET`, and any provider secrets in Render's environment settings, never in source control or frontend variables.
- Free Render and Supabase plans are suitable for staging; Supabase may pause a free project after a week of low activity. Review provider limits before a public production launch.
