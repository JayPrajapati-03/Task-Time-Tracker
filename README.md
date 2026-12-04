# PulseTrack — Task & Time Tracker

A full-stack MERN application for managing personal tasks, tracking work sessions with a real-time timer, and viewing daily productivity summaries.

## Live Demo & Test Account

- **Live Frontend:** `[TODO: Add deployed frontend URL]`
- **Live Backend API:** `[TODO: Add deployed backend health URL]`
- **Test Login:** `[TODO: Add demo email / password]`

## Screenshots

- `[TODO: Add screenshot of Login / Register page]`
- `[TODO: Add screenshot of Dashboard & Daily Summary]`
- `[TODO: Add screenshot of Mobile view]`

## Features

- **Authentication & Data Isolation:** Sign up, log in, and log out using `httpOnly` JWT cookies. Users can only view and manage their own tasks and time logs.
- **Task Management:** Create tasks from natural language, optionally enhance title and description using Google Gemini (`gemini-3.5-flash-lite`) with automatic fallback, filter by status (`All`, `Pending`, `In Progress`, `Completed`), edit, and delete (with confirmation).
- **Real-Time Time Tracking:** Start and stop timers on tasks with a live `HH:MM:SS` counter that persists across page reloads. Enforces a single running timer per user (API + MongoDB partial unique index) and auto-stops a running timer when a task is marked `Completed`.
- **Time Logs:** Paginated time log history (`Load more`), inline editing of start/end times (with validation and duration recalculation), and deletion with confirmation.
- **Daily Summary:** Timezone-aware daily summary showing total time tracked today (live-updating while a timer runs), midnight-overlapping session handling, tasks worked on today, and task lists for Completed Today, In Progress, and Pending.
- **Weekly Summary & Chart:** Timezone-aware last 7 days bar chart (built with Tailwind CSS) showing daily tracked time, weekly total, and daily average, splitting sessions across midnight and including running timers.
- **Long-Running Timer Reminder:** Displays a warning banner with a one-click **Stop Timer** button when a timer has been running for more than 2 hours.
- **Responsive UI & Dark Mode:** Mobile stacked cards for time logs (`< 768px`), table view on tablet/desktop, and automatic light/dark theme via `prefers-color-scheme` (`darkMode: "media"`).

## Tech Stack

- **Frontend:** React 18, Vite 6, Tailwind CSS 3, React Router, Axios, Lucide React
- **Backend:** Node.js, Express 5, Mongoose 9, Zod 4, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `cookie-parser`, `cors`
- **Database:** MongoDB Atlas
- **AI (Optional):** Google Gemini REST API (`gemini-3.5-flash-lite`)

## Local Setup (Windows PowerShell)

### 1. Clone the repository
```powershell
git clone https://github.com/JayPrajapati-03/Task-Time-Tracker.git
cd Task-Time-Tracker
```

### 2. Backend Setup (`backend/`)
```powershell
cd backend
npm install
```
Create `backend/.env` manually with the variables listed in the Environment Variables section below, then start the server:
```powershell
npm run dev
```

### 3. Frontend Setup (`frontend/`)
Open a new terminal:
```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```
Open `http://localhost:5173` in your browser.

## Environment Variables

### `backend/.env`
| Variable | Description |
| --- | --- |
| `PORT` | Backend server port (defaults to `5000` if omitted) |
| `NODE_ENV` | `development` or `production` (controls secure cookie flags) |
| `MONGO_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Secret key used to sign and verify JWT cookies |
| `CLIENT_URL` | Allowed CORS origin (e.g. `http://localhost:5173`) |
| `GEMINI_API_KEY` | Optional Google Gemini API key for AI task enhancement |

### `frontend/.env` (see [frontend/.env.example](frontend/.env.example))
| Variable | Description |
| --- | --- |
| `VITE_API_URL` | Backend API base URL (e.g. `http://localhost:5000/api`) |

## API Endpoints

### Health
- `GET /api/health` — Server health check (Public)

### Auth (`/api/auth`)
- `POST /api/auth/register` — Register user and set JWT cookie (Public)
- `POST /api/auth/login` — Log in user and set JWT cookie (Public)
- `POST /api/auth/logout` — Clear JWT cookie (Public)
- `GET /api/auth/session` — Silent session check returning `{ user: null }` when logged out (Public)
- `GET /api/auth/me` — Get current authenticated user (Protected)

### Tasks (`/api/tasks`, all Protected)
- `GET /api/tasks` — List user's tasks with total tracked seconds per task
- `POST /api/tasks` — Create a task (`rawInput`, optional `useAI`, `description`, `status`)
- `PUT /api/tasks/:id` — Update task title, description, or status (auto-stops running timer if marked `Completed`)
- `DELETE /api/tasks/:id` — Delete task and its associated time logs

### Time Logs (`/api/timelogs`, all Protected)
- `GET /api/timelogs?page=1&limit=20` — Paginated list of user's time logs
- `GET /api/timelogs/active` — Get currently running timer(s) for the user
- `POST /api/timelogs/start/:taskId` — Start timer on a task (`409` if another timer is running; `400` if task is `Completed`)
- `POST /api/timelogs/stop/:logId` — Stop a running timer and save duration
- `PUT /api/timelogs/:logId` — Update `startTime` and `endTime` on a stopped log and recalculate duration
- `DELETE /api/timelogs/:logId` — Delete a time log

### Summary (`/api/summary`, Protected)
- `GET /api/summary/daily?tzOffsetMinutes=-330` — Current-day summary using client timezone offset
- `GET /api/summary/weekly?tzOffsetMinutes=-330` — Last 7 days productivity summary using client timezone offset

## Known Limitations

- No automated unit or integration tests are included yet.
- Rate limiting, CSRF token middleware, and `trust proxy` configuration are not yet added.
- Dark mode follows the OS/browser `prefers-color-scheme` setting (`darkMode: "media"`), with no manual toggle button.
- AI task enhancement requires a valid `GEMINI_API_KEY`; without it (or on timeout/API failure), it falls back to basic title formatting.

## How I Used AI

I used **Claude** and **Antigravity** as coding assistants during this assignment.

- **What Claude helped with:** Reviewing project progress, identifying edge cases, and structuring remaining task requirements and checklists.
- **What Antigravity generated / helped with:** Creating the step-by-step build guide (`BUILD_GUIDE.md`), scaffolding the React + Vite + Tailwind frontend, and implementing requested fixes and features (such as silent `/auth/session` checks, Mongoose v9 / Zod v4 compatibility fixes, daily summary lists, time log editing & pagination, single running timer enforcement, Gemini model update, and mobile responsiveness).
- **What I did myself:** Setting up the GitHub repository and Git workflow, configuring MongoDB Atlas and `backend/.env` (including `JWT_SECRET` and `GEMINI_API_KEY`), initializing `backend/` and installing dependencies, setting up backend files, running and testing the app locally across desktop and mobile viewports, identifying bugs to fix, and reviewing and committing all changes.
