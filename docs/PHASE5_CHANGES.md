# Phase 5 changes and verification

Date: 5 December 2026. Starting point: the supplied `Swe363-Team9-Phase4(1).zip` and the supplied Phase 5 backend/AI guidelines.

## Scope and preservation

The project already contained the shared `server/` Express/MongoDB API, bcrypt/JWT authentication, administrator pages, Reporter integration and technician components. These were retained and repaired. No role's workspace was rebuilt or replaced. All actively imported CSS, all Reporter page/context/component/style files, and the existing `src/App.jsx` routes remain unchanged. The original archive is retained separately.

The source comparison found 80 original files byte-for-byte unchanged. Changes concentrate on session/API handling, the technician cards/assigned page, relevant Express handlers, configuration, tests and documentation. Existing images were retained because old database records may still refer to them.

## Changes

- Fixed Pending Reports calling `.filter()` on null before its first response.
- Added cancellable technician list/detail loading, visible failures, Retry and a 15-second request timeout. Empty lists now appear only after a successful response. Loading report details no longer silently hides an error or leaves an endless photo message.
- Kept the original report card markup and styles. Buttons disable during a write, show saving/error feedback, and keep working after a successful action. The report can progress from Accepted to In progress to Resolved without reopening the page. **Refresh report** retrieves current state after an action failure.
- Fixed account changes across localStorage and sessionStorage; the old token cannot override the newly signed-in account. If storage is blocked, the active tab retains the token in memory. Existing sessions are checked with `/api/auth/me`; role mismatch is rejected before publishing logged-in state. 401 responses clear the session through React instead of forcing a browser-only URL.
- Kept the single database-backed login and all existing role checks. Added type checks for malformed login, user, building and report input so these requests return 400 instead of a server exception.
- Made technician acceptance and status updates conditional database writes. Two technicians cannot both claim the same report; competing or stale updates receive 409. Administrator report changes also reject stale updates.
- Report action success is not converted into a failure when only notification delivery fails. Delivery failures are logged without sensitive data; no retry queue is implemented.
- Health returns 503 if MongoDB is disconnected. Startup uses bounded database connection waits and no longer prints a database connection string on failure. Server configuration always loads `server/.env` regardless of the working directory; production requires a long JWT secret, while development without one uses a temporary random secret.
- Normal seeding refuses to overwrite any nonempty user/building/report/notification collection. A deliberate disposable demo reset requires `--reset-demo`.
- Updated README to Phase 5, added API examples, appended this session to `AI_USAGE.md`, and retained the previous AI record.

## Removed files

| Files | Reason |
|---|---|
| `backend/server.js` | Duplicate, unauthenticated technician-only backend with an incompatible schema. Its operations already exist in the shared `server/` API used by the UI. |
| `reporter/App.jsx`, `reporter/main.jsx`, `reporter/index.html` | Unused standalone app/router entry points. All actual Reporter pages remain in the root app. |
| `reporter/package.json`, `reporter/package-lock.json`, `reporter/vite.config.js`, `reporter/.oxlintrc.json`, `reporter/.gitignore` | Redundant standalone tooling; the root app supplies these settings. |
| `src/App.css` | Unimported legacy stylesheet. The active CSS files remain unchanged. |
| `src/assets/react.svg`, `src/assets/vite.svg`, `public/icons.svg` | Unreferenced template assets. |

Removed server-only dependencies (`express`, `mongoose`, `cors`, `dotenv`) from the frontend manifest; they remain installed by `server/package.json`. The root lockfile was regenerated.

The deliverable excludes `node_modules`, `.git`, `.vite`, `dist`, and private environment files. These are packaging exclusions, not a request to delete your Git history or local database configuration.

## Verification

| Check | Result |
|---|---|
| `npm run build` | Passed; production React bundle created. |
| `npm run lint` | Passed without warnings. |
| `npm test` | 13 unit tests passed: reporter validation/mapping and statistics. |
| Reporter API suite | Passed 25 HTTP checks plus ownership, concurrent rating and database assertions. |
| Phase 5 API suite | Passed 62 HTTP checks plus concurrent acceptance, role permissions, saved state and notification-failure assertions. |
| Technician browser failure tests | Passed with simulated HTTP responses: invalid login, role mismatch, list loading/failure/retry, detail failure/retry, action saving/failure/retry, sequential start/resolve, assigned empty/error states, expired sessions and stored-session restoration. No page exceptions. |
| Live browser with real MongoDB | Passed: all three role logins; administrator users/buildings/reports/statistics; technician accept/start/resolve; reporter view and rating. No page exceptions. |
| Seed protection | Verified in a disposable local database: first seed succeeds; second seed exits without replacing existing data. |

API tests ran against a real disposable MongoDB 7.0.24 instance using separate randomly named local databases. The workspace required TCP-only MongoDB startup (`--nounixsocket`) and a compatible test browser binary; these test-environment adjustments do not change application dependencies. No shared/Atlas database or uploaded private configuration was used.

To repeat the shipped API tests, run a local MongoDB server on `127.0.0.1:27017`, install root and server dependencies, then run `npm run test:integration`. Each suite creates and deletes only its own random test database and overrides connection settings before importing the app. Browser checks used separate test tooling; no Playwright or test database binaries are included in application dependencies.

## Manual check on the team's configuration

1. Keep the current private `server/.env`, ensure its JWT secret is set, and start the shared backend and frontend using the README.
2. Reporter: create a report for a registered building, optionally including a photo.
3. Administrator: find it in Reports management and assign a technician, or leave it New for a technician to accept.
4. Technician: open it, check the reporter/location/photo, accept if New, start work, and resolve.
5. Reporter: see the notification, open the resolved report and rate it once. Check administrator statistics afterward.
6. Stop the backend and open each technician page. Confirm a clear error and Retry rather than a blank page or a false empty state. Restart it and retry.

## Applying to the existing repository

Copy the source into the team's existing checkout, retaining its `.git` directory and private environment configuration. Remove the obsolete paths listed above if they still exist after copying; ZIP extraction alone does not remove old files. Run `npm ci`, `npm --prefix server ci`, and the documented checks. Review and commit under the actual contributor's own account. No commits or remote changes were made on behalf of any team member.

The team still needs its signed Phase 5 AI declaration, complete unedited conversation export and evidence artifacts for Blackboard. The existing AI record contains historical draft prompts; reconcile those with actual evidence rather than treating this revision as a signed or complete evidence package.
