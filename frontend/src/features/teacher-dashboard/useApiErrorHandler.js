import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { session } from './api.js';

// Turns an API error into a message; a 401 (expired token) logs the teacher out.
export function useApiErrorHandler() {
  const navigate = useNavigate();
  return useCallback((err) => {
    if (err.status === 401) {
      session.clear();
      navigate('/teacher/login', { replace: true });
      return 'Session expired, please log in again.';
    }
    return err.status ? err.message : 'Cannot reach the server. Is the backend running?';
  }, [navigate]);
}
