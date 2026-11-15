import { useCallback, useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { getCapsules } from '../store/slices/capsule-slice';
import { buildCapsuleQueryParams, createDefaultFilters, DEFAULT_SORT } from '../utils/capsule-query';
import type { FilterState, SortOption } from '../utils/types';

/**
 * Owns the collection query (filters, sort, page) and keeps the capsule list in sync with it:
 * every change triggers a single request and aborts the previous one.
 */
export function useCapsuleCollection(enabled: boolean) {
    const dispatch = useAppDispatch();
    const list = useAppSelector((state) => state.capsules);

    const [filters, setFiltersState] = useState<FilterState>(createDefaultFilters);
    const [sortBy, setSortByState] = useState<SortOption>(DEFAULT_SORT);
    const [page, setPage] = useState(1);
    const [version, setVersion] = useState(0);

    useEffect(() => {
        if (!enabled) return undefined;

        const request = dispatch(getCapsules(buildCapsuleQueryParams(filters, sortBy, page)));
        return () => request.abort();
    }, [dispatch, enabled, filters, sortBy, page, version]);

    // After a deletion the current page may not exist anymore: go back one page.
    useEffect(() => {
        if (enabled && !list.isFetching && !list.isError && list.capsules.length === 0 && page > 1) {
            setPage((current) => Math.max(1, current - 1));
        }
    }, [enabled, list.isFetching, list.isError, list.capsules.length, page]);

    const setFilters = useCallback((next: FilterState) => {
        setFiltersState(next);
        setPage(1);
    }, []);

    const setSortBy = useCallback((next: SortOption) => {
        setSortByState(next);
        setPage(1);
    }, []);

    const resetFilters = useCallback(() => setFilters(createDefaultFilters()), [setFilters]);

    /** Re-runs the current query (after a creation, an update or a deletion). */
    const reload = useCallback(() => setVersion((current) => current + 1), []);

    return {
        ...list,
        filters,
        sortBy,
        setFilters,
        setSortBy,
        setPage,
        resetFilters,
        reload,
    };
}
