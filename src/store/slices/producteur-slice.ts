import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import fetchApi from '../../services/fetch-api';
import HttpCodes from '../../services/http-codes';

const initialState = {
    producteurs: [],
    isFetching: false,
    isError: false,
    errorMessage: '',
    isSuccess: false,
    successMessage: '',
};

export const getProducteurs: any = createAsyncThunk(
    'producteur/getProducteurs',
    async (thunkAPI: any) => {
        try {
            const data: any = await fetchApi('/producteurs', 'GET');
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

export const createProducteur: any = createAsyncThunk(
    'producteur/createProducteur',
    async (formData: any, thunkAPI) => {
        try {
            const data: any = await fetchApi('/producteurs', 'POST', formData);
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

export const updateProducteur: any = createAsyncThunk(
    'producteur/updateProducteur',
    async ({ key, formData }: { key: string; formData: any }, thunkAPI) => {
        try {
            const data: any = await fetchApi(`/producteurs/${key}`, 'PATCH', formData);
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

export const producteurSlice = createSlice({
    name: 'producteur',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(getProducteurs.fulfilled, (state, { payload }) => {
                state.isFetching = false;
                state.producteurs = payload;
            })
            .addCase(getProducteurs.pending, (state) => {
                setDefaultPendingState(state);
            })
            .addCase(getProducteurs.rejected, (state, { payload }) => {
                setDefaultErrorState(state, payload);
            })
            .addCase(updateProducteur.fulfilled, (state) => {
                state.isSuccess = true;
                state.successMessage = 'Modification du producteur réussie.';
                state.isFetching = false;
            })
            .addCase(updateProducteur.pending, (state) => {
                setDefaultPendingState(state);
            })
            .addCase(updateProducteur.rejected, (state, { payload }) => {
                setDefaultErrorState(state, payload);
            })
            .addCase(createProducteur.fulfilled, (state) => {
                state.isSuccess = true;
                state.successMessage = 'Création du producteur réussie.';
                state.isFetching = false;
            })
            .addCase(createProducteur.pending, (state) => {
                setDefaultPendingState(state);
            })
            .addCase(createProducteur.rejected, (state, { payload }) => {
                setDefaultErrorState(state, payload);
            });
    },
});

export const producteurSelector = (state: any) => state.producteurs;
export default producteurSlice.reducer;
