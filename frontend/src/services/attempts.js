// Offline-first attempt saving and synchronization.
// Every attempt is written to IndexedDB before any network request is made.
import { childAuthHeaders, childSession } from '../features/auth/authApi.js';
import {
  getPendingAttempts,
  queueAttempt,
  removePendingAttempts,
} from '../storage/offlineDb.js';

const BATCH_SIZE = 100;
let activeSync = null;

function hasChildToken() {
  return Boolean(childSession.get()?.token);
}

async function syncPendingAttempts() {
  if (!hasChildToken() || !navigator.onLine) {
    return { synced: 0, pending: true, reason: !navigator.onLine ? 'offline' : 'not-authenticated' };
  }

  let synced = 0;
  const pending = await getPendingAttempts();

  for (let offset = 0; offset < pending.length; offset += BATCH_SIZE) {
    const batch = pending.slice(offset, offset + BATCH_SIZE);
    let response;

    try {
      response = await fetch('/api/attempts/batch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...childAuthHeaders() },
        body: JSON.stringify(batch),
      });
    } catch {
      // Network error: retain this batch and all remaining attempts.
      return { synced, pending: true, reason: 'network-error' };
    }

    if (response.status === 401) {
      // Token may have expired. Keep every attempt until the child logs in again.
      return { synced, pending: true, reason: 'unauthorized' };
    }

    if (!response.ok) {
      // Includes 400/403/500. The API contract says invalid batches are not saved.
      return { synced, pending: true, reason: `http-${response.status}` };
    }

    let result;
    try {
      result = await response.json();
    } catch {
      // Without an acknowledgement, never delete local data.
      return { synced, pending: true, reason: 'invalid-response' };
    }

    const acknowledged = [
      ...(Array.isArray(result.saved) ? result.saved : []),
      ...(Array.isArray(result.duplicates) ? result.duplicates : []),
    ];

    // Delete only records explicitly acknowledged as saved or already present.
    const batchIds = new Set(batch.map((attempt) => attempt.id));
    const safeIds = [...new Set(acknowledged)].filter((id) => batchIds.has(id));

    if (safeIds.length === 0) {
      return { synced, pending: true, reason: 'no-acknowledgement' };
    }

    await removePendingAttempts(safeIds);
    synced += safeIds.length;

    // If the server did not acknowledge the entire batch, keep the rest.
    if (safeIds.length !== batch.length) {
      return { synced, pending: true, reason: 'partial-acknowledgement' };
    }
  }

  return { synced, pending: (await getPendingAttempts()).length > 0 };
}

export function syncNow() {
  // Prevent overlapping sync requests from online events and activity completion.
  if (activeSync) return activeSync;

  activeSync = syncPendingAttempts().finally(() => {
    activeSync = null;
  });
  return activeSync;
}

export async function saveAttempt(attempt) {
  // This write must succeed before attempting the network.
  await queueAttempt(attempt);

  // Try immediately; if offline or the request fails, the queued record remains.
  return syncNow();
}

// Retry when connectivity returns or a child session is created.
if (typeof window !== 'undefined') {
  window.addEventListener('online', () => {
    void syncNow();
  });

  window.addEventListener('ppdk:child-session-ready', () => {
    void syncNow();
  });
}
