import { createSlice } from '@reduxjs/toolkit';
import { createApiThunk } from '../create-api-thunk';
import type {
    Couleur,
    Decoration,
    Etat,
    HydraCollection,
    Inscription,
    Lieu,
    LieuPayload,
    Matiere,
    NamePayload,
    Producteur,
    Taille,
    TaillePayload,
} from '../../utils/types';

export interface ReferentialState<T> {
    items: T[];
    isFetching: boolean;
    isError: boolean;
    errorMessage: string;
}

interface ReferentialOptions {
    /** Slice name and key in the store, e.g. "couleurs" */
    name: string;
    endpoint: string;
    /** Used in error messages, e.g. "les couleurs" / "la couleur" */
    plural: string;
    singular: string;
}

/**
 * The eight referentials (couleurs, lieux, ...) share the same behaviour: load the full list
 * (pagination is disabled on the API) and create new entries.
 */
function createReferential<T, CreatePayload>({ name, endpoint, plural, singular }: ReferentialOptions) {
    const fetchAll = createApiThunk<HydraCollection<T>>(`${name}/fetchAll`, {
        endpoint,
        errorMessage: `Impossible de charger ${plural}.`,
    });

    const create = createApiThunk<T, CreatePayload>(`${name}/create`, {
        endpoint,
        method: 'POST',
        body: (payload) => payload,
        errorMessage: `Impossible de créer ${singular}.`,
    });

    const initialState: ReferentialState<T> = {
        items: [],
        isFetching: false,
        isError: false,
        errorMessage: '',
    };

    const slice = createSlice({
        name,
        initialState,
        reducers: {},
        extraReducers: (builder) => {
            builder
                .addCase(fetchAll.pending, (state) => {
                    state.isFetching = true;
                    state.isError = false;
                    state.errorMessage = '';
                })
                .addCase(fetchAll.fulfilled, (state, { payload }) => {
                    state.isFetching = false;
                    state.items = (payload?.member ?? []) as typeof state.items;
                })
                .addCase(fetchAll.rejected, (state, { payload }) => {
                    state.isFetching = false;
                    state.isError = true;
                    state.errorMessage = payload ?? `Impossible de charger ${plural}.`;
                })
                .addCase(create.fulfilled, (state, { payload }) => {
                    if (payload) {
                        state.items = [...state.items, payload] as typeof state.items;
                    }
                });
        },
    });

    return { reducer: slice.reducer, fetchAll, create };
}

export const couleurs = createReferential<Couleur, NamePayload>({
    name: 'couleurs', endpoint: '/couleurs', plural: 'les couleurs', singular: 'la couleur',
});
export const decorations = createReferential<Decoration, NamePayload>({
    name: 'decorations', endpoint: '/decorations', plural: 'les décorations', singular: 'la décoration',
});
export const inscriptions = createReferential<Inscription, NamePayload>({
    name: 'inscriptions', endpoint: '/inscriptions', plural: 'les inscriptions', singular: 'l\'inscription',
});
export const matieres = createReferential<Matiere, NamePayload>({
    name: 'matieres', endpoint: '/matieres', plural: 'les matières', singular: 'la matière',
});
export const producteurs = createReferential<Producteur, NamePayload>({
    name: 'producteurs', endpoint: '/producteurs', plural: 'les producteurs', singular: 'le producteur',
});
export const lieux = createReferential<Lieu, LieuPayload>({
    name: 'lieux', endpoint: '/lieux', plural: 'les lieux', singular: 'le lieu',
});
export const tailles = createReferential<Taille, TaillePayload>({
    name: 'tailles', endpoint: '/tailles', plural: 'les tailles', singular: 'la taille',
});
export const etats = createReferential<Etat, never>({
    name: 'etats', endpoint: '/etats', plural: 'les états', singular: 'l\'état',
});

export const referentialReducers = {
    couleurs: couleurs.reducer,
    decorations: decorations.reducer,
    inscriptions: inscriptions.reducer,
    matieres: matieres.reducer,
    producteurs: producteurs.reducer,
    lieux: lieux.reducer,
    tailles: tailles.reducer,
    etats: etats.reducer,
};
