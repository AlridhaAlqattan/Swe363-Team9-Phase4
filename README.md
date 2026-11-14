# KFUPM Building Maintenance

**SWE 363 Term Project — Team 9 — Phase 4**

## Project description

KFUPM Building Maintenance is a React front-end for managing building maintenance operations. It provides separate workspaces for administrators and technicians and reporter.

Administrators can manage registered accounts and buildings, review maintenance reports, assign technicians, update report information, and view system statistics. Technicians can view pending reports and review reports assigned to them. Reporter can send new reports and view his old reports.

This project version is a front-end demonstration. The administrator screens use sample data stored in the browser, while the technician report pages retain their own local sample state. There is no connected production backend. Reporter-facing screens are ready to use with simple mock data.

## Main functionality

### Administrator workspace

- Manage registered user accounts and edit user information.
- View, add, edit, and remove buildings, subject to linked-report restrictions.
- Review maintenance reports, change report details and priorities, assign technicians, and resolve reports.
- View sample system statistics and technician workload.

### Technician workspace

- Sign in through the technician login page.
- View and filter pending reports.
- Open report cards and review report information.
- View assigned reports and use the existing technician report actions.

### Reporter workspace (outside)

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
- Save demo reports and ratings in browser localStorage.
- Use a responsive interface on desktop and mobile devices.

The reporter workspace has its own layout. It does not use the Administrator and Technician layout.

### Authentication and navigation

- The login screen includes a role selector for Administrator, Technician, and Reporter.
- all login routes use the same login component; each route opens with its corresponding role selected.
- After a successful mock login, each role go to its specific page.
- there are restrictions to each workspace to login.
- Reporter sign-out clears the shared login state and returns.
- Administrator and Technician share a layout, while reporter have its own.

## Requirements

Install the following before running the project:

- **Node.js:** `20.19.0` or newer in the `20.x` line, or `22.12.0` or newer in the `22.x` line.
- **npm:** installed with Node.js.
- A modern web browser.

The Node.js versions above match the engine requirements declared by the Vite and React Vite plugin versions in this repository's lockfile.

## Setup and installation

1. Clone the repository:

   ```bash
   git clone <repository-url>
   ```

2. Open the project folder:

   ```bash
   cd <repository-folder>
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

   The demo can run without an environment file. See [Environment variables](#environment-variables) for details.

5. Start the development server:

   ```bash
   npm run dev
   ```

6. Open the local address printed by Vite. The default development address is `http://localhost:5173`.

## Usage

### Demo accounts

Mock authentication uses the demonstration password for active demo accounts.

| Workspace | Email | Password |
|---|---|---|
| Administrator | `alex.carter@kfupm.edu.sa` | `admin123` |
| Technician | `liam.chen@kfupm.edu.sa` | `admin123` |
| Reporter | `Abdulrahman.Alawfi@kfupm.edu.sa`| `admin123` |

These are demonstration credentials only. They must not be used as real production credentials.

### Administrator workflow example

1. Open `http://localhost:5173/login`.
2. Sign in using the administrator demo account.
3. Open **User Management** to review registered accounts or edit a user.
4. Open **Building Management** to review the building register or add a building.
5. Open **Reports Management** to inspect a report, update its priority or status, and assign a technician.
6. Open **Statistics** to view the illustrative system metrics.

### Technician workflow example

1. Open `http://localhost:5173/technician/login`.
2. Sign in using the technician demo account.
3. Open **Pending Reports** to review reports awaiting assignment.
4. Open **Assigned Reports** to view reports assigned to the technician.

### Reporter workflow

1. Open `http://localhost:5173/login`.
2. Sign in using the rporter demo account.
3. Open **Start new report** to make a new report
4. Open **View History** to view old reports done by the signed reporter

### Available routes

| Route | Page | Access |
|---|---|---|
| `/login` | Administrator login | Public login |
| `/technician/login` | Technician login | Public login |
| `/users` | User Management | Administrator |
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

Administrator mock data is saved in the browser's `localStorage` under the key `kfupm-admin-store-v1`. Changes made in the administrator workspace remain in that browser until its site data is cleared. To reset the administrator sample data, open the browser developer console on the project page and run:

```javascript
localStorage.removeItem('kfupm-admin-store-v1');
location.reload();
```

Administrator demo data is saved in localStorage under `kfupm-admin-store-v1`. Reporter demo reports and notifications are saved under `reporterReports` and `reporterNotifications`. Technician report pages still use their own local sample state. These stores are not synchronized: adding Reporter routes to the main app does not connect the three roles to one shared report database. All data is stored in the current browser; there is no connected backend.

if the reporter does not allow login, run this in the console:

```javascript
localStorage.removeItem('kfupm-admin-store-v1');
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
3. Run `npm run dev`.
4. Open the address printed by Vite and choose a role on the login page.

Do not start a second development server from the `reporter/` directory for this setup. The root app does not render `reporter/App.jsx` or use `reporter/main.jsx`; it imports the Reporter pages and layout directly.
   
## Environment variables

The repository includes `.env.example` as a template. Copy it to `.env.local` for local overrides. Do not commit `.env.local` or any file containing private values.

| Variable | Example | Purpose |
|---|---|---|
| `VITE_API_URL` | `http://localhost:5000` | Base URL used by the prepared API request helper in `src/api/index.js`. The current page operations still use mock data, so setting this value alone does not connect the application to a backend. |
| `VITE_HASH_ROUTER` | `false` | Set to `true` to use hash-based routing for static hosting environments that do not provide history fallback. |
| `VITE_MEMORY_ROUTER` | `false` | Set to `true` for embedded previews where the browser URL must not change. |

No API key is required to run the current demonstration. Variables prefixed with `VITE_` are exposed to the browser bundle. **Never put passwords, private API keys, tokens, or other secrets in `VITE_` variables.**

## Scripts

Run these commands from the project root:

| Command | Description |
|---|---|
| `npm run dev` | Starts the Vite development server. |
| `npm run lint` | Runs Oxlint on the project. |
| `npm run build` | Creates the production build in `dist/`. |
| `npm run preview` | Serves the production build locally for preview. Run `npm run build` first. |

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
Swe363-Team9-Phase4-Merged/
├── public/
│   ├── images/
│   │   ├── login-building.jpg
│   │   └── reading-room-leak.jpg
│   ├── src/assets/
│   │   ├── brokenAC.jpg
│   │   └── brokenAC2.jpg
│   └── favicon.svg
├── src/
│   ├── api/
│   │   └── index.js
│   ├── assets/
│   │   ├── KFUPM.jpg
│   │   ├── GreenBuildingIcon.png
│   │   ├── building.jpeg
│   │   ├── brokenAC.jpg
│   │   └── brokenAC2.jpg
│   ├── components/
│   │   ├── AdminLayout.jsx
│   │   ├── RequireAdmin.jsx
│   │   ├── RequireTechnician.jsx
│   │   ├── Sidebar.jsx
│   │   ├── Sidebar.css
│   │   ├── PendingReportsCard.jsx
│   │   ├── PendingReportsCard.css
│   │   ├── ReportCard.jsx
│   │   ├── ReportCard.css
│   │   ├── Icons.jsx
│   │   └── ui.jsx
│   │   └── RequireReporter.jsx
│   ├── context/
│   │   ├── AuthContext.jsx
│   │   └── auth.js
│   ├── data/
│   │   └── mockData.js
│   ├── pages/
│   │   ├── Login.jsx
│   │   ├── Users.jsx
│   │   ├── EditUser.jsx
│   │   ├── Buildings.jsx
│   │   ├── BuildingForm.jsx
│   │   ├── Reports.jsx
│   │   ├── ReportDetail.jsx
│   │   ├── Statistics.jsx
│   │   ├── Technician.jsx
│   │   ├── PendingReports.jsx
│   │   ├── PendingReports.css
│   │   ├── AssignedReports.jsx
│   │   ├── AssignedReports.css
│   │   └── Technician.css
│   ├── utils/
│   │   ├── format.js
│   │   └── useFlash.js
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── reporter/
│   ├── components/
│   │   ├── ReporterLayout.jsx
│   │   └── UI.jsx
│   ├── context/
│   │   ├── ReporterContext.jsx
│   │   ├── ReporterContextValue.js
│   │   └── useReporter.js
│   ├── data/
│   │   └── demoData.js
│   ├── pages/
│   │   ├── BuildingSelection.jsx
│   │   ├── NewReportForm.jsx
│   │   ├── NewReportHome.jsx
│   │   ├── RatingPage.jsx
│   │   ├── RatingSuccess.jsx
│   │   ├── ReportDetails.jsx
│   │   ├── ReportHistory.jsx
│   │   └── SubmitSuccess.jsx
│   ├── styles/
│   │   └── app.css
│   ├── App.jsx
│   ├── index.html
│   ├── main.jsx
│   ├── package.json
│   └── vite.config.js
├── .env.example
├── .gitignore
├── .oxlintrc.json
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
├── README.md
└── AI_USAGE.md
```

### Important source folders

- `src/pages/` contains the full-page administrator and technician screens.
- `src/components/` contains reusable layout elements, access guards, icons, UI elements, and technician report cards.
- `src/context/` contains the shared authentication context and hook.
- `src/api/` contains the data access layer. Its current implementation uses mock data for the administrator workspace and includes a request helper for future backend integration.
- `src/data/` contains the initial sample users, buildings, reports, and statistics.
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
