import { describe, expect, it } from 'vitest';
import { setupStore } from '../index';
import { canWrite, continueAsGuest, loginUser, logout } from './auth-slice';
import { AUTH_STORAGE_KEY, persistAuth } from '../../services/auth-storage';
import { jsonResponse, mockFetch } from '../../test/fixtures';

describe('auth slice', () => {
    it('logs an admin in and persists the session', async () => {
        const fetchMock = mockFetch(() => jsonResponse({
            token: 'jwt',
            user: { id: 'u1', email: 'admin@test.fr', name: 'Admin', role: 'admin' },
            permissions: ['capsule:read', 'capsule:write'],
        }));
        const store = setupStore();

        await store.dispatch(loginUser({ email: 'admin@test.fr', password: 'secret-password' }));

        const auth = store.getState().auth;
        expect(auth).toMatchObject({ isAuthenticated: true, isGuest: false, token: 'jwt', isFetching: false });
        expect(auth.user).toEqual({ id: 'u1', email: 'admin@test.fr', name: 'Admin', role: 'admin' });
        expect(canWrite(auth)).toBe(true);
        expect(JSON.parse(localStorage.getItem(AUTH_STORAGE_KEY)!).token).toBe('jwt');
        expect((fetchMock.mock.calls[0][1]!.headers as Headers).has('Authorization')).toBe(false);
    });

    it('rejects invalid credentials', async () => {
        mockFetch(() => jsonResponse({ message: 'Invalid credentials.' }, 401));
        const store = setupStore();

        const action = await store.dispatch(loginUser({ email: 'a@test.fr', password: 'nope' }));

        expect(action.payload).toBe('Identifiants invalides.');
        expect(store.getState().auth).toMatchObject({ isAuthenticated: false, isError: true, errorMessage: 'Identifiants invalides.' });
    });

    it('rejects a response without token', async () => {
        mockFetch(() => jsonResponse({ user: { email: 'a@test.fr' } }));
        const store = setupStore();

        const action = await store.dispatch(loginUser({ email: 'a@test.fr', password: 'x' }));

        expect(action.payload).toBe('Token de connexion manquant.');
    });

    it('a regular user cannot write', async () => {
        mockFetch(() => jsonResponse({ token: 'jwt', user: { email: 'u@test.fr', role: 'user' }, permissions: ['capsule:read'] }));
        const store = setupStore();

        await store.dispatch(loginUser({ email: 'u@test.fr', password: 'x' }));

        expect(store.getState().auth.user?.role).toBe('user');
        expect(canWrite(store.getState().auth)).toBe(false);
    });

    it('guests browse without token nor write access', async () => {
        const store = setupStore();

        await store.dispatch(continueAsGuest());

        expect(store.getState().auth).toMatchObject({ isAuthenticated: true, isGuest: true, token: null });
        expect(canWrite(store.getState().auth)).toBe(false);
    });

    it('restores the persisted session and clears it on logout', () => {
        persistAuth({ token: 'jwt', user: { email: 'admin@test.fr', role: 'admin' }, permissions: [] });
        localStorage.setItem('token', 'legacy');
        const store = setupStore();

        expect(store.getState().auth.isAuthenticated).toBe(true);

        store.dispatch(logout());

        expect(store.getState().auth.isAuthenticated).toBe(false);
        expect(localStorage.getItem(AUTH_STORAGE_KEY)).toBeNull();
        expect(localStorage.getItem('token')).toBeNull();
    });

    it('ignores a corrupted persisted session', () => {
        localStorage.setItem(AUTH_STORAGE_KEY, '{not json');

        expect(setupStore().getState().auth.isAuthenticated).toBe(false);
    });
});
