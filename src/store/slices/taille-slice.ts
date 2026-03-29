import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import fetchApi from '../../services/fetch-api';
import HttpCodes from '../../services/http-codes';

const initialState = {
    tailles: [],
    isFetching: false,
    isError: false,
    errorMessage: '',
    isSuccess: false,
    successMessage: '',
};

export const getTailles: any = createAsyncThunk(
    'taille/getTailles',
    async (thunkAPI: any) => {
        try {
            const data: any = await fetchApi('/tailles', 'GET');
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

export const createTaille: any = createAsyncThunk(
    'taille/createTaille',
    async (formData: any, thunkAPI) => {
        try {
            const data: any = await fetchApi('/tailles', 'POST', formData);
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

export const updateTaille: any = createAsyncThunk(
    'taille/updateTaille',
    async ({ key, formData }: { key: string; formData: any }, thunkAPI) => {
        try {
            const data: any = await fetchApi(`/tailles/${key}`, 'PATCH', formData);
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

export const tailleSlice = createSlice({
    name: 'taille',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(getTailles.fulfilled, (state, { payload }) => {
                state.isFetching = false;
                state.tailles = payload;
            })
            .addCase(getTailles.pending, (state) => {
                setDefaultPendingState(state);
            })
            .addCase(getTailles.rejected, (state, { payload }) => {
                setDefaultErrorState(state, payload);
            })
            .addCase(updateTaille.fulfilled, (state) => {
                state.isSuccess = true;
                state.successMessage = 'Configuration des factures modifiée avec succès.';
                state.isFetching = false;
            })
            .addCase(updateTaille.pending, (state) => {
                setDefaultPendingState(state);
            })
            .addCase(updateTaille.rejected, (state, { payload }) => {
                setDefaultErrorState(state, payload);
            })
            .addCase(createTaille.fulfilled, (state) => {
                state.isSuccess = true;
                state.successMessage = 'Configuration des factures créée avec succès.';
                state.isFetching = false;
            })
            .addCase(createTaille.pending, (state) => {
                setDefaultPendingState(state);
            })
            .addCase(createTaille.rejected, (state, { payload }) => {
                setDefaultErrorState(state, payload);
            });
    },
});

export const tailleSelector = (state: any) => state.tailles;
export default tailleSlice.reducer;
