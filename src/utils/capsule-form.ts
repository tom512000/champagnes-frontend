import type { APICapsule, CapsuleFormValues, Iri } from './types';

/** State of the capsule form: selects hold IRIs, an empty string meaning "nothing selected". */
export interface CapsuleFormState {
    producteur: Iri;
    lieu: Iri;
    matiere: Iri;
    taille: Iri;
    couleurs: Iri[];
    decorations: Iri[];
    inscriptions: Iri[];
    image: string;
    imageFile: File | null;
    removeImage: boolean;
    muselet: boolean;
    isFavorite: boolean;
}

export const EMPTY_FORM: CapsuleFormState = {
    producteur: '',
    lieu: '',
    matiere: '',
    taille: '',
    couleurs: [],
    decorations: [],
    inscriptions: [],
    image: '',
    imageFile: null,
    removeImage: false,
    muselet: false,
    isFavorite: false,
};

/** Pre-fills the form with an existing capsule. */
export function formFromCapsule(capsule: APICapsule): CapsuleFormState {
    return {
        producteur: capsule.producteur?.['@id'] || '',
        lieu: capsule.lieu?.['@id'] || '',
        matiere: capsule.matiere?.['@id'] || '',
        taille: capsule.taille?.['@id'] || '',
        couleurs: capsule.couleurs?.map((c) => c['@id']) || [],
        decorations: capsule.decorations?.map((d) => d['@id']) || [],
        inscriptions: capsule.inscriptions?.map((i) => i['@id']) || [],
        image: capsule.image || '',
        imageFile: null,
        removeImage: false,
        muselet: capsule.muselet,
        isFavorite: capsule.isFavorite,
    };
}

/** Converts the form state into the values handed to the parent (empty selects become null). */
export function toCapsuleFormValues(form: CapsuleFormState): CapsuleFormValues {
    return {
        producteur: form.producteur,
        lieu: form.lieu,
        matiere: form.matiere || null,
        taille: form.taille || null,
        couleurs: form.couleurs,
        decorations: form.decorations,
        inscriptions: form.inscriptions,
        muselet: form.muselet,
        isFavorite: form.isFavorite,
        image: form.removeImage ? null : form.image || null,
        imageFile: form.imageFile,
        removeImage: form.removeImage,
    };
}
