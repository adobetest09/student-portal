export const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');

/**
 * Small fetch wrapper.
 * api('/content', { token })
 * api('/feedback', { method: 'POST', body: {...}, token })
 */
export async function api(path, { method = 'GET', body, token } = {}) {
  let res;
  try {
    res = await fetch(`${API_BASE}/api${path}`, {
      method,
      headers: {
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    const err = new Error('Cannot reach the server. Please check your internet and try again.');
    err.status = 0;
    throw err;
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

// One wake-up request per page load, even in React Strict Mode or on logout.
let pinged = false;
export function pingServer() {
  if (pinged) return;
  pinged = true;
  fetch(`${API_BASE}/api/auth/visit`, { method: 'POST' }).catch(() => {});
}
