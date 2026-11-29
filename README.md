# DPS Lost & Found — full-stack version

This project adds a real Node.js backend, a SQLite database, mandatory sign-in, and private item-claim verification.

## Requirements
- Node.js 20 or newer
- npm

## Run on your computer
1. Extract the project folder.
2. Open a terminal in that folder.
3. Install packages:
   ```bash
   npm install
   ```
4. Copy `.env.example` to a new file named `.env`.
5. Replace `SESSION_SECRET` with a long random secret (at least 32 characters). Keep `.env private.
6. Start the website:
   ```bash
   npm start
   ```
7. Open http://localhost:3000

## Included features
- Sign-up and sign-in required before accessing the app or item reports.
- Passwords stored as bcrypt hashes, never as plain text.
- Server-side login sessions stored in SQLite.
- Shared item database for all accounts using the same deployed server/database.
- Search lost and found reports.
- Found-item claims require a private identifying detail from the claimant.
- Only the person who posted an item can review claims on that item.
- The private clue entered when posting a report is not shown on the public item list.

## Important notes before publishing
- This is a learning/demo project, not a finished school production system.
- Use HTTPS in production and set `NODE_ENV=production`.
- Set a strong, unique `SESSION_SECRET` in your hosting provider's environment settings.
- Use a persistent disk for the SQLite database and session database. Ephemeral hosting storage can erase data after redeploys.
- The default SQLite session store is suitable for a small single-server project. For a larger deployment, use a production session store and managed database.
- Do not collect sensitive student information. Ask the school to approve the site and its account rules before real students use it.


## Email notifications

The backend can send a welcome email after registration, notify the person who posted an item when someone claims it, and notify the claimant when the claim is accepted or declined.

1. Run `npm install` (this installs Nodemailer too).
2. Copy `.env.example` to `.env`.
3. Add the sender email and its SMTP credential to `EMAIL_USER` and `EMAIL_PASS`. For Gmail, use OAuth 2.0 where possible; an App Password is a simpler option only when the account has 2-Step Verification enabled. Never use your normal Gmail password.
4. Restart the server with `npm start`.

Email is optional while testing: if credentials are not configured, the website still works but no emails are sent. Keep `.env` private and never commit it to GitHub. For a real school deployment, use an email account managed by the school and follow its IT/admin policies.
