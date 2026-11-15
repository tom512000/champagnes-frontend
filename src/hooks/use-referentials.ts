import { useEffect, useMemo } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
    couleurs as couleursApi,
    decorations as decorationsApi,
    etats as etatsApi,
    inscriptions as inscriptionsApi,
    lieux as lieuxApi,
    matieres as matieresApi,
    producteurs as producteursApi,
    tailles as taillesApi,
} from '../store/slices/referentials';
import { sortEtats } from '../utils/etat';

const byName = (a: string, b: string) => a.localeCompare(b, 'fr', { sensitivity: 'base' });

/** Loads every referential once the user is authenticated (or a guest). */
export function useReferentials(enabled: boolean) {
    const dispatch = useAppDispatch();

    useEffect(() => {
        if (!enabled) return undefined;

        const requests = [
            dispatch(couleursApi.fetchAll()),
            dispatch(decorationsApi.fetchAll()),
            dispatch(etatsApi.fetchAll()),
            dispatch(inscriptionsApi.fetchAll()),
            dispatch(lieuxApi.fetchAll()),
            dispatch(matieresApi.fetchAll()),
            dispatch(producteursApi.fetchAll()),
            dispatch(taillesApi.fetchAll()),
        ];
        return () => requests.forEach((request) => request.abort());
    }, [dispatch, enabled]);

    const producteurs = useAppSelector((state) => state.producteurs.items);
    const couleurs = useAppSelector((state) => state.couleurs.items);
    const matieres = useAppSelector((state) => state.matieres.items);
    const tailles = useAppSelector((state) => state.tailles.items);
    const etats = useAppSelector((state) => state.etats.items);
    const decorations = useAppSelector((state) => state.decorations.items);
    const inscriptions = useAppSelector((state) => state.inscriptions.items);
    const lieux = useAppSelector((state) => state.lieux.items);

    /** Values offered by the collection filters (the API filters on names). */
    const filterOptions = useMemo(() => ({
        producers: producteurs.map((item) => item.nom).sort(byName),
        colors: couleurs.map((item) => item.nom).sort(byName),
        materials: matieres.map((item) => item.nom).sort(byName),
        sizes: tailles.map((item) => item.libelle).sort(byName),
        states: sortEtats(etats).map((item) => item.libelle),
        decorations: decorations.map((item) => item.nom).sort(byName),
        inscriptions: inscriptions.map((item) => item.nom).sort(byName),
        places: lieux.map((item) => item.nom).sort(byName),
    }), [producteurs, couleurs, matieres, tailles, etats, decorations, inscriptions, lieux]);

    return { producteurs, couleurs, matieres, tailles, etats, decorations, inscriptions, lieux, filterOptions };
}
