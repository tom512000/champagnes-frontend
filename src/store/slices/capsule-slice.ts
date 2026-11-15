import { createSlice } from '@reduxjs/toolkit';
import { apiRequest, getApiErrorMessage } from '../../services/fetch-api';
import { createApiThunk, NETWORK_ERROR_MESSAGE } from '../create-api-thunk';
import { createAsyncThunk } from '@reduxjs/toolkit';
import { toCapsuleSearchParams } from '../../utils/capsule-query';
import { parsePagination } from '../../utils/pagination';
import type { APICapsule, CapsulePayload, CapsuleQueryParams, HydraCollection } from '../../utils/types';

export interface CapsuleState {
    capsules: APICapsule[];
    favoriteCapsules: APICapsule[];
    totalItems: number;
    currentPage: number;
    lastPage: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
    isFetching: boolean;
    isError: boolean;
    errorMessage: string;
    /** requestId of the last list request: older responses are ignored (out-of-order replies). */
    latestListRequestId: string | null;
}

const initialState: CapsuleState = {
    capsules: [],
    favoriteCapsules: [],
    totalItems: 0,
    currentPage: 1,
    lastPage: 1,
    hasNextPage: false,
    hasPreviousPage: false,
    isFetching: false,
    isError: false,
    errorMessage: '',
    latestListRequestId: null,
};

export const getCapsules = createApiThunk<HydraCollection<APICapsule>, CapsuleQueryParams>('capsules/fetchList', {
    endpoint: (params) => `/capsules?${toCapsuleSearchParams(params).toString()}`,
    errorMessage: 'Impossible de charger les capsules.',
});

export const getFavoriteCapsules = createApiThunk<HydraCollection<APICapsule>, void>('capsules/fetchFavorites', {
    endpoint: '/capsules?page=1&isFavorite=true',
    errorMessage: 'Impossible de charger les favoris.',
});

export const createCapsule = createApiThunk<APICapsule, CapsulePayload>('capsules/create', {
    endpoint: '/capsules',
    method: 'POST',
    body: (payload) => payload,
    errorMessage: 'La capsule n\'a pas pu être créée.',
});

export const updateCapsule = createApiThunk<APICapsule, { id: string; data: Partial<CapsulePayload> }>('capsules/update', {
    endpoint: ({ id }) => `/capsules/${id}`,
    method: 'PATCH',
    body: ({ data }) => data,
    errorMessage: 'La capsule n\'a pas pu être modifiée.',
    notFoundMessage: 'Capsule introuvable.',
});

export const deleteCapsule = createApiThunk<null, string>('capsules/delete', {
    endpoint: (id) => `/capsules/${id}`,
    method: 'DELETE',
    errorMessage: 'La capsule n\'a pas pu être supprimée.',
    notFoundMessage: 'Capsule introuvable.',
});

export interface UploadImageResult {
    id: string;
    image: string;
    url: string;
}

export const uploadCapsuleImage = createAsyncThunk<UploadImageResult, { id: string; file: File }, { rejectValue: string }>(
    'capsules/uploadImage',
    async ({ id, file }, { rejectWithValue, signal }) => {
        const formData = new FormData();
        formData.append('file', file);

        try {
            const response = await apiRequest<UploadImageResult>(`/capsules/${id}/upload-image`, {
                method: 'POST',
                body: formData,
                signal,
            });

            if (response.ok && response.json) return response.json;
            if (response.status === 413) return rejectWithValue('L\'image est trop lourde (20 Mo maximum).');

            return rejectWithValue(getApiErrorMessage(response.json, 'L\'upload de l\'image a échoué.'));
        } catch {
            return rejectWithValue(NETWORK_ERROR_MESSAGE);
        }
    },
);

export const capsuleSlice = createSlice({
    name: 'capsules',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(getCapsules.pending, (state, { meta }) => {
                state.latestListRequestId = meta.requestId;
                state.isFetching = true;
                state.isError = false;
                state.errorMessage = '';
            })
            .addCase(getCapsules.fulfilled, (state, { payload, meta }) => {
                if (meta.requestId !== state.latestListRequestId) return;

                const pagination = parsePagination(payload?.view);
                state.isFetching = false;
                state.capsules = payload?.member ?? [];
                state.totalItems = payload?.totalItems ?? state.capsules.length;
                state.currentPage = pagination.currentPage;
                state.lastPage = pagination.lastPage;
                state.hasNextPage = pagination.hasNextPage;
                state.hasPreviousPage = pagination.hasPreviousPage;
            })
            .addCase(getCapsules.rejected, (state, { payload, meta }) => {
                if (meta.requestId !== state.latestListRequestId) return;

                state.isFetching = false;
                state.isError = true;
                state.errorMessage = payload ?? 'Impossible de charger les capsules.';
            })
            .addCase(getFavoriteCapsules.fulfilled, (state, { payload }) => {
                state.favoriteCapsules = payload?.member ?? [];
            })
            .addCase(updateCapsule.fulfilled, (state, { payload }) => {
                if (!payload?.id) return;
                state.capsules = state.capsules.map((capsule) => (capsule.id === payload.id ? { ...capsule, ...payload } : capsule));
            });
    },
});

export default capsuleSlice.reducer;
