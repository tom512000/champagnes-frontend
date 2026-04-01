import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import fetchApi from '../../services/fetch-api';
import { fetchApiEmpty } from '../../services/fetch-api';
import HttpCodes from '../../services/http-codes';
import { CapsuleQueryParams } from '../../utils/types';

const initialState = {
    capsule: null,
    capsules: [],
    favoriteCapsules: [],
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

            if (params.orderBy) {
                queryParams.append('orderBy', params.orderBy);
            }

            if (params.search) {
                queryParams.append('search', params.search);
            }

            if (params.producers && params.producers.length > 0) {
                params.producers.forEach(producer => {
                    queryParams.append('producteur[]', producer);
                });
            }

            if (params.couleurs && params.couleurs.length > 0) {
                params.couleurs.forEach(couleur => {
                    queryParams.append('couleur[]', couleur);
                });
            }

            if (params.matieres && params.matieres.length > 0) {
                params.matieres.forEach(matiere => {
                    queryParams.append('matiere[]', matiere);
                });
            }

            if (params.tailles && params.tailles.length > 0) {
                params.tailles.forEach(taille => {
                    queryParams.append('taille[]', taille);
                });
            }

            if (params.etats && params.etats.length > 0) {
                params.etats.forEach(etat => {
                    queryParams.append('etat[]', etat);
                });
            }

            if (params.decorations && params.decorations.length > 0) {
                params.decorations.forEach(decoration => {
                    queryParams.append('decoration[]', decoration);
                });
            }

            if (params.inscriptions && params.inscriptions.length > 0) {
                params.inscriptions.forEach(inscription => {
                    queryParams.append('inscription[]', inscription);
                });
            }

            if (params.lieux && params.lieux.length > 0) {
                params.lieux.forEach(lieu => {
                    queryParams.append('lieu[]', lieu);
                });
            }

            if (params.minRating && params.minRating > 0) {
                queryParams.append('minRating', params.minRating.toString());
            }

            if (params.muselet !== null && params.muselet !== undefined) {
                queryParams.append('muselet', params.muselet ? 'true' : 'false');
            }

            if (params.isFavorite) {
                queryParams.append('isFavorite', 'true');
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

export const getFavoriteCapsules: any = createAsyncThunk(
    'capsule/getFavoriteCapsules',
    async (params: CapsuleQueryParams = { page: 1 }, thunkAPI) => {
        try {
            const url = `/capsules?page=${params.page || 1}&isFavorite=true`;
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

export const deleteCapsule: any = createAsyncThunk(
    'capsule/deleteCapsule',
    async ({ key }: { key: string }, thunkAPI) => {
        try {
            const data: any = await fetchApi(`/capsules/${key}`, 'DELETE');
            if (data.status === HttpCodes.delete) {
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

export const uploadCapsuleImage: any = createAsyncThunk(
    'capsule/uploadCapsuleImage',
    async ({ key, file }: { key: string | number; file: File }, thunkAPI) => {
        try {
            const formData = new FormData();
            formData.append('file', file);

            const data: any = await fetchApiEmpty(`/capsules/${key}/upload-image`, 'POST', formData);

            if (data.status === HttpCodes.post || data.status === HttpCodes.patch || data.status === HttpCodes.get) {
                return data.json;
            }

            if (data.status === HttpCodes.notFound) {
                return thunkAPI.rejectWithValue('Capsule non trouvée');
            }

            return thunkAPI.rejectWithValue(data.json?.message || 'Upload impossible');
        } catch (e: any) {
            return thunkAPI.rejectWithValue(e?.response?.data?.message || 'Upload impossible');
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
                    const pageMatch = currentUrl?.match(/page=(\d+)/);
                    state.currentPage = pageMatch ? parseInt(pageMatch[1]) : 1;

                    const lastUrl = payload.view.last;
                    const lastPageMatch = lastUrl?.match(/page=(\d+)/);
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
            .addCase(getFavoriteCapsules.fulfilled, (state, { payload }) => {
                state.isFetching = false;
                state.favoriteCapsules = payload.member || [];
            })
            .addCase(getFavoriteCapsules.pending, (state) => {
                setDefaultPendingState(state);
            })
            .addCase(getFavoriteCapsules.rejected, (state, { payload }) => {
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
            })
            .addCase(deleteCapsule.fulfilled, (state) => {
                state.isSuccess = true;
                state.successMessage = 'Suppression de la capsule réussie.';
                state.isFetching = false;
            })
            .addCase(deleteCapsule.pending, (state) => {
                setDefaultPendingState(state);
            })
            .addCase(deleteCapsule.rejected, (state, { payload }) => {
                setDefaultErrorState(state, payload);
            })
            .addCase(uploadCapsuleImage.fulfilled, (state) => {
                state.isSuccess = true;
                state.successMessage = 'Image de la capsule mise à jour.';
                state.isFetching = false;
            })
            .addCase(uploadCapsuleImage.pending, (state) => {
                setDefaultPendingState(state);
            })
            .addCase(uploadCapsuleImage.rejected, (state, { payload }) => {
                setDefaultErrorState(state, payload);
            });
    },
});

export const capsuleSelector = (state: any) => state.capsules;
export default capsuleSlice.reducer;
