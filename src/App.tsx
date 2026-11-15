import { lazy, Suspense, useEffect, useState } from 'react';
import { Wine } from 'lucide-react';
import { Header } from './components/ui/header';
import { LoginPage } from './pages/login-page';
import { CapsuleCard } from './components/capsule/capsule-card';
import { CapsuleFilters } from './components/capsule/capsule-filters';
import { CapsuleModal } from './components/capsule/capsule-modal';
import { CapsuleItemModal } from './components/capsule/capsule-item-modal';
import { CapsuleDetail } from './components/capsule/capsule-detail';
import { CapsulePagination } from './components/capsule/capsule-pagination';
import { CapsuleShowcase } from './components/capsule/capsule-showcase';
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from './components/ui/empty';
import { Button } from './components/ui/button';
import { useAppDispatch, useAppSelector } from './store/hooks';
import { useCapsuleCollection } from './hooks/use-capsule-collection';
import { useReferentials } from './hooks/use-referentials';
import { canWrite, logout } from './store/slices/auth-slice';
import { couleurs, decorations, inscriptions, lieux, matieres, producteurs, tailles } from './store/slices/referentials';
import {
    createCapsule,
    deleteCapsule,
    getFavoriteCapsules,
    updateCapsule,
    uploadCapsuleImage,
} from './store/slices/capsule-slice';
import { createCapsuleItem, deleteCapsuleItem, updateCapsuleItem } from './store/slices/capsule-item-slice';
import { countActiveFilters } from './utils/capsule-query';
import { removeCapsuleItem, upsertCapsuleItem } from './utils/capsule-items';
import { notifySuccess, runAction } from './utils/run-action';
import type {
    APICapsule,
    AppTab,
    CapsuleFormValues,
    CapsuleItem,
    CapsuleItemPayload,
    CapsulePayload,
    LieuPayload,
    TaillePayload,
    ViewMode,
} from './utils/types';
import './App.css';

// recharts is only needed by the statistics tab: load it on demand to keep the main bundle small.
const StatsDashboard = lazy(() => import('./components/stats/stats-dashboard').then((module) => ({ default: module.StatsDashboard })));

export default function App() {
    const dispatch = useAppDispatch();
    const auth = useAppSelector((state) => state.auth);
    const favoriteCapsules = useAppSelector((state) => state.capsules.favoriteCapsules);

    const canManage = canWrite(auth);
    const referentials = useReferentials(auth.isAuthenticated);
    const collection = useCapsuleCollection(auth.isAuthenticated);

    const [activeTab, setActiveTab] = useState<AppTab>('collection');
    const [viewMode, setViewMode] = useState<ViewMode>('grid');

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCapsule, setEditingCapsule] = useState<APICapsule | null>(null);
    const [viewingCapsule, setViewingCapsule] = useState<APICapsule | null>(null);
    const [isDetailOpen, setIsDetailOpen] = useState(false);
    const [isItemModalOpen, setIsItemModalOpen] = useState(false);
    const [itemCapsule, setItemCapsule] = useState<APICapsule | null>(null);
    const [editingItem, setEditingItem] = useState<CapsuleItem | null>(null);

    useEffect(() => {
        if (!auth.isAuthenticated || activeTab !== 'showcase') return undefined;

        const request = dispatch(getFavoriteCapsules());
        return () => request.abort();
    }, [dispatch, auth.isAuthenticated, activeTab]);

    /** Reloads what may be displayed after a write. */
    const refreshAfterChange = () => {
        collection.reload();
        if (activeTab === 'showcase') {
            dispatch(getFavoriteCapsules());
        }
    };

    const findCapsule = (id: string): APICapsule | undefined => (
        [...collection.capsules, ...favoriteCapsules, viewingCapsule, editingCapsule]
            .find((capsule): capsule is APICapsule => capsule?.id === id)
    );

    // ------------------------------------------------------------------ capsules

    const handleAddCapsule = () => {
        if (!canManage) return;
        setEditingCapsule(null);
        setIsModalOpen(true);
    };

    const handleEditCapsule = (capsule: APICapsule) => {
        if (!canManage) return;
        setEditingCapsule(capsule);
        setIsModalOpen(true);
    };

    const handleViewCapsule = (capsule: APICapsule) => {
        setViewingCapsule(capsule);
        setIsDetailOpen(true);
    };

    const handleSaveCapsule = async (values: CapsuleFormValues) => {
        if (!canManage) return;

        const data: CapsulePayload = {
            producteur: values.producteur,
            lieu: values.lieu,
            matiere: values.matiere,
            taille: values.taille,
            couleurs: values.couleurs,
            decorations: values.decorations,
            inscriptions: values.inscriptions,
            muselet: values.muselet,
            isFavorite: values.isFavorite,
            ...(editingCapsule && values.removeImage ? { image: null } : {}),
        };

        const editing = editingCapsule;
        const saved = editing
            ? await runAction(() => dispatch(updateCapsule({ id: editing.id, data })).unwrap(), 'Modification impossible')
            : await runAction(() => dispatch(createCapsule(data)).unwrap(), 'Création impossible');
        if (!saved.ok) return;

        notifySuccess(
            editing ? 'Capsule modifiée' : 'Capsule créée',
            editing ? 'La capsule a bien été mise à jour.' : 'La capsule a bien été ajoutée à la collection.',
        );

        let capsule = saved.value;
        if (values.imageFile) {
            const file = values.imageFile;
            const uploaded = await runAction(
                () => dispatch(uploadCapsuleImage({ id: capsule.id, file })).unwrap(),
                'Image non envoyée',
            );
            if (uploaded.ok) {
                capsule = { ...capsule, image: uploaded.value.image };
                notifySuccess('Image envoyée', 'L\'image de la capsule a bien été mise à jour.');
            }
        }

        if (viewingCapsule?.id === capsule.id) {
            setViewingCapsule(capsule);
        }

        setIsModalOpen(false);
        refreshAfterChange();
    };

    const handleDeleteCapsule = async (capsuleId: string) => {
        if (!canManage) return;

        const result = await runAction(() => dispatch(deleteCapsule(capsuleId)).unwrap(), 'Suppression impossible');
        if (!result.ok) return;

        notifySuccess('Capsule supprimée', 'La capsule a été supprimée.');

        if (viewingCapsule?.id === capsuleId) {
            setViewingCapsule(null);
            setIsDetailOpen(false);
        }
        setEditingCapsule(null);
        setIsModalOpen(false);
        refreshAfterChange();
    };

    const handleToggleFavorite = async (capsuleId: string) => {
        if (!canManage) return;

        const capsule = findCapsule(capsuleId);
        if (!capsule) return;

        const result = await runAction(
            () => dispatch(updateCapsule({ id: capsuleId, data: { isFavorite: !capsule.isFavorite } })).unwrap(),
            'Action impossible',
        );
        if (!result.ok) return;

        const isFavorite = result.value.isFavorite;
        setViewingCapsule((current) => (current?.id === capsuleId ? { ...current, isFavorite } : current));
        setEditingCapsule((current) => (current?.id === capsuleId ? { ...current, isFavorite } : current));
        refreshAfterChange();
    };

    // -------------------------------------------------------------- referentials

    const createReferential = async <T,>(action: () => Promise<T>, successMessage: string): Promise<T | null> => {
        if (!canManage) return null;

        const result = await runAction(action, 'Action impossible');
        if (!result.ok) return null;

        notifySuccess('Succès', successMessage);
        return result.value;
    };

    const handleCreateProducteur = (nom: string) => (
        createReferential(() => dispatch(producteurs.create({ nom })).unwrap(), 'Producteur créé.')
    );

    const handleCreateLieu = async (payload: LieuPayload) => {
        const created = await createReferential(() => dispatch(lieux.create(payload)).unwrap(), 'Lieu créé.');
        if (created) {
            // Producteurs embed their lieux: reload them so the new lieu is offered next time.
            dispatch(producteurs.fetchAll());
        }
        return created;
    };

    const handleCreateMatiere = (nom: string) => (
        createReferential(() => dispatch(matieres.create({ nom })).unwrap(), 'Matière créée.')
    );

    const handleCreateTaille = (payload: TaillePayload) => (
        createReferential(() => dispatch(tailles.create(payload)).unwrap(), 'Taille créée.')
    );

    const handleCreateCouleur = (nom: string) => (
        createReferential(() => dispatch(couleurs.create({ nom })).unwrap(), 'Couleur créée.')
    );

    const handleCreateDecoration = (nom: string) => (
        createReferential(() => dispatch(decorations.create({ nom })).unwrap(), 'Décoration créée.')
    );

    const handleCreateInscription = (nom: string) => (
        createReferential(() => dispatch(inscriptions.create({ nom })).unwrap(), 'Inscription créée.')
    );

    // ------------------------------------------------------------ capsule items

    const handleCreateCapsuleItem = (capsule: APICapsule) => {
        if (!canManage) return;
        setItemCapsule(capsule);
        setEditingItem(null);
        setIsItemModalOpen(true);
    };

    const handleEditCapsuleItem = (capsule: APICapsule, item: CapsuleItem) => {
        if (!canManage) return;
        setItemCapsule(capsule);
        setEditingItem(item);
        setIsItemModalOpen(true);
    };

    const closeItemModal = () => {
        setIsItemModalOpen(false);
        setEditingItem(null);
    };

    const handleSaveCapsuleItem = async (payload: CapsuleItemPayload, itemId?: string) => {
        if (!canManage) return;

        const result = itemId
            ? await runAction(() => dispatch(updateCapsuleItem({ id: itemId, data: payload })).unwrap(), 'Modification impossible')
            : await runAction(() => dispatch(createCapsuleItem(payload)).unwrap(), 'Création impossible');
        if (!result.ok) return;

        notifySuccess(itemId ? 'Capsule modifiée' : 'Capsule ajoutée', itemId ? 'La capsule a bien été mise à jour.' : 'La capsule a bien été ajoutée.');

        const capsuleId = itemCapsule?.id;
        setViewingCapsule((current) => (current && current.id === capsuleId ? upsertCapsuleItem(current, result.value) : current));
        closeItemModal();
        refreshAfterChange();
    };

    const handleDeleteCapsuleItem = async (itemId: string) => {
        if (!canManage) return;

        const result = await runAction(() => dispatch(deleteCapsuleItem(itemId)).unwrap(), 'Suppression impossible');
        if (!result.ok) return;

        notifySuccess('Capsule supprimée', 'La capsule a été supprimée.');

        setViewingCapsule((current) => (current ? removeCapsuleItem(current, itemId) : current));
        closeItemModal();
        refreshAfterChange();
    };

    // ------------------------------------------------------------------ session

    const handleLogout = () => {
        dispatch(logout());
        setIsModalOpen(false);
        setIsDetailOpen(false);
        setIsItemModalOpen(false);
        setEditingCapsule(null);
        setViewingCapsule(null);
        setEditingItem(null);
        setItemCapsule(null);
    };

    if (!auth.isAuthenticated) {
        return <LoginPage />;
    }

    const hasActiveFilters = countActiveFilters(collection.filters) > 0;
    const { capsules } = collection;

    const renderCollection = () => {
        if (collection.isFetching && capsules.length === 0) {
            return (
                <div className="flex items-center justify-center py-12">
                    <div className="text-muted-foreground">Chargement...</div>
                </div>
            );
        }

        if (collection.isError) {
            return (
                <Empty className="min-h-[40vh] border border-border">
                    <EmptyHeader>
                        <EmptyTitle>Chargement impossible</EmptyTitle>
                        <EmptyDescription>{collection.errorMessage}</EmptyDescription>
                    </EmptyHeader>
                    <EmptyContent>
                        <Button onClick={collection.reload}>Réessayer</Button>
                    </EmptyContent>
                </Empty>
            );
        }

        if (capsules.length === 0) {
            const canAddFirst = !hasActiveFilters && canManage;

            return (
                <Empty className="min-h-[40vh] border border-border">
                    <EmptyHeader>
                        <EmptyMedia variant="icon">
                            <Wine className="h-6 w-6" />
                        </EmptyMedia>
                        <EmptyTitle>Aucune capsule trouvee</EmptyTitle>
                        <EmptyDescription>
                            {hasActiveFilters
                                ? 'Essayez de modifier vos filtres pour voir plus de resultats'
                                : 'Commencez votre collection en ajoutant votre premiere capsule'}
                        </EmptyDescription>
                    </EmptyHeader>
                    {(hasActiveFilters || canAddFirst) && (
                        <EmptyContent>
                            <Button onClick={hasActiveFilters ? collection.resetFilters : handleAddCapsule}>
                                {hasActiveFilters ? 'Effacer les filtres' : 'Ajouter ma premiere capsule'}
                            </Button>
                        </EmptyContent>
                    )}
                </Empty>
            );
        }

        return (
            <>
                <div className={viewMode === 'grid' ? 'grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' : 'space-y-3'}>
                    {capsules.map((capsule) => (
                        <CapsuleCard
                            key={capsule.id}
                            capsule={capsule}
                            onEdit={handleEditCapsule}
                            onView={handleViewCapsule}
                            onToggleFavorite={handleToggleFavorite}
                            viewMode={viewMode === 'list' ? 'list' : 'grid'}
                            canManage={canManage}
                        />
                    ))}
                </div>
                <CapsulePagination
                    currentPage={collection.currentPage}
                    lastPage={collection.lastPage}
                    hasPreviousPage={collection.hasPreviousPage}
                    hasNextPage={collection.hasNextPage}
                    onPageChange={collection.setPage}
                />
            </>
        );
    };

    return (
        <div className="min-h-screen bg-background">
            <Header
                onAddCapsule={handleAddCapsule}
                activeTab={activeTab}
                onTabChange={setActiveTab}
                user={auth.user}
                onLogout={handleLogout}
                canAddCapsule={canManage}
            />

            <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
                {activeTab === 'collection' && (
                    <div className="space-y-6">
                        <CapsuleFilters
                            filters={collection.filters}
                            onFiltersChange={collection.setFilters}
                            viewMode={viewMode}
                            onViewModeChange={setViewMode}
                            sortBy={collection.sortBy}
                            onSortChange={collection.setSortBy}
                            totalCount={collection.totalItems}
                            filteredCount={capsules.length}
                            {...referentials.filterOptions}
                        />
                        {renderCollection()}
                    </div>
                )}

                {activeTab === 'stats' && (
                    <Suspense fallback={<div className="py-12 text-center text-muted-foreground">Chargement...</div>}>
                        <StatsDashboard />
                    </Suspense>
                )}

                {activeTab === 'showcase' && (
                    <CapsuleShowcase capsules={favoriteCapsules} onView={handleViewCapsule} />
                )}
            </main>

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
                producteurs={referentials.producteurs}
                couleurs={referentials.couleurs}
                matieres={referentials.matieres}
                tailles={referentials.tailles}
                decorations={referentials.decorations}
                inscriptions={referentials.inscriptions}
            />

            <CapsuleItemModal
                open={isItemModalOpen}
                onOpenChange={(open) => (open ? setIsItemModalOpen(true) : closeItemModal())}
                capsule={itemCapsule}
                etats={referentials.etats}
                item={editingItem}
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
                canManage={canManage}
            />
        </div>
    );
}
