# Phase 5 API examples

Base URL in development: `http://localhost:5000/api`. Use JSON bodies with `Content-Type: application/json`. Except for login and health, send `Authorization: Bearer <token>` using the token returned by login. Tokens and private environment values must stay out of Git and AI evidence.

The README endpoint table lists every route and permitted role. Lists return JSON arrays, detail/create/action endpoints return an object, deletions and marking all notifications read return 204 with no body. Create returns 201; reads/updates/actions return 200. IDs and names below are illustrative. Use IDs actually returned by your database.

## Authentication

```http
POST /api/auth/login
Content-Type: application/json

{"email":"liam.chen@kfupm.edu.sa","password":"admin123"}
```

Seeded demonstration account only. Successful response (200, abbreviated):

```json
{"token":"[REDACTED]","user":{"id":"U-003","firstName":"Liam","lastName":"Chen","role":"Technician","status":"Active"}}
```

`GET /api/auth/me` returns the same public user structure. Password hashes are never returned. Missing credentials return 400, invalid credentials 401, inactive login 403. A token for a removed/inactive user returns 401 on protected requests.

Example cURL (demo password only):

```bash
curl -X POST http://localhost:5000/api/auth/login -H 'Content-Type: application/json' -d '{"email":"liam.chen@kfupm.edu.sa","password":"admin123"}'
curl http://localhost:5000/api/auth/me -H 'Authorization: Bearer <token-from-login>'
```

## Users (administrator)

`POST /api/users` accepts `firstName`, `lastName`, `email`, `role`, `password`, optional `phone`, `buildingId` (null for all buildings), and `status` (default Active). Passwords require 8–72 characters including a letter and number. `PUT /api/users/:id` accepts the same editable fields except password and may be partial.

```json
{"firstName":"Test","lastName":"Technician","email":"test.tech@example.test","role":"Technician","status":"Active","buildingId":null,"password":"DemoOnly123"}
```

Create returns 201 with the public user object including its generated `id`; password is excluded. List objects also contain `openReports` and `openAssignments`; details contain `reportsSubmitted` and `reportsOpen`. `DELETE /api/users/:id` returns 204. Self-deletion/demotion is refused; users with open reports return 409.

## Buildings

`POST /api/buildings` and `PUT /api/buildings/:id` (administrator) accept:

```json
{"name":"Engineering Hall","number":"B-900","category":"Community"}
```

Create returns 201; update returns 200. Example (abbreviated):

```json
{"id":"building-id","name":"Engineering Hall","number":"B-900","category":"Community","openReports":0}
```

`GET /api/buildings` returns an array of these objects for any authenticated user. Name/normalized number duplicates return 409. Deletion returns 204, or 409 if reports are still open.

## Report workflow

1. Reporter creates with `POST /api/reports`:

```json
{"title":"Broken classroom light","description":"The light flickers.","category":"Electrical","priority":"Low","buildingId":"building-id","location":"Room 101"}
```

`description` is optional at creation. `photo` may be a JPEG/PNG/WebP data URL up to 1.5 MB, with optional `photoName`. Successful response (201, abbreviated):

```json
{"id":"R-1043","title":"Broken classroom light","status":"New","priority":"Low","reporterId":"reporter-id","reporterName":"Test Reporter","buildingId":"building-id","buildingName":"Engineering Hall","technicianId":null,"rating":null,"activity":[]}
```

Actual responses include activity and submission/update timestamps. List responses omit `photo` by default; `?withPhotos=true` and `GET /api/reports/:id` include it. Reporter queries are limited to the logged-in reporter's reports. Technician queries may use `?assigned=me`.

2. Administrator optionally assigns using `PUT /api/reports/R-1043`:

```json
{"technicianId":"technician-id","priority":"High"}
```

Returns `{ "report": { ... }, "before": { ... }, "notified": [{ "name": "...", "role": "Reporter" }] }`. The `notified` field names intended recipients; notification delivery is best effort. A New report becomes Assigned when a technician is selected. Editable fields are title, description, priority, status and technicianId.

3. Alternatively, a technician accepts a New unassigned report with `POST /api/reports/R-1043/accept` and no body. It returns the updated report with status Assigned and that technician's ID. `POST /api/reports/R-1043/decline` records a rejection while leaving it New. Accepting an already claimed report returns 409.

4. Assigned technician sends `POST /api/reports/R-1043/status`:

```json
{"status":"In progress"}
```

Then send `{"status":"Resolved"}` to the same endpoint. Both return the saved report. Direct Assigned → Resolved is also supported by the existing workflow. A different technician receives 403; invalid or stale transitions return 409.

5. Reporter owner rates a resolved report once with `POST /api/reports/R-1043/rate`:

```json
{"score":8,"comment":"Fixed quickly"}
```

Returns the report with `rating: { score, comment, date }`. Scores must be integers 0–10. Invalid score returns 400; unresolved or duplicate rating returns 409; another reporter's report returns 404. `DELETE /api/reports/:id` is administrator-only and returns 204.

## Notifications and statistics

`GET /api/notifications` returns only the current user's notifications:

```json
[{"id":"notification-id","reportId":"R-1043","message":"R-1043 is now in progress.","read":false,"createdAt":"2026-12-05T12:00:00.000Z"}]
```

`POST /api/notifications/:id/read` returns the updated object; `POST /api/notifications/read-all` returns 204. Another user's notification is not accessible.

`GET /api/statistics?month=2026-12` is administrator-only. It returns monthly intake/status counts, repair-time statistics, weeks and technician workload; see the README statistics example and `server/src/utils/statistics.js` for the complete calculation.

## Error contract

```json
{"message":"Please correct 1 field before saving","fieldErrors":{"title":"Report title must contain at least 4 characters."}}
```

| Status | Meaning |
|---|---|
| 400 | Invalid input/body/field values |
| 401 | Missing, expired or invalid session |
| 403 | Account inactive at login, wrong role or unassigned technician |
| 404 | Missing record, hidden reporter record or route |
| 409 | Duplicate, stale update or blocked workflow |
| 413 | Request/photo too large |
| 500 | Unexpected server failure |
| 503 | Database disconnected/unavailable |

`GET /api/health` returns `{"ok":true,"database":"connected"}` with 200, or `{"ok":false,"database":"disconnected"}` with 503. The frontend shows service errors and bounds request waiting to 15 seconds. Refresh after an interrupted write to check whether it was saved before retrying.

Implementation references: [Express error handling](https://expressjs.com/en/guide/error-handling/), [Mongoose atomic updates](https://mongoosejs.com/docs/tutorials/findoneandupdate.html).
