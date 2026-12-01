# Resume Builder — Full-Stack (MERN) App

A complete resume builder with user accounts, a live-preview editor, two templates, autosave, and one-click PDF export.

| Layer    | Tech                                                       |
|----------|------------------------------------------------------------|
| Frontend | React 18, Vite 5, React Router 6, Axios                    |
| Backend  | Node.js 20+, Express 4, Mongoose 8, JWT auth, bcrypt       |
| Database | MongoDB 7 (local via Docker, or free MongoDB Atlas cluster)|
| PDF      | Browser print-to-PDF with dedicated A4 print CSS           |

**Features:** register/login · create, edit, duplicate, delete resumes · personal info, experience, education, projects, skills · reorder entries · live preview · Classic & Modern templates · autosave (debounced) · Download PDF.

---

## Table of contents
1. [Prerequisites](#1-prerequisites)
2. [Project structure](#2-project-structure)
3. [Step 1 — Set up MongoDB](#step-1--set-up-mongodb)
4. [Step 2 — Configure & run the backend](#step-2--configure--run-the-backend)
5. [Step 3 — Test the API](#step-3--test-the-api)
6. [Step 4 — Configure & run the frontend](#step-4--configure--run-the-frontend)
7. [Step 5 — Use the app](#step-5--use-the-app)
8. [Step 6 — Build for production & deploy](#step-6--build-for-production--deploy)
9. [How it works](#how-it-works)
10. [API reference](#api-reference)
11. [Building it from scratch yourself](#building-it-from-scratch-yourself)
12. [Troubleshooting](#troubleshooting)
13. [Ideas for extending it](#ideas-for-extending-it)

---

## Fastest way: run everything with Docker

Only needs **Docker Desktop** (https://www.docker.com/products/docker-desktop). No Node or MongoDB install.

```bash
cd resume-builder
docker compose up --build
```
Open **http://localhost:3000**. Press `Ctrl + C` to stop.

| Container | What it runs | Reachable from |
|-----------|--------------|----------------|
| `resume-frontend` | Nginx serving the React build; forwards `/api` to the backend | your browser at `localhost:3000` |
| `resume-backend` | Express API on port 5000 | only inside Docker's network |
| `resume-mongo` | MongoDB 7, data kept in the `mongo_data` volume | only inside Docker's network |

Useful commands:
```bash
docker compose up -d --build   # run in the background
docker compose logs -f backend # watch backend logs
docker compose down            # stop (data is kept)
docker compose down -v         # stop AND delete all data
```
To set your own login secret, create a file named `.env` next to `docker-compose.yml` containing `JWT_SECRET=your_long_random_text`.

After changing code, run `docker compose up --build` again to rebuild.

---

## 1. Prerequisites

| Tool | Version | Check with |
|------|---------|-----------|
| Node.js | 20 or newer | `node -v` |
| npm | 9+ (ships with Node) | `npm -v` |
| MongoDB | Docker **or** a free Atlas account | `docker -v` |
| Git (optional) | any | `git --version` |

Download Node from https://nodejs.org (choose the LTS version).

## 2. Project structure

```
resume-builder/
├── docker-compose.yml          # Local MongoDB
├── backend/
│   ├── .env.example            # Copy to .env
│   ├── package.json
│   └── src/
│       ├── server.js           # Express app entry point
│       ├── config/db.js        # MongoDB connection
│       ├── models/
│       │   ├── User.js         # name, email, hashed password
│       │   └── Resume.js       # all resume sections
│       ├── middleware/
│       │   ├── auth.js         # JWT verify + sign
│       │   └── errorHandler.js # validation + error responses
│       ├── controllers/
│       │   ├── authController.js
│       │   └── resumeController.js
│       └── routes/
│           ├── auth.js         # /api/auth/*
│           └── resumes.js      # /api/resumes/*
└── frontend/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vite.config.js          # dev proxy /api -> :5000
    └── src/
        ├── main.jsx            # React root + router + auth provider
        ├── App.jsx             # Routes
        ├── styles.css          # App styles, templates, print CSS
        ├── api/client.js       # Axios instance + endpoint helpers
        ├── context/AuthContext.jsx
        ├── components/
        │   ├── Navbar.jsx
        │   ├── ProtectedRoute.jsx
        │   ├── ResumeForm.jsx  # Editor form (all sections)
        │   └── ResumePreview.jsx # Rendered resume
        └── pages/
            ├── Login.jsx
            ├── Register.jsx
            ├── Dashboard.jsx   # List of resumes
            └── Editor.jsx      # Form + live preview + autosave
```

---

## Step 1 — Set up MongoDB

Choose **one** option.

### Option A: Local MongoDB with Docker (easiest)
From the project root:
```bash
docker compose up -d
```
This starts MongoDB on `localhost:27017` and stores data in a Docker volume. Your connection string is:
```
mongodb://localhost:27017/resume_builder
```
Stop it later with `docker compose down`.

### Option B: MongoDB Atlas (free cloud database)
1. Sign up at https://www.mongodb.com/cloud/atlas and create a free **M0** cluster.
2. **Database Access** → *Add New Database User* → username + password.
3. **Network Access** → *Add IP Address* → add your current IP (or `0.0.0.0/0` for testing only).
4. **Connect** → *Drivers* → copy the connection string. It looks like:
   ```
   mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/resume_builder?retryWrites=true&w=majority
   ```
   Replace `<user>`/`<password>` and make sure `/resume_builder` (the database name) is before the `?`.

### Option C: MongoDB installed natively
Install MongoDB Community Server, start the service, and use `mongodb://localhost:27017/resume_builder`.

---

## Step 2 — Configure & run the backend

```bash
cd backend
npm install
cp .env.example .env        # Windows PowerShell: copy .env.example .env
```

Open `backend/.env` and set the values:

| Variable | What it is | Example |
|----------|-----------|---------|
| `PORT` | Port the API listens on | `5000` |
| `NODE_ENV` | `development` or `production` | `development` |
| `MONGO_URI` | Connection string from Step 1 | `mongodb://localhost:27017/resume_builder` |
| `JWT_SECRET` | Secret used to sign login tokens — **make it long and random** | see below |
| `JWT_EXPIRES_IN` | How long a login lasts | `7d` |
| `CLIENT_URL` | Frontend origin allowed by CORS | `http://localhost:5173` |

Generate a strong secret:
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Start the API in watch mode (restarts on file changes):
```bash
npm run dev
```
You should see:
```
MongoDB connected: localhost/resume_builder
API running on http://localhost:5000
```

---

## Step 3 — Test the API

Health check:
```bash
curl http://localhost:5000/api/health
```

Register a user:
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Jane Doe","email":"jane@example.com","password":"secret123"}'
```
The response contains a `token`. Use it for protected routes:
```bash
TOKEN=paste_token_here

curl -X POST http://localhost:5000/api/resumes \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"title":"Frontend Dev Resume","personal":{"fullName":"Jane Doe"}}'

curl http://localhost:5000/api/resumes -H "Authorization: Bearer $TOKEN"
```
(Tools like Postman, Insomnia, or the VS Code "REST Client" extension work too.)

---

## Step 4 — Configure & run the frontend

Open a **second terminal**:
```bash
cd frontend
npm install
npm run dev
```
Open http://localhost:5173.

**Why no API URL is needed in development:** `vite.config.js` proxies every request starting with `/api` to `http://localhost:5000`, so the browser only talks to one origin.

Only create `frontend/.env` (from `.env.example`) when the API lives on a different domain, e.g.:
```
VITE_API_URL=https://my-resume-api.onrender.com/api
```
> Vite only exposes env variables that start with `VITE_`, and they are baked in at build time — rebuild after changing them.

---

## Step 5 — Use the app

1. **Sign up** at `/register`.
2. On the dashboard click **+ New resume**.
3. Fill in sections on the left — the preview on the right updates instantly.
   - Write achievements **one per line**; they render as bullet points.
   - Use ↑ ↓ to reorder entries and ✕ to remove them.
4. Switch between **Classic** and **Modern** templates in the toolbar.
5. Changes **autosave** ~1 second after you stop typing (status shows "All changes saved").
6. Click **Download PDF** → in the print dialog choose **Save as PDF**.
   For best results: Paper *A4*, Margins *None/Default*, and enable *Background graphics*.

---

## Step 6 — Build for production & deploy

### Option A: Single server (API serves the React build)
```bash
cd frontend && npm run build          # creates frontend/dist
cd ../backend
# in backend/.env set NODE_ENV=production and a real MONGO_URI / JWT_SECRET
npm start
```
Open `http://localhost:5000` — Express serves both the API (`/api/*`) and the React app.

Deploying this to a VPS (Ubuntu example):
```bash
npm install -g pm2
cd resume-builder/frontend && npm ci && npm run build
cd ../backend && npm ci --omit=dev
NODE_ENV=production pm2 start src/server.js --name resume-api
pm2 save && pm2 startup
```
Put Nginx in front as a reverse proxy to port 5000 and add HTTPS with Certbot.

### Option B: Separate hosting (popular free tiers)
**Backend → Render / Railway / Fly.io**
- Root directory: `backend`
- Build command: `npm install` · Start command: `npm start`
- Env vars: `MONGO_URI` (Atlas), `JWT_SECRET`, `JWT_EXPIRES_IN`, `NODE_ENV=development`*, `CLIENT_URL=https://your-frontend.vercel.app`

\*Keep `NODE_ENV` anything other than `production` here so Express doesn't try to serve a `frontend/dist` folder that isn't deployed with it (or remove that block from `server.js`).

**Frontend → Vercel / Netlify**
- Root directory: `frontend`
- Build command: `npm run build` · Output directory: `dist`
- Env var: `VITE_API_URL=https://your-api.onrender.com/api`
- Add an SPA rewrite so refreshes on `/resumes/123` work:
  - **Vercel** — `frontend/vercel.json`:
    ```json
    { "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }
    ```
  - **Netlify** — `frontend/public/_redirects`:
    ```
    /*  /index.html  200
    ```

### Production checklist
- [ ] Long random `JWT_SECRET`, never committed (`.env` is in `.gitignore`)
- [ ] Atlas Network Access limited to your server's IP
- [ ] `CLIENT_URL` set to the exact frontend URL (no trailing slash)
- [ ] HTTPS enabled
- [ ] Consider rate limiting login (`express-rate-limit`)

---

## How it works

**Authentication flow**
1. `POST /api/auth/register` or `/login` → server hashes/compares the password with bcrypt and returns a signed **JWT**.
2. The frontend stores it in `localStorage` (`api/client.js`) and an Axios interceptor adds `Authorization: Bearer <token>` to every request.
3. `middleware/auth.js` verifies the token and sets `req.user.id`.
4. Every resume query filters by `user: req.user.id`, so users can only see their own resumes.
5. On a `401`, the client clears the token and redirects to `/login`.

**Editor & autosave** (`pages/Editor.jsx`)
- The whole resume lives in one React state object. `ResumeForm` updates it; `ResumePreview` renders it — that's why the preview is live.
- A `useEffect` watches the state and, after 1.2 s without changes, sends `PUT /api/resumes/:id`.
- The backend whitelists editable fields (`pickEditable`) so a client can't change `user` or `_id`.

**PDF export**
- `window.print()` + `@media print` CSS in `styles.css` hides everything except `.resume-page` and sets an A4 page. Text stays selectable and ATS-friendly — no heavy PDF library needed.

**Adding a template**
1. Add the name to the `enum` in `backend/src/models/Resume.js` and the `isIn([...])` rule in `routes/resumes.js`.
2. Add an `<option>` in `Editor.jsx`.
3. Add `.template-<name> { ... }` styles in `styles.css`.

---

## API reference

All `/api/resumes` routes require `Authorization: Bearer <token>`.

| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| GET | `/api/health` | — | Health check |
| POST | `/api/auth/register` | `{ name, email, password }` | Create account → `{ user, token }` |
| POST | `/api/auth/login` | `{ email, password }` | Log in → `{ user, token }` |
| GET | `/api/auth/me` | — | Current user |
| GET | `/api/resumes` | — | List my resumes (summary) |
| POST | `/api/resumes` | resume fields | Create |
| GET | `/api/resumes/:id` | — | Get one |
| PUT | `/api/resumes/:id` | resume fields | Update |
| DELETE | `/api/resumes/:id` | — | Delete |
| POST | `/api/resumes/:id/duplicate` | — | Copy a resume |

**Resume shape**
```json
{
  "title": "Frontend Dev Resume",
  "template": "classic",
  "personal": {
    "fullName": "", "jobTitle": "", "email": "", "phone": "",
    "location": "", "website": "", "linkedin": "", "summary": ""
  },
  "experience": [{ "company": "", "position": "", "location": "",
                   "startDate": "2023-01", "endDate": "", "current": true,
                   "description": "Line 1\nLine 2" }],
  "education":  [{ "school": "", "degree": "", "field": "",
                   "startDate": "", "endDate": "", "description": "" }],
  "projects":   [{ "name": "", "link": "", "description": "" }],
  "skills": ["React", "Node.js"]
}
```

---

## Building it from scratch yourself

If you'd rather type it out than unzip, these are the commands that generate the same skeleton:

```bash
mkdir resume-builder && cd resume-builder

# Backend
mkdir -p backend/src/{config,models,middleware,routes,controllers} && cd backend
npm init -y
npm pkg set type=module scripts.dev="node --watch src/server.js" scripts.start="node src/server.js"
npm install express mongoose dotenv cors helmet morgan bcryptjs jsonwebtoken express-validator
cd ..

# Frontend
npm create vite@latest frontend -- --template react
cd frontend
npm install
npm install react-router-dom axios
```
Then copy each file from this project into the matching path (delete Vite's default `App.css` / `index.css` and `src/assets`).

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| `MONGO_URI is not set` / `JWT_SECRET is missing` | You didn't create `backend/.env` — run `cp .env.example .env`. |
| `MongooseServerSelectionError` / `ECONNREFUSED 27017` | MongoDB isn't running: `docker compose up -d`, or check Atlas IP allow-list and password (URL-encode special characters like `@` → `%40`). |
| `EADDRINUSE: :::5000` | Another process uses port 5000 (on macOS, AirPlay Receiver does). Change `PORT` in `.env` **and** the proxy `target` in `vite.config.js`. |
| Frontend shows "Network Error" | Backend isn't running, or `VITE_API_URL` points to the wrong place. |
| CORS error in browser console | `CLIENT_URL` in `backend/.env` must exactly match the frontend origin. |
| Refreshing `/resumes/123` gives 404 in production | Add the SPA rewrite (see Step 6). |
| PDF is missing colors | In the print dialog enable **Background graphics**. |
| `node --watch` not recognized | Upgrade to Node 20+. |

---

## Ideas for extending it
- Server-side PDF generation with Puppeteer for pixel-identical downloads
- Profile photo upload (Multer + Cloudinary/S3)
- More sections: certifications, languages, awards, references
- Drag-and-drop reordering (`@dnd-kit/core`)
- Public share links (`/r/:slug`) with a `isPublic` flag on the Resume model
- AI-assisted bullet point writing via an LLM API
- Password reset by email (Nodemailer) and refresh tokens in httpOnly cookies
- Tests: Jest + Supertest for the API, Vitest + React Testing Library for the UI
