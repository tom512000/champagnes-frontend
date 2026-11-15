import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { referentialReducers } from './slices/referentials';
import capsuleReducer from './slices/capsule-slice';
import statisticsReducer from './slices/statistics-slice';
import authReducer from './slices/auth-slice';

export const rootReducer = combineReducers({
    ...referentialReducers,
    capsules: capsuleReducer,
    statistics: statisticsReducer,
    auth: authReducer,
});

export type RootState = ReturnType<typeof rootReducer>;

export function setupStore(preloadedState?: Partial<RootState>) {
    return configureStore({ reducer: rootReducer, preloadedState });
}

export const store = setupStore();

export type AppStore = ReturnType<typeof setupStore>;
export type AppDispatch = AppStore['dispatch'];
