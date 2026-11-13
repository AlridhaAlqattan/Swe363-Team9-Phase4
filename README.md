# KFUPM Building Maintenance

SWE 363 term project · Team 9 · Phase 4

Front-end: React 19 + Vite + React Router 7. Plain CSS, no UI library. Linted with oxlint.

The admin side is done. The reporter and technician screens still need to be added.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run lint       # oxlint
npm run build      # production build in dist/
```

Demo login: **alex.carter@kfupm.edu.sa** / **admin123**

## Admin screens (from the Figma admin flow)

| Route | Screen |
|---|---|
| `/login` | Secure admin login |
| `/users` | User Management: stats, search, role/status filters, CSV export |
| `/users/:id/edit` | Edit user details, with validation and a "Selected user" panel |
| `/buildings` | Building management: stats, search, category filter, remove dialog |
| `/buildings/new` | Add a building: checks that the name and number are not already used |
| `/buildings/:id/edit` | Edit building: success banner and record overview |
| `/reports` | Reports management: priority/status/period filters, CSV export |
| `/reports/:id` | Report detail: set priority, status and technician, Save & notify, delete |
| `/statistics` | Charts and technician workload (sample data, as in the design) |

Rules built in:
- Assigned and In progress reports need an active technician. Choosing a technician for a New report moves it to Assigned.
- A building with open reports can't be removed.
- Building numbers are compared loosely, so `B-09` counts as the same number as `B-9`.
- Only accounts with the Administrator role can sign in. The other pages redirect to `/login`.

## Project structure

```
src/
  api/index.js          ← the ONLY file that talks to data (swap for fetch calls)
  data/mockData.js      ← seed data matching the design + enums (roles, priorities…)
  context/              ← sign-in state: AuthContext.jsx (provider) + auth.js (useAuth hook)
  components/           ← layout (sidebar + top bar), icons, shared UI (fields, badges, modal…)
  pages/                ← one file per screen
  utils/                ← date formatting, CSV export, one-time flash messages
public/images/          ← login photo + sample report evidence photo
```

## Connecting the back-end

Every page calls functions from `src/api/index.js` (`getUsers`, `updateUser`, `createBuilding`, `updateReport`, and so on). Each function has its REST endpoint in a comment above it, for example:

```js
// PUT /api/users/:id
export async function updateUser(id, changes) { ... }
```

To switch to the real server, set `VITE_API_URL` in a `.env` file and replace each function body with the `request()` helper in the same file:

```js
export const updateUser = (id, changes) => request(`/api/users/${id}`, { method: 'PUT', body: changes });
```

The pages expect the same object shapes as in `mockData.js`. For validation errors, return `{ message, fieldErrors: { email: '...' } }` with a 4xx status.

Until then, edits are saved in the browser's localStorage. To restore the original data, clear site data or run `localStorage.removeItem('kfupm-admin-store-v1')` in the console.

## Notes
- The design's "today" is 10 Oct 2026, so the "This week" numbers match the mockups. The date is set in `APP_TODAY` (`mockData.js`). Use `new Date()` once the data is real.
- If you host on a static server without SPA fallback (for example GitHub Pages), build with `VITE_HASH_ROUTER=true`.
