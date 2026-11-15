import type { PartialCollectionView } from './types';

export type PageToken = number | 'ellipsis-left' | 'ellipsis-right';

/** Page numbers to display, with ellipses once there are more than 7 pages. */
export function buildVisiblePages(current: number, total: number): PageToken[] {
    if (total <= 7) {
        return Array.from({ length: total }, (_, i) => i + 1);
    }

    if (current <= 3) {
        return [1, 2, 3, 4, 'ellipsis-right', total];
    }

    if (current >= total - 2) {
        return [1, 'ellipsis-left', total - 3, total - 2, total - 1, total];
    }

    return [1, 'ellipsis-left', current - 1, current, current + 1, 'ellipsis-right', total];
}

export interface PaginationInfo {
    currentPage: number;
    lastPage: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
}

function pageFromUrl(url: string | undefined): number | null {
    const match = url?.match(/[?&]page=(\d+)/);
    return match ? parseInt(match[1], 10) : null;
}

/** Reads the Hydra "view" of a collection (absent when everything fits in one page). */
export function parsePagination(view: PartialCollectionView | undefined): PaginationInfo {
    if (!view) {
        return { currentPage: 1, lastPage: 1, hasNextPage: false, hasPreviousPage: false };
    }

    const currentPage = pageFromUrl(view['@id']) ?? 1;

    return {
        currentPage,
        lastPage: pageFromUrl(view.last) ?? currentPage,
        hasNextPage: Boolean(view.next),
        hasPreviousPage: Boolean(view.previous),
    };
}
