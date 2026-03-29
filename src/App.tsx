import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Dispatch } from 'redux';
import { Header } from './components/ui/header';
import { CapsuleCard } from './components/capsule/capsule-card';
import { CapsuleFilters } from './components/capsule/capsule-filters';
import { CapsuleModal } from './components/capsule/capsule-modal';
import { CapsuleDetail } from './components/capsule/capsule-detail';
import { StatsDashboard } from './components/stats/stats-dashboard';
import { CapsuleShowcase } from './components/capsule/capsule-showcase';
import { APICapsule, FilterState, ViewMode, SortOption, CapsuleQueryParams } from './utils/types';
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle, EmptyDescription, EmptyContent } from './components/ui/empty';
import { Button } from './components/ui/button';
import { Wine, ChevronLeft, ChevronRight, MoreHorizontal } from 'lucide-react';
import { getProducteurs, producteurSelector } from './store/slices/producteur-slice';
import { getTailles } from './store/slices/taille-slice';
import { getEtats } from './store/slices/etat-slice';
import { getMatieres } from './store/slices/matiere-slice';
import { getCouleurs } from './store/slices/couleur-slice';
import { getDecorations } from './store/slices/decoration-slice';
import { getInscriptions } from './store/slices/inscription-slice';
import { getCapsuleItems } from './store/slices/capsule-item-slice';
import { getCapsules, capsuleSelector, updateCapsule } from './store/slices/capsule-slice';
import './App.css';

export default function App() {
    const dispatch = useDispatch<Dispatch>();
    const { producteurs } = useSelector(producteurSelector);

    // Get capsules from store
    const capsuleState = useSelector(capsuleSelector);
    const capsules: APICapsule[] = capsuleState.capsules || [];
    const totalItems = capsuleState.totalItems || 0;
    const currentPage = capsuleState.currentPage || 1;
    const lastPage = capsuleState.lastPage || 1;
    const hasNextPage = capsuleState.hasNextPage || false;
    const hasPreviousPage = capsuleState.hasPreviousPage || false;
    const isFetching = capsuleState.isFetching || false;

    // UI States
    const [activeTab, setActiveTab] = useState('collection');
    const [viewMode, setViewMode] = useState<ViewMode>('grid');
    const [sortBy, setSortBy] = useState<SortOption>('name');
    const [filters, setFilters] = useState<FilterState>({
        search: '',
        producers: [],
        rarities: [],
        minRating: 0,
        colors: [],
        yearRange: [1900, new Date().getFullYear()],
        tags: [],
        conditions: [],
        isFavorite: false,
    });

    // Modal states
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCapsule, setEditingCapsule] = useState<APICapsule | null>(null);
    const [viewingCapsule, setViewingCapsule] = useState<APICapsule | null>(null);
    const [isDetailOpen, setIsDetailOpen] = useState(false);

    // Initial load
    useEffect(() => {
        dispatch(getTailles());
        dispatch(getProducteurs());
        dispatch(getEtats());
        dispatch(getMatieres());
        dispatch(getCouleurs());
        dispatch(getDecorations());
        dispatch(getInscriptions());
        dispatch(getCapsuleItems());

        // Load first page of capsules
        dispatch(getCapsules({ page: 1 } as any));
    }, [dispatch]);

    // Fetch capsules when filters or page changes
    const handleFiltersChange = (newFilters: FilterState) => {
        setFilters(newFilters);

        // Reset to page 1 when filters change
        const queryParams: CapsuleQueryParams = {
            page: 1,
            search: newFilters.search,
            producers: newFilters.producers.length > 0 ? newFilters.producers : undefined,
            rarities: newFilters.rarities.length > 0 ? newFilters.rarities : undefined,
            minRating: newFilters.minRating > 0 ? newFilters.minRating : undefined,
            conditions: newFilters.conditions.length > 0 ? newFilters.conditions : undefined,
            isFavorite: newFilters.isFavorite,
        };

        dispatch(getCapsules(queryParams) as any);
    };

    const handlePageChange = (page: number) => {
        const queryParams: CapsuleQueryParams = {
            page,
            search: filters.search,
            producers: filters.producers.length > 0 ? filters.producers : undefined,
            rarities: filters.rarities.length > 0 ? filters.rarities : undefined,
            minRating: filters.minRating > 0 ? filters.minRating : undefined,
            conditions: filters.conditions.length > 0 ? filters.conditions : undefined,
            isFavorite: filters.isFavorite,
        };

        dispatch(getCapsules(queryParams) as any);
    };

    // Get unique producers for filter
    const producers = producteurs?.member?.map((p: any) => p.name).sort() || [];

    // Handlers
    const handleAddCapsule = () => {
        setEditingCapsule(null);
        setIsModalOpen(true);
    };

    const handleEditCapsule = (capsule: APICapsule) => {
        setEditingCapsule(capsule);
        setIsModalOpen(true);
    };

    const handleViewCapsule = (capsule: APICapsule) => {
        setViewingCapsule(capsule);
        setIsDetailOpen(true);
    };

    const handleSaveCapsule = () => {
        // After save, refresh the current page
        handlePageChange(currentPage);
        setIsModalOpen(false);
    };

    const handleDeleteCapsule = () => {
        // After delete, refresh the current page
        handlePageChange(currentPage);
    };

    const handleToggleFavorite = async (capsuleId: number) => {
        const capsuleFromList = capsules.find((capsule) => capsule.id === capsuleId);
        const capsuleFromDetail = viewingCapsule?.id === capsuleId ? viewingCapsule : null;
        const capsuleFromEdit = editingCapsule?.id === capsuleId ? editingCapsule : null;

        const capsuleToToggle = capsuleFromList || capsuleFromDetail || capsuleFromEdit;
        if (!capsuleToToggle) return;

        const nextIsFavorite = !capsuleToToggle.isFavorite;
        const formData: any = {
            isFavorite: nextIsFavorite,
        };

        await dispatch(updateCapsule({
            key: capsuleId,
            formData,
        }));

        if (viewingCapsule?.id === capsuleId) {
            setViewingCapsule({
                ...viewingCapsule,
                isFavorite: nextIsFavorite,
            });
        }

        if (editingCapsule?.id === capsuleId) {
            setEditingCapsule({
                ...editingCapsule,
                isFavorite: nextIsFavorite,
            });
        }

        handlePageChange(currentPage);
    };

    const buildVisiblePages = (current: number, total: number): Array<number | 'ellipsis-left' | 'ellipsis-right'> => {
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
    };

    const renderPagination = () => {
        if (lastPage <= 1) return null;

        const pages = buildVisiblePages(currentPage, lastPage);

        return (
            <div className="flex flex-col items-center gap-3">
                <div className="inline-flex items-center gap-1 rounded-2xl border border-border/60 bg-card/80 p-1.5 shadow-sm backdrop-blur-sm">
                    <Button
                        variant="ghost"
                        size="icon"
                        disabled={!hasPreviousPage}
                        onClick={() => handlePageChange(currentPage - 1)}
                        className="h-9 w-9 rounded-[5px]"
                    >
                        <ChevronLeft className="h-4 w-4" />
                    </Button>

                    {pages.map((page, index) => {
                        if (typeof page !== 'number') {
                            return (
                                <div key={`${page}-${index}`} className="flex h-9 w-9 items-center justify-center text-muted-foreground">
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
                                onClick={() => handlePageChange(page)}
                                className={`h-9 w-9 rounded-[5px] text-sm font-semibold ${isActive ? 'shadow-sm' : 'text-muted-foreground hover:text-foreground'
                                    }`}
                            >
                                {page}
                            </Button>
                        );
                    })}

                    <Button
                        variant="ghost"
                        size="icon"
                        disabled={!hasNextPage}
                        onClick={() => handlePageChange(currentPage + 1)}
                        className="h-9 w-9 rounded-[5px]"
                    >
                        <ChevronRight className="h-4 w-4" />
                    </Button>
                </div>

                <span className="text-xs font-medium text-muted-foreground font-poppins">
                    Page {currentPage} sur {lastPage}
                </span>
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-background">
            <Header
                onAddCapsule={handleAddCapsule}
                activeTab={activeTab}
                onTabChange={setActiveTab}
            />

            <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
                {activeTab === 'collection' && (
                    <div className="space-y-6">
                        <CapsuleFilters
                            filters={filters}
                            onFiltersChange={handleFiltersChange}
                            viewMode={viewMode}
                            onViewModeChange={setViewMode}
                            sortBy={sortBy}
                            onSortChange={(sort: string) => setSortBy(sort as SortOption)}
                            totalCount={totalItems}
                            filteredCount={capsules.length}
                            producers={producers}
                        />

                        {isFetching && !capsules ? (
                            <div className="flex items-center justify-center py-12">
                                <div className="text-muted-foreground">Chargement...</div>
                            </div>
                        ) : capsules.length === 0 ? (
                            <Empty className="min-h-[40vh] border border-border">
                                <EmptyHeader>
                                    <EmptyMedia variant="icon">
                                        <Wine className="h-6 w-6" />
                                    </EmptyMedia>
                                    <EmptyTitle>Aucune capsule trouvee</EmptyTitle>
                                    <EmptyDescription>
                                        {totalItems === 0
                                            ? "Commencez votre collection en ajoutant votre premiere capsule"
                                            : "Essayez de modifier vos filtres pour voir plus de resultats"}
                                    </EmptyDescription>
                                </EmptyHeader>
                                <EmptyContent>
                                    <Button
                                        onClick={
                                            totalItems === 0
                                                ? handleAddCapsule
                                                : () => {
                                                    setFilters({
                                                        search: '',
                                                        producers: [],
                                                        rarities: [],
                                                        minRating: 0,
                                                        colors: [],
                                                        yearRange: [1900, new Date().getFullYear()],
                                                        tags: [],
                                                        conditions: [],
                                                        isFavorite: false,
                                                    });
                                                    dispatch(getCapsules({ page: 1 } as any));
                                                }
                                        }
                                    >
                                        {totalItems === 0 ? "Ajouter ma premiere capsule" : "Effacer les filtres"}
                                    </Button>
                                </EmptyContent>
                            </Empty>
                        ) : viewMode === 'grid' ? (
                            <>
                                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                                    {capsules.map((capsule) => (
                                        <CapsuleCard
                                            key={capsule.id}
                                            capsule={capsule}
                                            onEdit={handleEditCapsule}
                                            onView={handleViewCapsule}
                                            onToggleFavorite={handleToggleFavorite}
                                            viewMode="grid"
                                        />
                                    ))}
                                </div>
                                {renderPagination()}
                            </>
                        ) : (
                            <>
                                <div className="space-y-3">
                                    {capsules.map((capsule) => (
                                        <CapsuleCard
                                            key={capsule.id}
                                            capsule={capsule}
                                            onEdit={handleEditCapsule}
                                            onView={handleViewCapsule}
                                            onToggleFavorite={handleToggleFavorite}
                                            viewMode="list"
                                        />
                                    ))}
                                </div>
                                {renderPagination()}
                            </>
                        )}
                    </div>
                )}

                {activeTab === 'stats' && <StatsDashboard capsules={capsules} />}

                {activeTab === 'showcase' && (
                    <CapsuleShowcase capsules={capsules} onView={handleViewCapsule} />
                )}
            </main>

            {/* Modals */}
            <CapsuleModal
                open={isModalOpen}
                onOpenChange={setIsModalOpen}
                capsule={editingCapsule}
                onSave={handleSaveCapsule}
                onDelete={handleDeleteCapsule}
            />

            <CapsuleDetail
                capsule={viewingCapsule}
                open={isDetailOpen}
                onOpenChange={setIsDetailOpen}
                onEdit={handleEditCapsule}
                onToggleFavorite={handleToggleFavorite}
            />
        </div>
    );
}
