// The child's activity list from GET /api/activities: only switched-on, assigned
// activities, each with its difficulty and any uploaded picture or audio.
// The service worker keeps the last answer (vite.config.js), so this also works offline
// once the tablet has been online. null means "no answer at all": use the defaults.
import { childAuthHeaders } from '../features/auth/authApi.js';

export async function fetchChildActivities() {
  try {
    const res = await fetch('/api/activities', { headers: childAuthHeaders() });
    if (!res.ok) return null;
    const list = await res.json();
    return Array.isArray(list) ? list : null;
  } catch {
    return null;
  }
}
