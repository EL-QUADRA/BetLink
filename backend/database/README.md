# BetLink database (XAMPP + MySQL)

## Safe first-time setup

1. Start **MySQL** from the XAMPP Control Panel.
2. Open phpMyAdmin: http://localhost/phpmyadmin
3. Import **`schema.sql`**  
   Safe file: creates the database/tables if missing and does **not** drop existing tables.
4. Configure `backend/.env` from `.env.example`.
5. Run migrations:

```bash
cd backend
npm install
npm run migrate
```

## Empty production-like database

Do **not** seed. Create only an administrator:

```bash
npm run create-admin -- --email admin@example.com --password "StrongPass123!" --name "Admin"
```

## Optional local demo seed (destructive)

Confirmation required. Blocked when `NODE_ENV=production`.

```bash
npm run seed -- --confirm-seed
```

## Remove known seed accounts only

```powershell
$env:CONFIRM_CLEANUP="YES"
npm run cleanup-seed
```

This deletes only known seed emails and relies on foreign keys to cascade related rows. It does not truncate tables or delete unrelated users.

## Destructive reset (intentional wipe only)

1. Import **`schema.reset.sql`**
2. Import **`schema.sql`**
3. Run `npm run migrate`
4. Optionally seed or create-admin

## Railway / production

- Import `schema.sql`, then apply `database/migrations/*.sql` (or `npm run migrate` with production DB env vars).
- Never run seed against production.
- Prefer `DB_SSL=true` (or Railway `DATABASE_URL` + SSL).

## Backup / restore

```bash
mysqldump -h HOST -P PORT -u USER -p DBNAME > backup.sql
mysql -h HOST -P PORT -u USER -p DBNAME < backup.sql
```
