import { createAsyncThunk } from '@reduxjs/toolkit';
import { apiRequest, getApiErrorMessage, type RequestOptions } from '../services/fetch-api';

export const NETWORK_ERROR_MESSAGE = 'Impossible de joindre le serveur, veuillez réessayer.';

interface ApiThunkConfig<Arg> {
    /** Endpoint, possibly computed from the thunk argument. */
    endpoint: string | ((arg: Arg) => string);
    method?: RequestOptions['method'];
    body?: (arg: Arg) => unknown;
    /** Message used when the API does not return a readable one. */
    errorMessage: string;
    notFoundMessage?: string;
}

/**
 * Creates a thunk calling the API. It always rejects with a readable string: the API error
 * message when there is one, a fallback otherwise, and a dedicated message on network errors.
 * The request is aborted if the thunk is aborted (`promise.abort()`).
 */
export function createApiThunk<Result, Arg = void>(type: string, config: ApiThunkConfig<Arg>) {
    return createAsyncThunk<Result, Arg, { rejectValue: string }>(type, async (arg, { rejectWithValue, signal }) => {
        const endpoint = typeof config.endpoint === 'function' ? config.endpoint(arg) : config.endpoint;

        try {
            const response = await apiRequest<Result>(endpoint, {
                method: config.method ?? 'GET',
                body: config.body ? config.body(arg) : undefined,
                signal,
            });

            if (response.ok) {
                return response.json as Result;
            }

            if (response.status === 404 && config.notFoundMessage) {
                return rejectWithValue(config.notFoundMessage);
            }

            return rejectWithValue(getApiErrorMessage(response.json, config.errorMessage));
        } catch (error) {
            if (error instanceof DOMException && error.name === 'AbortError') {
                throw error;
            }

            return rejectWithValue(NETWORK_ERROR_MESSAGE);
        }
    });
}
