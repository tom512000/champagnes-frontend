// ----------------------------------------------------------------- API resources

/** JSON-LD identifier of a resource, e.g. "/api/producteurs/0195..." */
export type Iri = string;

export interface ApiResource {
    '@id': Iri;
    '@type'?: string;
    /** UUID v7 */
    id: string;
}

export interface Couleur extends ApiResource {
    nom: string;
    codeHex?: string | null;
}

export interface Decoration extends ApiResource {
    nom: string;
}

export interface Inscription extends ApiResource {
    nom: string;
}

export interface Matiere extends ApiResource {
    nom: string;
}

export interface Lieu extends ApiResource {
    nom: string;
    pays: string;
    region?: string | null;
}

export interface Producteur extends ApiResource {
    nom: string;
    lieux?: Lieu[];
}

export interface Taille extends ApiResource {
    libelle: string;
    diametreMm?: number | null;
    diametreCm?: number | null;
}

export interface Etat extends ApiResource {
    libelle: string;
    note: number;
    description?: string | null;
}

export interface CapsuleItem extends ApiResource {
    /** Embedded on reads; an IRI may be returned by older API versions on writes. */
    etat: Etat;
    /** Decimal sent as a string by the API, e.g. "12.50". */
    prixEstime?: string | null;
    commentaire?: string | null;
}

export interface APICapsule extends ApiResource {
    producteur: Producteur;
    lieu: Lieu;
    matiere?: Matiere | null;
    taille?: Taille | null;
    couleurs: Couleur[];
    decorations: Decoration[];
    inscriptions: Inscription[];
    capsuleItems: CapsuleItem[];
    image?: string | null;
    muselet: boolean;
    isFavorite: boolean;
}

export interface PartialCollectionView {
    '@id': string;
    '@type'?: string;
    first?: string;
    last?: string;
    next?: string;
    previous?: string;
}

export interface HydraCollection<T> {
    member: T[];
    totalItems?: number;
    view?: PartialCollectionView;
}

export interface StatsItem {
    name: string;
    value: number;
}

export interface Statistics {
    nbCapsules: number;
    nbTotalItems: number;
    totalEstimee: number;
    avgNote: number;
    nbFavoris: number;
    nbMuselet: number;
    repartitionNote: StatsItem[];
    topProducteurs: StatsItem[];
    topInscriptions: StatsItem[];
    topCouleurs: StatsItem[];
    repartitionLieu: StatsItem[];
}

// ----------------------------------------------------------------- payloads

export interface CapsulePayload {
    producteur: Iri;
    lieu: Iri;
    matiere: Iri | null;
    taille: Iri | null;
    couleurs: Iri[];
    decorations: Iri[];
    inscriptions: Iri[];
    muselet: boolean;
    isFavorite: boolean;
    image?: string | null;
}

/** Values produced by the capsule form: the payload plus the image to upload. */
export interface CapsuleFormValues extends CapsulePayload {
    imageFile: File | null;
    removeImage: boolean;
}

export interface CapsuleItemPayload {
    capsule?: Iri;
    etat: Iri;
    prixEstime: string | null;
}

export interface LieuPayload {
    nom: string;
    pays: string;
    region?: string;
    producteurs?: Iri[];
}

export interface TaillePayload {
    libelle: string;
    diametreMm: number;
    diametreCm?: number;
}

export interface NamePayload {
    nom: string;
}

// ----------------------------------------------------------------- auth

export type UserRole = 'admin' | 'guest' | 'user';

export interface AuthUser {
    id?: string;
    email: string;
    name?: string;
    role: UserRole;
}

// ----------------------------------------------------------------- UI state

export type ViewMode = 'grid' | 'list' | 'showcase';
export type SortOption = 'producer' | 'lieu' | 'count' | 'createdat';
export type AppTab = 'collection' | 'stats' | 'showcase';

export interface FilterState {
    search: string;
    producers: string[];
    couleurs: string[];
    matieres: string[];
    tailles: string[];
    etats: string[];
    decorations: string[];
    inscriptions: string[];
    lieux: string[];
    minRating: number;
    muselet: boolean | null;
    isFavorite: boolean;
}

export interface CapsuleQueryParams {
    page?: number;
    orderBy?: SortOption;
    search?: string;
    producers?: string[];
    couleurs?: string[];
    matieres?: string[];
    tailles?: string[];
    etats?: string[];
    decorations?: string[];
    inscriptions?: string[];
    lieux?: string[];
    minRating?: number;
    muselet?: boolean | null;
    isFavorite?: boolean;
}
