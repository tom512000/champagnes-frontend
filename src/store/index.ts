import { configureStore } from '@reduxjs/toolkit';
import tailleReducer from './slices/taille-slice';
import producteurReducer from './slices/producteur-slice';
import lieuReducer from './slices/lieu-slice';

export const store = configureStore({
    reducer: {
        tailles: tailleReducer,
        producteurs: producteurReducer,
        lieux: lieuReducer,
    },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
