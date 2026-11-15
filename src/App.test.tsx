import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import App from './App';
import { setupStore } from './store';
import { capsule, hydra, jsonResponse, mockFetch } from './test/fixtures';

function renderApp() {
    const store = setupStore();
    render(
        <Provider store={store}>
            <App />
        </Provider>,
    );

    return store;
}

function mockApi(capsules = [capsule('Krug'), capsule('Gosset')]) {
    return mockFetch((url) => {
        if (url.includes('/capsules?')) return jsonResponse(hydra(capsules));
        if (url.endsWith('/login')) return jsonResponse({ message: 'Invalid credentials.' }, 401);
        return jsonResponse(hydra([]));
    });
}

describe('App', () => {
    it('shows the login page when nobody is logged in', () => {
        mockApi();
        renderApp();

        expect(screen.getByRole('button', { name: /se connecter/i })).toBeInTheDocument();
    });

    it('displays the login error returned for invalid credentials', async () => {
        mockApi();
        renderApp();

        fireEvent.change(screen.getByPlaceholderText('admin@champagnes.fr'), { target: { value: 'a@test.fr' } });
        fireEvent.change(screen.getByPlaceholderText('Mot de passe'), { target: { value: 'wrong-password' } });
        fireEvent.click(screen.getByRole('button', { name: /se connecter/i }));

        expect((await screen.findAllByText('Identifiants invalides.')).length).toBeGreaterThan(0);
    });

    it('lets a guest browse the collection without write actions', async () => {
        const fetchMock = mockApi();
        renderApp();

        fireEvent.click(screen.getByRole('button', { name: /invité/i }));

        expect(await screen.findByText('Krug')).toBeInTheDocument();
        expect(screen.getByText('Gosset')).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: /ajouter/i })).not.toBeInTheDocument();

        const urls = fetchMock.mock.calls.map(([url]) => String(url));
        expect(urls.some((url) => url.includes('/capsules?page=1&orderBy=producer'))).toBe(true);
        expect(urls.filter((url) => /\/(couleurs|lieux|producteurs|etats|matieres|tailles|decorations|inscriptions)$/.test(url))).toHaveLength(8);
    });

    it('offers to clear the filters when a search has no result', async () => {
        mockFetch((url) => {
            if (url.includes('/capsules?') && url.includes('search=')) return jsonResponse(hydra([]));
            if (url.includes('/capsules?')) return jsonResponse(hydra([capsule('Krug')]));
            return jsonResponse(hydra([]));
        });
        renderApp();
        fireEvent.click(screen.getByRole('button', { name: /invité/i }));
        await screen.findByText('Krug');

        fireEvent.change(screen.getByLabelText('Rechercher une capsule'), { target: { value: 'zzz' } });

        expect(await screen.findByRole('button', { name: 'Effacer les filtres' })).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'Effacer les filtres' }));
        await waitFor(() => expect(screen.getByText('Krug')).toBeInTheDocument());
    });
});
