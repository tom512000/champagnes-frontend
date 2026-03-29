import { useState, useMemo, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Dispatch } from 'redux';
import { Header } from './components/ui/header';
import { CapsuleCard } from './components/capsule/capsule-card';
import { CapsuleFilters } from './components/capsule/capsule-filters';
import { CapsuleModal } from './components/capsule/capsule-modal';
import { CapsuleDetail } from './components/capsule/capsule-detail';
import { StatsDashboard } from './components/stats/stats-dashboard';
import { CapsuleShowcase } from './components/capsule/capsule-showcase';
import { Capsule, FilterState, ViewMode, SortOption } from './utils/types';
import { SAMPLE_CAPSULES } from './utils/capsule-store';
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle, EmptyDescription, EmptyContent } from './components/ui/empty';
import { Button } from './components/ui/button';
import { Wine } from 'lucide-react';
import { getProducteurs, producteurSelector } from './store/slices/producteur-slice';
import { getTailles, tailleSelector } from './store/slices/taille-slice';
import { getEtats, etatSelector } from './store/slices/etat-slice';
import { getMatieres, matiereSelector } from './store/slices/matiere-slice';
import { getCouleurs, couleurSelector } from './store/slices/couleur-slice';
import { getDecorations, decorationSelector } from './store/slices/decoration-slice';
import { getInscriptions, inscriptionSelector } from './store/slices/inscription-slice';
import { getCapsuleItems, capsuleItemSelector } from './store/slices/capsule-item-slice';
import { getCapsules, capsuleSelector } from './store/slices/capsule-slice';
import './App.css';

export default function App() {
    const dispatch = useDispatch<Dispatch>();
    const { tailles } = useSelector(tailleSelector);
    const { producteurs } = useSelector(producteurSelector);
    const { etats } = useSelector(etatSelector);
    const { matieres } = useSelector(matiereSelector);
    const { couleurs } = useSelector(couleurSelector);
    const { decorations } = useSelector(decorationSelector);
    const { inscriptions } = useSelector(inscriptionSelector);
    const { capsuleItems } = useSelector(capsuleItemSelector);
    const { capsules: capsulesList } = useSelector(capsuleSelector);
    const [capsules, setCapsules] = useState<Capsule[]>(SAMPLE_CAPSULES);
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
    const [editingCapsule, setEditingCapsule] = useState<Capsule | null>(null);
    const [viewingCapsule, setViewingCapsule] = useState<Capsule | null>(null);
    const [isDetailOpen, setIsDetailOpen] = useState(false);

    useEffect(() => {
        dispatch(getTailles());
        dispatch(getProducteurs());
        dispatch(getEtats());
        dispatch(getMatieres());
        dispatch(getCouleurs());
        dispatch(getDecorations());
        dispatch(getInscriptions());
        dispatch(getCapsuleItems());
        dispatch(getCapsules());
    }, []);

    // Get unique producers for filter
    const producers = useMemo(() => {
        return [...new Set(capsules.map((c) => c.producer))].sort();
    }, [capsules]);

    // Filter and sort capsules
    const filteredCapsules = useMemo(() => {
        let result = [...capsules];

        // Search
        if (filters.search) {
            const search = filters.search.toLowerCase();
            result = result.filter(
                (c) =>
                    c.name.toLowerCase().includes(search) ||
                    c.producer.toLowerCase().includes(search) ||
                    c.notes?.toLowerCase().includes(search) ||
                    c.tags.some((t: string) => t.toLowerCase().includes(search))
            );
        }

        // Favorites
        if (filters.favoritesOnly) {
            result = result.filter((c) => c.isFavorite);
        }

        // Producers
        if (filters.producers.length > 0) {
            result = result.filter((c) => filters.producers.includes(c.producer));
        }

        // Rarities
        if (filters.rarities.length > 0) {
            result = result.filter((c) => filters.rarities.includes(c.rarity));
        }

        // Minimum rating
        if (filters.minRating > 0) {
            result = result.filter((c) => c.rating >= filters.minRating);
        }

        // Conditions
        if (filters.conditions.length > 0) {
            result = result.filter((c) => filters.conditions.includes(c.condition));
        }

        // Sort
        result.sort((a, b) => {
            switch (sortBy) {
                case 'name':
                    return a.name.localeCompare(b.name);
                case 'producer':
                    return a.producer.localeCompare(b.producer);
                case 'year':
                    return (b.year || 0) - (a.year || 0);
                case 'rating':
                    return b.rating - a.rating;
                case 'rarity': {
                    const rarityOrder = { legendary: 0, 'very-rare': 1, rare: 2, uncommon: 3, common: 4 };
                    return rarityOrder[a.rarity] - rarityOrder[b.rarity];
                }
                case 'acquired':
                    return new Date(b.acquired || 0).getTime() - new Date(a.acquired || 0).getTime();
                default:
                    return 0;
            }
        });

        return result;
    }, [capsules, filters, sortBy]);

    // Handlers
    const handleAddCapsule = () => {
        setEditingCapsule(null);
        setIsModalOpen(true);
    };

    const handleEditCapsule = (capsule: Capsule) => {
        setEditingCapsule(capsule);
        setIsModalOpen(true);
    };

    const handleViewCapsule = (capsule: Capsule) => {
        setViewingCapsule(capsule);
        setIsDetailOpen(true);
    };

    const handleSaveCapsule = (capsule: Capsule) => {
        if (editingCapsule) {
            setCapsules((prev) => prev.map((c) => (c.id === capsule.id ? capsule : c)));
        } else {
            setCapsules((prev) => [capsule, ...prev]);
        }
    };

    const handleDeleteCapsule = (id: string) => {
        setCapsules((prev) => prev.filter((c) => c.id !== id));
    };

    const handleToggleFavorite = (id: string) => {
        setCapsules((prev) =>
            prev.map((c) => (c.id === id ? { ...c, isFavorite: !c.isFavorite } : c))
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
                            onFiltersChange={setFilters}
                            viewMode={viewMode}
                            onViewModeChange={setViewMode}
                            sortBy={sortBy}
                            onSortChange={(sort: SortOption) => setSortBy(sort)}
                            totalCount={capsules.length}
                            filteredCount={filteredCapsules.length}
                            producers={producers}
                        />

                        {filteredCapsules.length === 0 ? (
                            <Empty className="min-h-[40vh] border border-border">
                                <EmptyHeader>
                                    <EmptyMedia variant="icon">
                                        <Wine className="h-6 w-6" />
                                    </EmptyMedia>
                                    <EmptyTitle>Aucune capsule trouvee</EmptyTitle>
                                    <EmptyDescription>
                                        {capsules.length === 0
                                            ? "Commencez votre collection en ajoutant votre premiere capsule"
                                            : "Essayez de modifier vos filtres pour voir plus de resultats"}
                                    </EmptyDescription>
                                </EmptyHeader>
                                <EmptyContent>
                                    <Button
                                        onClick={
                                            capsules.length === 0
                                                ? handleAddCapsule
                                                : () =>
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
                                                    })
                                        }
                                    >
                                        {capsules.length === 0 ? "Ajouter ma premiere capsule" : "Effacer les filtres"}
                                    </Button>
                                </EmptyContent>
                            </Empty>
                        ) : viewMode === 'grid' ? (
                            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                                {filteredCapsules.map((capsule) => (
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
                        ) : (
                            <div className="space-y-3">
                                {filteredCapsules.map((capsule) => (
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
