import { handleStaticFallback } from './staticFallback';

// Optional external backend URL for Cloudflare Pages deployments (set in Cloudflare env vars)
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '');

// In-memory Bearer token holder (never persisted in localStorage/sessionStorage for security)
let memoryToken: string | null = null;

export function setAuthToken(token: string | null) {
  memoryToken = token;
}

export function getAuthToken(): string | null {
  return memoryToken;
}

export async function apiRequest<T>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  const headers = new Headers(options.headers ?? {});
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (memoryToken) {
    headers.set('Authorization', `Bearer ${memoryToken}`);
  }

  const targetUrl =
    API_BASE_URL && url.startsWith('/') ? `${API_BASE_URL}${url}` : url;

  let res: Response;
  try {
    res = await fetch(targetUrl, {
      ...options,
      headers,
    });
  } catch {
    if (url.startsWith('/api/')) {
      return handleStaticFallback<T>(url, options);
    }
    throw new Error('Network error. Please check your connection.');
  }

  const contentType = res.headers.get('content-type') ?? '';
  const isJson = contentType.includes('application/json');

  // On static hosts (e.g., Cloudflare Pages SPA fallback), /api/* returns HTML or 404 without JSON
  if (!isJson && url.startsWith('/api/')) {
    return handleStaticFallback<T>(url, options);
  }

  const data = isJson ? await res.json() : null;

  if (!res.ok) {
    const message =
      data && typeof data === 'object' && 'error' in data && typeof data.error === 'string'
        ? data.error
        : `Request failed (${res.status})`;
    const err = new Error(message) as Error & { status?: number; payload?: unknown };
    err.status = res.status;
    err.payload = data;
    throw err;
  }

  return data as T;
}

export function isSafeHttpUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  try {
    const u = new URL(trimmed);
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}

