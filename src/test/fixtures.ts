import { vi } from 'vitest';
import type { APICapsule, CapsuleItem, Etat } from '../utils/types';

/** A JSON response as returned by the API. */
export function jsonResponse(body: unknown, status = 200): Response {
    return new Response(body === null ? '' : JSON.stringify(body), {
        status,
        headers: { 'Content-Type': 'application/ld+json' },
    });
}

export function mockFetch(handler: (url: string, init: RequestInit) => Response | Promise<Response>) {
    const fetchMock = vi.fn((input: RequestInfo | URL, init: RequestInit = {}) => Promise.resolve(handler(String(input), init)));
    vi.stubGlobal('fetch', fetchMock);

    return fetchMock;
}

export function hydra<T>(member: T[], extra: Record<string, unknown> = {}) {
    return { member, totalItems: member.length, ...extra };
}

let sequence = 0;

export function etat(libelle = 'Très bon', note = 4): Etat {
    sequence += 1;
    return { '@id': `/api/etats/etat-${sequence}`, id: `etat-${sequence}`, libelle, note };
}

export function capsuleItem(overrides: Partial<CapsuleItem> = {}): CapsuleItem {
    sequence += 1;
    return {
        '@id': `/api/capsule_items/item-${sequence}`,
        id: `item-${sequence}`,
        etat: etat(),
        prixEstime: null,
        ...overrides,
    };
}

export function capsule(producteur = 'Krug', overrides: Partial<APICapsule> = {}): APICapsule {
    sequence += 1;
    const id = `0195f3a0-0000-7000-8000-${String(sequence).padStart(12, '0')}`;

    return {
        '@id': `/api/capsules/${id}`,
        id,
        producteur: { '@id': `/api/producteurs/p-${sequence}`, id: `p-${sequence}`, nom: producteur },
        lieu: { '@id': `/api/lieux/l-${sequence}`, id: `l-${sequence}`, nom: 'Reims', pays: 'France' },
        matiere: null,
        taille: null,
        couleurs: [],
        decorations: [],
        inscriptions: [],
        capsuleItems: [],
        image: null,
        muselet: false,
        isFavorite: false,
        ...overrides,
    };
}
