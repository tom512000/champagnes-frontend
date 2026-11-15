import { createSlice } from '@reduxjs/toolkit';
import { createApiThunk } from '../create-api-thunk';
import type { Statistics } from '../../utils/types';

export interface StatisticsState {
    statistics: Statistics | null;
    isFetching: boolean;
    isError: boolean;
    errorMessage: string;
}

const initialState: StatisticsState = {
    statistics: null,
    isFetching: false,
    isError: false,
    errorMessage: '',
};

export const getStatistics = createApiThunk<Statistics>('statistics/fetch', {
    endpoint: '/statistics',
    errorMessage: 'Impossible de charger les statistiques.',
});

export const statisticsSlice = createSlice({
    name: 'statistics',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(getStatistics.pending, (state) => {
                state.isFetching = true;
                state.isError = false;
                state.errorMessage = '';
            })
            .addCase(getStatistics.fulfilled, (state, { payload }) => {
                state.isFetching = false;
                state.statistics = payload;
            })
            .addCase(getStatistics.rejected, (state, { payload }) => {
                state.isFetching = false;
                state.isError = true;
                state.errorMessage = payload ?? 'Impossible de charger les statistiques.';
            });
    },
});

export default statisticsSlice.reducer;
