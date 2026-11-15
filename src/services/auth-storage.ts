import type { AuthUser } from '../utils/types';

export const AUTH_STORAGE_KEY = 'auth';

/** Keys written by previous versions of the app, removed on logout. */
const LEGACY_KEYS = ['token', 'persist:root'];

export interface PersistedAuth {
    user: AuthUser | null;
    token: string | null;
    permissions: string[];
}

const EMPTY: PersistedAuth = { user: null, token: null, permissions: [] };

export function readPersistedAuth(): PersistedAuth {
    try {
        const raw = localStorage.getItem(AUTH_STORAGE_KEY);
        if (!raw) return EMPTY;

        const parsed = JSON.parse(raw) as Partial<PersistedAuth>;

        return {
            user: parsed.user && typeof parsed.user === 'object' ? parsed.user : null,
            token: typeof parsed.token === 'string' ? parsed.token : null,
            permissions: Array.isArray(parsed.permissions) ? parsed.permissions.filter((p) => typeof p === 'string') : [],
        };
    } catch {
        return EMPTY;
    }
}

export function persistAuth(auth: PersistedAuth): void {
    try {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(auth));
        LEGACY_KEYS.forEach((key) => localStorage.removeItem(key));
    } catch {
        // Storage unavailable (private mode, quota): the session simply won't survive a reload.
    }
}

export function clearPersistedAuth(): void {
    try {
        localStorage.removeItem(AUTH_STORAGE_KEY);
        LEGACY_KEYS.forEach((key) => localStorage.removeItem(key));
    } catch {
        // ignore
    }
}

export function getStoredToken(): string | null {
    return readPersistedAuth().token;
}
