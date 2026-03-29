import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import fetchApi from '../../services/fetch-api';
import HttpCodes from '../../services/http-codes';

const initialState = {
    capsule: null,
    capsules: [],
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
    async (thunkAPI: any) => {
        try {
            const data: any = await fetchApi('/capsules', 'GET');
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
                state.capsules = payload;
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
