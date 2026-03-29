import { configureStore } from '@reduxjs/toolkit';
import tailleReducer from './slices/taille-slice';
import producteurReducer from './slices/producteur-slice';
import lieuReducer from './slices/lieu-slice';
import etatReducer from './slices/etat-slice';
import matiereReducer from './slices/matiere-slice';
import couleurReducer from './slices/couleur-slice';

export const store = configureStore({
    reducer: {
        tailles: tailleReducer,
        producteurs: producteurReducer,
        lieux: lieuReducer,
        etats: etatReducer,
        matieres: matiereReducer,
        couleurs: couleurReducer,
    },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
