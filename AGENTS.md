# AGENTS.md — Agent helper index

Purpose: concise guidance and links so automated agents (Copilot, CI bots, local assistants) can quickly understand and act on this repository.

Quick links
- README: ./README.md (project overview, env and run notes)
- package.json: ./package.json (scripts & deps)
- Admin endpoints: ./ADMIN_ENDPOINTS.md

Entrypoints & architecture
- Bootstrap: `src/index.js` — starts HTTP server + Socket.IO and attaches JWT socket auth
- Express app: `src/server.js` — configures middlewares and mounts routers
- DB connection: `src/database.js`

Primary folders
- `src/routers/` — route definitions (auth, usuario, admin, simulation, donation, chat)
- `src/controllers/` — controller/business logic
- `src/models/` — data schemas (Mongoose)
- `src/config/` — third-party configs (passport, nodemailer)
- `src/helpers/` — AI/mail helpers, etc.
- `src/middlewares/` — JWT, upload handling

Environment variables (keys used by code)
- NODE_ENV, PORT
- MONGODB_URI
- JWT_SECRET
- GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET
- HOST_MAILTRAP, PORT_MAILTRAP, USER_MAILTRAP, PASS_MAILTRAP
- GEMINI_API_KEY, HF_API_TOKEN
- CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET
- STRIPE_PRIVATE_KEY
- URL_FRONTEND / FRONTEND_URL

Agent operating guidance (concise)
- Use `package.json` scripts: `npm run dev` runs `src/index.js` in watch mode; `npm start` runs `src/index.js`.
- When editing server port logic, update both `src/server.js` and `src/index.js` to avoid conflicts (currently fallbacks 3000 vs 4000).
- For runtime checks, verify presence of required env vars before starting; prefer creating/updating `.env.example` rather than committing secrets.
- Link rather than duplicate: point to controllers/models/routers for behavioral details.

Common agent tasks mapping
- Start dev server: `src/index.js`
- Verify DB connectivity: inspect `src/database.js`
- Inspect socket auth: `src/index.js` (handshake -> JWT)
- Inspect OAuth: `src/config/passport.js`
- Email templates & SMTP: `src/helpers/sendMail.js`, `src/config/nodemailer.js`
- AI integration: `src/helpers/geminiHelper.js`

Notes / Recommendations
- This repo uses ES modules (`"type": "module"` in `package.json`). Import paths and tooling should respect that.
- There is no test suite or CI config detected — consider adding basic smoke tests and a `.env.example`.
- Keep `.env` out of VCS. Add `.env.example` with the keys above if desired.

If you want, I can:
- create a minimal `.env.example` in the repo root listing required keys, or
- add a GitHub Actions workflow for a basic lint/test smoke run.

— end of AGENTS.md
