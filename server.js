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