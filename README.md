# TechXcelerate website: handover

TechXcelerate is the inter-institutional IT fest of the Department of Computational
Studies, Kristu Jayanti (Deemed to be University), on 4–5 February 2027. The website
takes registrations, accommodation requests and queries, and gives a few admins a
private dashboard at `/admin`.

Built with Next.js, TypeScript, Tailwind and Supabase (database and Google sign-in).
The requirements are in `docs/PRD.pdf`, which is not stored in git.

**State in December 2026:** everything is on `main`: the public site, the forms and the
admin dashboard. Pages are in `app/` and shared code in `components/` and `lib/`, with
`@/` pointing at the project root.

| Part | Where it lives |
| --- | --- |
| Public pages | `app/(site)/` |
| Registration, accommodation and query forms | `app/(forms)/`, `components/forms/` |
| Form endpoints | `app/api/` |
| Admin dashboard | `app/admin/`, `components/admin/`, `proxy.ts` |
| Google Sheets sync | `lib/sheets/sync.ts`, `app/api/internal/retry-sheets-sync/` |
| Database schema | `supabase/migrations/` |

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
| `SUPABASE_URL` | The same project URL, with nothing after `.supabase.co`. The form endpoints read this one |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public (publishable) key. `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` also works |
| `SUPABASE_SERVICE_ROLE_KEY` | **Secret** key. Server only: never give it a `NEXT_PUBLIC_` name |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Cloudflare Turnstile site key (the "I am human" check on the forms) |
| `TURNSTILE_SECRET_KEY` | Cloudflare Turnstile secret key |
| `GOOGLE_SHEETS_CLIENT_EMAIL` | Service account email (see **Google Sheets** below) |
| `GOOGLE_SHEETS_PRIVATE_KEY` | Service account private key, with each line break written as `\n` |
| `GOOGLE_SHEETS_SPREADSHEET_ID` | The spreadsheet's ID, or its full URL |
| `GOOGLE_SHEETS_TAB_NAME` | Optional. The tab to write to. Default `Registrations` |
| `INTERNAL_SYNC_SECRET` | A long random password for the Sheets retry endpoint |
| `NEXT_PUBLIC_SITE_URL` | Optional. The public address, for `robots.txt` and the sitemap |

The contact form sends email through Resend when `RESEND_API_KEY` and
`CONTACT_TO_EMAIL` are set (`CONTACT_FROM_EMAIL` is optional). It can post to a
webhook instead, through `CONTACT_WEBHOOK_URL`.

## Set up the database

In Supabase, open the SQL Editor and run each file in `supabase/migrations/` once, in
number order (`0001` to `0006`). They create the tables, the registration function, and
two private file stores: `payment-screenshots` and `student-id-proofs`.

`0006` lets the website update registrations. Without it, the Google Sheet still gets new
rows, but the database cannot record that, and admins cannot approve or reject
International student IDs.

## Google sign-in

- **Google Cloud:** the OAuth client's authorised redirect URI is
  `https://<project-ref>.supabase.co/auth/v1/callback`.
- **Supabase, sign-in providers:** turn Google on and Email off.
- **Supabase, URL configuration:** allow `http://localhost:3000/admin/auth/callback`
  and `https://<your-domain>/admin/auth/callback`.

## Google Sheets

Every new registration is added as one row to a Google Sheet, straight after it is saved.

**Set it up once:**

1. In Google Cloud, turn on the Google Sheets API and create a service account. Create a
   JSON key for it.
2. From the key file, copy `client_email` into `GOOGLE_SHEETS_CLIENT_EMAIL` and
   `private_key` into `GOOGLE_SHEETS_PRIVATE_KEY`.
3. Share the spreadsheet with the service account's email as an **Editor**.
4. Name the tab `Registrations` (or set `GOOGLE_SHEETS_TAB_NAME`), and put these 19
   headings in row 1, columns A to S:

   `Created At`, `Registration ID`, `Event ID`, `Event Name`, `Category`, `Country`,
   `Team Name`, `College`, `Lead Name`, `Lead Reg No`, `Course & Sem`, `Lead Email`,
   `Lead Phone`, `Lead Riot ID`, `Team Size`, `Fee (INR)`, `Payment Info`,
   `Lead Screenshot URL`, `Members`

Payment screenshot links in the sheet stop working after 30 days. The files stay in the
`payment-screenshots` store in Supabase (Storage), where they can still be opened.

**If a registration is missing from the sheet:** the registration is still saved; only
the sheet row failed. In Supabase, the registration has `sheets_synced = false`, and
`sheets_sync_error` gives the reason. Once the cause is fixed, add the missing rows with:

```bash
curl -X POST https://<your-domain>/api/internal/retry-sheets-sync \
  -H "Authorization: Bearer <INTERNAL_SYNC_SECRET>"
```

It adds up to 100 registrations per call, oldest first, and reports how many succeeded.
It adds every registration marked `sheets_synced = false`, so if you added any rows to the
sheet by hand, set `sheets_synced = true` on those registrations first, or they will
appear twice.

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
