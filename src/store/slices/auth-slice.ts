import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { fetchApiLogin } from '../../services/fetch-api';
import HttpCodes from '../../services/http-codes';

const AUTH_STORAGE_KEY = 'auth';

export interface AuthUser {
    id?: number;
    email: string;
    name?: string;
    role: 'admin' | 'guest' | 'user';
}

interface AuthState {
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

function readPersistedAuth(): Pick<AuthState, 'user' | 'token' | 'permissions' | 'isAuthenticated' | 'isGuest'> {
    try {
        const raw = localStorage.getItem(AUTH_STORAGE_KEY);
        if (!raw) {
            return {
                user: null,
                token: null,
                permissions: [],
                isAuthenticated: false,
                isGuest: false,
            };
        }

        const parsed = JSON.parse(raw);

        const permissions = Array.isArray(parsed.permissions) ? parsed.permissions : [];
        const token = typeof parsed.token === 'string' ? parsed.token : null;
        const user = parsed.user || null;

        return {
            user,
            token,
            permissions,
            isAuthenticated: !!user,
            isGuest: user?.role === 'guest',
        };
    } catch {
        return {
            user: null,
            token: null,
            permissions: [],
            isAuthenticated: false,
            isGuest: false,
        };
    }
}

function persistAuth(state: { user: AuthUser | null; token: string | null; permissions: string[] }) {
    localStorage.setItem(
        AUTH_STORAGE_KEY,
        JSON.stringify({
            user: state.user,
            token: state.token,
            permissions: state.permissions,
        }),
    );

    if (state.token) {
        localStorage.setItem('token', state.token);
    } else {
        localStorage.removeItem('token');
    }
}

function clearPersistedAuth() {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    localStorage.removeItem('token');
}

function isAdminPermissions(permissions: string[]) {
    return permissions.includes('*') || permissions.includes('capsule:write') || permissions.includes('admin');
}

const persisted = readPersistedAuth();

const initialState: AuthState = {
    user: persisted.user,
    token: persisted.token,
    permissions: persisted.permissions,
    isAuthenticated: persisted.isAuthenticated,
    isGuest: persisted.isGuest,
    isFetching: false,
    isError: false,
    errorMessage: '',
};

export const loginUser: any = createAsyncThunk(
    'auth/loginUser',
    async ({ email, password }: LoginPayload, thunkAPI) => {
        try {
            const data = await fetchApiLogin({ email, password });

            if (data.status !== HttpCodes.get) {
                return thunkAPI.rejectWithValue('Identifiants invalides.');
            }

            const json = data.json as LoginResponse;
            const token = json.token || '';
            if (!token) {
                return thunkAPI.rejectWithValue('Token de connexion manquant.');
            }

            const apiPermissions = Array.isArray(json.permissions) ? json.permissions : [];
            const roleFromApi = json.user?.role === 'admin' ? 'admin' : (isAdminPermissions(apiPermissions) ? 'admin' : 'user');

            const user: AuthUser = {
                id: json.user?.id,
                email: json.user?.email || email,
                name: json.user?.name || email,
                role: roleFromApi,
            };

            return {
                token,
                user,
                permissions: apiPermissions,
            };
        } catch {
            return thunkAPI.rejectWithValue('Connexion impossible pour le moment.');
        }
    },
);

export const continueAsGuest: any = createAsyncThunk(
    'auth/continueAsGuest',
    async () => ({
        token: null,
        user: {
            email: 'guest@local',
            name: 'Invite',
            role: 'guest' as const,
        },
        permissions: ['capsule:read', 'stats:read'],
    }),
);

export const authSlice = createSlice({
    name: 'auth',
    initialState,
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
            .addCase(loginUser.fulfilled, (state, { payload }) => {
                state.isFetching = false;
                state.user = payload.user;
                state.token = payload.token;
                state.permissions = payload.permissions || [];
                state.isAuthenticated = true;
                state.isGuest = payload.user?.role === 'guest';
                persistAuth({
                    user: state.user,
                    token: state.token,
                    permissions: state.permissions,
                });
            })
            .addCase(loginUser.rejected, (state, { payload }) => {
                state.isFetching = false;
                state.isError = true;
                state.errorMessage = (payload as string) || 'Connexion impossible.';
            })
            .addCase(continueAsGuest.pending, (state) => {
                state.isFetching = true;
                state.isError = false;
                state.errorMessage = '';
            })
            .addCase(continueAsGuest.fulfilled, (state, { payload }) => {
                state.isFetching = false;
                state.user = payload.user;
                state.token = payload.token;
                state.permissions = payload.permissions;
                state.isAuthenticated = true;
                state.isGuest = true;
                persistAuth({
                    user: state.user,
                    token: state.token,
                    permissions: state.permissions,
                });
            })
            .addCase(continueAsGuest.rejected, (state) => {
                state.isFetching = false;
                state.isError = true;
                state.errorMessage = 'Impossible de continuer en mode invite.';
            });
    },
});

export const { logout } = authSlice.actions;

export const authSelector = (state: any) => state.auth as AuthState;

export const hasPermission = (permissions: string[], needed: string) => {
    if (permissions.includes('*')) return true;
    return permissions.includes(needed);
};

export default authSlice.reducer;
