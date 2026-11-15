import { ChevronLeft, ChevronRight, MoreHorizontal } from 'lucide-react';
import { Button } from '../ui/button';
import { buildVisiblePages } from '../../utils/pagination';

interface CapsulePaginationProps {
    currentPage: number;
    lastPage: number;
    hasPreviousPage: boolean;
    hasNextPage: boolean;
    onPageChange: (page: number) => void;
}

export function CapsulePagination({ currentPage, lastPage, hasPreviousPage, hasNextPage, onPageChange }: CapsulePaginationProps) {
    if (lastPage <= 1) return null;

    const pages = buildVisiblePages(currentPage, lastPage);

    return (
        <nav aria-label="Pagination" className="flex flex-col items-center gap-3">
            <div className="inline-flex items-center gap-1 rounded-2xl border border-border/60 bg-card/80 p-1.5 shadow-sm backdrop-blur-sm">
                <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Page précédente"
                    disabled={!hasPreviousPage}
                    onClick={() => onPageChange(currentPage - 1)}
                    className="h-9 w-9 rounded-[5px]"
                >
                    <ChevronLeft className="h-4 w-4" />
                </Button>

                {pages.map((page) => {
                    if (typeof page !== 'number') {
                        return (
                            <div key={page} className="flex h-9 w-9 items-center justify-center text-muted-foreground">
                                <MoreHorizontal className="h-4 w-4" />
                            </div>
                        );
                    }

                    const isActive = page === currentPage;

                    return (
                        <Button
                            key={page}
                            variant={isActive ? 'default' : 'ghost'}
                            size="icon"
                            aria-current={isActive ? 'page' : undefined}
                            onClick={() => onPageChange(page)}
                            className={`h-9 w-9 rounded-[5px] text-sm font-semibold ${isActive ? 'shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
                        >
                            {page}
                        </Button>
                    );
                })}

                <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Page suivante"
                    disabled={!hasNextPage}
                    onClick={() => onPageChange(currentPage + 1)}
                    className="h-9 w-9 rounded-[5px]"
                >
                    <ChevronRight className="h-4 w-4" />
                </Button>
            </div>

            <span className="text-xs font-medium text-muted-foreground font-poppins">
                Page {currentPage} sur {lastPage}
            </span>
        </nav>
    );
}
