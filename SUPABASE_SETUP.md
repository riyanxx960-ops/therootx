# Supabase setup — real multi-device login (ready, currently switched OFF)

Therootx has a free Supabase project fully set up for real multi-device cloud login (project created 27 Dec 2026, schema + RLS applied, keys filled). **Client login is switched OFF on the live site for now** — visitors go straight to the brief form (`dashboard.html`), briefs are saved in their browser + sent on WhatsApp.

> **Status: project READY / login OFF** — `config.js` has **`loginEnabled: false`** alongside the project URL + publishable key. While it is `false`: no login links appear, `auth.html` redirects to `dashboard.html`, and `vendor/supabase.min.js` is never loaded.
>
> **To turn login back ON:** set `loginEnabled: true` in `config.js`, commit + push. Everything below (schema, RLS, auth URLs, keys, email settings) is already in place. Set it back to `false` to return to today's no-login brief form.

## Therootx Supabase project (already configured)

| Item | Value |
|---|---|
| Dashboard | https://supabase.com/dashboard/project/eskosstfjjoezexuryyv |
| Project name / ref | `therootx` / `eskosstfjjoezexuryyv` |
| Region | South Asia (Mumbai) `ap-south-1` |
| Project URL | `https://eskosstfjjoezexuryyv.supabase.co` |
| Browser key (in `config.js`) | Publishable key `sb_publishable_...` (safe to be public — see security note). Saved in `config.js` but **inactive while `loginEnabled: false`**. |
| Database password | Saved in this Mac's **login Keychain**: service `therootx-supabase-db-password`, account `postgres` (open **Keychain Access** to view). Never commit it to the repo. |
| Tables + RLS + trigger | Done (`supabase/schema.sql` already run) |
| Site URL | `https://riyanxx960-ops.github.io/therootx/` |
| Redirect URLs | `https://riyanxx960-ops.github.io/therootx/**`, `.../auth.html?mode=login`, `.../auth.html?mode=reset`, `http://localhost:8123/**` |
| Confirm email | **OFF** — signup logs the client in immediately (no email needed to start using the dashboard) |
| Owner orders view | Supabase Dashboard → **Table Editor → `orders`** (and `profiles`) |

**Everyday tasks (when login is enabled — `loginEnabled: true`)**

- **See new briefs (all devices):** Supabase Dashboard → **Table Editor → `orders`** (newest first). Edit `status` (`new → review → progress → delivered / cancelled`) and `admin_notes` right there; the client sees the change on their next dashboard load.
- **Delete a client / their data:** **Authentication → Users** → delete the user. Their `profiles` row and `orders` cascade-delete automatically.
- **Password reset emails:** work out of the box with Supabase's built-in email sender, but that sender is rate-limited (a few emails per hour, meant for testing). For regular client use, add your own free SMTP later in **Authentication → Emails / SMTP Settings** (Resend, Brevo, etc.).
- **If a key is ever exposed:** Project Settings → **API Keys** → rotate the secret key in Supabase; the publishable key in `config.js` is meant to be public and safe because Row Level Security (RLS) is enabled on all tables. The **secret / `service_role` key must never be put in `config.js` or the repo**.
- **Local development:** `http://localhost:8123/**` is already in Redirect URLs, so the local preview can also run in cloud mode with the same project once `loginEnabled: true`.

**Current status (login OFF):** the Supabase tables are empty (0 users / 0 profiles / 0 orders after test cleanup) and the public site does not call Supabase at all. Briefs submitted now stay in the visitor's browser + arrive via WhatsApp (see README section 6).

---

## Reference: how it was set up (or to recreate for another project)

### 1. Create a free Supabase project

1. Go to [supabase.com](https://supabase.com) → **Start your project** → sign in with GitHub (free tier is enough).
2. **New project** → name (`therootx`), strong database password, region closest to India (`Mumbai` / `Singapore`) → **Create new project**.
3. Wait ~1–2 minutes until the project dashboard opens.

### 2. Run the database schema (one paste)

1. In the project: left sidebar → **SQL Editor** → **New query**.
2. Open `supabase/schema.sql`, copy **all** of it, paste into the editor → **Run** (confirm the “destructive operations” prompt — it only means `drop policy if exists` / `drop trigger if exists` for safe re-runs).
3. You should see **Success. No rows returned**. This creates `profiles` and `orders`, enables Row Level Security (each client can only see/create their own data), and adds the auto-profile trigger on signup.

### 3. Put the keys into `config.js`

1. In Supabase: **Project Settings → API Keys**.
2. Copy the **Publishable key** (`sb_publishable_...`). (Older docs call this the **anon / public** key — `View legacy API keys` still shows the old JWT `anon` key, which also works.) **Never** copy the **secret** key (`sb_secret_...`) or legacy `service_role` key.
3. Fill `config.js`:

```js
  supabase: {
    url: "https://YOUR-PROJECT.supabase.co",
    anonKey: "sb_publishable_..."   // publishable/anon key ONLY
  },
```

4. Save → commit → push. The next deploy runs in cloud mode (the Supabase JS SDK is lazy-loaded from `vendor/supabase.min.js` only when these keys exist).

> **Security:** the publishable/anon key is safe in browser code because Row Level Security is enabled — a visitor can only read/create their own profile and briefs, and cannot update/delete orders. **Never** paste the `service_role` / `sb_secret_` key into this repo.

### 4. Allow your website addresses (redirect URLs)

Supabase email links (confirmation + password reset) only redirect to addresses on the allow-list.

1. **Authentication → URL Configuration**.
2. **Site URL:** `https://riyanxx960-ops.github.io/therootx/`
3. **Redirect URLs:**
   - `https://riyanxx960-ops.github.io/therootx/**`
   - `https://riyanxx960-ops.github.io/therootx/auth.html?mode=login`
   - `https://riyanxx960-ops.github.io/therootx/auth.html?mode=reset`
   - local testing: `http://localhost:8123/**`
4. Save.

If you later connect a custom domain (e.g. `https://therootx.in/`), update **Site URL** and add `https://therootx.in/**` (plus the two `auth.html?mode=...` URLs) to **Redirect URLs**.

### 5. Email confirmation (current setting: OFF)

**Authentication → Sign In / Providers → Email** (scroll to **User Signups**):

- **Confirm email = OFF (current):** clients are logged in immediately after signup — best when using Supabase's rate-limited built-in email. Password reset by email still works.
- **Confirm email = ON:** after signup the client gets a confirmation email and clicks the link once, then logs in. The site already handles this ("Check your inbox…" banner + **Resend link** button). Requires reliable email delivery (custom SMTP recommended).

### 6. Test it

1. Open the live site (or local preview) in **two different browsers / devices** (e.g. Chrome on laptop + phone).
2. Sign up on device A (`auth.html?mode=signup`). If confirmation is ON, confirm the email first.
3. Log in on device B with the same email + password → you should see the same "My dashboard".
4. Send a brief on device A → reload device B → the brief is in **My projects** on both.
5. Log out on one device → the other stays logged in.
6. **Forgot?** → enter email → open the received link → set a new password → log in with it.
7. In Supabase **Table Editor → orders / profiles** the same rows are visible to you as the owner.

> Verified on 27 Dec 2026 against the live project: signup → dashboard → brief saved → reload → login in a second fresh browser context → same brief visible → logout → login again; second account cannot see the first account's orders; direct REST calls with the publishable key alone return no rows; forged inserts into `orders` for another user are blocked (RLS 42501). All test rows were deleted afterwards.

### 7. How the owner sees orders in cloud mode

- **Supabase Dashboard → Table Editor → `orders`** shows every brief from every device, newest first (`created_at`). Edit `status` and `admin_notes` directly there.
- The **admin panel (`admin.html`) still reads only its own browser's localStorage** (plus anything you paste into **Import brief**). It is intentionally separate from Supabase so the owner panel keeps working without a Supabase login.
- **Deleting data:** delete rows in Table Editor, or delete the user in **Authentication → Users** (profile + orders cascade-delete).

### 8. What changed in the code (quick map)

| File | Change |
|---|---|
| `config.js` | `loginEnabled` (currently `false`) + `supabase: { url, anonKey }` — filled for the Therootx project (login is active only when `loginEnabled: true`; blank keys + `loginEnabled: true` = local account mode). |
| `vendor/supabase.min.js` | Supabase JS SDK v2 (MIT), loaded **only** when keys are filled. |
| `store.js` | Cloud mode: `signup`, `login`, `logout`, `whenReady`, `listMyOrders`, `createOrder`, `requestPasswordReset`, `completePasswordReset`, `resendConfirmation`. Local mode functions untouched. |
| `auth.js` / `auth.html` | Async handling, "check your inbox" signup flow, resend confirmation, cloud password reset (email link → new password). |
| `dashboard.js` / `dashboard.html` | Waits for session restore, loads briefs from the cloud, async submit + error states. |
| `supabase/schema.sql` | Tables + RLS + signup trigger. |

### 9. Troubleshooting

| Problem | Fix |
|---|---|
| "Cloud login script could not load" | `vendor/supabase.min.js` is missing from the deploy, or the visitor is offline. Re-upload the `vendor/` folder. |
| "The cloud database is not set up yet" | Run `supabase/schema.sql` in the Supabase SQL Editor. |
| Signup works but no email arrives | Confirmation is OFF in this project, so no signup email is needed. For password-reset emails: check spam; the built-in sender is rate-limited (wait a few minutes); configure custom SMTP for reliable delivery. |
| Reset link opens the site but shows "reset link is invalid or has expired" | Link was already used or older than 1 hour; request a new one. Also make sure the **Redirect URLs** in step 4 include `auth.html?mode=reset`. |
| Login says "Email not confirmed" | Only happens if you turn **Confirm email** back ON — open the confirmation email (or click **Resend link** under the message). |
| Redirect goes to `localhost` in production | **Site URL** in Supabase is still localhost — set it to your live URL and add the live redirect URLs (step 4). |
| Clicking the reset link logs me in without asking a new password | Your **Redirect URL** points somewhere other than `auth.html?mode=reset`; re-add it in step 4. |
| I don't want cloud mode anymore | Clear both `supabase.url` and `supabase.anonKey` in `config.js` and push. The site falls back to local browser mode; existing local accounts still work. |
