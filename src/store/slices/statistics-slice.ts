import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import fetchApi from '../../services/fetch-api';
import HttpCodes from '../../services/http-codes';

const initialState = {
    statistics: [],
    isFetching: false,
    isError: false,
    errorMessage: '',
    isSuccess: false,
    successMessage: '',
};

export const getStatistics: any = createAsyncThunk(
    'statistics/getStatistics',
    async (thunkAPI: any) => {
        try {
            const data: any = await fetchApi('/statistics', 'GET');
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

export const statisticsSlice = createSlice({
    name: 'statistics',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(getStatistics.fulfilled, (state, { payload }) => {
                state.isFetching = false;
                state.statistics = payload;
            })
            .addCase(getStatistics.pending, (state) => {
                setDefaultPendingState(state);
            })
            .addCase(getStatistics.rejected, (state, { payload }) => {
                setDefaultErrorState(state, payload);
            });
    },
});

export const statisticsSelector = (state: any) => state.statistics;
export default statisticsSlice.reducer;
