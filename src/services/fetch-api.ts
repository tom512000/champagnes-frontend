import { API_URL } from '../config';
import { clearPersistedAuth, getStoredToken } from './auth-storage';

export type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';

export interface ApiResponse<T = unknown> {
    status: number;
    ok: boolean;
    /** Parsed JSON body, or null for empty/non-JSON bodies. */
    json: T | null;
}

export interface RequestOptions {
    method?: HttpMethod;
    /** JSON-serialisable body, or FormData for multipart uploads. */
    body?: unknown;
    signal?: AbortSignal;
    /** Skip the Authorization header (login request). */
    anonymous?: boolean;
}

let unauthorizedHandler: (() => void) | null = null;

/**
 * Called when an authenticated request gets a 401 (expired or revoked token). The store uses it
 * to log the user out, which brings the login page back without reloading the app.
 */
export function setUnauthorizedHandler(handler: (() => void) | null): void {
    unauthorizedHandler = handler;
}

function buildHeaders(method: HttpMethod, body: unknown, token: string | null): Headers {
    const headers = new Headers({ Accept: 'application/ld+json' });

    if (body !== undefined && body !== null && !(body instanceof FormData)) {
        headers.set('Content-Type', method === 'PATCH' ? 'application/merge-patch+json' : 'application/ld+json');
    }

    if (token) {
        headers.set('Authorization', `Bearer ${token}`);
    }

    return headers;
}

function parseJson<T>(text: string): T | null {
    if (text === '') return null;

    try {
        return JSON.parse(text) as T;
    } catch {
        return null;
    }
}

export async function apiRequest<T = unknown>(endpoint: string, options: RequestOptions = {}): Promise<ApiResponse<T>> {
    const { method = 'GET', body, signal, anonymous = false } = options;
    const token = anonymous ? null : getStoredToken();

    const response = await fetch(`${API_URL}${endpoint}`, {
        method,
        headers: buildHeaders(method, body, token),
        body: body === undefined || body === null
            ? undefined
            : body instanceof FormData ? body : JSON.stringify(body),
        signal,
    });

    const json = parseJson<T>(await response.text());

    if (response.status === 401 && token) {
        clearPersistedAuth();
        unauthorizedHandler?.();
    }

    return { status: response.status, ok: response.ok, json };
}

interface ApiErrorBody {
    message?: unknown;
    detail?: unknown;
    description?: unknown;
    'hydra:description'?: unknown;
    violations?: Array<{ propertyPath?: string; message?: string }>;
}

/**
 * Extracts a human readable message from an API error body: custom controllers return
 * {message}, API Platform returns {detail}/{description} and validation {violations}.
 */
export function getApiErrorMessage(json: unknown, fallback: string): string {
    if (!json || typeof json !== 'object') return fallback;

    const body = json as ApiErrorBody;

    if (Array.isArray(body.violations) && body.violations.length > 0) {
        return body.violations
            .map((violation) => (violation.propertyPath ? `${violation.propertyPath} : ${violation.message}` : violation.message))
            .filter(Boolean)
            .join(' ');
    }

    for (const candidate of [body.message, body.detail, body.description, body['hydra:description']]) {
        if (typeof candidate === 'string' && candidate.trim() !== '') return candidate;
    }

    return fallback;
}
