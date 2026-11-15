import type { Etat } from './types';

/** Best condition first, then alphabetical. */
export function sortEtats(etats: Etat[]): Etat[] {
    return [...etats].sort((a, b) => {
        const noteDiff = Number(b.note || 0) - Number(a.note || 0);
        if (noteDiff !== 0) return noteDiff;

        return (a.libelle || '').localeCompare(b.libelle || '', 'fr', { sensitivity: 'base' });
    });
}

function normalize(value: string): string {
    return value
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .toLowerCase()
        .trim();
}

/** Default condition of a new item: "Très bon" (4/5) when it exists, else any 4/5, else the first one. */
export function pickDefaultEtat(etats: Etat[]): Etat | undefined {
    return etats.find((etat) => normalize(etat.libelle || '').includes('tres bon') && Number(etat.note) === 4)
        ?? etats.find((etat) => Number(etat.note) === 4)
        ?? etats[0];
}
