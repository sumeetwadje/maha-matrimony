declare global {
  interface Window {
    __API_BASE_URL__?: string;
  }
}

const runtimeApiBaseUrl =
  typeof window !== 'undefined'
    ? window.__API_BASE_URL__
    : undefined;

export const API_BASE_URL =
  runtimeApiBaseUrl?.replace(/\/$/, '') ?? 'http://localhost:4000/api/v1';
