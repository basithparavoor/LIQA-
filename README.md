# Thaiba Registration Portal

A responsive registration form and private admin studio using static HTML/CSS/JS and Supabase. All files live directly in this single folder with zero subfolders or build steps required.

## Files
- `index.html` — Dynamic public registration form with option-based conditional branching, PIN-detected post office, and view-only post-submission screen
- `admin.html` — Admin Studio (Registrations viewer, CSV export, Form Customizer, and admin-only Share Access for `editor` / `viewer` roles)
- `form-schema.js` — Shared default form schema, Indian state→district map, PIN lookup, and conditional visibility engine
- `custom-pickers.js` — Emerald Pill custom Date Picker, Radial Clock Time Picker, and Floating Portal Select Dropdown
- `custom-pickers.css` — Emerald Pill & `dark-hall-mode` styles for custom pickers
- `styles.css` — Thaiba Garden Institutes themed all-device stylesheet
- `supabase-config.js` — Supabase project URL and publishable key
- `edge-share-access.ts` — Supabase Edge Function (`share-access`) for adding/managing `editor` and `viewer` accounts
- `schema.sql` — Postgres tables (`registrations`, `form_configs`), grants, and role-based RLS policies
- `thaiba-logo.png` — Official Thaiba Garden Institutes logo & favicon
- `vercel.json` — Clean URL routing for Vercel (`/` and `/admin`)

## 1. Set up Supabase database & admin user
1. Open your Supabase project dashboard → **SQL Editor**, paste `schema.sql`, and run it.
2. In **Authentication → Providers**, ensure **Email** is enabled.
3. Create an admin user in **Authentication → Users → Add user** (confirm email if required).
4. Assign the `admin` role to that user in **SQL Editor** (replace the email):
   ```sql
   update auth.users
   set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
   where email = 'admin@example.com';
   ```
   Sign out and sign in again after changing the role so the refreshed session token includes the claim.

## 2. Customizing the Public Form
1. Sign in at `admin.html` and switch to **Form Customizer**.
2. Edit branding, sections, questions, and answer options.
3. For any **Dropdown**, **Option Cards (Radio)**, or **Multi-select (Checkboxes)** question, click **+ Follow-up** next to any option (or configure **Conditional Visibility** on any question/section) to show different follow-up questions depending on the selected option.
4. Use **Live Preview** to test branching, then click **Save & Publish Form**.

## 3. Upload to Git & Deploy
- Upload all files in this folder directly to your GitHub repository (zero subfolders).
- Deploy on **GitHub Pages**, **Vercel**, or **Netlify** with no build command required (output directory: `.`).
