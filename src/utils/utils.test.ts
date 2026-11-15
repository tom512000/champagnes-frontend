import { describe, expect, it, vi } from 'vitest';
import { formatPrice, parsePrice, toApiPrice } from './price';
import { buildVisiblePages, parsePagination } from './pagination';
import { buildCapsuleQueryParams, countActiveFilters, createDefaultFilters, toCapsuleSearchParams } from './capsule-query';
import { EMPTY_FORM, formFromCapsule, toCapsuleFormValues } from './capsule-form';
import { removeCapsuleItem, upsertCapsuleItem } from './capsule-items';
import { getPatternStyle, patternFor, toCssColor } from './capsule-visual';
import { pickDefaultEtat, sortEtats } from './etat';
import { getImageUrl } from './functions/get-image-url';
import { runAction, toErrorMessage } from './run-action';
import { capsule, capsuleItem, etat } from '../test/fixtures';
import * as toastModule from '../hooks/use-toast';

describe('price', () => {
    it.each([
        ['12', '12.00'],
        ['12,5', '12.50'],
        [' 0.1 ', '0.10'],
        [3.456, '3.46'],
        ['', null],
        [null, null],
        ['-2', '-2'],
        ['abc', 'abc'],
    ])('toApiPrice(%j) -> %j', (input, expected) => {
        expect(toApiPrice(input)).toBe(expected);
    });

    it('formats prices in euros, keeping 0', () => {
        expect(formatPrice('12.5').replace(/\s/g, ' ')).toBe('12,50 €');
        expect(formatPrice('0.00').replace(/\s/g, ' ')).toBe('0,00 €');
        expect(formatPrice(null)).toBe('');
        expect(formatPrice('abc')).toBe('');
        expect(parsePrice('2.25')).toBe(2.25);
    });
});

describe('pagination', () => {
    it('shows every page up to 7', () => {
        expect(buildVisiblePages(1, 5)).toEqual([1, 2, 3, 4, 5]);
    });

    it('adds ellipses for long collections', () => {
        expect(buildVisiblePages(1, 20)).toEqual([1, 2, 3, 4, 'ellipsis-right', 20]);
        expect(buildVisiblePages(10, 20)).toEqual([1, 'ellipsis-left', 9, 10, 11, 'ellipsis-right', 20]);
        expect(buildVisiblePages(19, 20)).toEqual([1, 'ellipsis-left', 17, 18, 19, 20]);
    });

    it('parses the hydra view', () => {
        expect(parsePagination(undefined)).toEqual({ currentPage: 1, lastPage: 1, hasNextPage: false, hasPreviousPage: false });
        expect(parsePagination({ '@id': '/api/capsules?orderBy=count&page=4', last: '/api/capsules?orderBy=count&page=4', previous: '/api/capsules?page=3' }))
            .toEqual({ currentPage: 4, lastPage: 4, hasNextPage: false, hasPreviousPage: true });
    });
});

describe('capsule query', () => {
    it('only sends active filters', () => {
        const filters = { ...createDefaultFilters(), search: '  krug ', couleurs: ['Or', 'Noir'], minRating: 3, muselet: false };

        const params = buildCapsuleQueryParams(filters, 'count', 2);

        expect(params).toMatchObject({ page: 2, orderBy: 'count', search: 'krug', couleurs: ['Or', 'Noir'], minRating: 3, muselet: false });
        expect(params.producers).toBeUndefined();
        expect(params.isFavorite).toBeUndefined();
        expect(toCapsuleSearchParams(params).toString())
            .toBe('page=2&orderBy=count&search=krug&couleur%5B%5D=Or&couleur%5B%5D=Noir&minRating=3&muselet=false');
    });

    it('serialises every list filter with the API parameter names', () => {
        const query = toCapsuleSearchParams({
            producers: ['A'], matieres: ['M'], tailles: ['T'], etats: ['E'], decorations: ['D'], inscriptions: ['I'], lieux: ['L'], isFavorite: true,
        });

        expect([...query.keys()]).toEqual(['page', 'producteur[]', 'matiere[]', 'taille[]', 'etat[]', 'decoration[]', 'inscription[]', 'lieu[]', 'isFavorite']);
    });

    it('counts active filters', () => {
        expect(countActiveFilters(createDefaultFilters())).toBe(0);
        expect(countActiveFilters({ ...createDefaultFilters(), search: ' ' })).toBe(0);
        expect(countActiveFilters({ ...createDefaultFilters(), search: 'x', lieux: ['Ay'], muselet: true })).toBe(3);
    });
});

describe('capsule form', () => {
    it('round-trips an existing capsule', () => {
        const krug = capsule('Krug', {
            matiere: { '@id': '/api/matieres/m', id: 'm', nom: 'Metal' },
            couleurs: [{ '@id': '/api/couleurs/c', id: 'c', nom: 'Or' }],
            image: 'capsule-1.png',
            muselet: true,
        });

        const values = toCapsuleFormValues(formFromCapsule(krug));

        expect(values).toMatchObject({
            producteur: krug.producteur['@id'],
            lieu: krug.lieu['@id'],
            matiere: '/api/matieres/m',
            taille: null,
            couleurs: ['/api/couleurs/c'],
            image: 'capsule-1.png',
            muselet: true,
            removeImage: false,
            imageFile: null,
        });
    });

    it('turns empty selects into null and drops a removed image', () => {
        const values = toCapsuleFormValues({ ...EMPTY_FORM, image: 'old.png', removeImage: true });

        expect(values.matiere).toBeNull();
        expect(values.taille).toBeNull();
        expect(values.image).toBeNull();
        expect(values.removeImage).toBe(true);
    });
});

describe('capsule items', () => {
    it('adds, updates and removes items locally', () => {
        const item = capsuleItem({ prixEstime: '1.00' });
        const krug = capsule('Krug', { capsuleItems: [item] });

        const updated = upsertCapsuleItem(krug, { ...item, prixEstime: '2.00' });
        expect(updated.capsuleItems).toHaveLength(1);
        expect(updated.capsuleItems[0].prixEstime).toBe('2.00');

        const added = upsertCapsuleItem(updated, capsuleItem());
        expect(added.capsuleItems).toHaveLength(2);

        expect(removeCapsuleItem(added, item.id).capsuleItems.map((i) => i.id)).not.toContain(item.id);
        expect(krug.capsuleItems[0].prixEstime).toBe('1.00');
    });
});

describe('capsule visual', () => {
    /** Regression: `capsule.id % n` with a UUID gave NaN, so every capsule got the same pattern. */
    it('derives a stable pattern from UUIDs', () => {
        const ids = Array.from({ length: 30 }, (_, i) => `0195f3a0-0000-7000-8000-${String(i).padStart(12, '0')}`);
        const patterns = new Set(ids.map(patternFor));

        expect(patternFor(ids[0])).toBe(patternFor(ids[0]));
        expect(patterns.size).toBeGreaterThan(1);
    });

    it('prefers the couleur hex code', () => {
        expect(toCssColor({ nom: 'Rouge', codeHex: '#123456' }, '#000000')).toBe('#123456');
        expect(toCssColor({ nom: 'Rouge' }, '#000000')).toBe('#c1121f');
        expect(toCssColor({ nom: 'Inconnue' }, '#000000')).toBe('#000000');
        expect(toCssColor(undefined, '#000000')).toBe('#000000');
        expect(getPatternStyle(capsule())).toContain('#');
    });
});

describe('etat', () => {
    it('sorts by note and picks "Très bon" by default', () => {
        const parfait = etat('Parfait', 5);
        const tresBon = etat('Très bon', 4);
        const moyen = etat('Moyen', 2);

        expect(sortEtats([moyen, tresBon, parfait])).toEqual([parfait, tresBon, moyen]);
        expect(pickDefaultEtat([parfait, moyen, tresBon])).toBe(tresBon);
        expect(pickDefaultEtat([moyen])).toBe(moyen);
        expect(pickDefaultEtat([])).toBeUndefined();
    });
});

describe('getImageUrl', () => {
    /** Regression: images pointed to the Vite dev server because VITE_BACKEND_URL was not defined. */
    it('points to the backend upload directory', () => {
        expect(getImageUrl('capsule-1.png')).toBe('http://localhost:8000/upload/capsule-1.png');
        expect(getImageUrl('https://cdn.example.com/a.png')).toBe('https://cdn.example.com/a.png');
        expect(getImageUrl('a b.png')).toBe('http://localhost:8000/upload/a%20b.png');
    });
});

describe('runAction', () => {
    it('returns the value on success', async () => {
        await expect(runAction(async () => 42, 'Erreur')).resolves.toEqual({ ok: true, value: 42 });
    });

    it('shows a toast with the rejection message on failure', async () => {
        const toast = vi.spyOn(toastModule, 'toast');

        const result = await runAction(() => Promise.reject('Capsule introuvable.'), 'Suppression impossible');

        expect(result).toEqual({ ok: false, error: 'Capsule introuvable.' });
        expect(toast).toHaveBeenCalledWith(expect.objectContaining({ title: 'Suppression impossible', description: 'Capsule introuvable.', variant: 'destructive' }));
    });

    it('extracts messages from errors', () => {
        expect(toErrorMessage(new Error('boom'))).toBe('boom');
        expect(toErrorMessage({ message: 'serialized' })).toBe('serialized');
        expect(toErrorMessage(undefined, 'fallback')).toBe('fallback');
    });
});
