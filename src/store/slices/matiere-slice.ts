import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import fetchApi from '../../services/fetch-api';
import HttpCodes from '../../services/http-codes';

const initialState = {
    matieres: [],
    isFetching: false,
    isError: false,
    errorMessage: '',
    isSuccess: false,
    successMessage: '',
};

export const getMatieres: any = createAsyncThunk(
    'matiere/getMatieres',
    async (thunkAPI: any) => {
        try {
            const data: any = await fetchApi('/matieres', 'GET');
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

export const createMatiere: any = createAsyncThunk(
    'matiere/createMatiere',
    async (formData: any, thunkAPI) => {
        try {
            const data: any = await fetchApi('/matieres', 'POST', formData);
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

export const matiereSlice = createSlice({
    name: 'matiere',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(getMatieres.fulfilled, (state, { payload }) => {
                state.isFetching = false;
                state.matieres = payload;
            })
            .addCase(getMatieres.pending, (state) => {
                setDefaultPendingState(state);
            })
            .addCase(getMatieres.rejected, (state, { payload }) => {
                setDefaultErrorState(state, payload);
            })
            .addCase(createMatiere.fulfilled, (state) => {
                state.isSuccess = true;
                state.successMessage = 'Création de la matière réussie';
                state.isFetching = false;
            })
            .addCase(createMatiere.pending, (state) => {
                setDefaultPendingState(state);
            })
            .addCase(createMatiere.rejected, (state, { payload }) => {
                setDefaultErrorState(state, payload);
            });
    },
});

export const matiereSelector = (state: any) => state.matieres;
export default matiereSlice.reducer;
