const express = require('express');
const path = require('path');
const bcrypt = require('bcrypt');
const session = require('express-session');
const { v4: uuidv4 } = require('uuid');
const mysql = require('mysql2/promise');

// Configure DB via env vars or defaults (change for production)
const DB_CONFIG = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASS || 'Qilqil.123',
  database: process.env.DB_NAME || 'apikeys'
};
// Support custom port via DB_PORT env var
if (process.env.DB_PORT) {
  const p = parseInt(process.env.DB_PORT, 10);
  if (!isNaN(p)) DB_CONFIG.port = p;
}

let pool;
async function initDb() {
  pool = mysql.createPool({
    host: DB_CONFIG.host,
    user: DB_CONFIG.user,
    password: DB_CONFIG.password,
    database: DB_CONFIG.database,
    port: DB_CONFIG.port || 3309,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
  });
  // Note: tables should be created by running db/schema.sql before starting
}

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.use(session({
  secret: 'dev-secret-change-this',
  resave: false,
  saveUninitialized: false,
}));

function requireAdmin(req, res, next) {
  if (req.session && req.session.isAdmin) return next();
  return res.redirect('/login');
}


app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

// API: Admin register
app.post('/api/admin/register', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
  const conn = await pool.getConnection();
  try {
    const [rows] = await conn.query('SELECT id FROM admins WHERE email = ?', [email]);
    if (rows.length) return res.status(400).json({ error: 'Email exists' });
    const passwordHash = await bcrypt.hash(password, 10);
    await conn.query('INSERT INTO admins (email, password_hash, created_at) VALUES (?, ?, NOW())', [email, passwordHash]);
    res.json({ success: true });
  } finally { conn.release(); }
});


// API: Admin login (creates session)
app.post('/api/admin/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
  const conn = await pool.getConnection();
  try {
    const [rows] = await conn.query('SELECT id, password_hash FROM admins WHERE email = ?', [email]);
    if (!rows.length) return res.status(401).json({ error: 'Invalid credentials' });
    const admin = rows[0];
    const ok = await bcrypt.compare(password, admin.password_hash);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
    req.session.isAdmin = true;
    req.session.adminId = admin.id;
    req.session.adminUser = email;
    res.json({ success: true });
  } finally { conn.release(); }
});

app.get('/logout', (req, res) => {
  req.session.destroy(() => res.redirect('/'));
});

// API: Get current admin info
app.get('/api/admin/me', (req, res) => {
  if (req.session && req.session.isAdmin) return res.json({ isAdmin: true, username: req.session.adminUser });
  return res.json({ isAdmin: false });
});

// API: User registration (returns api key in JSON)
app.post('/api/users/register', async (req, res) => {
  const { firstName, lastName, email } = req.body;
  if (!firstName || !lastName || !email) return res.status(400).json({ error: 'First name, last name and email required' });
  const conn = await pool.getConnection();
  try {
    const [exists] = await conn.query('SELECT id, api_key FROM users WHERE email = ?', [email]);
    if (exists.length) return res.json({ apiKey: exists[0].api_key });
    const apiKey = uuidv4();
    await conn.query('INSERT INTO users (first_name, last_name, email, api_key, created_at) VALUES (?, ?, ?, ?, NOW())', [firstName, lastName, email, apiKey]);
    res.json({ apiKey });
  } finally { conn.release(); }
});

// Admin-only middleware for API
function requireAdminApi(req, res, next) {
  if (req.session && req.session.isAdmin) return next();
  return res.status(401).json({ error: 'Unauthorized' });
}

// API: list users (admin)
app.get('/api/users', requireAdminApi, async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const [rows] = await conn.query('SELECT id, first_name, last_name, email, api_key, created_at FROM users ORDER BY created_at DESC');
    res.json({ users: rows });
  } finally { conn.release(); }
});

// API: delete user (admin)
app.delete('/api/users/:id', requireAdminApi, async (req, res) => {
  const id = req.params.id;
  const conn = await pool.getConnection();
  try {
    await conn.query('DELETE FROM users WHERE id = ?', [id]);
    res.json({ success: true });
  } finally { conn.release(); }
});

const PORT = process.env.PORT || 3000;
initDb().then(() => {
  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
}).catch(err => {
  console.error('Failed to initialize DB pool:', err);
  process.exit(1);
});
