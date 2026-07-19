# Test Gear Inventory - MVP

React + TypeScript + Supabase + Vercel MVP covering: login, equipment listing,
add/edit equipment, borrow/return, and a dashboard summary.

## 1. Create the Supabase project

1. Go to https://supabase.com, create a new project.
2. Open **SQL Editor** and run the contents of `supabase/schema.sql`.
   This creates the `equipment` and `borrow_records` tables, an
   `updated_at` trigger, and row-level security policies that allow any
   logged-in user to read/write.
3. Open **Authentication > Users** and create at least one user (email +
   password) so you have someone to log in as. (Or enable public sign-ups
   under Authentication > Providers if you want people to self-register.)
4. Copy your credentials (Supabase's settings UI has changed over time,
   so use whichever of these matches what you see):
   - **Project URL**: **Project Settings > Data API** (shown at the top of
     that page, also labeled "Project URL" or "REST URL").
   - **anon public key**: **Project Settings > API Keys** (the key labeled
     `anon` / `public`, sometimes labeled "publishable key" in newer
     dashboards). Do **not** use the `service_role`/`secret` key — that one
     bypasses row-level security and must never be shipped to the browser.

## 2. Configure the app locally

```
cp .env.example .env.local
```

Paste your Project URL and anon key into `.env.local`:

```
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
```

Install dependencies and run:

```
npm install
npm run dev
```

Open the printed local URL and log in with the user you created in Supabase.

## 3. Deploy to Vercel

1. Push this project to a GitHub repo.
2. In Vercel, "Add New Project" and import the repo (framework preset:
   Vite is auto-detected).
3. Under **Environment Variables**, add `VITE_SUPABASE_URL` and
   `VITE_SUPABASE_ANON_KEY` with the same values as `.env.local`.
4. Deploy. `vercel.json` rewrites all routes to `index.html` so client-side
   routing (React Router) works correctly on refresh/deep links.

## Known MVP simplifications

- RLS policies grant any authenticated user full read/write access to
  equipment and borrow records - there's no manager/technician role
  separation yet (see the roadmap in the design doc for the full role model).
- No email/reminder notifications for overdue calibration or overdue
  returns - the dashboard's "Overdue Returns" count is the only signal.
- The Equipment edit form allows manually setting status to "borrowed",
  which will get out of sync with borrow_records if used instead of the
  Borrow button - it's meant only for toggling "maintenance".
