import { describe, expect, it } from 'vitest';
import { setupStore } from '../index';
import { getCapsules, updateCapsule, uploadCapsuleImage } from './capsule-slice';
import { capsule, hydra, jsonResponse, mockFetch } from '../../test/fixtures';

describe('capsule slice', () => {
    it('stores the page and its pagination', async () => {
        const fetchMock = mockFetch(() => jsonResponse(hydra([capsule('Krug')], {
            totalItems: 85,
            view: { '@id': '/api/capsules?page=2', last: '/api/capsules?page=3', next: '/api/capsules?page=3', previous: '/api/capsules?page=1' },
        })));
        const store = setupStore();

        await store.dispatch(getCapsules({ page: 2, orderBy: 'producer', couleurs: ['Or'] }));

        expect(fetchMock.mock.calls[0][0]).toBe('http://localhost:8000/api/capsules?page=2&orderBy=producer&couleur%5B%5D=Or');
        expect(store.getState().capsules).toMatchObject({
            totalItems: 85,
            currentPage: 2,
            lastPage: 3,
            hasNextPage: true,
            hasPreviousPage: true,
            isFetching: false,
        });
        expect(store.getState().capsules.capsules[0].producteur.nom).toBe('Krug');
    });

    /**
     * Regression: typing quickly in the search field fired concurrent requests and the slowest
     * (older) response could overwrite the latest results.
     */
    it('ignores responses of outdated requests', async () => {
        const pending: Array<(response: Response) => void> = [];
        mockFetch(() => new Promise<Response>((resolve) => pending.push(resolve)));
        const store = setupStore();

        const older = store.dispatch(getCapsules({ page: 1, search: 'k' }));
        const latest = store.dispatch(getCapsules({ page: 1, search: 'krug' }));

        pending[1](jsonResponse(hydra([capsule('Krug')])));
        await latest;
        pending[0](jsonResponse(hydra([capsule('Kirsch'), capsule('Krug')])));
        await older;

        expect(store.getState().capsules.capsules.map((c) => c.producteur.nom)).toEqual(['Krug']);
        expect(store.getState().capsules.isFetching).toBe(false);
    });

    it('updates the edited capsule in the current page', async () => {
        const krug = capsule('Krug');
        mockFetch((url) => (url.includes('/capsules?') ? jsonResponse(hydra([krug])) : jsonResponse({ ...krug, isFavorite: true })));
        const store = setupStore();
        await store.dispatch(getCapsules({ page: 1 }));

        await store.dispatch(updateCapsule({ id: krug.id, data: { isFavorite: true } }));

        expect(store.getState().capsules.capsules[0].isFavorite).toBe(true);
    });

    it('explains upload failures', async () => {
        const store = setupStore();
        const file = new File(['x'], 'x.svg', { type: 'image/svg+xml' });

        mockFetch(() => jsonResponse({ message: 'Only JPEG, PNG, WebP, GIF and AVIF images are allowed.' }, 415));
        await expect(store.dispatch(uploadCapsuleImage({ id: '1', file })).unwrap())
            .rejects.toBe('Only JPEG, PNG, WebP, GIF and AVIF images are allowed.');

        mockFetch(() => new Response('<html>413</html>', { status: 413 }));
        await expect(store.dispatch(uploadCapsuleImage({ id: '1', file })).unwrap())
            .rejects.toBe('L\'image est trop lourde (20 Mo maximum).');
    });
});
