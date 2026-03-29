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
import { Wine } from 'lucide-react';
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
        favoritesOnly: false,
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
            favoritesOnly: newFilters.favoritesOnly,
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
            favoritesOnly: filters.favoritesOnly,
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

    const handleToggleFavorite = async () => {
        const formData: any = {
            isFavorite: !viewingCapsule?.isFavorite,
        };
        if (!viewingCapsule?.id) return;
        await dispatch(updateCapsule({
            key: viewingCapsule.id,
            formData
        }));
        if (viewingCapsule) {
            setViewingCapsule({
                ...viewingCapsule,
                isFavorite: !viewingCapsule.isFavorite
            });
        }
        handlePageChange(currentPage);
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

                        {isFetching ? (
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
                                                        favoritesOnly: false,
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
                                {lastPage > 1 && (
                                    <div className="flex items-center justify-center gap-2 pt-6">
                                        <Button
                                            variant="outline"
                                            disabled={!hasPreviousPage}
                                            onClick={() => handlePageChange(currentPage - 1)}
                                        >
                                            Precedent
                                        </Button>
                                        <span className="text-sm text-muted-foreground">
                                            Page {currentPage} sur {lastPage}
                                        </span>
                                        <Button
                                            variant="outline"
                                            disabled={!hasNextPage}
                                            onClick={() => handlePageChange(currentPage + 1)}
                                        >
                                            Suivant
                                        </Button>
                                    </div>
                                )}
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
                                {lastPage > 1 && (
                                    <div className="flex items-center justify-center gap-2 pt-6">
                                        <Button
                                            variant="outline"
                                            disabled={!hasPreviousPage}
                                            onClick={() => handlePageChange(currentPage - 1)}
                                        >
                                            Precedent
                                        </Button>
                                        <span className="text-sm text-muted-foreground">
                                            Page {currentPage} sur {lastPage}
                                        </span>
                                        <Button
                                            variant="outline"
                                            disabled={!hasNextPage}
                                            onClick={() => handlePageChange(currentPage + 1)}
                                        >
                                            Suivant
                                        </Button>
                                    </div>
                                )}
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
