// Where a finished activity's attempt goes.
//
// For now it is sent straight to POST /api/attempts/batch, so the teacher
// dashboard shows real results. [Member 4] replaces the body of saveAttempt()
// with the offline queue: write to Dexie pendingAttempts first, then syncNow().
// Activities only ever call saveAttempt(), so nothing else changes.
import { childAuthHeaders } from '../features/auth/authApi.js';

export async function saveAttempt(attempt) {
  try {
    await fetch('/api/attempts/batch', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...childAuthHeaders() },
      body: JSON.stringify([attempt]),
    });
  } catch {
    // Offline: lost for now. The offline queue fixes this.
  }
}