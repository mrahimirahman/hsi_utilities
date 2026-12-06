// Only the ng serve dev server (:4200) talks to the backend directly; behind nginx (prod, portable
// on localhost:8081) the API is same-origin, so a localhost check alone would trigger CORS failures.
const isDevServer = typeof window !== 'undefined' && window.location.port === '4200';

export const API_BASE_URL = isDevServer ? 'http://localhost:8080/api' : '/api';
