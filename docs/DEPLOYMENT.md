# BetLink production deployment guide

Goal: run BetLink as a public rental marketplace with:

- **Render** hosting the Node.js/Express app (API + frontend + Socket.IO)
- **Railway** hosting production MySQL
- An **empty-by-default** database (no demo users or listings)

Do not invent credentials. Create accounts on Render, Railway, and (optionally) Cloudinary yourself.

---

## 1. Local development (XAMPP)

### Requirements

- Node.js 18+
- XAMPP with MySQL started

### Database

1. Start **MySQL** in the XAMPP Control Panel.
2. Import `backend/database/schema.sql` in phpMyAdmin (safe — does not drop data).
3. Copy env file:

```bash
cd backend
copy .env.example .env
```

4. Generate and set `JWT_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

5. Apply migrations (adds messaging `read_at` for existing DBs):

```bash
npm install
npm run migrate
```

6. Optional local demo data only (never in production):

```bash
npm run seed -- --confirm-seed
```

7. Start:

```bash
npm start
```

Open http://localhost:3000

### Empty local DB + first admin

Skip seed. Create only an admin (password is prompted interactively and is not passed on the command line):

```bash
npm run create-admin -- --email you@example.com --name "Site Admin"
```

### Clean known seed accounts (local only)

```bash
# PowerShell
$env:CONFIRM_CLEANUP="YES"; npm run cleanup-seed
```

---

## 2. Provision Railway MySQL

1. Create a Railway project.
2. Add a **MySQL** plugin/service.
3. Copy connection values (`MYSQLHOST`, `MYSQLPORT`, `MYSQLUSER`, `MYSQLPASSWORD`, `MYSQLDATABASE`) or the `MYSQL_URL` / `DATABASE_URL`.
4. Import schema:
   - Use a MySQL client / Railway query interface / temporary tunnel.
   - Run the contents of `backend/database/schema.sql`.
   - Then run migrations (`npm run migrate` against the Railway DB from your machine with production DB env vars), or apply `backend/database/migrations/*.sql` manually.
5. **Do not** run `npm run seed` against Railway.

### Example env mapping for the app

```env
DB_HOST=<railway-host>
DB_PORT=<railway-port>
DB_USER=<railway-user>
DB_PASSWORD=<railway-password>
DB_NAME=<railway-database>
DB_SSL=true
# or
DATABASE_URL=mysql://user:pass@host:port/db
```

### Backup / restore

- Backup: `mysqldump -h HOST -P PORT -u USER -p DBNAME > betlink-backup.sql`
- Restore: `mysql -h HOST -P PORT -u USER -p DBNAME < betlink-backup.sql`

Always confirm you are pointing at the intended environment before restoring.

---

## 3. Deploy the app on Render

Frontend files live at the **repository root** (`index.html`, `css/`, `js/`, `pages/`, `images/`). Express resolves them with `path.join(__dirname, "../..")` from `backend/src`.

**Do not set the Render Root Directory to `backend/`.** That can make the layout harder to reason about and is unnecessary. Use the **repository root**.

### Recommended settings

| Setting | Value |
|---------|--------|
| Root Directory | *(leave empty / repository root)* |
| Build Command | `cd backend && npm install` |
| Start Command | `cd backend && npm start` |

`render.yaml` in the repo uses these commands (no `rootDir: backend`).

### Environment variables

| Variable | Notes |
|----------|--------|
| `NODE_ENV` | `production` |
| `HOST` | `0.0.0.0` |
| `PORT` | provided by Render (do not hardcode) |
| `TRUST_PROXY` | `1` |
| `JWT_SECRET` | long random secret |
| `APP_PUBLIC_URL` | your public https URL (e.g. `https://betlink.onrender.com`) for CSRF/origin checks |
| `DB_HOST` / `DB_PORT` / `DB_USER` / `DB_PASSWORD` / `DB_NAME` | Railway MySQL |
| `DB_SSL` | `true` for Railway |
| `COOKIE_SECURE` | `true` |
| `COOKIE_SAMESITE` | `lax` |
| `CLOUDINARY_*` | optional but recommended for uploads |

CORS (`CORS_ORIGIN`) is only required if the frontend is hosted on a **different** origin than the API. Same-origin Express hosting does not need it.

### After first deploy

1. Visit `/api/health` and confirm:
   - `"database": "connected"`
   - `"frontend.indexPresent": true`
   - `"realtime": true` and `"socketPath": "/socket.io"`
2. Apply migrations against Railway if not already applied (`npm run migrate` with production DB env vars from a secure machine).
3. Create the first admin interactively:

```bash
cd backend
# with production DB_* in the environment
npm run create-admin -- --email you@example.com --name "Site Admin"
```

You will be prompted for the password (hidden). Do not pass `--password`.

### Important production rules

- Seed script **refuses** to run when `NODE_ENV=production`.
- Schema import uses the safe `schema.sql` path.
- Destructive reset (`schema.reset.sql`) and seed require explicit confirmation and are for local/dev only.

---

## 4. Image storage (Cloudinary)

Render’s filesystem is ephemeral. Property photo uploads use Cloudinary when configured.

1. Create a Cloudinary account.
2. Set:

```env
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
CLOUDINARY_FOLDER=betlink
```

3. Without these variables, listing creation still works with preset gallery images, but photo upload returns a clear configuration error.

---

## 5. Authentication in production

- Durable browser session: **HTTP-only** cookie
- Optional JWT kept **in memory for the current tab only** (Socket.IO/API Bearer fallback)
- Cookie-authenticated mutating API calls are origin-checked (`originGuard`)
- Deactivated users are rejected on HTTP and Socket.IO auth after `is_active` re-check

Details: [`backend/docs/AUTH.md`](../backend/docs/AUTH.md)

---

## 6. Verify real-time messaging

1. Register two users (or use admin + one user).
2. Publish a listing as user A.
3. As user B, open the listing → **Send Message**.
4. Open **Messages** on both accounts.
5. Confirm:
   - Instant delivery without refresh
   - Conversation sidebar preview updates
   - Unread badge clears after opening
   - Typing indicator appears while the other user types
   - Online/offline label updates
   - Messages remain after refresh / reconnect

---

## 7. Troubleshooting

| Symptom | Check |
|---------|--------|
| App boots but DB disconnected | Railway credentials, `DB_SSL=true`, firewall/public networking |
| 502 on Render | Logs for crash; ensure `PORT`/`HOST=0.0.0.0` |
| Frontend 404 / blank CSS | Root Directory must be repo root; health `frontend.indexPresent` must be true |
| Socket.IO fails | Same origin; cookie present; WebSocket support on proxy |
| 403 Invalid request origin | Set `APP_PUBLIC_URL` to the public https URL |
| Uploads fail with 503 | Cloudinary env vars missing |
| Login works then 403 | Account deactivated by admin |
| Empty Explore | Expected until real users publish listings |

---

## 8. Pre-launch checklist

- [ ] Railway MySQL provisioned and schema imported
- [ ] Migrations applied
- [ ] Render web service uses **repo root** + `cd backend && npm …` commands
- [ ] `/api/health` shows DB connected and `frontend.indexPresent: true`
- [ ] `JWT_SECRET` set (not a placeholder)
- [ ] `APP_PUBLIC_URL` set
- [ ] First admin created interactively (no seed data)
- [ ] Cloudinary configured (if photo uploads are required)
- [ ] HTTPS working (Render default)
- [ ] Messaging verified with two real accounts
- [ ] Backup process documented for your team
