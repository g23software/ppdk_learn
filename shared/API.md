# PPDK Learn – API Contract

This is the agreement between the frontend and the backend. Build against it.
If something needs to change, tell the leader first and update this file in a pull request.

- Base URL: `/api` (the Vite dev server forwards it to `http://localhost:3000`)
- All bodies are JSON. Field names are camelCase.
- Logged-in requests send the header `Authorization: Bearer <token>`
- Dates are ISO strings, e.g. `"2026-12-14T09:30:00.000Z"`

## 1. Shared objects

### Attempt (one finished activity)

Created on the tablet when a child finishes an activity. It is saved to IndexedDB first, then synced.

```json
{
  "id": "3f1c2a9e-8b7d-4c1e-9a2b-5d6e7f8a9b0c",
  "activityId": "count-apples",
  "score": 80,
  "stars": 2,
  "durationMs": 45200,
  "createdAt": "2026-12-14T09:30:00.000Z"
}
```

| Field | Type | Rule |
| --- | --- | --- |
| id | string | UUID v4, made on the tablet (`uuid` package). Makes sync safe to repeat. |
| activityId | string | Must match an id in the activity registry and the `activities` table |
| score | integer | 0–100 (percentage correct) |
| stars | integer | 1–3, from `starsForScore(score)` in `shared/contract.js` |
| durationMs | integer | Time from start to finish in milliseconds |
| createdAt | string | ISO date, set on the tablet when the activity ends |

`childId` is NOT in the attempt. The server takes it from the login token, so a child can never save scores for someone else.

### User

```json
{
  "id": 2,
  "name": "Adam",
  "role": "child",
  "avatar": "cat",
  "settings": {
    "sound": true,
    "animation": "full",
    "buttonSize": "large",
    "theme": "calm"
  }
}
```

| Setting | Allowed values | Default |
| --- | --- | --- |
| sound | `true`, `false` | `true` |
| animation | `"full"`, `"reduced"`, `"none"` | `"full"` |
| buttonSize | `"large"`, `"xlarge"` | `"large"` |
| theme | `"calm"`, `"high-contrast"` | `"calm"` |

Teachers have `role: "teacher"`, `avatar: null` and no settings.

### Error (every failed request)

```json
{ "error": "Forbidden" }
```

| Status | Meaning |
| --- | --- |
| 400 | Bad input (missing or wrong field) |
| 401 | No token, or token expired → go back to login |
| 403 | Logged in but wrong role |
| 404 | Not found |
| 500 | Server error |

## 2. Endpoints

| # | Method + path | Who can call | Owner (backend) | Used by |
| --- | --- | --- | --- | --- |
| 1 | GET /api/health | Anyone | Leader | Everyone (setup check) |
| 2 | GET /api/auth/children | Anyone | Leader | M2 picture login |
| 3 | POST /api/auth/child-login | Anyone | Leader | M2 |
| 4 | POST /api/auth/staff-login | Anyone | Leader | M6 |
| 5 | GET /api/activities | Child, teacher | Leader | M2 home screen, M4 cache |
| 6 | POST /api/attempts/batch | Child | Leader | M4 sync manager |
| 7 | GET /api/me/rewards | Child | Leader | M5 rewards screen |
| 8 | GET /api/children | Teacher | Leader | M6 dashboard |
| 9 | GET /api/children/:id/attempts | Teacher | Leader | M6 dashboard |
| 10 | PUT /api/children/:id/settings | Teacher | Leader | M6 settings page, M2 |
| 11 | GET /api/reports/attempts.csv | Teacher | Leader | M6 export button |
| 12–15, 17 | /api/admin/… | Admin | Leader | M6 admin pages |
| 16, 22–23 | PATCH /api/activities/:id, PUT/DELETE /api/activities/:id/media/:kind | Teacher, admin | Leader | M6 activity content page |
| 18–19 | GET, PUT /api/children/:id/plan | Teacher, admin | Leader | M6 activity plan, M3 play screen (through #5) |
| 20–21 | GET, POST /api/children/:id/rewards | Teacher, admin | Leader | M6 child page |
| 24 | GET /api/media/:activityId/:kind | Anyone | Leader | M2 home tiles, M3 play screen |

### 1. GET /api/health
Response 200:
```json
{ "status": "ok" }
```

### 2. GET /api/auth/children
List for the picture login screen. Only names and avatars, nothing private.

Response 200:
```json
[
  { "id": 2, "name": "Adam", "avatar": "cat" },
  { "id": 3, "name": "Mei", "avatar": "star" }
]
```

### 3. POST /api/auth/child-login
Request:
```json
{ "childId": 2, "pin": "1234" }
```
Response 200:
```json
{
  "token": "eyJhbGciOi...",
  "user": { "id": 2, "name": "Adam", "role": "child", "avatar": "cat",
            "settings": { "sound": true, "animation": "full", "buttonSize": "large", "theme": "calm" } }
}
```
Wrong PIN → 401 `{ "error": "Wrong PIN" }`

### 4. POST /api/auth/staff-login
Request:
```json
{ "username": "teacher1", "password": "teacher123" }
```
Response 200: same shape as child login, with `"role": "teacher"` or `"role": "admin"`.
Teachers and admins use this same login. Test accounts: `teacher1` / `teacher123`, `teacher2` / `teacher234`, `admin1` / `admin123`.
Wrong login → 401 `{ "error": "Wrong username or password" }`

The token contains `{ userId, role }` and lasts 8 hours.

### 5. GET /api/activities
Response 200:
```json
[
  { "id": "count-apples", "category": "numeracy", "title": "Count the apples", "difficulty": "easy",
    "imageUrl": "/api/media/count-apples/image?v=2026-12-31T04:05:17.381Z", "audioUrl": null },
  { "id": "letter-match", "category": "literacy", "title": "Match the letter", "difficulty": "normal",
    "imageUrl": null, "audioUrl": null }
]
```
A child only gets the activities the admin has switched on **and** the teacher has assigned to them (#19),
each with its `difficulty`. Teachers and admins get every activity plus `"enabled": true|false`, without `difficulty`.
`imageUrl` / `audioUrl` are `null` until a teacher or admin uploads a file (#22).

Difficulty (`DIFFICULTY_RULES` in `shared/contract.js`), applied by the play screen to every activity:
`easy` = 3 questions, 2 answer buttons · `normal` = 5 questions, 3 buttons · `hard` = 8 questions, 3 buttons.

### 6. POST /api/attempts/batch
Sends every attempt waiting in the offline queue.

Request: an array of Attempt objects (1–100 items)
```json
[
  { "id": "3f1c2a9e-...", "activityId": "count-apples", "score": 80, "stars": 2,
    "durationMs": 45200, "createdAt": "2026-12-14T09:30:00.000Z" }
]
```
Response 200:
```json
{ "saved": ["3f1c2a9e-..."], "duplicates": [], "totalStars": 14 }
```
- `saved`: new attempts stored now
- `duplicates`: ids the server already had (ignored, not counted twice)
- The tablet deletes BOTH lists from its queue
- Any invalid attempt → 400 and nothing is saved; the tablet keeps the queue

### 7. GET /api/me/rewards
Response 200:
```json
{ "totalStars": 14, "badges": ["first-activity", "ten-stars"] }
```
`totalStars` = stars from attempts + bonus stars from teachers (#21).
Badges: `first-activity` (1+ attempt), `ten-stars` (10+ stars), `fifty-stars` (50+ stars).

### 8. GET /api/children
Response 200:
```json
[
  { "id": 2, "name": "Adam", "avatar": "cat", "totalStars": 14,
    "attemptCount": 7, "lastActive": "2026-12-14T09:30:00.000Z",
    "settings": { "sound": true, "animation": "full", "buttonSize": "large", "theme": "calm" } }
]
```
A teacher gets only the children of their own class (`teacherId`); an admin gets every child.
`lastActive` is `null` if the child has no attempts yet.
`settings` is the child's current sensory profile (missing keys filled with the defaults), so the teacher settings page can show it.

### 9. GET /api/children/:id/attempts
Newest first. Response 200:
```json
[
  { "id": "3f1c2a9e-...", "activityId": "count-apples", "activityTitle": "Count the apples",
    "score": 80, "stars": 2, "durationMs": 45200, "createdAt": "2026-12-14T09:30:00.000Z" }
]
```
Unknown child → 404. A child from another teacher's class → 403 `{ "error": "This child is not in your class" }` (also for #10).

### 10. PUT /api/children/:id/settings
Request: the full settings object
```json
{ "sound": false, "animation": "reduced", "buttonSize": "xlarge", "theme": "high-contrast" }
```
Response 200:
```json
{ "settings": { "sound": false, "animation": "reduced", "buttonSize": "xlarge", "theme": "high-contrast" } }
```
Invalid value → 400. The child gets the new settings at their next login.

### 11. GET /api/reports/attempts.csv
Response 200, `Content-Type: text/csv`, sent as a download (`Content-Disposition: attachment`).
Text starting with `=`, `+`, `-` or `@` gets a leading `'` so Excel does not run it as a formula.
```
child,activity,score,stars,durationSeconds,date
Adam,Count the apples,80,2,45.2,2026-12-14T09:30:00.000Z
```
A teacher gets their own class only; an admin gets every child.

### 12–15, 17. Admin only (`/api/admin`)
Every route here answers 403 to teachers and children.

| # | Method and path | What it does |
| --- | --- | --- |
| 12 | `GET /api/admin/options` | `{ avatars, categories, events }`: the allowed values below |
| 13 | `GET /api/admin/users` | Every user: `{ id, name, role, username, avatar, teacherId }`, never the hash |
| 14 | `POST /api/admin/users` | Child: `{ role: "child", name, avatar, pin, teacherId }`. Teacher: `{ role: "teacher", name, username, password }`. 201 with the new user; taken username → 409 |
| 15 | `PATCH /api/admin/users/:id` | Child: any of `name`, `avatar`, `teacherId` (move class), `pin`. Teacher: `name`, `password` |
| 17 | `GET /api/admin/audit?event=&limit=` | Audit log, newest first: `{ id, at, userId, userName, role, event, detail }` |

Rules: PIN is 4 digits, password 8+ characters, username 3–30 of `a-z 0-9 . _ -`, avatar `cat`, `star` or `car`.

### 16, 22–23. Activity content (F8): teachers and admins
Content is shared by every class. A child → 403.

| # | Method and path | What it does |
| --- | --- | --- |
| 16 | `PATCH /api/activities/:id` | Change `title` (1–60 characters) or `enabled`. Returns the activity. `category` cannot be changed (400): it comes from the activity's code (`registry.js`) and its seed row |
| 22 | `PUT /api/activities/:id/media/:kind` | `kind` is `image` or `audio`. The body is the file itself, its type in `Content-Type`. 200 `{ kind, url }`. Replaces the old file |
| 23 | `DELETE /api/activities/:id/media/:kind` | 204; no such file → 404 |

Skill areas (`SKILL_AREAS` in `shared/contract.js`), set per activity in `registry.js` and the seed: `numeracy`, `literacy`, `cognitive`, `communication`, `living-skills`, `social`.
Media (`MEDIA_TYPES`, `MEDIA_MAX_BYTES`): images `image/png`, `image/jpeg`, `image/webp`, `image/gif` up to 1 MB (no SVG: it can carry scripts);
audio `audio/mpeg`, `audio/wav`, `audio/ogg`, `audio/webm`, `audio/mp4` up to 2 MB. Wrong type → 415, too big → 413.

### 18–19. Activity plan (F5): `/api/children/:id/plan`
Same class rule as #9: another class's child → 403.

`GET` → every activity with this child's choice (switched-off ones too, so the teacher sees why):
```json
{ "activities": [
  { "id": "count-apples", "title": "Count the apples", "category": "numeracy", "enabled": true, "assigned": true, "difficulty": "easy" }
] }
```
`PUT` with `{ "activities": [{ "id": "letter-match", "assigned": false, "difficulty": "normal" }] }` → the same shape as `GET`.
Activities left out keep their choice. A child with no saved plan gets every activity at `normal`.

### 20–21. Rewards for the teacher: `/api/children/:id/rewards`
`GET` → `{ totalStars, activityStars, bonusStars, badges, bonuses: [{ id, stars, reason, createdAt, givenBy }] }`.
`POST` with `{ "stars": 2, "reason": "Great focus today" }` (1–5 stars, reason 1–80 characters) → 201 with the same shape.

### 24. GET /api/media/:activityId/:kind
Public, because `<img>` and `<audio>` cannot send a token; the files are teaching material, not personal data.
Sent with its own `Content-Type` and `X-Content-Type-Options: nosniff`. The service worker caches it for offline use.

### Audit log
Written by the server, no endpoint needed. Events: `login.success`, `login.failed`, `access.denied` (every 401/403 outside login),
`settings.updated`, `plan.updated`, `reward.given`, `report.exported`, `activity.updated`, `media.updated`,
`admin.user.created`, `admin.user.updated`. (Older rows may say `admin.activity.updated`.)

## 3. Mock data while you wait

Until an endpoint is merged, copy its response example above into your code as fake data.
When the real endpoint is ready, replace the fake data with a `fetch` call. Nothing else should change.
