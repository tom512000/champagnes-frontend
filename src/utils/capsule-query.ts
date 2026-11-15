import type { CapsuleQueryParams, FilterState, SortOption } from './types';

export const DEFAULT_SORT: SortOption = 'producer';

export function createDefaultFilters(): FilterState {
    return {
        search: '',
        producers: [],
        couleurs: [],
        matieres: [],
        tailles: [],
        etats: [],
        decorations: [],
        inscriptions: [],
        lieux: [],
        minRating: 0,
        muselet: null,
        isFavorite: false,
    };
}

export function countActiveFilters(filters: FilterState): number {
    return [
        filters.search.trim() !== '',
        filters.producers.length > 0,
        filters.couleurs.length > 0,
        filters.matieres.length > 0,
        filters.tailles.length > 0,
        filters.etats.length > 0,
        filters.decorations.length > 0,
        filters.inscriptions.length > 0,
        filters.lieux.length > 0,
        filters.minRating > 0,
        filters.muselet !== null,
        filters.isFavorite,
    ].filter(Boolean).length;
}

/** Turns the UI state into the query parameters of GET /capsules. */
export function buildCapsuleQueryParams(filters: FilterState, sortBy: SortOption, page = 1): CapsuleQueryParams {
    const listOrUndefined = (values: string[]) => (values.length > 0 ? values : undefined);
    const search = filters.search.trim();

    return {
        page,
        orderBy: sortBy,
        search: search !== '' ? search : undefined,
        producers: listOrUndefined(filters.producers),
        couleurs: listOrUndefined(filters.couleurs),
        matieres: listOrUndefined(filters.matieres),
        tailles: listOrUndefined(filters.tailles),
        etats: listOrUndefined(filters.etats),
        decorations: listOrUndefined(filters.decorations),
        inscriptions: listOrUndefined(filters.inscriptions),
        lieux: listOrUndefined(filters.lieux),
        minRating: filters.minRating > 0 ? filters.minRating : undefined,
        muselet: filters.muselet,
        isFavorite: filters.isFavorite || undefined,
    };
}

const ARRAY_PARAMS: Array<[keyof CapsuleQueryParams, string]> = [
    ['producers', 'producteur[]'],
    ['couleurs', 'couleur[]'],
    ['matieres', 'matiere[]'],
    ['tailles', 'taille[]'],
    ['etats', 'etat[]'],
    ['decorations', 'decoration[]'],
    ['inscriptions', 'inscription[]'],
    ['lieux', 'lieu[]'],
];

/** Serialises query parameters into the format expected by the API (`couleur[]=Or&...`). */
export function toCapsuleSearchParams(params: CapsuleQueryParams): URLSearchParams {
    const query = new URLSearchParams();

    query.set('page', String(params.page ?? 1));
    if (params.orderBy) query.set('orderBy', params.orderBy);
    if (params.search) query.set('search', params.search);

    ARRAY_PARAMS.forEach(([key, name]) => {
        const values = params[key];
        if (Array.isArray(values)) {
            values.forEach((value) => query.append(name, value));
        }
    });

    if (params.minRating && params.minRating > 0) query.set('minRating', String(params.minRating));
    if (params.muselet !== null && params.muselet !== undefined) query.set('muselet', params.muselet ? 'true' : 'false');
    if (params.isFavorite) query.set('isFavorite', 'true');

    return query;
}
