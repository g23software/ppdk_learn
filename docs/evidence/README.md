# Evidence

Proof for each quality attribute, collected by M6. Each owner sends their files by **Mon 21 Dec**.
Each row follows the chain the brief asks for: quality attribute → architectural decision → implementation → evidence.

| Quality attribute | Owner | Decision | Implementation | Evidence (file) | Status |
| --- | --- | --- | --- | --- | --- |
| Security (RBAC) | Aksu | AD5 | `backend/src/api/middleware/auth.js` | Test run 401 / 403 / 200: `security-tests.png` + `backend/tests/rbac.test.js` (24 tests pass); `security-403-children.png` (GET /api/children refused with 403) | In progress: test-run screenshot still to add |
| Security (audit, classes, admin) | M6 | AD5 | `backend/src/services/audit.service.js`, `children.service.js` (class check), `backend/src/api/routes/admin.routes.js` | `backend/tests/admin-audit.test.js` (16 tests: teacher sees only their class, admin-only routes, refused requests are logged); `security-audit-log.png` (a child calls GET /api/children → 403, logged as "Access denied") | Done |
| Usability / Accessibility | Denis | Accessibility & Settings module | `frontend/src/accessibility/`, theme CSS | `accessibility.md` (Lighthouse score + checklist), clip of one activity under two sensory profiles | Pending |
| Modularity / Extensibility | Danil | AD3 | `frontend/src/activities/core/registry.js` | PR diff for the 4th activity (1 folder + 1 registry line): `modularity-pr-diff.png` | Pending |
| Reliability / Offline | [Name 4] | AD1 + AD7 | `frontend/src/storage/`, `services/sync-manager` | Screen recording: offline → play → IndexedDB queue → online → queue empty → dashboard updated | Pending |
| Performance (< 100 ms) | Khadidja | AD4 | `services/audio-manager`, feedback component | `performance.md` (50+ taps: avg, max, 95th percentile), Lighthouse performance screenshot | Pending |

## Teacher side (M6)

| Feature | Requirement | Code | Evidence |
| --- | --- | --- | --- |
| Teacher dashboard: attention list, stars, scores, attempts | F4, F5 | `frontend/src/features/teacher-dashboard/TeacherDashboard.jsx` | `teacher-dashboard.png` |
| Children list with sensory profile | F4, F5 | `frontend/src/features/teacher-dashboard/ChildrenPage.jsx` | `teacher-children.png` |
| One child: attempts and results per activity | F4 | `frontend/src/features/teacher-dashboard/ChildDetail.jsx` | `teacher-child-detail.png` |
| Per-child sensory settings | F5 | `frontend/src/features/teacher-dashboard/ChildSettings.jsx` → `PUT /api/children/:id/settings` | `teacher-settings.png` |
| CSV export | F6 (simplified) | `downloadAttemptsCsv` in `frontend/src/features/teacher-dashboard/api.js` → `GET /api/reports/attempts.csv` | `attempts-export.csv` |
| Assign activities and set difficulty per child | F5 | `frontend/src/features/teacher-dashboard/ChildPlan.jsx` → `PUT /api/children/:id/plan`; applied in `frontend/src/activities/core/ActivityPlay.jsx` | `backend/tests/plans-rewards-media.test.js` (F5 block) |
| Bonus stars from the teacher (manage rewards) | F3, Teacher use case | `frontend/src/features/teacher-dashboard/RewardsPanel.jsx` → `POST /api/children/:id/rewards` | `backend/tests/plans-rewards-media.test.js` (rewards block) |
| Activity content: title, skill area, on/off, picture and audio upload (teachers and admins) | F8 | `frontend/src/features/content/ActivityContent.jsx` → `PATCH /api/activities/:id`, `PUT /api/activities/:id/media/:kind` | `backend/tests/plans-rewards-media.test.js` (F8 block) |

All teacher screenshots use real data from the backend (no demo-data banner).
The sample attempts were sent through the real API the same way a tablet does (child login, then `POST /api/attempts/batch`), with the seed children and made-up results.

Checked in the browser on the dev server (admin → teacher → child tablet): an admin uploaded a picture and a clip for "Count the apples"; the teacher set Adam's plan (Count the apples easy, Match the letter hard, Match the colours not assigned) and gave 2 bonus stars. Adam's home then showed 3 tiles with the uploaded picture, Count the apples ran 3 questions with 2 answer buttons and played the clip, Match the letter ran 8 questions, and opening Match the colours by its address went back home. The test data was removed afterwards.

Settings round trip checked: the teacher saved Mei's profile (sound off, reduced animation, extra large buttons, high contrast), and Mei's next `POST /api/auth/child-login` returned exactly those settings.

## Naming

- Screenshots: `<attribute>-<what>.png`, e.g. `security-tests.png`
- Recordings: upload to Google Drive and put the link here instead of the file (they are too big for Git)
- No real children's names or data in any file
