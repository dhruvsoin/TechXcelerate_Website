# TechXcelerate website: handover

TechXcelerate is the inter-institutional IT fest of the Department of Computational
Studies, Kristu Jayanti (Deemed to be University), on 4–5 February 2027. The website
takes registrations, accommodation requests and queries, and gives a few admins a
private dashboard at `/admin`.

Built with Next.js, TypeScript, Tailwind and Supabase (database and Google sign-in).
The requirements are in `docs/PRD.pdf`, which is not stored in git.

**State in December 2026:** this branch (`feature/admin-dashboard`) holds the admin
dashboard. The public site is on `main`, and the forms are on
`feature/registration-backend`. Like `main`, this branch keeps pages in `app/` and shared
code in `components/`, with `@/` pointing at the project root. The dashboard is in
`app/admin/`, `components/admin/` and `proxy.ts`. `main`'s root layout (public header,
smooth scroll) would also wrap `/admin` after a merge, so give the public pages their own
layout group first.

## Run it on your computer

You need Node.js 20.9 or newer.

1. `npm install`
2. Create a file named `.env.local` in the project folder (see below).
3. `npm run dev -- -H 127.0.0.1`
4. Open <http://localhost:3000/admin>.

`npm run dev` also shows **demo sign-in** buttons, which skip Google and use the **real
database**. Keep `-H 127.0.0.1` so that only your computer can reach them. Demo sign-in
does not exist in a production build.

Before publishing changes, run `npm run lint`, `npx tsc --noEmit` and `npm run build`.
There are no automated tests yet.

## Environment variables

Put these in `.env.local` on your computer and in the Vercel project settings. Never
commit the values. After changing them on Vercel, deploy again.

| Name | What it is |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public (publishable) key. `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` also works |
| `SUPABASE_SERVICE_ROLE_KEY` | **Secret** key. Server only: never give it a `NEXT_PUBLIC_` name |

The registration backend branch also reads `SUPABASE_URL` (the project URL with nothing
after `.supabase.co`), `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`,
`GOOGLE_SHEETS_CLIENT_EMAIL`, `GOOGLE_SHEETS_PRIVATE_KEY`,
`GOOGLE_SHEETS_SPREADSHEET_ID`, `GOOGLE_SHEETS_TAB_NAME` and `INTERNAL_SYNC_SECRET`.

## Google sign-in

- **Google Cloud:** the OAuth client's authorised redirect URI is
  `https://<project-ref>.supabase.co/auth/v1/callback`.
- **Supabase, sign-in providers:** turn Google on and Email off.
- **Supabase, URL configuration:** allow `http://localhost:3000/admin/auth/callback`
  and `https://<your-domain>/admin/auth/callback`.

## Add the first SuperAdmin

There is one SuperAdmin, added by hand. In Supabase, open the SQL Editor and run this
with their Google email:

```sql
insert into public.admins (email, role) values ('your.name@gmail.com', 'superadmin');
```

If that person is already listed as an admin, run this instead:

```sql
update public.admins set role = 'superadmin'
where lower(trim(email)) = 'your.name@gmail.com';
```

## Add or remove admins

Sign in as the SuperAdmin and open **Settings**.

- **Add:** type the person's Google email and press **Add admin**.
- **Remove:** press **Remove** next to their email. They lose access at once.

The SuperAdmin cannot be removed from the dashboard. Event heads get no access.

## Export CSV

Open **Registrations**, **Accommodation** or **Queries** and press **Export CSV**. Both
roles can do this. On Registrations, the file follows the search and filters you applied.

- The files open in Excel. "Received" times are in UTC (India is 5 hours 30 minutes ahead).
- Phone numbers (10 digits, or starting with `+` or `0`) are written as `="..."` so that Excel keeps
  them exactly. Other programs may show those extra characters.
- The files contain personal details. Share them only with people who need them.

## Open or close registration, and delete records

Both are on **Settings**, for the SuperAdmin only. Deleting cannot be undone, and does
not remove anything from the Google Sheet.

If deleting an accommodation request or query says "The database does not allow this
change", the secret key lacks permission. Run this once in the SQL Editor:

```sql
grant delete on public.accommodation_requests, public.queries to service_role;
```

## Account owners

Use a department email for these accounts, so access survives graduation.

| Account | Owner |
| --- | --- |
| Vercel (hosting) | TBA |
| Supabase (database and sign-in) | TBA |
| Google Cloud (sign-in and Sheets) | TBA |
