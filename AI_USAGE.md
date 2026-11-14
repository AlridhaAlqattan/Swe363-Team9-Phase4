# AI usage

<!-- Draft. Check it against the course's AI policy and fill in your own details before submitting. -->

| Tool | Used for | Files |
|---|---|---|
| Claude (Anthropic) | Generated the admin front-end from the team's Figma design (Building_Reports.pdf): page components, shared UI, styles, mock data and the API layer. Also fixed oxlint warnings. | `src/**`, `public/images/`, `README.md` |
| Claude Code (Anthropic, VS Code extension) | Answered workflow questions: what VS Code editor groups are, the steps to commit and push the `AdminBranch` branch, and the difference between `git add .` and `git add -A`. Advice only; no code was written. | None |
| ChatGPT (OpenAI) | Merged the existing technician workspace into the admin app, added role-specific routing and access checks for technicians, and updated technician CSS to follow the attached PDF design. The existing technician page and card JSX files were kept unchanged. | `src/App.jsx`, `src/components/AdminLayout.jsx`, `src/components/RequireTechnician.jsx`, `src/api/index.js`, `src/pages/Login.jsx`, technician CSS files, `src/main.jsx`, `package.json`, `package-lock.json`, `README.md` |
|ChatGPT (gpt-5-6)| Had many conversations with AI to take suggestions and edit code or fix error | App.jsx, App.css, Login.jsx, Login.css, PendingReports.jsx, PendingReport.css, Technician.jsx, Technician.css, AssignedReports.jsx, AssignedReports.css, PendingReportsCard.jsx,PendingReportsCard.css, ReportCard.jsx, ReportCard.css, Sidebar.jsx, Sidebar.css. |
| ChatGPT (OpenAI) — Reporter Module | Assisted with developing and debugging the Reporter front-end, including React components, report submission, form validation, photo uploads, report history, ratings, notifications, localStorage persistence, responsive design, accessibility, and lint fixes. Also helped with Git commands and documentation. | `reporter/App.jsx`, `reporter/components/**`, `reporter/context/**`, `reporter/pages/**`, `reporter/data/demoData.js`, `reporter/styles/app.css`, `README.md`, `AI_USAGE.md` |
| ChatGPT (GPT-6 Luna) — Reporter integration into the main app | Provided implementation guidance and code examples for adding Reporter to the shared login, adding a demo Reporter account, routing Reporter pages through the main app’s router, protecting Reporter routes, and returning to the shared login page on sign-out. Also suggested README updates. | `src/App.jsx`, `src/pages/Login.jsx`, `src/api/index.js`, `src/data/mockData.js`, `src/components/RequireReporter.jsx` (new), `src/main.jsx`, `reporter/components/ReporterLayout.jsx`, `README.md`, `AI_USAGE.md` |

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
