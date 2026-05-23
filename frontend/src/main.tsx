import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// Global fetch interceptor to automatically inject JWT token and handle 401/403 auth errors
const originalFetch = window.fetch;
window.fetch = async function (input: RequestInfo | URL, init?: RequestInit) {
  const token = localStorage.getItem('hrms_token');
  if (token) {
    init = init || {};
    const headers = new Headers(init.headers || {});
    if (!headers.has('Authorization')) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    init.headers = headers;
  }

  try {
    const response = await originalFetch(input, init);
    // If the server returns 401 (Unauthorized) or 403 (Forbidden), clear the expired/invalid session token
    if (response.status === 401 || response.status === 403) {
      const urlStr = typeof input === 'string' ? input : (input instanceof URL ? input.toString() : input.url || '');
      // Do not clear token for explicit login attempts
      if (!urlStr.includes('/auth/login')) {
        console.warn('Session expired or token invalid. Redirecting to login portal...');
        localStorage.removeItem('hrms_token');
        localStorage.removeItem('hrms_current_role');
        localStorage.removeItem('hrms_must_reset');
        window.location.reload();
      }
    }
    return response;
  } catch (error) {
    throw error;
  }
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

