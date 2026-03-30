export interface Capsule {
    id: string;
    name: string;
    producer: string;
    year?: number;
    color: string;
    secondaryColor?: string;
    pattern?: 'solid' | 'striped' | 'dotted' | 'checkered' | 'gradient';
    rarity: 'common' | 'uncommon' | 'rare' | 'very-rare' | 'legendary';
    rating: number;
    notes?: string;
    imageUrl?: string;
    acquired?: string;
    estimatedValue?: number;
    condition: 'mint' | 'excellent' | 'good' | 'fair' | 'poor';
    tags: string[];
    isFavorite: boolean;
    createdAt: string;
    updatedAt: string;
}

export type ViewMode = 'grid' | 'list' | 'showcase';
export type SortOption = 'producer' | 'lieu' | 'count' | 'createdat';
export type SortDirection = 'asc' | 'desc';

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

export const RARITY_CONFIG = {
    'common': { label: 'Commune', color: 'bg-zinc-200 text-zinc-700', emoji: '' },
    'uncommon': { label: 'Peu Commune', color: 'bg-emerald-100 text-emerald-700', emoji: '' },
    'rare': { label: 'Rare', color: 'bg-sky-100 text-sky-700', emoji: '' },
    'very-rare': { label: 'Tres Rare', color: 'bg-amber-100 text-amber-700', emoji: '' },
    'legendary': { label: 'Legendaire', color: 'bg-gradient-to-r from-amber-200 to-yellow-300 text-amber-900', emoji: '' },
} as const;

export const CONDITION_CONFIG = {
    'mint': { label: 'Parfait', color: 'text-emerald-600' },
    'excellent': { label: 'Excellent', color: 'text-green-600' },
    'good': { label: 'Bon', color: 'text-sky-600' },
    'fair': { label: 'Correct', color: 'text-amber-600' },
    'poor': { label: 'Mauvais', color: 'text-red-600' },
} as const;

// API Domain Types
export interface Couleur {
    '@id': string;
    '@type': string;
    id: number;
    nom: string;
}

export interface Producteur {
    '@id': string;
    '@type': string;
    id: number;
    nom: string;
}

export interface Lieu {
    '@id': string;
    '@type': string;
    id: number;
    nom: string;
    pays: string;
}

export interface Matiere {
    '@id': string;
    '@type': string;
    id: number;
    nom: string;
}

export interface Taille {
    '@id': string;
    '@type': string;
    id: number;
    libelle: string;
    diametreMm: number;
}

export interface Etat {
    '@id': string;
    '@type': string;
    id: number;
    libelle: string;
    note: number;
    description: string;
}

export interface CapsuleItem {
    '@id': string;
    '@type': string;
    id: number;
    etat: Etat;
    prixEstime: string;
}

export interface Decoration {
    '@id': string;
    '@type': string;
    id: number;
    nom: string;
}

export interface Inscription {
    '@id': string;
    '@type': string;
    id: number;
    nom: string;
}

export interface APICapsule {
    '@id': string;
    '@type': string;
    id: number;
    producteur: Producteur;
    couleurs: Couleur[];
    image: string;
    lieu: Lieu;
    matiere: Matiere;
    taille: Taille;
    capsuleItems: CapsuleItem[];
    decorations: Decoration[];
    inscriptions: Inscription[];
    muselet: boolean;
    isFavorite: boolean;
}

// API Response Types
export interface PartialCollectionView {
    '@id': string;
    '@type': string;
    first: string;
    last: string;
    next?: string;
    previous?: string;
}

export interface CapsuleResponse {
    '@context': string;
    '@id': string;
    '@type': string;
    totalItems: number;
    member: Capsule[];
    view: PartialCollectionView;
}

export interface PaginationState {
    page: number;
    totalItems: number;
    lastPage: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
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
