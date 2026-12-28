import Dexie from 'dexie';

// Local database for attempts that have not yet been confirmed by the server.
export const offlineDb = new Dexie('ppdk-learn-offline');

offlineDb.version(1).stores({
  pendingAttempts: 'id, createdAt',
});

export async function queueAttempt(attempt) {
  // put() makes retrying the same UUID safe and avoids duplicate local rows.
  await offlineDb.pendingAttempts.put(attempt);
}

export async function getPendingAttempts() {
  return offlineDb.pendingAttempts.orderBy('createdAt').toArray();
}

export async function removePendingAttempts(ids) {
  if (ids.length) await offlineDb.pendingAttempts.bulkDelete(ids);
}

export async function pendingAttemptCount() {
  return offlineDb.pendingAttempts.count();
}
