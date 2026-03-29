import { configureStore } from '@reduxjs/toolkit';
import tailleReducer from './slices/taille-slice';

export const store = configureStore({
    reducer: {
        tailles: tailleReducer,
    },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
