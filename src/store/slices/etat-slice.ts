import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import fetchApi from '../../services/fetch-api';
import HttpCodes from '../../services/http-codes';

const initialState = {
    etats: [],
    isFetching: false,
    isError: false,
    errorMessage: '',
    isSuccess: false,
    successMessage: '',
};

export const getEtats: any = createAsyncThunk(
    'etat/getEtats',
    async (thunkAPI: any) => {
        try {
            const data: any = await fetchApi('/etats', 'GET');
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

export const etatSlice = createSlice({
    name: 'etat',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(getEtats.fulfilled, (state, { payload }) => {
                state.isFetching = false;
                state.etats = payload;
            })
            .addCase(getEtats.pending, (state) => {
                setDefaultPendingState(state);
            })
            .addCase(getEtats.rejected, (state, { payload }) => {
                setDefaultErrorState(state, payload);
            });
    },
});

export const etatSelector = (state: any) => state.etats;
export default etatSlice.reducer;
