# BetLink

BetLink is a rental marketplace for Ethiopia: browse homes, save favorites, message owners, submit rental requests, and publish your own listings.

One universal account type — there are no separate renter/owner registration roles. Ownership is determined by who created a listing.

## Stack

- Frontend: HTML, CSS, vanilla JavaScript
- Backend: Node.js + Express (serves API, frontend, and Socket.IO)
- Database: MySQL (`mysql2`)
- Local DB: XAMPP MySQL / phpMyAdmin
- Production target: **Render** (app) + **Railway** (MySQL)

## Quick local setup

1. Install [Node.js 18+](https://nodejs.org/) and [XAMPP](https://www.apachefriends.org/).
2. Start **MySQL** in XAMPP.
3. Import `backend/database/schema.sql` in phpMyAdmin (safe import).
4. Configure env:

```bash
cd backend
copy .env.example .env
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Paste the generated value into `JWT_SECRET` in `backend/.env`.

5. Install, migrate, start:

```bash
npm install
npm run migrate
npm start
```

Open http://localhost:3000

### Empty marketplace (recommended for production-like local)

Do **not** seed. Create only an admin:

```bash
npm run create-admin -- --email admin@example.com --name "Admin"
```

The script prompts for the password interactively (hidden). Do not pass `--password`.

### Optional local demo seed

Destructive and blocked in production:

```bash
npm run seed -- --confirm-seed
```

Demo password for seeded users: `Password123!`

Remove known seed accounts later:

```powershell
$env:CONFIRM_CLEANUP="YES"; npm run cleanup-seed
```

## Production deployment

See the full guide: [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md)

Summary:

1. Provision Railway MySQL and import `schema.sql` + migrations.
2. Deploy the Express app to Render (`HOST=0.0.0.0`, platform `PORT`, `DB_*`, `JWT_SECRET`, `COOKIE_SECURE=true`).
3. Create the first admin with `create-admin` (no demo listings).
4. Configure Cloudinary for durable photo uploads.

## Features

- Registration / login with HTTP-only cookie + JWT hybrid auth
- Explore, favorites, rental requests, profile, contact form
- Property create/edit/delete with ownership checks
- Admin moderation: hide/feature/delete listings, deactivate users
- Real-time messaging (Socket.IO): live delivery, unread counts, read receipts, typing, presence
- Empty states for marketplace pages when no data exists
- Cloudinary uploads when configured (preset images still available)

## Documentation

- Deployment: [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md)
- API: [`backend/docs/API.md`](backend/docs/API.md)
- Auth: [`backend/docs/AUTH.md`](backend/docs/AUTH.md)
- Database: [`backend/database/README.md`](backend/database/README.md)
- Testing checklist: [`backend/docs/TESTING.md`](backend/docs/TESTING.md)

## Tests

```bash
cd backend
npm test
```

## Project layout

```text
BetLink/
  index.html, pages/, css/, js/, images/
  docs/DEPLOYMENT.md
  backend/
    src/                 # Express app, Socket.IO, services
    database/            # schema + migrations
    scripts/             # seed, migrate, create-admin, cleanup-seed
    test/                # automated tests
    .env.example
```

## Security notes

- Never commit `.env` or real secrets.
- Never seed production.
- Deactivated accounts lose API access immediately.
- Uploads require Cloudinary in durable hosting environments.
