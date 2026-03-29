import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import fetchApi from '../../services/fetch-api';
import HttpCodes from '../../services/http-codes';

const initialState = {
    decorations: [],
    isFetching: false,
    isError: false,
    errorMessage: '',
    isSuccess: false,
    successMessage: '',
};

export const getDecorations: any = createAsyncThunk(
    'decoration/getDecorations',
    async (thunkAPI: any) => {
        try {
            const data: any = await fetchApi('/decorations', 'GET');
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

export const createDecoration: any = createAsyncThunk(
    'decoration/createDecoration',
    async (formData: any, thunkAPI) => {
        try {
            const data: any = await fetchApi('/decorations', 'POST', formData);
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

export const decorationSlice = createSlice({
    name: 'decoration',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(getDecorations.fulfilled, (state, { payload }) => {
                state.isFetching = false;
                state.decorations = payload;
            })
            .addCase(getDecorations.pending, (state) => {
                setDefaultPendingState(state);
            })
            .addCase(getDecorations.rejected, (state, { payload }) => {
                setDefaultErrorState(state, payload);
            })
            .addCase(createDecoration.fulfilled, (state) => {
                state.isSuccess = true;
                state.successMessage = 'Création de la décoration réussie';
                state.isFetching = false;
            })
            .addCase(createDecoration.pending, (state) => {
                setDefaultPendingState(state);
            })
            .addCase(createDecoration.rejected, (state, { payload }) => {
                setDefaultErrorState(state, payload);
            });
    },
});

export const decorationSelector = (state: any) => state.decorations;
export default decorationSlice.reducer;
