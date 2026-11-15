import { describe, expect, it } from 'vitest';
import { setupStore } from '../index';
import { NETWORK_ERROR_MESSAGE } from '../create-api-thunk';
import { couleurs, lieux } from './referentials';
import { hydra, jsonResponse, mockFetch } from '../../test/fixtures';

const rouge = { '@id': '/api/couleurs/1', id: '1', nom: 'Rouge' };

describe('referential slices', () => {
    it('stores the collection members', async () => {
        mockFetch(() => jsonResponse(hydra([rouge])));
        const store = setupStore();

        await store.dispatch(couleurs.fetchAll());

        expect(store.getState().couleurs).toMatchObject({ items: [rouge], isFetching: false, isError: false });
    });

    /**
     * Regression: thunks were declared as `async (thunkAPI) => ...` so the first argument was the
     * thunk argument; any API error crashed with "Cannot read properties of undefined".
     */
    it('rejects with the API message when the request fails', async () => {
        mockFetch(() => jsonResponse({ detail: 'Service indisponible' }, 503));
        const store = setupStore();

        const action = await store.dispatch(couleurs.fetchAll());

        expect(couleurs.fetchAll.rejected.match(action)).toBe(true);
        expect(action.payload).toBe('Service indisponible');
        expect(store.getState().couleurs).toMatchObject({ isError: true, errorMessage: 'Service indisponible' });
    });

    it('uses a fallback message when the API gives none', async () => {
        mockFetch(() => new Response('', { status: 500 }));
        const store = setupStore();

        await store.dispatch(couleurs.fetchAll());

        expect(store.getState().couleurs.errorMessage).toBe('Impossible de charger les couleurs.');
    });

    it('reports network errors', async () => {
        mockFetch(() => {
            throw new TypeError('Failed to fetch');
        });
        const store = setupStore();

        const action = await store.dispatch(couleurs.fetchAll());

        expect(action.payload).toBe(NETWORK_ERROR_MESSAGE);
    });

    it('appends created entries and returns them', async () => {
        const reims = { '@id': '/api/lieux/2', id: '2', nom: 'Reims', pays: 'France' };
        const fetchMock = mockFetch(() => jsonResponse(reims, 201));
        const store = setupStore();

        const created = await store.dispatch(lieux.create({ nom: 'Reims', pays: 'France', producteurs: ['/api/producteurs/1'] })).unwrap();

        expect(created).toEqual(reims);
        expect(store.getState().lieux.items).toEqual([reims]);
        expect(JSON.parse(fetchMock.mock.calls[0][1]!.body as string)).toEqual({
            nom: 'Reims',
            pays: 'France',
            producteurs: ['/api/producteurs/1'],
        });
    });

    it('exposes validation errors on creation', async () => {
        mockFetch(() => jsonResponse({ violations: [{ propertyPath: 'nom', message: 'Valeur vide.' }] }, 422));
        const store = setupStore();

        await expect(store.dispatch(couleurs.create({ nom: ' ' })).unwrap()).rejects.toBe('nom : Valeur vide.');
    });
});
