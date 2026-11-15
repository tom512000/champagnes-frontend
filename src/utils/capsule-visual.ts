import type { APICapsule, Couleur } from './types';

const COLOR_NAME_MAP: Record<string, string> = {
    noir: '#111111',
    blanc: '#f5f5f5',
    rouge: '#c1121f',
    bleu: '#1d4ed8',
    vert: '#15803d',
    jaune: '#eab308',
    or: '#d4af37',
    argent: '#9ca3af',
    rose: '#ec4899',
    orange: '#f97316',
    violet: '#7c3aed',
    marron: '#8b5a2b',
    gris: '#6b7280',
};

const PATTERNS = ['striped', 'dotted', 'checkered', 'gradient', 'solid'] as const;
export type CapsulePattern = typeof PATTERNS[number];

/** CSS colour of a couleur: its hex code when set, else a known colour name, else the fallback. */
export function toCssColor(couleur: Pick<Couleur, 'nom' | 'codeHex'> | undefined, fallback: string): string {
    if (!couleur) return fallback;
    if (couleur.codeHex && /^#[0-9a-f]{6}$/i.test(couleur.codeHex)) return couleur.codeHex;

    const normalized = (couleur.nom || '').toLowerCase().trim();
    if (normalized.startsWith('#') || normalized.startsWith('rgb(') || normalized.startsWith('hsl(')) return normalized;

    return COLOR_NAME_MAP[normalized] || fallback;
}

/** Stable pattern for a capsule, derived from its (UUID) id. */
export function patternFor(id: string): CapsulePattern {
    let hash = 0;
    for (let i = 0; i < id.length; i += 1) {
        hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
    }

    return PATTERNS[hash % PATTERNS.length];
}

/** CSS background used when a capsule has no image. */
export function getPatternStyle(capsule: Pick<APICapsule, 'id' | 'couleurs'>): string {
    const first = toCssColor(capsule.couleurs[0], '#d4af37');
    const second = toCssColor(capsule.couleurs[1], '#8b6914');

    switch (patternFor(capsule.id)) {
        case 'striped':
            return `repeating-linear-gradient(45deg, ${first}, ${first} 4px, ${second} 4px, ${second} 8px)`;
        case 'dotted':
            return `radial-gradient(circle at 25% 25%, ${second} 2px, transparent 2px), radial-gradient(circle at 75% 75%, ${second} 2px, transparent 2px), ${first}`;
        case 'checkered':
            return `repeating-conic-gradient(${first} 0% 25%, ${second} 0% 50%) 50% / 16px 16px`;
        case 'gradient':
            return `linear-gradient(135deg, ${first} 0%, ${second} 100%)`;
        default:
            return first;
    }
}
