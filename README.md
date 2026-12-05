# QuizPulse — Multi-School Online Quiz Platform (MERN)

QuizPulse is a production-structured, multi-school **Online Quiz Platform** built with **MongoDB, Mongoose, Express.js, React (Vite), and Node.js** (ES modules). It enforces strict school-level tenant isolation, top-down role-based account provisioning, reusable question banks, timed assessments with server-side grading, negative marking, answer-key protection during active quizzes, and comprehensive analytics.

---

## Folder Structure

- `/server` — Standalone Express.js REST API connected to MongoDB via Mongoose (`http://localhost:5000/api/v1`).
- `/client` — Standalone React + Vite frontend SPA (`http://localhost:5173`) using pure CSS design tokens and component-scoped stylesheets.

---

## 1. Prerequisites & Required Software

Install the following before running the project:

1. **Node.js (v18.18.0 or newer, v20 LTS recommended)** and **npm**
   - Download from [nodejs.org](https://nodejs.org/).
   - Verify in a terminal:
     ```bash
     node -v
     npm -v
     ```
2. **MongoDB Database** (choose **Option A: MongoDB Atlas** cloud OR **Option B: Local MongoDB Community Server** below).
3. **Optional:** [MongoDB Compass](https://www.mongodb.com/products/compass) to visually inspect collections and documents.

---

## 2. Database Setup

### Option A — MongoDB Atlas (Cloud Free Tier, Recommended)

1. Create a free account at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas).
2. Create an **M0 Free** cluster and choose a nearby region.
3. Under **Database Access**, click **Add New Database User**:
   - Create a username and strong password (avoid special characters like `@`, `#`, `/` in the password, or URL-encode them).
   - Grant **Read and write to any database**.
4. Under **Network Access**, click **Add IP Address**:
   - Click **Add Current IP Address** (or `0.0.0.0/0` for development access from changing IPs).
5. Return to **Database → Connect → Drivers**, copy the `mongodb+srv://...` connection string, replace `<password>` with your database user password, and append `/quizpulse_db` before `?retryWrites=...`:
   ```env
   MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/quizpulse_db?retryWrites=true&w=majority
   ```

### Option B — Local MongoDB Community Server

1. Install **MongoDB Community Server** from [mongodb.com/try/download/community](https://www.mongodb.com/try/download/community) and ensure the `mongod` service is running.
2. Verify it is listening on port `27017` using MongoDB Compass or `mongosh`:
   ```bash
   mongosh mongodb://127.0.0.1:27017
   ```
3. Use this connection string in `/server/.env`:
   ```env
   MONGO_URI=mongodb://127.0.0.1:27017/quizpulse_db
   ```

---

## 3. Environment Variables Setup

### Server (`/server/.env`)

Copy `/server/.env.example` to `/server/.env`:

```bash
cp server/.env.example server/.env
```

Edit `/server/.env` with your values:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/quizpulse_db
JWT_SECRET=replace_with_a_strong_random_secret_at_least_32_characters
JWT_EXPIRES_IN=7d
COOKIE_NAME=qp_token
CLIENT_URL=http://localhost:5173
BCRYPT_ROUNDS=10

# Seed Platform Admin defaults
SEED_ADMIN_NAME=Platform Administrator
SEED_ADMIN_EMAIL=admin@quizpulse.edu
SEED_ADMIN_PASSWORD=Admin@12345
```

> **Important:** `JWT_SECRET` should be at least 32 random characters. `CLIENT_URL` must match the exact origin of the React app (`http://localhost:5173` in local dev) so CORS and cookies work properly.

### Client (`/client/.env`)

Copy `/client/.env.example` to `/client/.env`:

```bash
cp client/.env.example client/.env
```

Verify `/client/.env`:

```env
VITE_API_URL=http://localhost:5000/api/v1
```

---

## 4. Install Dependencies, Seed Database & Run

Open **two terminal windows** (one for `/server`, one for `/client`).

### Terminal 1 — Backend Server

```bash
cd server
npm install
```

Seed the database (choose **minimal** OR **full demo**):

- **Option 1 — Production / Clean Start (Platform Admin + Landing Page Content & FAQs only):**
  ```bash
  npm run seed:admin
  npm run seed:content
  ```
- **Option 2 — Quick Testing (Seeds Platform Admin, Landing Content, Demo School `HORIZON01`, School Admin, Teacher, 2 Students, DBMS Subject, Question Bank, Live Quiz, and Announcement):**
  ```bash
  npm run seed:demo
  ```

Start the API server:

```bash
npm run dev
```

You should see MongoDB connect cleanly and Express listening on `http://localhost:5000`.

### Terminal 2 — Frontend Client

```bash
cd client
npm install
npm run dev
```

Open **`http://localhost:5173`** in your browser.

---

## 5. Seeded Demo Accounts

If you ran `npm run seed:demo` (or `seed:admin`), you can log in immediately at `http://localhost:5173/login`:

| Role | Email | Password | Scope |
| :--- | :--- | :--- | :--- |
| **Platform Admin** | `admin@quizpulse.edu` | `Admin@12345` | Global platform, schools, landing CMS |
| **School Admin** | `schooladmin@horizon.edu` | `Demo@12345` | Horizon Institute (`HORIZON01`) |
| **Teacher** | `teacher@horizon.edu` | `Demo@12345` | FY MCA Div A, Subject `MCA102` |
| **Student 1** | `student1@horizon.edu` | `Demo@12345` | FY MCA Div A (`MCA2601`) |
| **Student 2** | `student2@horizon.edu` | `Demo@12345` | FY MCA Div A (`MCA2602`) |

> **Security Note:** Newly created accounts provisioned through the UI (School Admins, Teachers, Students) receive a temporary password and are automatically directed to `/change-password` on first login.

---

## 6. Verifying Database & API Health

1. Visit **`http://localhost:5000/api/v1/health`** in your browser or curl it:
   ```bash
   curl http://localhost:5000/api/v1/health
   ```
   Expected JSON:
   ```json
   {
     "success": true,
     "statusCode": 200,
     "message": "QuizPulse API is healthy"
   }
   ```
2. Open **MongoDB Compass** connected to your `MONGO_URI` and verify database `quizpulse_db` contains the seeded collections (`users`, `schools`, `departments`, `years`, `divisions`, `classes`, `subjects`, `questions`, `options`, `questionbanks`, `quizzes`, `announcements`, `sitecontents`, `faqs`, plus `attempts`, `results`, `notifications`, `feedback`, `auditlogs` as users interact).

---

## 7. End-to-End Platform Walkthrough (All 4 Roles)

1. **Public Landing & Login (`/` & `/login`)**
   - Browse the dynamic hero carousel, features, stats, role benefits, and FAQs loaded from MongoDB.
   - Toggle Light/Dark mode in the navbar or dashboard topbar.
2. **Platform Admin (`/admin/dashboard`)**
   - Create a new School in **Schools**, then provision a **School Admin** for that school.
   - Customize landing slides/testimonials in **Site Content**, manage **FAQs**, publish platform-wide **Announcements**, and inspect **Audit Logs**.
3. **School Admin (`/school-admin/dashboard`)**
   - Build the school's **Academic Structure** (Departments → Years → Divisions → Classes).
   - Add **Subjects**, create or bulk CSV-import **Teachers**, assign teachers to classes and subjects, send school/class **Announcements**, and inspect **Reports**.
4. **Teacher (`/teacher/dashboard`)**
   - Enroll or CSV-import **Students** into assigned classes.
   - Author MCQ and True/False items in **Question Bank** (manual form or CSV import) and organize reusable banks.
   - Build a timed quiz in **Quiz Builder** (configure duration, start/end window, attempt limit, negative marking, shuffle flags, and answer review visibility) and **Publish** it in **My Quizzes**.
   - Analyze class scores, grade distribution, question-level accuracy, and export CSV results in **Results**, plus review student **Feedback**.
5. **Student (`/student/dashboard`)**
   - Check live and upcoming assessments on **Dashboard** or **Available Quizzes**.
   - Launch a quiz in the distraction-free **Quiz Player** (server-synced countdown timer, 15s auto-save, Question Palette, Mark for Review, and tab-switch warnings).
   - Inspect your score, grade, response breakdown pie chart, and teacher-permitted answer explanations on **Result**, browse **Attempt History**, submit **Feedback**, and manage **Notifications**.

---

## 8. Common Issues & Troubleshooting

- **MongoDB connection failed / `MongooseServerSelectionError`:**
  - *Local:* Ensure the MongoDB service is running (`sudo systemctl start mongod` or Windows Services → MongoDB Server).
  - *Atlas:* Double-check your IP address is whitelisted under **Network Access**, your username/password have no unescaped special characters, and your connection string includes `/quizpulse_db`.
- **CORS error or login immediately logs out:**
  - Verify `CLIENT_URL=http://localhost:5173` in `/server/.env` matches the exact browser URL (do not include a trailing slash).
  - Verify `VITE_API_URL=http://localhost:5000/api/v1` in `/client/.env`.
- **`Port 5000` or `5173` already in use:**
  - Change `PORT` in `/server/.env` (and update `VITE_API_URL` in `/client/.env` + `proxy.target` in `/client/vite.config.js`), or stop the conflicting process.
- **CSV Import rejected:**
  - Ensure your CSV headers match the sample template displayed inside the bulk import dialog (e.g., `name,email,rollNumber,department` for students).

---

## 9. Production Deployment Notes

1. **Build Frontend (`/client`):**
   ```bash
   cd client
   npm install
   npm run build
   ```
   Deploy the generated `/client/dist` folder to Vercel, Netlify, Cloudflare Pages, or an Nginx static host. Set `VITE_API_URL` to your deployed backend URL (e.g., `https://api.yourdomain.com/api/v1`).
2. **Deploy Backend (`/server`):**
   ```bash
   cd server
   npm install --omit=dev
   npm start
   ```
   Set production environment variables on your host (Render, Railway, Fly.io, AWS EC2, etc.):
   - `NODE_ENV=production`
   - `MONGO_URI=<your MongoDB Atlas production URI>`
   - `JWT_SECRET=<strong 64-char random secret>`
   - `CLIENT_URL=https://your-frontend-domain.com`
   - In production (`NODE_ENV=production`), auth cookies automatically enable `secure: true` and `sameSite: 'none'` (requires HTTPS on both frontend and backend), while Bearer token auth continues to work seamlessly via the `Authorization` header.
