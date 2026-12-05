# AI usage

## Existing record — preserved from the submitted project

<!-- Draft. Check it against the course's AI policy and fill in your own details before submitting. -->

| Tool | Used for | Files |
|---|---|---|
| Claude (Anthropic) | Generated the admin front-end from the team's Figma design (Building_Reports.pdf): page components, shared UI, styles, mock data and the API layer. Also fixed oxlint warnings. | `src/**`, `public/images/`, `README.md` |
| Claude Code (Anthropic, VS Code extension) | Answered workflow questions: what VS Code editor groups are, the steps to commit and push the `AdminBranch` branch, and the difference between `git add .` and `git add -A`. Advice only; no code was written. | None |
| ChatGPT (OpenAI) | Merged the existing technician workspace into the admin app, added role-specific routing and access checks for technicians, and updated technician CSS to follow the attached PDF design. The existing technician page and card JSX files were kept unchanged. | `src/App.jsx`, `src/components/AdminLayout.jsx`, `src/components/RequireTechnician.jsx`, `src/api/index.js`, `src/pages/Login.jsx`, technician CSS files, `src/main.jsx`, `package.json`, `package-lock.json`, `README.md` |
|ChatGPT (gpt-5-6)| Had many conversations with AI to take suggestions and edit code or fix error | App.jsx, App.css, Login.jsx, Login.css, PendingReports.jsx, PendingReport.css, Technician.jsx, Technician.css, AssignedReports.jsx, AssignedReports.css, PendingReportsCard.jsx,PendingReportsCard.css, ReportCard.jsx, ReportCard.css, Sidebar.jsx, Sidebar.css. |
| ChatGPT (OpenAI) — Reporter Module | Assisted with developing and debugging the Reporter front-end, including React components, report submission, form validation, photo uploads, report history, ratings, notifications, localStorage persistence, responsive design, accessibility, and lint fixes. Also helped with Git commands and documentation. | `reporter/App.jsx`, `reporter/components/**`, `reporter/context/**`, `reporter/pages/**`, `reporter/data/demoData.js`, `reporter/styles/app.css`, `README.md`, `AI_USAGE.md` |
| ChatGPT (GPT-6 Luna) — Reporter integration into the main app | Provided implementation guidance and code examples for adding Reporter to the shared login, adding a demo Reporter account, routing Reporter pages through the main app’s router, protecting Reporter routes, and returning to the shared login page on sign-out. Also suggested README updates. | `src/App.jsx`, `src/pages/Login.jsx`, `src/api/index.js`, `src/data/mockData.js`, `src/components/RequireReporter.jsx` (new), `src/main.jsx`, `reporter/components/ReporterLayout.jsx`, `README.md`, `AI_USAGE.md` |
| Claude (Anthropic) — MongoDB back end | Built the Express + MongoDB API in `server/` that stores users and buildings: Mongoose models, sign-in with bcrypt and JWT, role checks, validation and duplicate checks, and a seed script. Connected the administrator pages and the shared login to it, added error messages for when the server can't be reached, and updated the README. Tested every endpoint and the admin, technician and reporter sign-ins against a real MongoDB. | `server/**`, `src/api/index.js`, `src/pages/Users.jsx`, `src/pages/EditUser.jsx`, `src/pages/Buildings.jsx`, `src/pages/BuildingForm.jsx`, `src/pages/Reports.jsx`, `src/pages/ReportDetail.jsx`, `src/components/ui.jsx`, `src/data/mockData.js`, `vite.config.js`, `package.json`, `.env.example`, `README.md` |
| Claude (Anthropic) — add and remove users | Added creating users (with a temporary password) and removing users: the `POST` and `DELETE /api/users` endpoints with their safety checks, the Add user page, the Remove action and confirmation on User Management, and form checks shared by the add and edit pages. Tested in the browser against MongoDB. | `server/src/routes/users.js`, `src/pages/AddUser.jsx` (new), `src/pages/Users.jsx`, `src/pages/EditUser.jsx`, `src/utils/userForm.js` (new), `src/api/index.js`, `src/App.jsx`, `README.md` |
| Claude (Anthropic) — reports in MongoDB for all three roles | Moved maintenance reports and notifications into MongoDB: the Report and Notification models, report endpoints for reporters, administrators and technicians, server-side checks for open reports, and the seed data. Connected the admin report pages, the reporter workspace (reports, buildings, ratings, notifications) and the technician pages (pending list, accept or reject, start work, mark as resolved) to the API. Tested the full flow (submit → assign → resolve → rate) in a browser against MongoDB. | `server/src/models/Report.js`, `server/src/models/Notification.js`, `server/src/routes/reports.js`, `server/src/routes/notifications.js`, `server/src/routes/users.js`, `server/src/routes/buildings.js`, `server/src/seed/**`, `src/api/index.js`, `src/pages/Reports.jsx`, `src/pages/ReportDetail.jsx`, `src/pages/AssignedReports.jsx`, `src/pages/PendingReports.jsx`, `src/components/ReportCard.jsx`, `src/components/PendingReportsCard.jsx`, `src/components/priorityBadge.jsx` (new), `src/data/mockData.js`, `reporter/context/ReporterContext.jsx`, `reporter/components/ReporterLayout.jsx`, `reporter/pages/*.jsx`, `reporter/data/demoData.js`, `README.md` |
| ChatGPT (OpenAI) — tests, README and AI usage file | Wrote the automated tests for the project: unit tests and integration tests for the Reporter module and its code. Also drafted the README and this AI usage file. | `tests/reporter.unit.test.mjs`, `server/tests/reporter.integration.mjs`, `README.md`, `AI_USAGE.md` |
| ChatGPT-6.2-Astra (OpenAI) | Added admins info to the database and made it go well with the whole building reports project | `server/src/models/Report.js`, `server/src/routes/reports.js`, `server/src/routes/statistics.js` (new), `server/src/utils/statistics.js` (new), `server/src/app.js`, `src/api/index.js`, `src/data/mockData.js`, `src/pages/Statistics.jsx`, `src/index.css`, `tests/statistics.test.mjs` (new), `src/pages/AssignedReports.jsx`, `src/pages/PendingReports.jsx`, `README.md`, `src/components/PendingReportsCard.jsx`, `src/components/ReportCard.jsx`, `src/pages/AssignedReports.jsx` |

## Prompts
- "Gimme front-end code of this website admin only" (with the Figma export PDF attached)
- "What is Group 1, 2, 3 in the Explorer"
- "So now I just push"
- "What is the difference between add . and add -A"
- "How to mention this conv in the ai dec outside file"

- ### Reporter Module — ChatGPT

- "Help me build an interactive Reporter front-end prototype using React."
- "Implement building selection, report submission, and form validation."
- "Help me implement report history, ratings, and notifications."
- "Fix React lint warnings and improve accessibility."
- "Help me prepare my Reporter module for GitHub."

- ### Reporter integration into the main app — ChatGPT

- "How can I add the Reporter workspace to the existing app without running a separate React app?"
- "Explain how to add a role selector for Administrator, Technician, and Reporter, then route each role to its workspace after login."
- "How should Reporter sign-out return to the shared login page?"
- "Suggest separate README updates documenting the Reporter files and the single-app routing approach without rewriting the whole file."

- ### MongoDB back end — Claude

- "Now i want to use MongoDB to store every user and building in the database"
- "first i want to add or remove users to the database"
- "reports?" (then chose: connect all three roles)

- ### Tests, README and AI usage file — ChatGPT

<!-- Replace these with your actual prompts. -->
- "Write unit tests for my Reporter module."
- "Write integration tests for the Reporter API on the server."
- "Write the README for this project."
- "Write the AI usage file for this project."

## Phase 5 – Back-End

The existing record above is preserved, including earlier backend work. This entry records the current integration session; it does not claim that other team members have reviewed or signed it.

| ID | Member | Tool (model) | Date(s) | Purpose | Part of deliverable affected | What changed and verification | Evidence file |
|---|---|---|---|---|---|---|---|
| C05 | Alridha Alqattan | ChatGPT (GPT-6 / Codex) | 2026-12-05 | Integrate the existing components, verify authentication, handle technician backend failures, clean duplicate scaffolding, and update Phase 5 documentation. | Shared session/API code; technician pages/cards; Express validation, report actions and configuration; tests; README and docs. | Preserved the team's role pages and CSS; fixed initial loading crash, detail retry, stale sessions and action progression; added atomic technician updates and safe seeding. Actual check results are listed in `docs/PHASE5_CHANGES.md`. Team review and explanation remain the members' responsibility. | `/conversations/[C05]_[Alridha]_[ChatGPT]_[Phase5Integration].txt` (export the complete conversation separately; not included in the repository) |

Retain the original input archive and the delivered Phase 5 archive as intermediate/final artifacts in the separate Blackboard evidence submission. Use the next unused conversation ID if C05 is already allocated in the team's declaration, and update the evidence filename consistently. Do not use this table as a substitute for full unedited evidence. Every team member must complete and sign their own declaration; no signatures or declarations for absent members have been fabricated.
