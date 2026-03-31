import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import fetchApi from '../../services/fetch-api';
import HttpCodes from '../../services/http-codes';

const initialState = {
    capsuleItems: [],
    isFetching: false,
    isError: false,
    errorMessage: '',
    isSuccess: false,
    successMessage: '',
};

export const getCapsuleItems: any = createAsyncThunk(
    'capsule/getCapsuleItems',
    async (thunkAPI: any) => {
        try {
            const data: any = await fetchApi('/capsule_items', 'GET');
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

export const createCapsuleItem: any = createAsyncThunk(
    'capsule/createCapsuleItem',
    async (formData: any, thunkAPI) => {
        try {
            const data: any = await fetchApi('/capsule_items', 'POST', formData);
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

export const updateCapsuleItem: any = createAsyncThunk(
    'capsule/updateCapsuleItem',
    async ({ key, formData }: { key: string; formData: any }, thunkAPI) => {
        try {
            const data: any = await fetchApi(`/capsule_items/${key}`, 'PATCH', formData);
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

export const deleteCapsuleItem: any = createAsyncThunk(
    'capsule/deleteCapsuleItem',
    async (key: string, thunkAPI) => {
        try {
            const data: any = await fetchApi(`/capsule_items/${key}`, 'DELETE');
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

export const capsuleItemSlice = createSlice({
    name: 'capsuleItem',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(getCapsuleItems.fulfilled, (state, { payload }) => {
                state.isFetching = false;
                state.capsuleItems = payload;
            })
            .addCase(getCapsuleItems.pending, (state) => {
                setDefaultPendingState(state);
            })
            .addCase(getCapsuleItems.rejected, (state, { payload }) => {
                setDefaultErrorState(state, payload);
            })
            .addCase(updateCapsuleItem.fulfilled, (state) => {
                state.isSuccess = true;
                state.successMessage = 'Modification de la capsule réussie.';
                state.isFetching = false;
            })
            .addCase(updateCapsuleItem.pending, (state) => {
                setDefaultPendingState(state);
            })
            .addCase(updateCapsuleItem.rejected, (state, { payload }) => {
                setDefaultErrorState(state, payload);
            })
            .addCase(createCapsuleItem.fulfilled, (state) => {
                state.isSuccess = true;
                state.successMessage = 'Création de la capsule réussie.';
                state.isFetching = false;
            })
            .addCase(createCapsuleItem.pending, (state) => {
                setDefaultPendingState(state);
            })
            .addCase(createCapsuleItem.rejected, (state, { payload }) => {
                setDefaultErrorState(state, payload);
            })
            .addCase(deleteCapsuleItem.fulfilled, (state) => {
                state.isSuccess = true;
                state.successMessage = 'Suppression de la capsule réussie.';
                state.isFetching = false;
            })
            .addCase(deleteCapsuleItem.pending, (state) => {
                setDefaultPendingState(state);
            })
            .addCase(deleteCapsuleItem.rejected, (state, { payload }) => {
                setDefaultErrorState(state, payload);
            });
    },
});

export const capsuleItemSelector = (state: any) => state.capsuleItems;
export default capsuleItemSlice.reducer;
