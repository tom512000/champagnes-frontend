import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Dispatch } from 'redux';
import { Header } from './components/ui/header';
import { LoginPage } from './pages/login-page';
import { CapsuleCard } from './components/capsule/capsule-card';
import { CapsuleFilters } from './components/capsule/capsule-filters';
import { CapsuleModal } from './components/capsule/capsule-modal';
import { CapsuleItemModal } from './components/capsule/capsule-item-modal';
import { CapsuleDetail } from './components/capsule/capsule-detail';
import { StatsDashboard } from './components/stats/stats-dashboard';
import { CapsuleShowcase } from './components/capsule/capsule-showcase';
import { APICapsule, CapsuleItem, FilterState, ViewMode, SortOption, CapsuleQueryParams } from './utils/types';
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle, EmptyDescription, EmptyContent } from './components/ui/empty';
import { Button } from './components/ui/button';
import { Wine, ChevronLeft, ChevronRight, MoreHorizontal } from 'lucide-react';
import { getProducteurs, producteurSelector, createProducteur } from './store/slices/producteur-slice';
import { getTailles, tailleSelector, createTaille } from './store/slices/taille-slice';
import { getEtats, etatSelector } from './store/slices/etat-slice';
import { getMatieres, matiereSelector, createMatiere } from './store/slices/matiere-slice';
import { getCouleurs, couleurSelector, createCouleur } from './store/slices/couleur-slice';
import { getDecorations, decorationSelector, createDecoration } from './store/slices/decoration-slice';
import { getInscriptions, inscriptionSelector, createInscription } from './store/slices/inscription-slice';
import { getLieux, lieuSelector, createLieu } from './store/slices/lieu-slice';
import { getCapsuleItems, createCapsuleItem, updateCapsuleItem, deleteCapsuleItem } from './store/slices/capsule-item-slice';
import { getCapsules, getFavoriteCapsules, capsuleSelector, createCapsule, updateCapsule, deleteCapsule, uploadCapsuleImage } from './store/slices/capsule-slice';
import { authSelector, hasPermission, logout } from './store/slices/auth-slice';
import { toast } from './hooks/use-toast';
import './App.css';

export default function App() {
    const dispatch = useDispatch<Dispatch>();
    const auth = useSelector(authSelector);
    const { producteurs } = useSelector(producteurSelector);
    const { couleurs } = useSelector(couleurSelector);
    const { matieres } = useSelector(matiereSelector);
    const { tailles } = useSelector(tailleSelector);
    const { etats } = useSelector(etatSelector);
    const { decorations } = useSelector(decorationSelector);
    const { inscriptions } = useSelector(inscriptionSelector);
    const { lieux } = useSelector(lieuSelector);

    // Get capsules from store
    const capsuleState = useSelector(capsuleSelector);
    const capsules: APICapsule[] = capsuleState.capsules || [];
    const favoriteCapsules: APICapsule[] = capsuleState.favoriteCapsules || [];
    const totalItems = capsuleState.totalItems || 0;
    const currentPage = capsuleState.currentPage || 1;
    const lastPage = capsuleState.lastPage || 1;
    const hasNextPage = capsuleState.hasNextPage || false;
    const hasPreviousPage = capsuleState.hasPreviousPage || false;
    const isFetching = capsuleState.isFetching || false;

    // UI States
    const [activeTab, setActiveTab] = useState('collection');
    const [viewMode, setViewMode] = useState<ViewMode>('grid');
    const [sortBy, setSortBy] = useState<SortOption>('producer');
    const [filters, setFilters] = useState<FilterState>({
        search: '',
        producers: [],
        couleurs: [],
        matieres: [],
        tailles: [],
        etats: [],
        decorations: [],
        inscriptions: [],
        lieux: [],
        minRating: 0,
        muselet: null,
        isFavorite: false,
    });

    // Modal states
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCapsule, setEditingCapsule] = useState<APICapsule | null>(null);
    const [viewingCapsule, setViewingCapsule] = useState<APICapsule | null>(null);
    const [isDetailOpen, setIsDetailOpen] = useState(false);
    const [isItemModalOpen, setIsItemModalOpen] = useState(false);
    const [selectedCapsuleIdForItem, setSelectedCapsuleIdForItem] = useState<number | null>(null);
    const [editingCapsuleItem, setEditingCapsuleItem] = useState<any | null>(null);

    const isAdmin = auth.user?.role === 'admin';
    const canManageCapsules = auth.isAuthenticated
        && (isAdmin || hasPermission(auth.permissions, 'capsule:write') || hasPermission(auth.permissions, 'capsule:create') || hasPermission(auth.permissions, 'capsule:update'));
    const canManageCapsuleItems = auth.isAuthenticated
        && (isAdmin || hasPermission(auth.permissions, 'capsule_item:write') || hasPermission(auth.permissions, 'capsule_item:create') || canManageCapsules);

    const getActionError = (action: any, fallback: string) => (
        action?.payload
        || action?.error?.message
        || fallback
    );

    const resolveCapsuleId = (payload: any): string | number | null => {
        if (!payload) return null;

        if (typeof payload.id === 'number' || typeof payload.id === 'string') return payload.id;

        const iri = payload['@id'];
        if (typeof iri === 'string') {
            const cleanedIri = iri.replace(/\/$/, '');
            const idFromIri = cleanedIri.split('/').pop();
            if (idFromIri) return idFromIri;
        }

        return null;
    };

    // Initial load
    useEffect(() => {
        if (!auth.isAuthenticated) return;

        dispatch(getTailles());
        dispatch(getProducteurs());
        dispatch(getEtats());
        dispatch(getMatieres());
        dispatch(getCouleurs());
        dispatch(getDecorations());
        dispatch(getInscriptions());
        dispatch(getLieux());
        dispatch(getCapsuleItems());

        // Load first page of capsules
        dispatch(getCapsules({ page: 1, orderBy: 'producer' } as any));
    }, [dispatch, auth.isAuthenticated]);

    useEffect(() => {
        if (!auth.isAuthenticated || activeTab !== 'showcase') return;
        dispatch(getFavoriteCapsules({ page: 1 } as any));
    }, [dispatch, auth.isAuthenticated, activeTab]);

    // Fetch capsules when filters or page changes
    const handleFiltersChange = (newFilters: FilterState) => {
        setFilters(newFilters);

        // Reset to page 1 when filters change
        const queryParams: CapsuleQueryParams = {
            page: 1,
            orderBy: sortBy,
            search: newFilters.search,
            producers: newFilters.producers.length > 0 ? newFilters.producers : undefined,
            couleurs: newFilters.couleurs.length > 0 ? newFilters.couleurs : undefined,
            matieres: newFilters.matieres.length > 0 ? newFilters.matieres : undefined,
            tailles: newFilters.tailles.length > 0 ? newFilters.tailles : undefined,
            etats: newFilters.etats.length > 0 ? newFilters.etats : undefined,
            decorations: newFilters.decorations.length > 0 ? newFilters.decorations : undefined,
            inscriptions: newFilters.inscriptions.length > 0 ? newFilters.inscriptions : undefined,
            lieux: newFilters.lieux.length > 0 ? newFilters.lieux : undefined,
            minRating: newFilters.minRating > 0 ? newFilters.minRating : undefined,
            muselet: newFilters.muselet,
            isFavorite: newFilters.isFavorite,
        };

        dispatch(getCapsules(queryParams) as any);
    };

    const handlePageChange = (page: number) => {
        const queryParams: CapsuleQueryParams = {
            page,
            orderBy: sortBy,
            search: filters.search,
            producers: filters.producers.length > 0 ? filters.producers : undefined,
            couleurs: filters.couleurs.length > 0 ? filters.couleurs : undefined,
            matieres: filters.matieres.length > 0 ? filters.matieres : undefined,
            tailles: filters.tailles.length > 0 ? filters.tailles : undefined,
            etats: filters.etats.length > 0 ? filters.etats : undefined,
            decorations: filters.decorations.length > 0 ? filters.decorations : undefined,
            inscriptions: filters.inscriptions.length > 0 ? filters.inscriptions : undefined,
            lieux: filters.lieux.length > 0 ? filters.lieux : undefined,
            minRating: filters.minRating > 0 ? filters.minRating : undefined,
            muselet: filters.muselet,
            isFavorite: filters.isFavorite,
        };

        dispatch(getCapsules(queryParams) as any);
    };

    const handleSortChange = (newSortBy: SortOption) => {
        setSortBy(newSortBy);

        const queryParams: CapsuleQueryParams = {
            page: 1,
            orderBy: newSortBy,
            search: filters.search,
            producers: filters.producers.length > 0 ? filters.producers : undefined,
            couleurs: filters.couleurs.length > 0 ? filters.couleurs : undefined,
            matieres: filters.matieres.length > 0 ? filters.matieres : undefined,
            tailles: filters.tailles.length > 0 ? filters.tailles : undefined,
            etats: filters.etats.length > 0 ? filters.etats : undefined,
            decorations: filters.decorations.length > 0 ? filters.decorations : undefined,
            inscriptions: filters.inscriptions.length > 0 ? filters.inscriptions : undefined,
            lieux: filters.lieux.length > 0 ? filters.lieux : undefined,
            minRating: filters.minRating > 0 ? filters.minRating : undefined,
            muselet: filters.muselet,
            isFavorite: filters.isFavorite,
        };

        dispatch(getCapsules(queryParams) as any);
    };

    // Get unique producers for filter
    const producers = producteurs?.member?.map((p: any) => p.nom).sort() || [];
    const colors = couleurs?.member?.map((c: any) => c.nom).sort() || [];
    const materials = matieres?.member?.map((m: any) => m.nom).sort() || [];
    const sizes = tailles?.member?.map((t: any) => t.libelle).sort() || [];
    const etatItems = etats?.member || [];
    const states = [...etatItems]
        .sort((a: any, b: any) => {
            const noteDiff = Number(b?.note || 0) - Number(a?.note || 0);
            if (noteDiff !== 0) return noteDiff;

            return (a?.libelle || '').localeCompare(b?.libelle || '', 'fr', { sensitivity: 'base' });
        })
        .map((e: any) => e.libelle);
    const decorationList = decorations?.member?.map((d: any) => d.nom).sort() || [];
    const inscriptionList = inscriptions?.member?.map((i: any) => i.nom).sort() || [];
    const places = lieux?.member?.map((l: any) => l.nom).sort() || [];

    // Handlers
    const handleAddCapsule = () => {
        if (!canManageCapsules) return;
        setEditingCapsule(null);
        setIsModalOpen(true);
    };

    const handleEditCapsule = (capsule: APICapsule) => {
        if (!canManageCapsules) return;
        setEditingCapsule(capsule);
        setIsModalOpen(true);
    };

    const handleViewCapsule = (capsule: APICapsule) => {
        setViewingCapsule(capsule);
        setIsDetailOpen(true);
    };

    const handleSaveCapsule = async (payload: any) => {
        if (!canManageCapsules) return;

        const { imageFile, removeImage, ...basePayload } = payload;
        const capsulePayload = { ...basePayload };
        let capsuleIdForUpload: string | number | null = editingCapsule?.id || null;

        let action: any;
        if (editingCapsule) {
            if (removeImage) {
                capsulePayload.image = null;
            }

            action = await dispatch(updateCapsule({
                key: editingCapsule.id,
                formData: capsulePayload,
            }));

            if (action?.meta?.requestStatus === 'fulfilled') {
                toast({
                    title: 'Capsule modifiée',
                    description: 'La capsule a bien été mise à jour.',
                });
            } else {
                toast({
                    title: 'Modification impossible',
                    description: getActionError(action, 'La capsule n\'a pas pu être modifiée.'),
                    variant: 'destructive',
                });
                return;
            }
        } else {
            action = await dispatch(createCapsule(capsulePayload));

            if (action?.meta?.requestStatus === 'fulfilled') {
                capsuleIdForUpload = resolveCapsuleId(action?.payload);
                toast({
                    title: 'Capsule créée',
                    description: 'La capsule a bien été ajoutée à la collection.',
                });
            } else {
                toast({
                    title: 'Création impossible',
                    description: getActionError(action, 'La capsule n\'a pas pu être créée.'),
                    variant: 'destructive',
                });
                return;
            }
        }

        if (imageFile && capsuleIdForUpload) {
            const uploadAction: any = await dispatch(uploadCapsuleImage({
                key: capsuleIdForUpload,
                file: imageFile,
            }));

            if (uploadAction?.meta?.requestStatus !== 'fulfilled') {
                toast({
                    title: 'Image non envoyée',
                    description: getActionError(uploadAction, 'La capsule est enregistrée, mais l\'upload de l\'image a échoué.'),
                    variant: 'destructive',
                });
            } else {
                toast({
                    title: 'Image envoyée',
                    description: 'L\'image de la capsule a bien été mise à jour.',
                });
            }
        }

        handlePageChange(currentPage);
        setIsModalOpen(false);
    };

    const createAndRefresh = async (
        actionCreator: any,
        payload: any,
        refreshAction: any,
        successMessage: string,
        errorMessage: string,
    ): Promise<any | null> => {
        if (!canManageCapsules) return null;

        const action: any = await dispatch(actionCreator(payload));

        if (action?.meta?.requestStatus !== 'fulfilled') {
            toast({
                title: 'Action impossible',
                description: getActionError(action, errorMessage),
                variant: 'destructive',
            });
            return null;
        }

        toast({
            title: 'Succès',
            description: successMessage,
        });

        await dispatch(refreshAction());
        return action.payload || null;
    };

    const handleCreateProducteur = async (nom: string) => (
        createAndRefresh(createProducteur, { nom }, getProducteurs, 'Producteur créé.', 'Le producteur n\'a pas pu être créé.')
    );

    const handleCreateLieu = async ({
        nom,
        pays,
        producteurId,
    }: {
        nom: string;
        pays: string;
        producteurId?: string;
    }) => {
        const payload: any = { nom, pays };

        if (producteurId) {
            payload.producteurs = [producteurId];
        }

        return createAndRefresh(createLieu, payload, getLieux, 'Lieu créé.', 'Le lieu n\'a pas pu être créé.');
    };

    const handleCreateMatiere = async (nom: string) => (
        createAndRefresh(createMatiere, { nom }, getMatieres, 'Matière créée.', 'La matière n\'a pas pu être créée.')
    );

    const handleCreateTaille = async ({
        libelle,
        diametreMm,
    }: {
        libelle: string;
        diametreMm: number;
    }) => (
        createAndRefresh(createTaille, { libelle, diametreMm }, getTailles, 'Taille créée.', 'La taille n\'a pas pu être créée.')
    );

    const handleCreateCouleur = async (nom: string) => (
        createAndRefresh(createCouleur, { nom }, getCouleurs, 'Couleur créée.', 'La couleur n\'a pas pu être créée.')
    );

    const handleCreateDecoration = async (nom: string) => (
        createAndRefresh(createDecoration, { nom }, getDecorations, 'Décoration créée.', 'La décoration n\'a pas pu être créée.')
    );

    const handleCreateInscription = async (nom: string) => (
        createAndRefresh(createInscription, { nom }, getInscriptions, 'Inscription créée.', 'L\'inscription n\'a pas pu être créée.')
    );

    const handleDeleteCapsule = async (capsuleId: number) => {
        if (!canManageCapsules) return;
        const action: any = await dispatch(deleteCapsule({ key: String(capsuleId) }));

        if (action?.meta?.requestStatus !== 'fulfilled') {
            toast({
                title: 'Suppression impossible',
                description: getActionError(action, 'La capsule n\'a pas pu être supprimée.'),
                variant: 'destructive',
            });
            return;
        }

        toast({
            title: 'Capsule supprimée',
            description: 'La capsule a été supprimée.',
        });

        if (viewingCapsule?.id === capsuleId) {
            setViewingCapsule(null);
            setIsDetailOpen(false);
        }

        if (editingCapsule?.id === capsuleId) {
            setEditingCapsule(null);
        }

        setIsModalOpen(false);
        handlePageChange(currentPage);
    };

    const handleCreateCapsuleItem = (capsule: APICapsule) => {
        if (!canManageCapsuleItems) return;
        setSelectedCapsuleIdForItem(capsule.id);
        setEditingCapsuleItem(null);
        setIsItemModalOpen(true);
    };

    const handleEditCapsuleItem = (capsule: APICapsule, item: CapsuleItem) => {
        if (!canManageCapsuleItems) return;
        setSelectedCapsuleIdForItem(capsule.id);
        setEditingCapsuleItem({
            ...item,
            capsule: { '@id': capsule['@id'] },
        });
        setIsItemModalOpen(true);
    };

    const normalizeCapsuleItemForDisplay = (incomingItem: any, previousItem?: CapsuleItem): CapsuleItem => {
        let resolvedEtat = incomingItem?.etat;

        if (typeof resolvedEtat === 'string') {
            resolvedEtat = etatItems.find((etat: any) => etat['@id'] === resolvedEtat) || previousItem?.etat;
        }

        if (!resolvedEtat || typeof resolvedEtat !== 'object') {
            resolvedEtat = previousItem?.etat;
        }

        return {
            ...(previousItem || {}),
            ...incomingItem,
            etat: resolvedEtat,
        } as CapsuleItem;
    };

    const patchCapsuleItemLocally = (
        targetCapsule: APICapsule | null,
        capsuleId: number,
        item: CapsuleItem,
        mode: 'create' | 'update',
    ): APICapsule | null => {
        if (!targetCapsule || targetCapsule.id !== capsuleId) {
            return targetCapsule;
        }

        const nextItems = mode === 'update'
            ? targetCapsule.capsuleItems.map((currentItem) => {
                if (currentItem.id !== item.id) return currentItem;

                return normalizeCapsuleItemForDisplay(item, currentItem);
            })
            : [...targetCapsule.capsuleItems, normalizeCapsuleItemForDisplay(item)];

        return {
            ...targetCapsule,
            capsuleItems: nextItems,
        };
    };

    const removeCapsuleItemLocally = (
        targetCapsule: APICapsule | null,
        capsuleId: number,
        itemId: number,
    ): APICapsule | null => {
        if (!targetCapsule || targetCapsule.id !== capsuleId) {
            return targetCapsule;
        }

        return {
            ...targetCapsule,
            capsuleItems: targetCapsule.capsuleItems.filter((currentItem) => currentItem.id !== itemId),
        };
    };

    const handleSaveCapsuleItem = async (payload: any, itemId?: number) => {
        if (!canManageCapsuleItems) return;
        const capsuleId = selectedCapsuleIdForItem;

        if (itemId) {
            const action = await dispatch(updateCapsuleItem({
                key: itemId,
                formData: payload,
            }));

            if (action?.meta?.requestStatus !== 'fulfilled') {
                toast({
                    title: 'Modification impossible',
                    description: getActionError(action, 'La capsule n\'a pas pu être modifiée.'),
                    variant: 'destructive',
                });
                return;
            }

            toast({
                title: 'Capsule modifiée',
                description: 'La capsule a bien été mise à jour.',
            });

            const updatedItem = action?.payload as CapsuleItem | undefined;
            if (updatedItem && capsuleId) {
                setViewingCapsule((prev) => patchCapsuleItemLocally(prev, capsuleId, updatedItem, 'update'));
                setEditingCapsule((prev) => patchCapsuleItemLocally(prev, capsuleId, updatedItem, 'update'));
            }
        } else {
            const action = await dispatch(createCapsuleItem(payload));

            if (action?.meta?.requestStatus !== 'fulfilled') {
                toast({
                    title: 'Création impossible',
                    description: getActionError(action, 'La capsule n\'a pas pu être ajoutée.'),
                    variant: 'destructive',
                });
                return;
            }

            toast({
                title: 'Capsule ajoutée',
                description: 'La capsule a bien été ajoutée.',
            });

            const createdItem = action?.payload as CapsuleItem | undefined;
            if (createdItem && capsuleId) {
                setViewingCapsule((prev) => patchCapsuleItemLocally(prev, capsuleId, createdItem, 'create'));
                setEditingCapsule((prev) => patchCapsuleItemLocally(prev, capsuleId, createdItem, 'create'));
            }
        }

        handlePageChange(currentPage);
        setIsItemModalOpen(false);
        setEditingCapsuleItem(null);
    };

    const handleDeleteCapsuleItem = async (itemId: number) => {
        if (!canManageCapsuleItems) return;
        const capsuleId = selectedCapsuleIdForItem;
        const action: any = await dispatch(deleteCapsuleItem(itemId));

        if (action?.meta?.requestStatus !== 'fulfilled') {
            toast({
                title: 'Suppression impossible',
                description: getActionError(action, 'La capsule n\'a pas pu être supprimée.'),
                variant: 'destructive',
            });
            return;
        }

        toast({
            title: 'Capsule supprimée',
            description: 'La capsule a été supprimée.',
        });

        if (capsuleId) {
            setViewingCapsule((prev) => removeCapsuleItemLocally(prev, capsuleId, itemId));
            setEditingCapsule((prev) => removeCapsuleItemLocally(prev, capsuleId, itemId));
        }

        setIsItemModalOpen(false);
        setEditingCapsuleItem(null);
        handlePageChange(currentPage);
    };

    const handleToggleFavorite = async (capsuleId: number) => {
        if (!canManageCapsules) return;
        const capsuleFromList = capsules.find((capsule) => capsule.id === capsuleId);
        const capsuleFromDetail = viewingCapsule?.id === capsuleId ? viewingCapsule : null;
        const capsuleFromEdit = editingCapsule?.id === capsuleId ? editingCapsule : null;

        const capsuleToToggle = capsuleFromList || capsuleFromDetail || capsuleFromEdit;
        if (!capsuleToToggle) return;

        const nextIsFavorite = !capsuleToToggle.isFavorite;
        const formData: any = {
            isFavorite: nextIsFavorite,
        };

        const action: any = await dispatch(updateCapsule({
            key: capsuleId,
            formData,
        }));

        if (action?.meta?.requestStatus !== 'fulfilled') {
            toast({
                title: 'Action impossible',
                description: getActionError(action, 'Le favori n\'a pas pu être mis à jour.'),
                variant: 'destructive',
            });
            return;
        }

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

    const handleLogout = () => {
        dispatch(logout() as any);
        setIsModalOpen(false);
        setIsDetailOpen(false);
        setIsItemModalOpen(false);
        setEditingCapsule(null);
        setViewingCapsule(null);
        setEditingCapsuleItem(null);
    };

    if (!auth.isAuthenticated) {
        return <LoginPage />;
    }

    return (
        <div className="min-h-screen bg-background">
            <Header
                onAddCapsule={handleAddCapsule}
                activeTab={activeTab}
                onTabChange={setActiveTab}
                user={auth.user}
                onLogout={handleLogout}
                canAddCapsule={canManageCapsules}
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
                            onSortChange={(sort: string) => handleSortChange(sort as SortOption)}
                            totalCount={totalItems}
                            filteredCount={capsules.length}
                            producers={producers}
                            colors={colors}
                            materials={materials}
                            sizes={sizes}
                            states={states}
                            decorations={decorationList}
                            inscriptions={inscriptionList}
                            places={places}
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
                                            totalItems === 0 && canManageCapsules
                                                ? handleAddCapsule
                                                : () => {
                                                    setFilters({
                                                        search: '',
                                                        producers: [],
                                                        couleurs: [],
                                                        matieres: [],
                                                        tailles: [],
                                                        etats: [],
                                                        decorations: [],
                                                        inscriptions: [],
                                                        lieux: [],
                                                        minRating: 0,
                                                        muselet: null,
                                                        isFavorite: false,
                                                    });
                                                    dispatch(getCapsules({ page: 1 } as any));
                                                }
                                        }
                                    >
                                        {totalItems === 0 && canManageCapsules ? "Ajouter ma premiere capsule" : "Effacer les filtres"}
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
                                            canManage={canManageCapsules}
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
                                            canManage={canManageCapsules}
                                        />
                                    ))}
                                </div>
                                {renderPagination()}
                            </>
                        )}
                    </div>
                )}

                {activeTab === 'stats' && <StatsDashboard />}

                {activeTab === 'showcase' && (
                    <CapsuleShowcase capsules={favoriteCapsules} onView={handleViewCapsule} />
                )}
            </main>

            {/* Modals */}
            <CapsuleModal
                open={isModalOpen}
                onOpenChange={setIsModalOpen}
                capsule={editingCapsule}
                onSave={handleSaveCapsule}
                onDelete={handleDeleteCapsule}
                onCreateProducteur={handleCreateProducteur}
                onCreateLieu={handleCreateLieu}
                onCreateMatiere={handleCreateMatiere}
                onCreateTaille={handleCreateTaille}
                onCreateCouleur={handleCreateCouleur}
                onCreateDecoration={handleCreateDecoration}
                onCreateInscription={handleCreateInscription}
                producteurs={producteurs}
                couleurs={couleurs}
                matieres={matieres}
                tailles={tailles}
                decorations={decorations}
                inscriptions={inscriptions}
            />

            <CapsuleItemModal
                open={isItemModalOpen}
                onOpenChange={setIsItemModalOpen}
                capsules={capsules}
                etats={etats}
                selectedCapsuleId={selectedCapsuleIdForItem}
                item={editingCapsuleItem}
                onSave={handleSaveCapsuleItem}
                onDelete={handleDeleteCapsuleItem}
            />

            <CapsuleDetail
                capsule={viewingCapsule}
                open={isDetailOpen}
                onOpenChange={setIsDetailOpen}
                onEdit={handleEditCapsule}
                onToggleFavorite={handleToggleFavorite}
                onCreateCapsuleItem={handleCreateCapsuleItem}
                onEditCapsuleItem={handleEditCapsuleItem}
                canManage={canManageCapsules}
            />
        </div>
    );
}
