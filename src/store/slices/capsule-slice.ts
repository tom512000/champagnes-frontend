import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import fetchApi from '../../services/fetch-api';
import HttpCodes from '../../services/http-codes';
import { CapsuleQueryParams } from '../../utils/types';

const initialState = {
    capsule: null,
    capsules: [],
    totalItems: 0,
    currentPage: 1,
    lastPage: 1,
    hasNextPage: false,
    hasPreviousPage: false,
    isFetching: false,
    isError: false,
    errorMessage: '',
    isSuccess: false,
    successMessage: '',
};

const getCapsule: any = createAsyncThunk(
    'capsule/getCapsule',
    async ({ key }: { key: string }, thunkAPI) => {
        try {
            const data: any = await fetchApi(`/capsules/${key}`, 'GET');
            if (data.status === HttpCodes.get) {
                return data.json;
            }
            if (data.status === HttpCodes.notFound) {
                return thunkAPI.rejectWithValue('Valeur non trouvée');
            }
            return thunkAPI.rejectWithValue(data.json.message);
        } catch (e: any) {
            return thunkAPI.rejectWithValue(e.response.data.message);
        }
    }
);

export const getCapsules: any = createAsyncThunk(
    'capsule/getCapsules',
    async (params: CapsuleQueryParams = { page: 1 }, thunkAPI) => {
        try {
            // Build query string
            const queryParams = new URLSearchParams();

            if (params.page) {
                queryParams.append('page', params.page.toString());
            }

            if (params.search) {
                queryParams.append('search', params.search);
            }

            if (params.producers && params.producers.length > 0) {
                params.producers.forEach(producer => {
                    queryParams.append('producer[]', producer);
                });
            }

            if (params.rarities && params.rarities.length > 0) {
                params.rarities.forEach(rarity => {
                    queryParams.append('rarity[]', rarity);
                });
            }

            if (params.minRating && params.minRating > 0) {
                queryParams.append('minRating', params.minRating.toString());
            }

            if (params.conditions && params.conditions.length > 0) {
                params.conditions.forEach(condition => {
                    queryParams.append('condition[]', condition);
                });
            }

            if (params.favoritesOnly) {
                queryParams.append('favoritesOnly', 'true');
            }

            const url = `/capsules${queryParams.toString() ? '?' + queryParams.toString() : ''}`;
            const data: any = await fetchApi(url, 'GET');

            if (data.status === HttpCodes.get) {
                return data.json;
            }

            if (data.status === HttpCodes.notFound) {
                return thunkAPI.rejectWithValue('Aucune capsule trouvée');
            }

            return thunkAPI.rejectWithValue(data.json.message);
        } catch (e: any) {
            return thunkAPI.rejectWithValue(e.message || 'Une erreur est survenue');
        }
    },
);

export const createCapsule: any = createAsyncThunk(
    'capsule/createCapsule',
    async (formData: any, thunkAPI) => {
        try {
            const data: any = await fetchApi('/capsules', 'POST', formData);
            if (data.status === HttpCodes.post) {
                return data.json;
            }
            if (data.status === HttpCodes.notFound) {
                return thunkAPI.rejectWithValue('Valeur non trouvée');
            }
            return thunkAPI.rejectWithValue(data.json.message);
        } catch (e: any) {
            return thunkAPI.rejectWithValue(e.response.data.message);
        }
    },
);

export const updateCapsule: any = createAsyncThunk(
    'capsule/updateCapsule',
    async ({ key, formData }: { key: string; formData: any }, thunkAPI) => {
        try {
            const data: any = await fetchApi(`/capsules/${key}`, 'PATCH', formData);
            if (data.status === HttpCodes.patch) {
                return data.json;
            }
            if (data.status === HttpCodes.notFound) {
                return thunkAPI.rejectWithValue('Valeur non trouvée');
            }
            return thunkAPI.rejectWithValue(data.json.message);
        } catch (e: any) {
            return thunkAPI.rejectWithValue(e.response.data.message);
        }
    },
);

function setDefaultPendingState(state: any) {
    state.isError = false;
    state.errorMessage = '';
    state.isSuccess = false;
    state.successMessage = '';
    state.isFetching = true;
}

function setDefaultErrorState(state: any, payload: any) {
    state.isFetching = false;
    state.isError = true;
    state.errorMessage = payload || 'Une erreur est survenue, veuillez réessayer plus tard.';
}

export const capsuleSlice = createSlice({
    name: 'capsule',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(getCapsule.fulfilled, (state, { payload }) => {
                state.isFetching = false;
                state.capsule = payload;
            })
            .addCase(getCapsule.pending, (state) => {
                setDefaultPendingState(state);
            })
            .addCase(getCapsule.rejected, (state, { payload }) => {
                setDefaultErrorState(state, payload);
            })
            .addCase(getCapsules.fulfilled, (state, { payload }) => {
                state.isFetching = false;
                state.capsules = payload.member || [];
                state.totalItems = payload.totalItems || 0;

                // Extract page information from view
                if (payload.view) {
                    const currentUrl = payload.view['@id'];
                    const pageMatch = currentUrl.match(/page=(\d+)/);
                    state.currentPage = pageMatch ? parseInt(pageMatch[1]) : 1;

                    const lastUrl = payload.view.last;
                    const lastPageMatch = lastUrl.match(/page=(\d+)/);
                    state.lastPage = lastPageMatch ? parseInt(lastPageMatch[1]) : 1;

                    state.hasNextPage = !!payload.view.next;
                    state.hasPreviousPage = !!payload.view.previous;
                }
            })
            .addCase(getCapsules.pending, (state) => {
                setDefaultPendingState(state);
            })
            .addCase(getCapsules.rejected, (state, { payload }) => {
                setDefaultErrorState(state, payload);
            })
            .addCase(updateCapsule.fulfilled, (state) => {
                state.isSuccess = true;
                state.successMessage = 'Modification de la capsule réussie.';
                state.isFetching = false;
            })
            .addCase(updateCapsule.pending, (state) => {
                setDefaultPendingState(state);
            })
            .addCase(updateCapsule.rejected, (state, { payload }) => {
                setDefaultErrorState(state, payload);
            })
            .addCase(createCapsule.fulfilled, (state) => {
                state.isSuccess = true;
                state.successMessage = 'Création de la capsule réussie.';
                state.isFetching = false;
            })
            .addCase(createCapsule.pending, (state) => {
                setDefaultPendingState(state);
            })
            .addCase(createCapsule.rejected, (state, { payload }) => {
                setDefaultErrorState(state, payload);
            });
    },
});

export const capsuleSelector = (state: any) => state.capsules;
export default capsuleSlice.reducer;
