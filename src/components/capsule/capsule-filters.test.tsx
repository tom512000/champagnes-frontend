import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { CapsuleFilters, SEARCH_DEBOUNCE_MS } from './capsule-filters';
import { createDefaultFilters } from '../../utils/capsule-query';
import type { FilterState } from '../../utils/types';

function Harness({ onFiltersChange }: { onFiltersChange: (filters: FilterState) => void }) {
    const [filters, setFilters] = useState(createDefaultFilters);

    return (
        <CapsuleFilters
            filters={filters}
            onFiltersChange={(next) => {
                onFiltersChange(next);
                setFilters(next);
            }}
            viewMode="grid"
            onViewModeChange={() => undefined}
            sortBy="producer"
            onSortChange={() => undefined}
            totalCount={10}
            filteredCount={10}
            producers={['Krug']}
            colors={[]}
            materials={[]}
            sizes={[]}
            states={[]}
            decorations={[]}
            inscriptions={[]}
            places={[]}
        />
    );
}

describe('CapsuleFilters', () => {
    beforeEach(() => vi.useFakeTimers());
    afterEach(() => vi.useRealTimers());

    /** Regression: every keystroke used to trigger a request. */
    it('debounces the search field', () => {
        const onFiltersChange = vi.fn();
        render(<Harness onFiltersChange={onFiltersChange} />);
        const input = screen.getByLabelText('Rechercher une capsule');

        fireEvent.change(input, { target: { value: 'k' } });
        fireEvent.change(input, { target: { value: 'kr' } });
        fireEvent.change(input, { target: { value: 'krug' } });
        act(() => vi.advanceTimersByTime(SEARCH_DEBOUNCE_MS - 1));
        expect(onFiltersChange).not.toHaveBeenCalled();

        act(() => vi.advanceTimersByTime(1));
        expect(onFiltersChange).toHaveBeenCalledOnce();
        expect(onFiltersChange.mock.calls[0][0].search).toBe('krug');
        expect(input).toHaveValue('krug');
    });

    it('clears the search immediately', () => {
        const onFiltersChange = vi.fn();
        render(<Harness onFiltersChange={onFiltersChange} />);
        const input = screen.getByLabelText('Rechercher une capsule');

        fireEvent.change(input, { target: { value: 'krug' } });
        act(() => vi.advanceTimersByTime(SEARCH_DEBOUNCE_MS));
        fireEvent.click(screen.getByLabelText('Effacer la recherche'));

        expect(onFiltersChange).toHaveBeenLastCalledWith(expect.objectContaining({ search: '' }));
        expect(input).toHaveValue('');
        act(() => vi.advanceTimersByTime(SEARCH_DEBOUNCE_MS));
        expect(onFiltersChange).toHaveBeenCalledTimes(2);
    });

    it('toggles the favorites filter', () => {
        const onFiltersChange = vi.fn();
        render(<Harness onFiltersChange={onFiltersChange} />);

        fireEvent.click(screen.getAllByRole('button', { name: /favoris/i })[0]);

        expect(onFiltersChange).toHaveBeenCalledWith(expect.objectContaining({ isFavorite: true }));
    });
});
