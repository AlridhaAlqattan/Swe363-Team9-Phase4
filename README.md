# KFUPM Building Maintenance

**SWE 363 Term Project — Team 9 — Phase 4**

## Project description

KFUPM Building Maintenance is a React front-end for managing building maintenance operations. It provides separate workspaces for administrators and technicians.

Administrators can manage registered accounts and buildings, review maintenance reports, assign technicians, update report information, and view system statistics. Technicians can view pending reports and review reports assigned to them.

This project version is a front-end demonstration. The administrator screens use sample data stored in the browser, while the technician report pages retain their own local sample state. There is no connected production backend. Reporter-facing screens such as submitting a new report and viewing service history are not included in this version.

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

### Reporter workspace (standalone)

The Reporter workspace allows KFUPM users to create and track
building maintenance reports.

Features:
- Search, filter, and select campus buildings.
- Create maintenance reports with required field validation.
- Upload, preview, and remove optional photos.
- Submit reports and receive confirmation.
- View report history and detailed report information.
- Search, sort, and filter reports.
- Rate resolved maintenance reports.
- Prevent duplicate ratings.
- View notifications and mark them as read.
- Preserve reports and ratings using browser localStorage.
- Responsive interface for desktop and mobile devices.

The Reporter workspace is currently a standalone React application.

### Authentication and navigation

- Administrator and technician accounts use separate login routes.
- Route guards restrict administrator and technician workspaces by account role.
- Both workspaces use the shared application layout and navigation shell.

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

The current mock authentication uses the same demonstration password for active staff accounts.

| Workspace | Email | Password |
|---|---|---|
| Administrator | `alex.carter@kfupm.edu.sa` | `admin123` |
| Technician | `liam.chen@kfupm.edu.sa` | `admin123` |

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

### Data persistence and reset

Administrator mock data is saved in the browser's `localStorage` under the key `kfupm-admin-store-v1`. Changes made in the administrator workspace remain in that browser until its site data is cleared. To reset the administrator sample data, open the browser developer console on the project page and run:

```javascript
localStorage.removeItem('kfupm-admin-store-v1');
location.reload();
```

The technician report pages currently use their own local sample state. Technician actions are not synchronized with the administrator mock report store in this version.

## Running the Reporter Workspace

The Reporter workspace is located in the `reporter/` directory.

To run it independently:

1. Open the Reporter directory:

   ```bash
   cd reporter
   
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

## Team members and roles

| Team member | Role / contribution |
|---|---|
| `Alridha Alqattam` | `Back end developer` |
| `Anas Al-Faifi` | `Front end developer` |
| `Rakan Almehmadi` | `Front end developer` |
| `[Abdulrahman Alawfi | `Database designer` |


## Contribution and AI-use documentation

`AI_USAGE.md` records the AI tools and assistance used during development. Review and update it to reflect the team's actual use of AI, the work reviewed by team members, and the course's academic-integrity requirements before submission.
