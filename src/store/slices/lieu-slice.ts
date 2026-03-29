import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import fetchApi from '../../services/fetch-api';
import HttpCodes from '../../services/http-codes';

const initialState = {
    lieux: [],
    isFetching: false,
    isError: false,
    errorMessage: '',
    isSuccess: false,
    successMessage: '',
};

export const getLieux: any = createAsyncThunk(
    'lieu/getLieux',
    async (thunkAPI: any) => {
        try {
            const data: any = await fetchApi('/lieux', 'GET');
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

export const createLieu: any = createAsyncThunk(
    'lieu/createLieu',
    async (formData: any, thunkAPI) => {
        try {
            const data: any = await fetchApi('/lieux', 'POST', formData);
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

export const updateLieu: any = createAsyncThunk(
    'lieu/updateLieu',
    async ({ key, formData }: { key: string; formData: any }, thunkAPI) => {
        try {
            const data: any = await fetchApi(`/lieux/${key}`, 'PATCH', formData);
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

export const lieuSlice = createSlice({
    name: 'lieu',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(getLieux.fulfilled, (state, { payload }) => {
                state.isFetching = false;
                state.lieux = payload;
            })
            .addCase(getLieux.pending, (state) => {
                setDefaultPendingState(state);
            })
            .addCase(getLieux.rejected, (state, { payload }) => {
                setDefaultErrorState(state, payload);
            })
            .addCase(updateLieu.fulfilled, (state) => {
                state.isSuccess = true;
                state.successMessage = 'Modification du lieu réussie.';
                state.isFetching = false;
            })
            .addCase(updateLieu.pending, (state) => {
                setDefaultPendingState(state);
            })
            .addCase(updateLieu.rejected, (state, { payload }) => {
                setDefaultErrorState(state, payload);
            })
            .addCase(createLieu.fulfilled, (state) => {
                state.isSuccess = true;
                state.successMessage = 'Création du lieu réussie.';
                state.isFetching = false;
            })
            .addCase(createLieu.pending, (state) => {
                setDefaultPendingState(state);
            })
            .addCase(createLieu.rejected, (state, { payload }) => {
                setDefaultErrorState(state, payload);
            });
    },
});

export const lieuSelector = (state: any) => state.lieux;
export default lieuSlice.reducer;
