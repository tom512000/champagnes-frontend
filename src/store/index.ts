import { configureStore } from '@reduxjs/toolkit';
import tailleReducer from './slices/taille-slice';
import producteurReducer from './slices/producteur-slice';
import lieuReducer from './slices/lieu-slice';
import etatReducer from './slices/etat-slice';
import matiereReducer from './slices/matiere-slice';
import couleurReducer from './slices/couleur-slice';
import decorationReducer from './slices/decoration-slice';
import inscriptionReducer from './slices/inscription-slice';
import capsuleReducer from './slices/capsule-slice';
import capsuleItemReducer from './slices/capsule-item-slice';
import statisticsReducer from './slices/statistics-slice';
import authReducer from './slices/auth-slice';

export const store = configureStore({
    reducer: {
        tailles: tailleReducer,
        producteurs: producteurReducer,
        lieux: lieuReducer,
        etats: etatReducer,
        matieres: matiereReducer,
        couleurs: couleurReducer,
        decorations: decorationReducer,
        inscriptions: inscriptionReducer,
        capsules: capsuleReducer,
        capsuleItems: capsuleItemReducer,
        statistics: statisticsReducer,
        auth: authReducer,
    },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
