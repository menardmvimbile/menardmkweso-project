# Deploy Mango Executive Lodge to cPanel (easy method)

This package is **build-ready**: the React frontend is already compiled
(`public/build/`) and PHP dependencies are bundled (`vendor/`), so you do
**not** need Node.js or Composer on the server.

The included root `.htaccess` automatically routes all traffic into Laravel's
`public/` folder — so you can simply upload the whole app into your domain
folder.

---

## What you need from cPanel
- File Manager (or FTP)
- MySQL Databases
- phpMyAdmin
- PHP version **8.2 or 8.3** (set in "MultiPHP Manager")

---

## Step 1 — Create the database
1. cPanel → **MySQL Databases**.
2. Create a database, e.g. `mangodb`. cPanel prefixes it → `cpaneluser_mangodb`.
3. Create a database **user** + password.
4. **Add the user to the database** and grant **ALL PRIVILEGES**.
5. Note the final names (database, user, password) — you'll need them in Step 4.

## Step 2 — Import the data
1. cPanel → **phpMyAdmin** → select your new database on the left.
2. **Import** tab → choose **`mango-db.sql`** (in this package) → **Go**.
3. You should see tables: `users`, `rooms`, `bookings`, `settings`, etc.

## Step 3 — Upload the app
1. Zip is provided as `mangolodge-deploy.zip`.
2. cPanel → **File Manager** → open your domain's folder:
   - Primary domain → `public_html`
   - Subdomain/addon domain → that domain's document root
3. **Upload** `mangolodge-deploy.zip` there, then **Extract** it.
4. After extracting you should see `app/`, `public/`, `vendor/`, `artisan`,
   `.htaccess`, etc. directly inside the folder.

## Step 4 — Configure environment
1. In File Manager, **rename** `.env.production` → `.env`
   (enable "Show Hidden Files (dotfiles)" in File Manager settings if you
   can't see it).
2. **Edit** `.env` and set the values marked `<<< CHANGE`:
   - `APP_URL=https://your-real-domain.com`
   - `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD` from Step 1.
3. Save. (A working `APP_KEY` is already filled in — keep it secret.)

## Step 5 — Permissions
Make these writable by the web server (File Manager → select → Permissions,
or set recursively):
- `storage/`            → **755** (recursive)
- `bootstrap/cache/`    → **755** (recursive)

## Step 5b — Make uploaded images visible (storage symlink)
Uploaded room/news/settings images live in `storage/app/public` and are served
through `public/storage`. Create that link **one** of these ways:
- **Terminal** (if available): `php artisan storage:link`
- **No Terminal**: in File Manager, open `public/`, create a folder/symlink
  named `storage` pointing to `../storage/app/public`. If symlinks aren't
  allowed, create a real `public/storage` folder and upload images there.
(The seeded site has no images yet, so the site still works without this —
but do it before uploading images in the admin panel.)

## Step 6 — Done — visit your site
Open `https://your-domain.com` → the lodge homepage should load.
Admin portal: `https://your-domain.com/login`
  - `superadmin@lodge.com` / `admin@lodge.com` (use your known passwords;
    if unknown, reset via Step 7 Terminal or ask your developer).

---

## If you have SSH / cPanel "Terminal" (recommended, optional)
Run these from the app folder to cache config for speed and (re)generate a key:
```bash
php artisan key:generate            # only if you want a brand-new key
php artisan config:cache
php artisan route:cache
php artisan migrate --force         # alternative to the phpMyAdmin import
```

## Troubleshooting
- **500 error / blank page** → set `APP_DEBUG=true` in `.env` temporarily to
  see the error, then check `storage/logs/laravel.log`. Set it back to `false`.
- **"No application encryption key"** → your `.env` is missing `APP_KEY`
  (Step 4) or you renamed the wrong file.
- **Database connection error** → re-check DB name/user/password and that the
  user is added to the database with privileges (Step 1.4).
- **Assets 404 / unstyled page** → make sure the whole `public/build/` folder
  uploaded. Do not run `npm`/`vite` on the server.
- **Routes 404 (only homepage works)** → mod_rewrite must be enabled and the
  `.htaccess` files must have uploaded (they're hidden dotfiles).

## Security note (read before going live)
This build sets `APP_ENV=production`, which re-activates the strict
Content-Security-Policy and bot filtering that are disabled in local dev.
Separately, there are a few application-level hardening items worth fixing
before real users sign in (server-side price calculation on bookings,
role-escalation guards on user creation, CSV-export escaping). Ask your
developer to address these.
