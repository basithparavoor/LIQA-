# Thaiba Registration Portal

A responsive registration form and private admin dashboard using static HTML/CSS/JS and Supabase. All files live directly in this single folder with no subfolders or build step required.

## Files
- `index.html` — Public registration form
- `admin.html` — Private admin sign-in, searchable table, and CSV export
- `styles.css` — Shared styling
- `supabase-config.js` — Supabase project URL and publishable key
- `schema.sql` — Postgres table and Row Level Security (RLS) setup script

## 1. Set up Supabase database & admin user
1. Open your Supabase project dashboard → **SQL Editor**, create a new query, paste `schema.sql`, and run it.
2. In **Authentication → Providers**, ensure **Email** is enabled.
3. Create an admin user in **Authentication → Users → Add user** (confirm the email if required).
4. In the **SQL Editor**, assign the `admin` role to that user (replace the email):
   ```sql
   update auth.users
   set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
   where email = 'admin@example.com';
   ```
   Sign out and sign in again after changing the role so the refreshed session token includes the claim.

## 2. Upload to Git & Deploy
- Upload all files in this folder directly to your GitHub repository (zero subfolders).
- Deploy on **GitHub Pages**, **Vercel**, or **Netlify** with no build command required (output directory: `.`).
- Add your production URL under Supabase **Authentication → URL Configuration → Site URL / Redirect URLs**.
