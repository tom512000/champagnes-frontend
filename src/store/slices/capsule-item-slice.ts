import { createApiThunk } from '../create-api-thunk';
import type { CapsuleItem, CapsuleItemPayload } from '../../utils/types';

// Capsule items are displayed through their capsule: these thunks only perform the writes,
// there is no dedicated slice state.

export const createCapsuleItem = createApiThunk<CapsuleItem, CapsuleItemPayload>('capsuleItems/create', {
    endpoint: '/capsule_items',
    method: 'POST',
    body: (payload) => payload,
    errorMessage: 'L\'exemplaire n\'a pas pu être ajouté.',
});

export const updateCapsuleItem = createApiThunk<CapsuleItem, { id: string; data: Partial<CapsuleItemPayload> }>('capsuleItems/update', {
    endpoint: ({ id }) => `/capsule_items/${id}`,
    method: 'PATCH',
    body: ({ data }) => data,
    errorMessage: 'L\'exemplaire n\'a pas pu être modifié.',
    notFoundMessage: 'Exemplaire introuvable.',
});

export const deleteCapsuleItem = createApiThunk<null, string>('capsuleItems/delete', {
    endpoint: (id) => `/capsule_items/${id}`,
    method: 'DELETE',
    errorMessage: 'L\'exemplaire n\'a pas pu être supprimé.',
    notFoundMessage: 'Exemplaire introuvable.',
});
