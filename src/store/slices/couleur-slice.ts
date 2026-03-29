import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import fetchApi from '../../services/fetch-api';
import HttpCodes from '../../services/http-codes';

const initialState = {
    couleurs: [],
    isFetching: false,
    isError: false,
    errorMessage: '',
    isSuccess: false,
    successMessage: '',
};

export const getCouleurs: any = createAsyncThunk(
    'couleur/getCouleurs',
    async (thunkAPI: any) => {
        try {
            const data: any = await fetchApi('/couleurs', 'GET');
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

export const createCouleur: any = createAsyncThunk(
    'couleur/createCouleur',
    async (formData: any, thunkAPI) => {
        try {
            const data: any = await fetchApi('/couleurs', 'POST', formData);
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

export const couleurSlice = createSlice({
    name: 'couleur',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(getCouleurs.fulfilled, (state, { payload }) => {
                state.isFetching = false;
                state.couleurs = payload;
            })
            .addCase(getCouleurs.pending, (state) => {
                setDefaultPendingState(state);
            })
            .addCase(getCouleurs.rejected, (state, { payload }) => {
                setDefaultErrorState(state, payload);
            })
            .addCase(createCouleur.fulfilled, (state) => {
                state.isSuccess = true;
                state.successMessage = 'Création de la couleur réussie';
                state.isFetching = false;
            })
            .addCase(createCouleur.pending, (state) => {
                setDefaultPendingState(state);
            })
            .addCase(createCouleur.rejected, (state, { payload }) => {
                setDefaultErrorState(state, payload);
            });
    },
});

export const couleurSelector = (state: any) => state.couleurs;
export default couleurSlice.reducer;
