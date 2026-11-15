import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiRequest, getApiErrorMessage, setUnauthorizedHandler } from './fetch-api';
import { AUTH_STORAGE_KEY, persistAuth, readPersistedAuth } from './auth-storage';
import { jsonResponse, mockFetch } from '../test/fixtures';

function loginAsAdmin() {
    persistAuth({
        token: 'jwt-token',
        user: { email: 'admin@test.fr', role: 'admin' },
        permissions: ['capsule:write'],
    });
}

function headersOf(fetchMock: ReturnType<typeof mockFetch>, call = 0): Headers {
    return fetchMock.mock.calls[call][1]!.headers as Headers;
}

describe('apiRequest', () => {
    afterEach(() => setUnauthorizedHandler(null));

    it('calls the API base URL and parses JSON', async () => {
        const fetchMock = mockFetch(() => jsonResponse({ member: [] }));

        const response = await apiRequest('/capsules?page=1');

        expect(fetchMock.mock.calls[0][0]).toBe('http://localhost:8000/api/capsules?page=1');
        expect(response).toEqual({ status: 200, ok: true, json: { member: [] } });
    });

    it('sends the bearer token and no legacy Permissions header', async () => {
        loginAsAdmin();
        const fetchMock = mockFetch(() => jsonResponse({}));

        await apiRequest('/couleurs');

        const headers = headersOf(fetchMock);
        expect(headers.get('Authorization')).toBe('Bearer jwt-token');
        expect(headers.has('Permissions')).toBe(false);
    });

    it('does not send the token for anonymous requests', async () => {
        loginAsAdmin();
        const fetchMock = mockFetch(() => jsonResponse({}));

        await apiRequest('/login', { method: 'POST', body: {}, anonymous: true });

        expect(headersOf(fetchMock).has('Authorization')).toBe(false);
    });

    it.each([
        ['POST', 'application/ld+json'],
        ['PUT', 'application/ld+json'],
        ['PATCH', 'application/merge-patch+json'],
    ] as const)('uses the right content type for %s', async (method, contentType) => {
        const fetchMock = mockFetch(() => jsonResponse({}));

        await apiRequest('/capsules/1', { method, body: { isFavorite: true } });

        expect(headersOf(fetchMock).get('Content-Type')).toBe(contentType);
        expect(fetchMock.mock.calls[0][1]!.body).toBe('{"isFavorite":true}');
    });

    it('lets the browser set the multipart boundary for FormData', async () => {
        const fetchMock = mockFetch(() => jsonResponse({}));
        const body = new FormData();
        body.append('file', new Blob(['x']), 'x.png');

        await apiRequest('/capsules/1/upload-image', { method: 'POST', body });

        expect(headersOf(fetchMock).has('Content-Type')).toBe(false);
        expect(fetchMock.mock.calls[0][1]!.body).toBe(body);
    });

    it('returns null for empty and non-JSON bodies instead of throwing', async () => {
        mockFetch(() => new Response(null, { status: 204 }));
        expect((await apiRequest('/capsules/1', { method: 'DELETE' })).json).toBeNull();

        mockFetch(() => new Response('<html>Bad gateway</html>', { status: 502 }));
        expect(await apiRequest('/capsules')).toEqual({ status: 502, ok: false, json: null });
    });

    it('logs the user out when an authenticated request is rejected with 401', async () => {
        loginAsAdmin();
        const onUnauthorized = vi.fn();
        setUnauthorizedHandler(onUnauthorized);
        mockFetch(() => jsonResponse({ message: 'Expired JWT Token' }, 401));

        await apiRequest('/capsules');

        expect(onUnauthorized).toHaveBeenCalledOnce();
        expect(localStorage.getItem(AUTH_STORAGE_KEY)).toBeNull();
        expect(readPersistedAuth().token).toBeNull();
    });

    it('does not log a guest out on 401 (no token was sent)', async () => {
        const onUnauthorized = vi.fn();
        setUnauthorizedHandler(onUnauthorized);
        mockFetch(() => jsonResponse({}, 401));

        await apiRequest('/capsules', { method: 'POST', body: {} });

        expect(onUnauthorized).not.toHaveBeenCalled();
    });
});

describe('getApiErrorMessage', () => {
    it('reads custom controller messages', () => {
        expect(getApiErrorMessage({ message: 'Only JPEG, PNG images are allowed.' }, 'fallback')).toBe('Only JPEG, PNG images are allowed.');
    });

    it('reads API Platform errors', () => {
        expect(getApiErrorMessage({ detail: 'Not found' }, 'fallback')).toBe('Not found');
        expect(getApiErrorMessage({ 'hydra:description': 'Invalid IRI' }, 'fallback')).toBe('Invalid IRI');
    });

    it('lists validation violations', () => {
        const message = getApiErrorMessage({
            detail: 'nom: This value should not be blank.',
            violations: [
                { propertyPath: 'nom', message: 'Cette valeur ne doit pas être vide.' },
                { propertyPath: 'pays', message: 'Cette valeur est trop longue.' },
            ],
        }, 'fallback');

        expect(message).toBe('nom : Cette valeur ne doit pas être vide. pays : Cette valeur est trop longue.');
    });

    it('falls back when nothing is readable', () => {
        expect(getApiErrorMessage(null, 'fallback')).toBe('fallback');
        expect(getApiErrorMessage({ message: '' }, 'fallback')).toBe('fallback');
        expect(getApiErrorMessage('oops', 'fallback')).toBe('fallback');
    });
});
