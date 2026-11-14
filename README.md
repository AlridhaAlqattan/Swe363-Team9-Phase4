# KFUPM Building Maintenance

SWE 363 term project · Team 9 · Phase 4

Front end: React 19, Vite, React Router 7, Bootstrap, React Bootstrap, and plain CSS. The admin and technician workspaces share the same app shell, theme, and sign-in state.

## Run it

```bash
npm install
npm run dev
npm run lint
npm run build
```

Admin demo: **alex.carter@kfupm.edu.sa** / **admin123**

Technician demo: **liam.chen@kfupm.edu.sa** / **admin123**

## Admin screens

| Route | Screen |
|---|---|
| `/login` | Secure administrator login |
| `/users` | User Management |
| `/users/:id/edit` | Edit user details |
| `/buildings` | Building management |
| `/buildings/new` | Add a building |
| `/buildings/:id/edit` | Edit a building |
| `/reports` | Reports management |
| `/reports/:id` | Report detail, assignment, and notifications |
| `/statistics` | System statistics and technician workload |

## Technician screens

| Route | Screen |
|---|---|
| `/technician/login` | Secure technician login |
| `/Technician` | Technician workspace landing page |
| `/Technician/PendingReports` | Pending report list, filtering, and report review |
| `/Technician/AssignedReports` | Assigned report cards and report actions |

The technician pages retain their original React components and behavior. Their CSS has been updated to use the PDF's teal, grey, white-panel visual style, and their local sidebar is replaced visually by the shared workspace navigation.

## Access rules

- Administrator accounts can open the admin routes only.
- Active Technician accounts can open the technician routes only.
- Reporter pages are not part of this project version. Reporter accounts remain in the sample data because the admin screens display reporter records and report ownership.
- The administrator and technician workspaces share the sign-in provider. The current technician report lists still use the local sample state from the technician implementation; they are not yet connected to the admin mock report store.

## Project structure

```text
src/
  api/                  Admin mock API and data operations
  components/           Shared app shell, guards, icons, UI, and technician cards
  context/               Shared authentication state
  data/                  Sample users, buildings, reports, and statistics
  pages/                 Admin and technician screens
  utils/                 Formatting and UI helpers
public/
  images/                Login photo and sample report evidence
  src/assets/            Static copies used by the original technician report cards
```

The admin data is stored in browser localStorage. To restore the original admin sample data, clear site data or run `localStorage.removeItem('kfupm-admin-store-v1')` in the browser console.
