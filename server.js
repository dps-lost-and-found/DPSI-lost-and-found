require('dotenv').config();
const express = require('express');
const session = require('express-session');
const SQLiteStore = require('connect-sqlite3')(session);
const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');
const crypto = require('node:crypto');
const nodemailer = require('nodemailer');
const path = require('node:path');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';
if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32) {
  console.error('Set SESSION_SECRET in .env to a random value of at least 32 characters.');
  process.exit(1);
}
if (isProduction) app.set('trust proxy', 1);

const db = new Database(path.join(__dirname, 'lost-found.db'));
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE COLLATE NOCASE,
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id),
    name TEXT NOT NULL,
    type TEXT NOT NULL CHECK(type IN ('Lost','Found')),
    location TEXT NOT NULL,
    date TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    private_clue TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS claims (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    item_id INTEGER NOT NULL REFERENCES items(id) ON DELETE CASCADE,
    claimant_id INTEGER NOT NULL REFERENCES users(id),
    proof TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Pending' CHECK(status IN ('Pending','Accepted','Declined')),
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(item_id, claimant_id)
  );
`);

app.use(helmet({ contentSecurityPolicy: { directives: {
  defaultSrc: ["'self'"], scriptSrc: ["'self'"], styleSrc: ["'self'"],
  imgSrc: ["'self'", 'data:'], connectSrc: ["'self'"], objectSrc: ["'none'"],
  upgradeInsecureRequests: isProduction ? [] : null
}}}));
app.use(express.json({ limit: '20kb' }));
app.use(session({
  name: 'dps.sid',
  store: new SQLiteStore({ db: 'sessions.db', dir: __dirname }),
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, secure: isProduction, sameSite: 'strict', maxAge: 1000 * 60 * 60 * 8 }
}));

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: 'draft-7', legacyHeaders: false });
const createLimiter = rateLimit({ windowMs: 60 * 60 * 1000, limit: 30, standardHeaders: 'draft-7', legacyHeaders: false });
const clean = (value, max = 200) => typeof value === 'string' ? value.trim().slice(0, max) : '';

// Email is optional in local development. Configure EMAIL_USER and EMAIL_PASS in .env.
const mailer = process.env.EMAIL_USER && process.env.EMAIL_PASS
  ? nodemailer.createTransport({
      service: process.env.EMAIL_SERVICE || 'gmail',
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
    })
  : null;

async function sendEmail({ to, subject, text }) {
  if (!mailer) {
    console.log('Email not sent: configure EMAIL_USER and EMAIL_PASS in .env');
    return;
  }
  try {
    await mailer.sendMail({
      from: `DPS Lost & Found <${process.env.EMAIL_USER}>`,
      to, subject, text
    });
    console.log(`Email sent to ${to}`);
  } catch (error) {
    // Email failures should not undo a successful website action.
    console.error('Email delivery failed:', error.message);
  }
}
function requireAuth(req, res, next) {
  if (!req.session.userId) return res.status(401).json({ error: 'Please sign in to continue.' });
  next();
}
function csrf(req, res, next) {
  if (req.method === 'GET' || req.method === 'HEAD') return next();
  const sent = req.get('x-csrf-token');
  if (!sent || !req.session.csrfToken || !crypto.timingSafeEqual(Buffer.from(sent), Buffer.from(req.session.csrfToken))) {
    return res.status(403).json({ error: 'Security check failed. Refresh and try again.' });
  }
  next();
}
app.use('/api', csrf);

app.post('/api/register', authLimiter, async (req, res) => {
  const name = clean(req.body.name, 70);
  const email = clean(req.body.email, 254).toLowerCase();
  const password = typeof req.body.password === 'string' ? req.body.password : '';
  if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8 || password.length > 72) {
    return res.status(400).json({ error: 'Enter a name, valid email and password of 8–72 characters.' });
  }
  try {
    const hash = await bcrypt.hash(password, 12);
    const result = db.prepare('INSERT INTO users (name,email,password_hash) VALUES (?,?,?)').run(name, email, hash);
    req.session.regenerate(err => {
      if (err) return res.status(500).json({ error: 'Could not start your session.' });
      req.session.userId = Number(result.lastInsertRowid);
      req.session.csrfToken = crypto.randomBytes(32).toString('hex');
      req.session.save(err2 => {
        if (err2) return res.status(500).json({ error: 'Could not save your session.' });
        sendEmail({
          to: email,
          subject: 'Welcome to DPS Lost & Found',
          text: `Hello ${name},\n\nYour DPS Lost & Found account has been created successfully. Sign in to report or search for items.\n\nDPS Lost & Found`
        });
        res.status(201).json({ user: { id: Number(result.lastInsertRowid), name, email }, csrfToken: req.session.csrfToken });
      });
    });
  } catch (error) {
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') return res.status(409).json({ error: 'That email is already registered. Please sign in.' });
    res.status(500).json({ error: 'Could not create your account.' });
  }
});

app.post('/api/login', authLimiter, async (req, res) => {
  const email = clean(req.body.email, 254).toLowerCase();
  const password = typeof req.body.password === 'string' ? req.body.password : '';
  const user = db.prepare('SELECT id,name,email,password_hash FROM users WHERE email = ?').get(email);
  if (!user || !(await bcrypt.compare(password, user.password_hash))) return res.status(401).json({ error: 'Email or password is incorrect.' });
  req.session.regenerate(err => {
    if (err) return res.status(500).json({ error: 'Could not start your session.' });
    req.session.userId = user.id;
    req.session.csrfToken = crypto.randomBytes(32).toString('hex');
    req.session.save(err2 => {
      if (err2) return res.status(500).json({ error: 'Could not save your session.' });
      res.json({ user: { id: user.id, name: user.name, email: user.email }, csrfToken: req.session.csrfToken });
    });
  });
});

app.get('/api/me', (req, res) => {
  if (!req.session.userId) return res.json({ user: null });
  const user = db.prepare('SELECT id,name,email FROM users WHERE id = ?').get(req.session.userId);
  if (!user) return res.json({ user: null });
  if (!req.session.csrfToken) req.session.csrfToken = crypto.randomBytes(32).toString('hex');
  res.json({ user, csrfToken: req.session.csrfToken });
});

app.post('/api/logout', requireAuth, (req, res) => {
  req.session.destroy(err => {
    if (err) return res.status(500).json({ error: 'Could not sign out.' });
    res.clearCookie('dps.sid', { httpOnly: true, sameSite: 'strict', secure: isProduction });
    res.json({ ok: true });
  });
});

app.get('/api/items', requireAuth, (req, res) => {
  const items = db.prepare(`SELECT items.id, items.name, items.type, items.location, items.date,
    items.description, items.created_at, users.name AS reporter
    FROM items JOIN users ON users.id = items.user_id ORDER BY items.id DESC`).all();
  res.json({ items });
});

app.post('/api/items', requireAuth, createLimiter, (req, res) => {
  const name = clean(req.body.name, 100);
  const type = req.body.type;
  const location = clean(req.body.location, 150);
  const date = clean(req.body.date, 10);
  const description = clean(req.body.description, 1000);
  const privateClue = clean(req.body.privateClue, 500);
  if (name.length < 2 || !['Lost','Found'].includes(type) || !location || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return res.status(400).json({ error: 'Please complete the item name, type, location and date.' });
  }
  const result = db.prepare(`INSERT INTO items (user_id,name,type,location,date,description,private_clue)
    VALUES (?,?,?,?,?,?,?)`).run(req.session.userId, name, type, location, date, description, privateClue);
  res.status(201).json({ id: Number(result.lastInsertRowid) });
});

// A claim includes a detail only the real owner should know. It is kept private.
app.post('/api/items/:id/claims', requireAuth, createLimiter, (req, res) => {
  const itemId = Number(req.params.id);
  const item = db.prepare(`SELECT items.id, items.user_id, items.name, users.name AS owner_name, users.email AS owner_email FROM items JOIN users ON users.id = items.user_id WHERE items.id = ?`).get(itemId);
  const proof = clean(req.body.proof, 500);
  if (!item) return res.status(404).json({ error: 'Item not found.' });
  if (item.user_id === req.session.userId) return res.status(400).json({ error: 'You cannot claim your own report.' });
  if (proof.length < 8) return res.status(400).json({ error: 'Please describe a specific identifying feature (at least 8 characters).' });
  try {
    db.prepare('INSERT INTO claims (item_id,claimant_id,proof) VALUES (?,?,?)').run(itemId, req.session.userId, proof);
    sendEmail({
      to: item.owner_email,
      subject: 'A student has claimed an item',
      text: `Hello ${item.owner_name},\n\nSomeone has submitted a claim for your reported item: ${item.name}. Sign in to DPS Lost & Found to review the claim.\n\nFor privacy, the identifying description is available only inside your signed-in account.\n\nDPS Lost & Found`
    });
    res.status(201).json({ ok: true, message: 'Claim submitted privately for review.' });
  } catch (error) {
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') return res.status(409).json({ error: 'You have already submitted a claim for this item.' });
    res.status(500).json({ error: 'Could not submit your claim.' });
  }
});

// Only the person who posted an item can review its claims.
app.get('/api/my-claims', requireAuth, (req, res) => {
  const claims = db.prepare(`SELECT claims.id, claims.proof, claims.status, claims.created_at,
    items.name AS item_name, users.name AS claimant_name, users.email AS claimant_email
    FROM claims JOIN items ON items.id = claims.item_id JOIN users ON users.id = claims.claimant_id
    WHERE items.user_id = ? ORDER BY claims.id DESC`).all(req.session.userId);
  res.json({ claims });
});
app.patch('/api/claims/:id', requireAuth, (req, res) => {
  const status = req.body.status;
  if (!['Accepted','Declined'].includes(status)) return res.status(400).json({ error: 'Invalid decision.' });
  const claim = db.prepare(`SELECT claims.id, items.name AS item_name, users.name AS claimant_name, users.email AS claimant_email
    FROM claims JOIN items ON items.id = claims.item_id JOIN users ON users.id = claims.claimant_id
    WHERE claims.id = ? AND items.user_id = ?`).get(Number(req.params.id), req.session.userId);
  if (!claim) return res.status(404).json({ error: 'Claim not found.' });
  db.prepare('UPDATE claims SET status = ? WHERE id = ?').run(status, claim.id);
  sendEmail({
    to: claim.claimant_email,
    subject: `Your claim was ${status.toLowerCase()}`,
    text: `Hello ${claim.claimant_name},\n\nYour claim for \"${claim.item_name}\" has been ${status.toLowerCase()}. Sign in to DPS Lost & Found to see the latest details.\n\nDPS Lost & Found`
  });
  res.json({ ok: true });
});

// The sign-in screen is public; the actual lost-and-found app is served only after login.
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
app.use(express.static(path.join(__dirname, 'public'), { index: false }));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Something went wrong. Please try again.' });
});
app.listen(PORT, () => console.log(`DPS Lost & Found running at http://localhost:${PORT}`));
