# Supabase setup — real multi-device login

By default Therootx works in **local mode**: accounts and briefs live in the browser's `localStorage` (this device only). To turn on **real cloud login** (sign up on a phone, log in on a laptop, briefs sync everywhere), connect a free Supabase project — about 10 minutes, no coding.

> The site works exactly as before until you paste the two values into `config.js`. Nothing breaks if you leave them blank.

---

## 1. Create a free Supabase project

1. Go to [supabase.com](https://supabase.com) → **Start your project** → sign in with GitHub (free tier is enough).
2. **New project** → pick a name (e.g. `therootx`), a strong database password (store it safely), region closest to India (`Mumbai` / `Singapore`) → **Create new project**.
3. Wait ~1–2 minutes until the project dashboard opens.

## 2. Run the database schema (one paste)

1. In the project: left sidebar → **SQL Editor** → **New query**.
2. Open `supabase/schema.sql` from this folder, copy **all** of it, paste into the editor → **Run**.
3. You should see **Success**. This creates the `profiles` and `orders` tables with Row Level Security (each client can only see/create their own data) and an auto-profile trigger on signup.

## 3. Paste the two keys into `config.js`

1. In Supabase: **Project Settings → API** (or the **Connect** button on the project overview).
2. Copy:
   - **Project URL** (`https://xxxxxxxxxxxx.supabase.co`)
   - **anon / public** key (`eyJhbGciOi...` — the long public key, NOT the `service_role` secret)
3. Open `config.js` and fill:

```js
  supabase: {
    url: "https://xxxxxxxxxxxx.supabase.co",
    anonKey: "eyJhbGciOi..."
  },
```

4. Save → commit → push. That's it — the next deploy runs in cloud mode.

> **Security:** the `anon` key is safe to put in browser code because Row Level Security is enabled — a visitor can only read/create their own profile and briefs. **Never** paste the `service_role` key into this repo (it bypasses all security and must stay private).

## 4. Allow your website addresses (redirect URLs)

Supabase emails (confirmation + password reset links) only redirect to addresses on your allow-list.

1. In Supabase: **Authentication → URL Configuration**.
2. **Site URL:** `https://riyanxx960-ops.github.io/therootx/` (or your custom domain).
3. **Redirect URLs** — add these (one per line, click **Add URL** each time):
   - `https://riyanxx960-ops.github.io/therootx/auth.html`
   - `https://riyanxx960-ops.github.io/therootx/auth.html?**`  (or add both `auth.html?mode=reset` and `auth.html?mode=login`)
   - for local testing: `http://localhost:8000/auth.html` and `http://localhost:8123/auth.html`
4. Save.

If you later connect a custom domain (e.g. `https://therootx.in/`), update **Site URL** and add `https://therootx.in/auth.html` to **Redirect URLs** too.

## 5. Email confirmation (choose one)

In Supabase: **Authentication → Sign In / Providers → Email** (or **Authentication → Providers → Email**):

- **Confirm email = ON (recommended):** after signup the client gets a confirmation email and clicks the link once, then logs in. The site shows "Check your inbox…" automatically. (If they log in before confirming, a **Resend link** button appears.)
- **Confirm email = OFF:** clients are logged in immediately after signup (no email needed). You can still keep password reset by email.

> **Email limits on the free tier:** Supabase's built-in email sender is meant for testing and allows only a few emails per hour. For real clients, set up your own free SMTP in **Authentication → SMTP Settings** (e.g. Resend or Brevo — free tiers are plenty for a small studio). Otherwise confirmation / reset emails may be delayed.

## 6. Test it

1. Open the live site (or local preview) in **two different browsers / devices** (e.g. Chrome on laptop + phone).
2. Sign up on device A (`auth.html?mode=signup`). Confirm the email if confirmation is ON.
3. Log in on device B with the same email + password → you should see the same "My dashboard".
4. Send a brief on device A → reload device B → the brief is in **My projects** on both.
5. Log out on one device → the other stays logged in.
6. **Forgot password?** → enter email → open the received link → set a new password → log in with it.
7. In Supabase **Table Editor → orders / profiles** the same rows are visible to you as the owner.

## 7. How the owner sees orders in cloud mode

- **Supabase Dashboard → Table Editor → `orders`** shows every brief from every device, newest first (`created_at`). Edit `status` (`new` → `review` → `progress` → `delivered` / `cancelled`) and `admin_notes` directly there — the client sees the updated status the next time their dashboard loads.
- The **admin panel (`admin.html`) still reads only its own browser's localStorage** (plus anything you paste into **Import brief**). It is intentionally separate from Supabase so the owner panel keeps working without a Supabase login. Use `TXB1…` brief code import as before, or use the Supabase Table Editor.
- **Deleting data:** delete rows in Supabase Table Editor, or delete the user in **Authentication → Users** (their profile and orders cascade-delete automatically).

## 8. What changed in the code (quick map)

| File | Change |
|---|---|
| `config.js` | New `supabase: { url, anonKey }` block (blank = local mode). |
| `vendor/supabase.min.js` | Supabase JS SDK v2 (MIT), loaded **only** when keys are filled. |
| `store.js` | Cloud mode: `signup`, `login`, `logout`, `whenReady`, `listMyOrders`, `createOrder`, `requestPasswordReset`, `completePasswordReset`, `resendConfirmation`. Local mode functions untouched. |
| `auth.js` / `auth.html` | Async handling, "check your inbox" signup flow, resend confirmation, cloud password reset (email link → new password). |
| `dashboard.js` / `dashboard.html` | Waits for session restore, loads the briefs from the cloud, async submit + error states. |
| `supabase/schema.sql` | Tables + RLS + signup trigger. |

## 9. Troubleshooting

| Problem | Fix |
|---|---|
| "Cloud login script could not load" | `vendor/supabase.min.js` is missing from the deploy, or the visitor is offline. Re-upload the `vendor/` folder. |
| "The cloud database is not set up yet" | Run `supabase/schema.sql` in the Supabase SQL Editor. |
| Signup works but no email arrives | Check spam; on the free built-in email service wait a few minutes (rate-limited) and use **Resend link**; configure custom SMTP for reliable delivery. |
| Reset link opens the site but shows "reset link is invalid or has expired" | Link was already used or older than 1 hour; request a new one. Also make sure the **Redirect URLs** in step 4 include `auth.html`. |
| Login says "Email not confirmed" | Open the confirmation email (or click **Resend link** under the message). |
| Redirect goes to `localhost` in production | **Site URL** in Supabase still points to localhost — set it to your live URL and add the live redirect URLs (step 4). |
| Clicking the reset link logs me in without asking a new password | Your **Redirect URL** is pointing somewhere other than `auth.html?mode=reset`; re-add it in step 4. |
| I don't want cloud mode anymore | Clear both `supabase.url` and `supabase.anonKey` in `config.js` and push. The site falls back to local browser mode; existing local accounts still work. |
