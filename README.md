# KFUPM Building Maintenance

**SWE 363 Term Project — Team 9 — Phase 5 — Back-End**

## Project description

KFUPM Building Maintenance is a React application with a Node.js, Express and MongoDB backend for managing building maintenance operations. It provides separate workspaces for administrators and technicians and reporter.

Administrators can manage registered accounts and buildings, review maintenance reports, assign technicians, update report information, and view system statistics. Technicians can view pending reports and review reports assigned to them. Reporter can send new reports and view his old reports.

Users, buildings, maintenance reports and notifications are stored in **MongoDB** through an Express API in `server/`. Every role signs in against that database, and all three roles work on the same reports: a reporter submits one, an administrator assigns it, a technician resolves it, and the reporter rates it. The administrator Statistics page calculates monthly report totals, repair times, and technician workload from reports and technician accounts stored in MongoDB.

## Main functionality

### Administrator workspace

- Add, edit and remove user accounts (stored in MongoDB). New users get a temporary password set by the administrator.
- View, add, edit, and remove buildings, subject to linked-report restrictions.
- Review maintenance reports, change report details and priorities, assign technicians, and resolve reports.
- Choose a month to view how many reports were submitted, how many are currently open or resolved, the average recorded repair time, and each technician’s workload for those reports.

### Technician workspace

- Sign in through the technician login page.
- View and filter reports (by default, new reports waiting for a technician).
- Open a report and **Accept** it (it becomes assigned to you) or **Reject** it.
- View the reports assigned to you, then **Start work** and **Mark as resolved**. The reporter is notified at each step.

### Reporter workspace

The Reporter workspace allows KFUPM users to create and track
building maintenance reports.

Features:
- Search for and select campus buildings.
- Create maintenance reports with required-field validation.
- Upload, preview, and remove optional photos.
- Submit reports and view confirmation.
- View, search, sort, and filter report history.
- View report details and rate resolved reports.
- Prevent duplicate ratings.
- View notifications and mark them as read.
- Reports, ratings and notifications are saved in the database, and the list refreshes every 30 seconds.
- Buildings come from the building register that administrators manage.
- Use a responsive interface on desktop and mobile devices.

The reporter workspace has its own layout. It does not use the Administrator and Technician layout.

### Authentication and navigation

- The login screen includes a role selector for Administrator, Technician, and Reporter.
- all login routes use the same login component; each route opens with its corresponding role selected.
- After a successful database-backed login, administrators go to User Management, technicians go to Pending Reports, and reporters go to New Report.
- there are restrictions to each workspace to login.
- Reporter sign-out clears the shared login state and returns.
- Administrator and Technician share a layout, while reporter have its own.

## Requirements

Install the following before running the project:

- **Node.js:** `20.19.0` or newer in the `20.x` line, or `22.12.0` or newer in the `22.x` line.
- **npm:** installed with Node.js.
- **MongoDB:** either [MongoDB Community Server](https://www.mongodb.com/try/download/community) running on your computer, or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster.
- A modern web browser.

The Node.js versions above match the engine requirements declared by the Vite and React Vite plugin versions in this repository's lockfile.

## Setup and installation

1. Clone the repository:

   ```bash
   git clone https://github.com/AlridhaAlqattan/Swe363-Team9-Phase4
   ```

2. Open the project folder:

   ```bash
   cd Swe363-Team9-Phase4
   ```

3. Install the dependencies:

   ```bash
   npm install
   ```

4. (Optional) Create a local environment file by copying the example:

   **Windows PowerShell**

   ```powershell
   Copy-Item .env.example .env.local
   ```

   **macOS / Linux**

   ```bash
   cp .env.example .env.local
   ```

   The front end uses the development proxy by default. The API and MongoDB must be running for login and data access. See [Environment variables](#environment-variables) for details.

5. Set up the API server (first time only):

   ```bash
   npm run server:install
   ```

   Copy `server/.env.example` to `server/.env` (`Copy-Item server/.env.example server/.env` on Windows, `cp server/.env.example server/.env` on macOS/Linux). Then set `MONGODB_URI` to your database and `JWT_SECRET` to a long random string.

6. **For a fresh demo database only**, run the command below to load the demo records. It adds demo records only when all four collections are empty; otherwise it stops without changing records. **Skip this step when connecting to the team’s existing database.**

   ```bash
   npm run seed
   ```

7. Start the API server. Leave it running in its own terminal:

   ```bash
   npm run server
   ```

   It should print `[db] Connected …` and `[api] Listening on http://localhost:5000`.

8. In a second terminal, start the front end:

   ```bash
   npm run dev
   ```

9. Open the local address printed by Vite. The default development address is `http://localhost:5173`. Vite forwards every `/api` request to the server on port 5000.

## Usage

### Demo accounts

Authentication verifies the stored bcrypt password hash in MongoDB. These accounts are available only after seeding a fresh demo database.

| Workspace | Email | Password |
|---|---|---|
| Administrator | `alex.carter@kfupm.edu.sa` | `admin123` |
| Technician | `liam.chen@kfupm.edu.sa` | `admin123` |
| Reporter | `Abdulrahman.Alawfi@kfupm.edu.sa`| `admin123` |

All demo accounts come from `npm run seed` and use the password `admin123`. Other seeded accounts, such as `maya.patel@kfupm.edu.sa` (Reporter) and `sofia.reyes@kfupm.edu.sa` (Technician), work the same way. Emails are not case-sensitive.

These are demonstration credentials only. They must not be used as real production credentials.

### Administrator workflow example

1. Open `http://localhost:5173/login`.
2. Sign in using the administrator demo account.
3. Open **User Management** to review registered accounts or edit a user.
4. Open **Building Management** to review the building register or add a building.
5. Open **Reports Management** to inspect a report, update its priority or status, and assign a technician.
6. Open **Statistics** and select a month. Review the current status, repair times, and technician workload for reports submitted during that month.

### Technician workflow example

1. Open `http://localhost:5173/technician/login`.
2. Sign in using the technician demo account.
3. Open **Pending Reports** to see new reports waiting for a technician. Open one and choose **Accept**.
4. Open **Assigned Reports** to see your reports. Choose **Start work**, then **Mark as resolved** when the repair is done.

### Reporter workflow

1. Open `http://localhost:5173/login`.
2. Sign in using the reporter demo account.
3. Open **Start new report**, choose a building and submit a report (a photo is optional).
4. Open **View History** to follow your reports. Use the bell for updates, and rate a report once it is resolved.

### Full report workflow (all three roles)

1. **Reporter** submits a report → it appears as **New** for administrators and technicians.
2. **Administrator** opens it in **Reports management**, sets the priority and assigns a technician (or a technician accepts it from **Pending Reports**).
3. **Technician** opens **Assigned Reports** → **Start work** → **Mark as resolved**.
4. **Reporter** gets a notification, opens the report and rates the repair (0–10).

### Available routes

| Route | Page | Access |
|---|---|---|
| `/login` | Administrator login | Public login |
| `/technician/login` | Technician login | Public login |
| `/users` | User Management | Administrator |
| `/users/new` | Add User | Administrator |
| `/users/:id/edit` | Edit User | Administrator |
| `/buildings` | Building Management | Administrator |
| `/buildings/new` | Add Building | Administrator |
| `/buildings/:id/edit` | Edit Building | Administrator |
| `/reports` | Reports Management | Administrator |
| `/reports/:id` | Report Details | Administrator |
| `/statistics` | Statistics | Administrator |
| `/Technician` | Technician workspace | Technician |
| `/Technician/PendingReports` | Pending Reports | Technician |
| `/Technician/AssignedReports` | Assigned Reports | Technician |
| `/reporter/login` | Shared login page with Reporter selected | Public login |
| `/reporter` | Reporter workspace entry; redirects to New Report | Reporter |
| `/reporter/new` | New Report home | Reporter |
| `/reporter/new/buildings` | Building selection | Reporter |
| `/reporter/new/buildings/:buildingId` | New report form for a building | Reporter |
| `/reporter/new/saved/:id` | Report submission confirmation | Reporter |
| `/reporter/history` | Reporter’s report history | Reporter |
| `/reporter/history/:id` | Reporter report details | Reporter |
| `/reporter/history/:id/rate` | Rate a resolved report | Reporter |
| `/reporter/history/:id/rated` | Rating confirmation | Reporter |

### Data persistence and reset

All data is stored in MongoDB, in four collections: `users`, `buildings`, `reports` and `notifications`. Every browser and every team member connected to the same database sees the same data. To deliberately reset a disposable demo database, run `npm --prefix server run seed -- --reset-demo`. This deletes and replaces the four collections. Normal `npm run seed` refuses to overwrite existing records. The demo reports are dated relative to the moment you run it, so the "This week" numbers always show recent activity.

Report photos are stored inside the report document as a base64 image (JPG, PNG or WebP, at most 1.5 MB).

The browser keeps only the sign-in session. Data saved in older versions of this app (`kfupm-admin-store-v1`, `reporterReports`, `reporterNotifications`) is no longer used and can be cleared. If a sign-in gets stuck, run this in the console:

```javascript
localStorage.removeItem('kfupm-admin-user');
localStorage.removeItem('kfupm-admin-token');
sessionStorage.removeItem('kfupm-admin-user');
sessionStorage.removeItem('kfupm-admin-token');
location.reload();
```

## Using the Reporter workspace in the main app

The main app imports the Reporter pages from `reporter/pages/` and displays them through the routes in `src/App.jsx`. The root app uses the single router configured in `src/main.jsx`; the reporter routes are wrapped in `ReporterProvider` and `RequireReporter`. Reporter styles are loaded from `reporter/styles/app.css`.

To run all three workspaces:

1. Open the project root—the folder containing the main `package.json`.
2. Run `npm install` if you have not installed the dependencies.
3. Start MongoDB and the API server (`npm run server`), then run `npm run dev` in a second terminal.
4. Open the address printed by Vite and choose a role on the login page.

Start the application only from the root. The obsolete standalone Reporter entry points and their duplicate package/configuration files have been removed; all Reporter pages, context, components and styles remain integrated through `src/App.jsx`. The older unauthenticated `backend/server.js` was also removed; `server/` is the single backend for all roles.
   
## Environment variables

The repository includes `.env.example` as a template. Copy it to `.env.local` for local overrides. Do not commit `.env.local` or any file containing private values.

| Variable | Example | Purpose |
|---|---|---|
| `VITE_API_URL` | *(empty)* | Leave empty in development: Vite forwards `/api` to the server. Set it only when the API runs at a different address (for example, a deployed server). |
| `VITE_HASH_ROUTER` | `false` | Set to `true` to use hash-based routing for static hosting environments that do not provide history fallback. |
| `VITE_MEMORY_ROUTER` | `false` | Set to `true` for embedded previews where the browser URL must not change. |

The API server has its own settings in `server/.env` (copy `server/.env.example`):

| Variable | Example | Purpose |
|---|---|---|
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/kfupm-maintenance` | MongoDB connection string. Local server or Atlas (`mongodb+srv://…`). |
| `PORT` | `5000` | Port the API listens on. |
| `JWT_SECRET` | a random value of at least 32 characters | Required in production. If omitted in development, a temporary random secret is generated and sessions expire on server restart. Never commit it. |
| `NODE_ENV` | `development` or `production` | Production rejects a missing or short JWT secret. |
| `CLIENT_ORIGIN` | `http://localhost:5173` | Front-end address allowed to call the API (only needed when not going through the Vite proxy). |

`server/.env` is ignored by git. No API key is required to run the current demonstration. Variables prefixed with `VITE_` are exposed to the browser bundle. **Never put passwords, private API keys, tokens, or other secrets in `VITE_` variables.**

## Scripts

Run these commands from the project root:

| Command | Description |
|---|---|
| `npm run dev` | Starts the Vite development server. |
| `npm run lint` | Runs Oxlint on the project. |
| `npm run build` | Creates the production build in `dist/`. |
| `npm run preview` | Serves the production build locally for preview. Run `npm run build` first. |
| `npm run server:install` | Installs the API server's dependencies (`server/`). |
| `npm run server` | Starts the Express API on port 5000 and restarts it when a server file changes. |
| `npm run seed` | Seeds an empty database; refuses to overwrite existing data. |
| `npm test` | Runs the unit tests. |
| `npm run test:integration` | Runs both API suites against temporary databases on local MongoDB port 27017. |

## Back end: Express + MongoDB (`server/`)

The API stores **users**, **buildings**, **reports** and **notifications** in MongoDB using Mongoose. Passwords are stored only as bcrypt hashes. Signing in returns a JWT, and the front end sends it with every request (`Authorization: Bearer …`). Tokens last 8 hours; after that the app returns to the login page.

| Method | Endpoint | Who can call it | Purpose |
|---|---|---|---|
| `POST` | `/api/auth/login` | Anyone | Sign in with email and password → `{ token, user }` |
| `GET` | `/api/auth/me` | Signed in | The signed-in user |
| `GET` | `/api/users` | Administrator | All users |
| `POST` | `/api/users` | Administrator | Add a user with a temporary `password` (at least 8 characters, with a letter and a number). IDs are assigned automatically: `U-009`, `U-010`, … |
| `GET` | `/api/users/:id` | Administrator | One user |
| `PUT` | `/api/users/:id` | Administrator | Edit a user (name, email, phone, role, building, status) |
| `DELETE` | `/api/users/:id` | Administrator | Remove a user (buildings that listed them as site contact are left without one) |
| `GET` | `/api/buildings` | Signed in | All buildings |
| `GET` | `/api/buildings/:id` | Signed in | One building |
| `POST` | `/api/buildings` | Administrator | Add a building |
| `PUT` | `/api/buildings/:id` | Administrator | Edit a building |
| `DELETE` | `/api/buildings/:id` | Administrator | Remove a building (users linked to it move to "All buildings") |
| `GET` | `/api/reports` | Signed in | Administrators and technicians: all reports. Reporters: their own. `?assigned=me` = reports assigned to the signed-in technician; `?withPhotos=true` includes photos |
| `GET` | `/api/reports/:id` | Signed in | One report, with its photo (reporters: their own only) |
| `POST` | `/api/reports` | Reporter, Administrator | Submit a report: `title`, `description`, `category`, `priority`, `buildingId`, optional `photo` |
| `PUT` | `/api/reports/:id` | Administrator | Edit title, description, priority, status and technician. Notifies the reporter and the technician |
| `DELETE` | `/api/reports/:id` | Administrator | Delete a report |
| `POST` | `/api/reports/:id/accept` | Technician | Take a new, unassigned report |
| `POST` | `/api/reports/:id/decline` | Technician | Pass on a new report (recorded in its activity) |
| `POST` | `/api/reports/:id/status` | Assigned technician | `{ status: "In progress" \| "Resolved" }` |
| `POST` | `/api/reports/:id/rate` | Reporter (owner) | `{ score: 0–10, comment }`, once, after the report is resolved |
| `GET` | `/api/notifications` | Signed in | The signed-in user's notifications |
| `POST` | `/api/notifications/:id/read` | Signed in | Mark one notification as read |
| `POST` | `/api/notifications/read-all` | Signed in | Mark all as read |
| `GET` | `/api/health` | Anyone | Shows whether the API is connected to the database |
| `GET` | `/api/statistics?month=YYYY-MM` | Administrator | Monthly report intake, current statuses, technician workload, and recorded resolution times |

### Administrator statistics

Open **Statistics** and choose a submission month. The dashboard and CSV use
the same Express endpoint. The server connects through `MONGODB_URI` in
`server/.env`.

Example request:

```http
GET /api/statistics?month=2026-12
Authorization: Bearer <admin-token>
```

Example successful response, showing selected fields:

```json
{
  "month": "2026-12",
  "received": 3,
  "resolved": 1,
  "open": 2,
  "unassignedOpen": 1,
  "timed": 1,
  "meanResolutionDays": 1.5
}
```

Reports are grouped by submission month in Riyadh time. Status and assignment
reflect their current values. A report submitted in November and resolved in
December appears under November. Older reports without a recorded completion
time still count as resolved. The repair-time average uses reports with a known
completion time.

An empty month returns 200 with zero counts. An invalid or missing month returns
400. A missing or expired session returns 401. A signed-in user with another
role receives 403.

Rules the server enforces:

- Emails are unique and stored in lower case.
- Building names are unique, ignoring capital letters.
- Building numbers are unique, so `B-09` counts as the same number as `B-9`.
- Invalid fields are rejected with a message for each field.
- Inactive accounts can't sign in, and an account deactivated while signed in loses access on its next request.
- An administrator can't remove their own administrator role, deactivate their own account, or delete their own account.
- The last active administrator can't be deleted.
- A removed user can't sign in, and a token they already have stops working.
- A building with open reports can't be removed. A user with open reports (submitted or assigned) can't be removed; set them to Inactive instead.
- Reports in **Assigned** or **In progress** need an active technician. Choosing a technician for a New report moves it to Assigned.
- Technicians can move only their own reports forward (Assigned → In progress → Resolved).
- Reporters see only their own reports and can rate each resolved report once.
- Photos must be JPG, PNG or WebP, at most 1.5 MB.

Errors come back as `{ message, fieldErrors? }`, which the forms show next to each field.

## Frameworks and dependencies

### Main frameworks and libraries

| Technology | Version in `package.json` | Usage |
|---|---:|---|
| React | `^19.3.1` | Component-based user interface. |
| React DOM | `^19.3.1` | Renders the React application in the browser. |
| Vite | `^8.3.5` | Development server and production build tool. |
| React Router DOM | `^7.18.5` | Client-side routing and protected routes. |
| Bootstrap | `^5.3.8` | Base styling and layout utilities. |
| React Bootstrap | `^2.10.10` | Bootstrap components for React. |
| React Icons | `^5.7.0` | Icon components. |

### Development dependencies

| Package | Version in `package.json` | Usage |
|---|---:|---|
| `@vitejs/plugin-react` | `^6.1.2` | React support in Vite. |
| `@types/react` | `^19.3.0` | React type definitions. |
| `@types/react-dom` | `^19.3.0` | React DOM type definitions. |
| Oxlint | `^1.89.0` | JavaScript and JSX linting. |

The exact resolved dependency versions are recorded in `package-lock.json`. Use `npm install` to install dependencies from the project manifest and lockfile.

## Repository structure

```text
Swe363-Team9-Phase5/
├── src/
│   ├── api/                Shared API requests and browser session storage
│   ├── components/         Existing layouts, guards, technician cards and load states
│   ├── context/            Shared authentication
│   ├── pages/              Administrator and technician pages
│   ├── data/               Form choices and labels
│   ├── utils/              Formatting, flash messages and cancellable data loading
│   ├── assets/             Team artwork
│   ├── App.jsx             Routes for all three roles
│   └── main.jsx            Single React entry point and router
├── reporter/
│   ├── components/         Reporter layout and UI
│   ├── context/            Reporter API data and polling
│   ├── data/               Choices and formatting helpers
│   ├── pages/              Existing Reporter screens
│   └── styles/             Existing Reporter styling
├── server/
│   ├── src/
│   │   ├── models/         User, Building, Report and Notification
│   │   ├── routes/         Authentication, CRUD, technician actions and statistics
│   │   ├── middleware/     Authentication and role checks
│   │   ├── seed/           Optional demo data with overwrite protection
│   │   ├── utils/          Validation, report counts and statistics
│   │   ├── app.js          Express routes and JSON errors
│   │   ├── config.js       Environment configuration
│   │   └── index.js        MongoDB connection and HTTP server
│   ├── tests/              Reporter and Phase 5 API integration suites
│   ├── .env.example
│   └── package.json / package-lock.json
├── public/                 Static images
├── tests/                  Unit tests
├── docs/                   API examples and Phase 5 change/verification record
├── .env.example / .gitignore / .oxlintrc.json
├── index.html / vite.config.js
├── package.json / package-lock.json
├── README.md
└── AI_USAGE.md
```

### Important source folders

- `src/pages/` contains the full-page administrator and technician screens.
- `src/components/` contains reusable layout elements, access guards, icons, UI elements, and technician report cards.
- `src/context/` contains the shared authentication context and hook.
- `src/api/` contains the functions all three workspaces use to call the Express API. The administrator Statistics page calls `getStatistics(month)` to retrieve monthly figures from `GET /api/statistics?month=YYYY-MM`.
- `server/` contains the Express + MongoDB API for users, buildings and sign-in.
- `src/data/` contains the fixed option lists used by the interface, including roles, statuses, categories, and priorities.
- `src/assets/` contains images imported by React components.
- `src/utils/` contains formatting and notification helpers.
- `public/` contains static assets served directly by Vite.
- `reporter/` contains the Reporter layout, context, demo data, pages, and styles. The main app imports these files through `src/App.jsx`; its routes share the main app’s router and login state.

## Team members and roles

| Team member | Role / contribution |
|---|---|
| `Alridha Alqattam` | `Back end developer` |
| `Anas Al-Faifi` | `Front end developer` |
| `Rakan Almehmadi` | `Front end developer` |
| `Abdulrahman Alawfi` | `Database designer` |


## Contribution and AI-use documentation

`AI_USAGE.md` records the AI tools and assistance used during development. Review and update it to reflect the team's actual use of AI, the work reviewed by team members, and the course's academic-integrity requirements before submission.

## Phase 5 — Reporter API verification

The Reporter workspace uses the shared JWT session and MongoDB API. Reports are scoped to the authenticated reporter. The UI refreshes every 30 seconds, retries failed loads, and preserves the latest successful submission or rating when a stale poll finishes. The server accepts integer ratings from 0 to 10 only, once per resolved report.

Example request (replace placeholders locally; never commit tokens):

```http
POST /api/reports
Authorization: Bearer [REDACTED]
Content-Type: application/json

{"title":"Broken classroom light","category":"Electrical","priority":"Low","buildingId":"bld-1","description":"Light flickers."}
```

Example successful response (201; abbreviated):

```json
{"id":"R-1043","title":"Broken classroom light","status":"New","buildingId":"bld-1","rating":null}
```

Rating request: `POST /api/reports/R-1043/rate` with `{"score":8,"comment":"Fixed quickly"}` after resolution. The API returns 200 with the updated report, 400 for invalid input, 404 for a report owned by another reporter, and 409 for an unresolved or already-rated report. `GET /api/reports/:id` includes the stored photo; `GET /api/notifications` returns only the signed-in user's notifications.

### Reporter tests

From the repository root, run `node --test tests/reporter.unit.test.mjs` (no dependencies required). For the live API suite, install server dependencies and start a **local** MongoDB instance on port 27017, then run `node server/tests/reporter.integration.mjs`. This suite uses a randomly named local test database and removes only that database on exit. It exercises login, building retrieval, report validation, creation, photos, ownership, notification permissions, resolution, and duplicate-rating prevention. It does not use the team's Atlas database or `.env`. See [Phase 5 changes and verification](docs/PHASE5_CHANGES.md) for the checks actually run on this revision.

**Do not run `npm run seed` against the shared Atlas database**: it replaces the team's data. Use a separate local/test database if seeding is necessary.

## Phase 5 integration and reliability

All three roles share one React router, one JWT login and one Express API. Browser sessions are checked with `/api/auth/me` on reload; API authorization also checks the current account role and active status on every request. Signing in clears the previous account from both browser stores. An expired session returns to login through the existing router, including hash routing.

Technician lists and details show loading, failure and Retry states. Requests are cancelled when leaving the page and time out after 15 seconds. An action disables its buttons while saving, shows errors without discarding the report, and offers **Refresh report** after a failure. Start work and Mark as resolved remain usable in sequence. A timeout can occur after a write was saved; refresh before retrying it. Reports accepted concurrently can be claimed by only one technician; stale updates return 409. Reject records the technician's decision and leaves the report New for others.

The health endpoint returns 503 when MongoDB is disconnected. Database startup failures do not print connection strings. Report changes remain saved if a notification cannot be delivered; that failure is logged by error type. Notifications are best effort, with no delivery retry queue in this phase.

See [API request/response examples](docs/API.md) and [Phase 5 changes and verification](docs/PHASE5_CHANGES.md).

## Phase 5 submission

Use the team's existing GitHub repository and commit only work you have reviewed and can explain. Preserve existing contribution history. Submit the repository link and the course-required Phase 5 AI declaration PDF signed by every team member. Submit complete, unedited AI conversations and intermediate/final artifacts separately in the Phase 5 AI Evidence ZIP. Do not commit conversation logs or the evidence ZIP. The new `AI_USAGE.md` section records this assistance; the team must supply actual evidence, review and signatures. This source archive is not a signed declaration or a conversation export.
