import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { apiRequest } from '../../services/fetch-api';
import { clearPersistedAuth, persistAuth, readPersistedAuth } from '../../services/auth-storage';
import { NETWORK_ERROR_MESSAGE } from '../create-api-thunk';
import type { AuthUser } from '../../utils/types';

export interface AuthState {
    user: AuthUser | null;
    token: string | null;
    permissions: string[];
    isAuthenticated: boolean;
    isGuest: boolean;
    isFetching: boolean;
    isError: boolean;
    errorMessage: string;
}

interface LoginPayload {
    email: string;
    password: string;
}

interface LoginResponse {
    token?: string;
    user?: Partial<AuthUser>;
    permissions?: string[];
}

interface AuthSession {
    token: string | null;
    user: AuthUser;
    permissions: string[];
}

export const GUEST_PERMISSIONS = ['capsule:read', 'stats:read'];

function buildInitialState(): AuthState {
    const persisted = readPersistedAuth();

    return {
        user: persisted.user,
        token: persisted.token,
        permissions: persisted.permissions,
        isAuthenticated: persisted.user !== null,
        isGuest: persisted.user?.role === 'guest',
        isFetching: false,
        isError: false,
        errorMessage: '',
    };
}

export const loginUser = createAsyncThunk<AuthSession, LoginPayload, { rejectValue: string }>(
    'auth/login',
    async ({ email, password }, { rejectWithValue }) => {
        try {
            const response = await apiRequest<LoginResponse>('/login', {
                method: 'POST',
                body: { email, password },
                anonymous: true,
            });

            if (response.status === 401 || response.status === 400) {
                return rejectWithValue('Identifiants invalides.');
            }

            if (!response.ok) {
                return rejectWithValue('Connexion impossible pour le moment.');
            }

            const token = response.json?.token;
            if (!token) {
                return rejectWithValue('Token de connexion manquant.');
            }

            const permissions = Array.isArray(response.json?.permissions) ? response.json.permissions : [];
            const apiUser = response.json?.user ?? {};

            return {
                token,
                permissions,
                user: {
                    id: apiUser.id,
                    email: apiUser.email || email,
                    name: apiUser.name || email,
                    role: apiUser.role === 'admin' ? 'admin' : 'user',
                },
            };
        } catch {
            return rejectWithValue(NETWORK_ERROR_MESSAGE);
        }
    },
);

/** Guests browse anonymously: reads are public on the API. */
export const continueAsGuest = createAsyncThunk<AuthSession>('auth/guest', async () => ({
    token: null,
    user: { email: 'guest@local', name: 'Invité', role: 'guest' },
    permissions: GUEST_PERMISSIONS,
}));

function applySession(state: AuthState, session: AuthSession) {
    state.isFetching = false;
    state.isError = false;
    state.errorMessage = '';
    state.user = session.user;
    state.token = session.token;
    state.permissions = session.permissions;
    state.isAuthenticated = true;
    state.isGuest = session.user.role === 'guest';
    persistAuth({ user: session.user, token: session.token, permissions: session.permissions });
}

export const authSlice = createSlice({
    name: 'auth',
    initialState: buildInitialState,
    reducers: {
        logout(state) {
            state.user = null;
            state.token = null;
            state.permissions = [];
            state.isAuthenticated = false;
            state.isGuest = false;
            state.isFetching = false;
            state.isError = false;
            state.errorMessage = '';
            clearPersistedAuth();
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(loginUser.pending, (state) => {
                state.isFetching = true;
                state.isError = false;
                state.errorMessage = '';
            })
            .addCase(loginUser.fulfilled, (state, { payload }) => applySession(state, payload))
            .addCase(loginUser.rejected, (state, { payload }) => {
                state.isFetching = false;
                state.isError = true;
                state.errorMessage = payload ?? 'Connexion impossible.';
            })
            .addCase(continueAsGuest.fulfilled, (state, { payload }) => applySession(state, payload));
    },
});

export const { logout } = authSlice.actions;

export function hasPermission(permissions: string[], needed: string): boolean {
    return permissions.includes('*') || permissions.includes(needed);
}

/** Write access is granted by the API to administrators only. */
export function canWrite(auth: Pick<AuthState, 'isAuthenticated' | 'user' | 'permissions'>): boolean {
    return auth.isAuthenticated && (auth.user?.role === 'admin' || hasPermission(auth.permissions, 'capsule:write'));
}

export default authSlice.reducer;
