import { useEffect, useState } from 'react';
import { getChildren, getChildAttempts } from './api.js';
import { useApiErrorHandler } from './useApiErrorHandler.js';

// Loads every child plus their attempts (a class is small, so one call per child is fine).
export function useClassData() {
  const handleApiError = useApiErrorHandler();
  const [children, setChildren] = useState(null);
  const [error, setError] = useState('');
  const [loadedAt, setLoadedAt] = useState(null);

  useEffect(() => {
    let cancelled = false;
    getChildren()
      .then((list) => Promise.all(list.map(async (c) => ({ ...c, attempts: await getChildAttempts(c.id) }))))
      .then((full) => { if (!cancelled) { setChildren(full); setLoadedAt(new Date()); } })
      .catch((err) => { if (!cancelled) setError(handleApiError(err)); });
    return () => { cancelled = true; };
  }, [handleApiError]);

  return { children, error, loadedAt };
}
