import { useEffect, useState } from 'react';
import { getActivities, getChildren, getChildAttempts } from './api.js';
import { useApiErrorHandler } from './useApiErrorHandler.js';

// Loads the activity list and every child plus their attempts
// (a class is small, so one call per child is fine).
export function useClassData() {
  const handleApiError = useApiErrorHandler();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      getActivities(),
      getChildren().then((list) => Promise.all(list.map(async (c) => ({ ...c, attempts: await getChildAttempts(c.id) })))),
    ])
      .then(([activities, children]) => { if (!cancelled) setData({ activities, children, loadedAt: new Date() }); })
      .catch((err) => { if (!cancelled) setError(handleApiError(err)); });
    return () => { cancelled = true; };
  }, [handleApiError]);

  return { ...(data ?? {}), loading: !data && !error, error };
}
