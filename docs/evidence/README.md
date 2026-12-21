# Evidence

Proof for each quality attribute, collected by M6. Each owner sends their files by **Mon 21 Dec**.
Each row follows the chain the brief asks for: quality attribute → architectural decision → implementation → evidence.

| Quality attribute | Owner | Decision | Implementation | Evidence (file) | Status |
| --- | --- | --- | --- | --- | --- |
| Security (RBAC) | Aksu | AD5 | `backend/src/api/middleware/auth.js` | Test run 401 / 403 / 200: `security-tests.png` + `backend/tests/rbac.test.js` | Pending |
| Usability / Accessibility | Denis | Accessibility & Settings module | `frontend/src/accessibility/`, theme CSS | `accessibility.md` (Lighthouse score + checklist), clip of one activity under two sensory profiles | Pending |
| Modularity / Extensibility | Danil | AD3 | `frontend/src/activities/core/registry.js` | PR diff for the 4th activity (1 folder + 1 registry line): `modularity-pr-diff.png` | Pending |
| Reliability / Offline | [Name 4] | AD1 + AD7 | `frontend/src/storage/`, `services/sync-manager` | Screen recording: offline → play → IndexedDB queue → online → queue empty → dashboard updated | Pending |
| Performance (< 100 ms) | Khadidja | AD4 | `services/audio-manager`, feedback component | `performance.md` (50+ taps: avg, max, 95th percentile), Lighthouse performance screenshot | Pending |

## Teacher side (M6)

| Feature | Requirement | Code | Evidence |
| --- | --- | --- | --- |
| Teacher dashboard: children, stars, attempts | F4, F5 | `frontend/src/features/teacher-dashboard/TeacherDashboard.jsx` | `teacher-dashboard.png` |
| Per-child sensory settings | F5 | `frontend/src/features/teacher-dashboard/ChildSettings.jsx` | `teacher-settings.png` |
| CSV export | F6 (simplified) | `downloadAttemptsCsv` in `frontend/src/features/teacher-dashboard/api.js` | `attempts-export.csv` sample |

Take the teacher screenshots after endpoints 8–11 are merged, so they show real data instead of the demo-data banner.

## Naming

- Screenshots: `<attribute>-<what>.png`, e.g. `security-tests.png`
- Recordings: upload to Google Drive and put the link here instead of the file (they are too big for Git)
- No real children's names or data in any file
