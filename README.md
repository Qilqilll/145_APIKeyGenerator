# API Key Generator (simple)

This is a minimal Express app providing:

- Admin registration (`/register-admin`)
- Admin login (`/login`) — admins can access `/dashboard`
- User registration (`/register-user`) — returns an API key; users cannot log in
- Dashboard (`/dashboard`) lists users and API keys; admins can delete users

Quick start

1. Install dependencies:

```powershell
cd "d:\Kuliah UMY\Mata Kuliah Semester 5\PWS\145_APIKeyGenerator"
npm install
```

2. Run the server:

```powershell
npm start
```

3. Open `http://localhost:3000` in your browser.

Notes

- Data is stored in `data.json` in the project folder (simple JSON file). For production use, switch to a database.
- Change the session secret in `server.js` before deploying.

Database (MySQL)


1. Create the database and tables. Run the SQL in `db/schema.sql`. Example (MySQL client):

```powershell
mysql -u root -p < db\schema.sql
```

Note: schema was updated to use `admins.email` and `users.first_name/last_name`. If you previously created the database with the old schema, drop the database first or alter tables accordingly:

```sql
DROP DATABASE IF EXISTS apikeys;
mysql -u root -p < db\schema.sql
```

2. Configure DB connection via environment variables if needed:

- `DB_HOST` (default: `localhost`)
- `DB_USER` (default: `root`)
- `DB_PASS` (default: empty)
- `DB_NAME` (default: `apikeys`)
 - `DB_PORT` (default: `3309`) — set this to `3309` if your MySQL listens on that port.

Notes

- Session secret in `server.js` is currently a development secret; change it for production.
- Static pages are in `public/` and communicate with the server through JSON APIs (`/api/*`).
