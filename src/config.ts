const DEFAULT_API_URL = 'http://localhost:8000/api';

function trimTrailingSlash(url: string): string {
    return url.replace(/\/+$/, '');
}

/** Base URL of the API (without trailing slash). */
export const API_URL = trimTrailingSlash(import.meta.env.VITE_API_URL || DEFAULT_API_URL);

/**
 * Origin serving the uploaded images. Defaults to the API URL without its "/api" suffix so that
 * images work even when only VITE_API_URL is configured.
 */
export const BACKEND_URL = trimTrailingSlash(import.meta.env.VITE_BACKEND_URL || API_URL.replace(/\/api$/, ''));
