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
Response 200: same shape as child login, with `"role": "teacher"`.
Wrong login → 401 `{ "error": "Wrong username or password" }`

The token contains `{ userId, role }` and lasts 8 hours.

### 5. GET /api/activities
Response 200:
```json
[
  { "id": "count-apples", "category": "numeracy", "title": "Count the apples" },
  { "id": "letter-match", "category": "literacy", "title": "Match the letter" },
  { "id": "colour-match", "category": "cognitive", "title": "Match the colours" }
]
```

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
Badges are worked out from the attempts: `first-activity` (1+ attempt), `ten-stars` (10+ stars), `fifty-stars` (50+ stars).

### 8. GET /api/children
Response 200:
```json
[
  { "id": 2, "name": "Adam", "avatar": "cat", "totalStars": 14,
    "attemptCount": 7, "lastActive": "2026-12-14T09:30:00.000Z",
    "settings": { "sound": true, "animation": "full", "buttonSize": "large", "theme": "calm" } }
]
```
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
Unknown child → 404.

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

## 3. Mock data while you wait

Until an endpoint is merged, copy its response example above into your code as fake data.
When the real endpoint is ready, replace the fake data with a `fetch` call. Nothing else should change.
