import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import fetchApi from '../../services/fetch-api';
import HttpCodes from '../../services/http-codes';

const initialState = {
    inscriptions: [],
    isFetching: false,
    isError: false,
    errorMessage: '',
    isSuccess: false,
    successMessage: '',
};

export const getInscriptions: any = createAsyncThunk(
    'inscription/getInscriptions',
    async (thunkAPI: any) => {
        try {
            const data: any = await fetchApi('/inscriptions', 'GET');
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

export const createInscription: any = createAsyncThunk(
    'inscription/createInscription',
    async (formData: any, thunkAPI) => {
        try {
            const data: any = await fetchApi('/inscriptions', 'POST', formData);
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

export const inscriptionSlice = createSlice({
    name: 'inscription',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(getInscriptions.fulfilled, (state, { payload }) => {
                state.isFetching = false;
                state.inscriptions = payload;
            })
            .addCase(getInscriptions.pending, (state) => {
                setDefaultPendingState(state);
            })
            .addCase(getInscriptions.rejected, (state, { payload }) => {
                setDefaultErrorState(state, payload);
            })
            .addCase(createInscription.fulfilled, (state) => {
                state.isSuccess = true;
                state.successMessage = 'Création de l\'inscription réussie';
                state.isFetching = false;
            })
            .addCase(createInscription.pending, (state) => {
                setDefaultPendingState(state);
            })
            .addCase(createInscription.rejected, (state, { payload }) => {
                setDefaultErrorState(state, payload);
            });
    },
});

export const inscriptionSelector = (state: any) => state.inscriptions;
export default inscriptionSlice.reducer;
