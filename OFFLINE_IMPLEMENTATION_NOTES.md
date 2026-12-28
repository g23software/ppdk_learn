# Offline Mode + Reliability implementation

## Files changed
- `frontend/src/storage/offlineDb.js`: Dexie IndexedDB store for pending attempts.
- `frontend/src/services/attempts.js`: offline-first save, batch sync, acknowledgement-based deletion, online retry, and 401 preservation.
- `frontend/src/features/auth/authApi.js`: triggers a sync attempt after a successful child login.
- `frontend/src/main.jsx`: registers the generated service worker.
- `frontend/vite.config.js`: configures the PWA service worker and application-shell precache.

## Important behavior
1. `saveAttempt()` writes the attempt to IndexedDB first.
2. It then calls `syncNow()`. Network errors, offline state, HTTP errors, and 401 leave unacknowledged records in IndexedDB.
3. Only IDs returned by the API in `saved` or `duplicates` are deleted.
4. Batches contain at most 100 attempts, matching `shared/API.md`.
5. A sync is retried when the browser fires `online` and after successful child login.

## Test
Run the backend and frontend using the root README instructions. For service-worker testing, build and preview the production frontend:
- `cd frontend`
- `npm install`
- `npm run build`
- `npm run preview`

Open the preview URL in a browser, visit the app once while online, then use DevTools > Application to confirm the service worker is active. Complete an activity while offline and verify a row is added to IndexedDB > `ppdk-learn-offline` > `pendingAttempts`. Reconnect and verify the server receives the attempt and the local row is removed.

Note: the service worker caches the app shell and eligible GET API responses. Attempt writes are deliberately handled by the Dexie queue, not by blindly caching POST requests.
