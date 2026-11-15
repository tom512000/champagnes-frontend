import { useEffect, useState } from 'react';
import { Search, SlidersHorizontal, Grid3X3, List, X, Heart } from 'lucide-react';
import type { FilterState, SortOption, ViewMode } from '../../utils/types';
import { countActiveFilters, createDefaultFilters } from '../../utils/capsule-query';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '../ui/select';
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '../ui/sheet';
import { Checkbox } from '../ui/checkbox';
import { Label } from '../ui/label';
import { Slider } from '../ui/slider';
import { Switch } from '../ui/switch';

export const SEARCH_DEBOUNCE_MS = 300;

interface CapsuleFiltersProps {
    filters: FilterState;
    onFiltersChange: (filters: FilterState) => void;
    viewMode: ViewMode;
    onViewModeChange: (mode: ViewMode) => void;
    sortBy: SortOption;
    onSortChange: (sort: SortOption) => void;
    totalCount: number;
    filteredCount: number;
    producers: string[];
    colors: string[];
    materials: string[];
    sizes: string[];
    states: string[];
    decorations: string[];
    inscriptions: string[];
    places: string[];
}

export function CapsuleFilters({
    filters,
    onFiltersChange,
    viewMode,
    onViewModeChange,
    sortBy,
    onSortChange,
    totalCount,
    filteredCount,
    producers,
    colors,
    materials,
    sizes,
    states,
    decorations,
    inscriptions,
    places,
}: CapsuleFiltersProps) {
    // The search field is debounced: the collection is reloaded once the user stops typing
    // instead of on every keystroke.
    const [searchInput, setSearchInput] = useState(filters.search);

    useEffect(() => {
        setSearchInput(filters.search);
    }, [filters.search]);

    useEffect(() => {
        if (searchInput === filters.search) return undefined;

        const timer = window.setTimeout(() => {
            onFiltersChange({ ...filters, search: searchInput });
        }, SEARCH_DEBOUNCE_MS);

        return () => window.clearTimeout(timer);
    }, [searchInput, filters, onFiltersChange]);

    const clearSearch = () => {
        setSearchInput('');
        onFiltersChange({ ...filters, search: '' });
    };

    const toggleArrayValue = (arr: string[], value: string): string[] => (
        arr.includes(value) ? arr.filter((item) => item !== value) : [...arr, value]
    );

    const activeFiltersCount = countActiveFilters(filters);

    const clearFilters = () => {
        setSearchInput('');
        onFiltersChange(createDefaultFilters());
    };

    return (
        <div className="space-y-4">
            {/* Search and controls bar */}
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                {/* Search */}
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        placeholder="Rechercher une capsule..."
                        value={searchInput}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchInput(e.target.value)}
                        aria-label="Rechercher une capsule"
                        className="bg-card pl-10"
                    />
                    {searchInput && (
                        <button
                            type="button"
                            aria-label="Effacer la recherche"
                            onClick={clearSearch}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    )}
                </div>

                {/* Controls */}
                <div className="flex items-center gap-2">
                    {/* Sort */}
                    <Select value={sortBy} onValueChange={(value) => onSortChange(value as SortOption)}>
                        <SelectTrigger className="w-[140px] bg-card sm:w-[180px]">
                            <SelectValue placeholder="Trier par" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem className="font-light font-poppins" value="producer">Producteur</SelectItem>
                            <SelectItem className="font-light font-poppins" value="lieu">Lieu</SelectItem>
                            <SelectItem className="font-light font-poppins" value="count">Nombre de capsules</SelectItem>
                            <SelectItem className="font-light font-poppins" value="createdat">Date d'ajout</SelectItem>
                        </SelectContent>
                    </Select>

                    {/* View mode toggle */}
                    <div className="hidden items-center rounded-lg border border-border bg-card p-1 sm:flex">
                        <button
                            onClick={() => onViewModeChange('grid')}
                            aria-label="Affichage en grille"
                            aria-pressed={viewMode === 'grid'}
                            className={`rounded-md p-2 transition-colors ${viewMode === 'grid' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                        >
                            <Grid3X3 className="h-4 w-4" />
                        </button>
                        <button
                            onClick={() => onViewModeChange('list')}
                            aria-label="Affichage en liste"
                            aria-pressed={viewMode === 'list'}
                            className={`rounded-md p-2 transition-colors ${viewMode === 'list' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                        >
                            <List className="h-4 w-4" />
                        </button>
                    </div>

                    {/* Favorites toggle */}
                    <Button
                        variant={filters.isFavorite ? 'default' : 'outline'}
                        size="icon"
                        onClick={() => onFiltersChange({ ...filters, isFavorite: !filters.isFavorite })}
                        aria-label="Afficher uniquement les favoris"
                        aria-pressed={filters.isFavorite}
                        className="shrink-0"
                    >
                        <Heart className={`h-4 w-4 ${filters.isFavorite ? 'fill-current' : ''}`} />
                    </Button>

                    {/* Filters sheet */}
                    <Sheet>
                        <SheetTrigger asChild>
                            <Button variant="outline" className="relative gap-2 bg-card">
                                <SlidersHorizontal className="h-4 w-4" />
                                <span className="hidden sm:inline">Filtres</span>
                                {activeFiltersCount > 0 && (
                                    <Badge className="absolute -right-2 -top-2 h-5 w-5 rounded-full p-0 text-xs">
                                        {activeFiltersCount}
                                    </Badge>
                                )}
                            </Button>
                        </SheetTrigger>
                        <SheetContent showClose={false} className="w-full overflow-y-auto sm:max-w-md">
                            <SheetHeader>
                                <SheetTitle className="font-serif">Filtres avances</SheetTitle>
                            </SheetHeader>

                            <div className="m-4 space-y-8">
                                {/* Favorites */}
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="favorites" className="font-normal font-poppins text-sm text-muted-foreground">
                                        Favoris uniquement
                                    </Label>
                                    <Switch
                                        id="favorites"
                                        checked={filters.isFavorite}
                                        onCheckedChange={(checked: boolean) =>
                                            onFiltersChange({ ...filters, isFavorite: checked })
                                        }
                                    />
                                </div>

                                {/* Muselet */}
                                <div className="space-y-3">
                                    <Label className="font-normal font-poppins text-sm text-muted-foreground">Muselet</Label>
                                    <Select
                                        value={
                                            filters.muselet === null
                                                ? 'all'
                                                : filters.muselet
                                                    ? 'yes'
                                                    : 'no'
                                        }
                                        onValueChange={(value) =>
                                            onFiltersChange({
                                                ...filters,
                                                muselet: value === 'all' ? null : value === 'yes',
                                            })
                                        }
                                    >
                                        <SelectTrigger className="bg-card">
                                            <SelectValue placeholder="Tous" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem className="font-poppins text-sm" value="all">Tous</SelectItem>
                                            <SelectItem className="font-poppins text-sm" value="yes">Avec muselet</SelectItem>
                                            <SelectItem className="font-poppins text-sm" value="no">Sans muselet</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                {/* Minimum Rating */}
                                <div className="space-y-3">
                                    <Label className="font-normal font-poppins text-sm text-muted-foreground">Note minimum : {filters.minRating} etoiles</Label>
                                    <Slider
                                        value={[filters.minRating]}
                                        onValueChange={([value]: number[]) =>
                                            onFiltersChange({ ...filters, minRating: value })
                                        }
                                        max={5}
                                        step={1}
                                    />
                                </div>

                                {/* Producers */}
                                <div className="space-y-3">
                                    <Label className="font-normal font-poppins text-sm text-muted-foreground">Producteurs</Label>
                                    <div className="max-h-40 space-y-2 overflow-y-auto rounded-lg border border-border p-3">
                                        {producers.map((producer) => (
                                            <div key={producer} className="flex items-center gap-2">
                                                <Checkbox
                                                    id={`producer-${producer}`}
                                                    checked={filters.producers.includes(producer)}
                                                    onCheckedChange={(checked: boolean) => {
                                                        const newProducers = checked
                                                            ? [...filters.producers, producer]
                                                            : filters.producers.filter((p: string) => p !== producer);
                                                        onFiltersChange({ ...filters, producers: newProducers });
                                                    }}
                                                />
                                                <Label
                                                    htmlFor={`producer-${producer}`}
                                                    className="text-sm text-muted-foreground font-light font-poppins"
                                                >
                                                    {producer}
                                                </Label>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Couleurs */}
                                <div className="space-y-3">
                                    <Label className="font-normal font-poppins text-sm text-muted-foreground">Couleurs</Label>
                                    <div className="max-h-40 space-y-2 overflow-y-auto rounded-lg border border-border p-3">
                                        {colors.map((color) => (
                                            <div key={color} className="flex items-center gap-2">
                                                <Checkbox
                                                    id={`color-${color}`}
                                                    checked={filters.couleurs.includes(color)}
                                                    onCheckedChange={(checked: boolean) => {
                                                        if (checked) {
                                                            onFiltersChange({ ...filters, couleurs: toggleArrayValue(filters.couleurs, color) });
                                                        } else {
                                                            onFiltersChange({ ...filters, couleurs: filters.couleurs.filter((c: string) => c !== color) });
                                                        }
                                                    }}
                                                />
                                                <Label htmlFor={`color-${color}`} className="text-sm text-muted-foreground font-light font-poppins">
                                                    {color}
                                                </Label>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Matieres */}
                                <div className="space-y-3">
                                    <Label className="font-normal font-poppins text-sm text-muted-foreground">Matieres</Label>
                                    <div className="max-h-40 space-y-2 overflow-y-auto rounded-lg border border-border p-3">
                                        {materials.map((material) => (
                                            <div key={material} className="flex items-center gap-2">
                                                <Checkbox
                                                    id={`material-${material}`}
                                                    checked={filters.matieres.includes(material)}
                                                    onCheckedChange={(checked: boolean) => {
                                                        if (checked) {
                                                            onFiltersChange({ ...filters, matieres: toggleArrayValue(filters.matieres, material) });
                                                        } else {
                                                            onFiltersChange({ ...filters, matieres: filters.matieres.filter((m: string) => m !== material) });
                                                        }
                                                    }}
                                                />
                                                <Label htmlFor={`material-${material}`} className="text-sm text-muted-foreground font-light font-poppins">
                                                    {material}
                                                </Label>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Tailles */}
                                <div className="space-y-3">
                                    <Label className="font-normal font-poppins text-sm text-muted-foreground">Tailles</Label>
                                    <div className="max-h-40 space-y-2 overflow-y-auto rounded-lg border border-border p-3">
                                        {sizes.map((size) => (
                                            <div key={size} className="flex items-center gap-2">
                                                <Checkbox
                                                    id={`size-${size}`}
                                                    checked={filters.tailles.includes(size)}
                                                    onCheckedChange={(checked: boolean) => {
                                                        if (checked) {
                                                            onFiltersChange({ ...filters, tailles: toggleArrayValue(filters.tailles, size) });
                                                        } else {
                                                            onFiltersChange({ ...filters, tailles: filters.tailles.filter((t: string) => t !== size) });
                                                        }
                                                    }}
                                                />
                                                <Label htmlFor={`size-${size}`} className="text-sm text-muted-foreground font-light font-poppins">
                                                    {size}
                                                </Label>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Etats */}
                                <div className="space-y-3">
                                    <Label className="font-normal font-poppins text-sm text-muted-foreground">Etats</Label>
                                    <div className="max-h-40 space-y-2 overflow-y-auto rounded-lg border border-border p-3">
                                        {states.map((state) => (
                                            <div key={state} className="flex items-center gap-2">
                                                <Checkbox
                                                    id={`state-${state}`}
                                                    checked={filters.etats.includes(state)}
                                                    onCheckedChange={(checked: boolean) => {
                                                        if (checked) {
                                                            onFiltersChange({ ...filters, etats: toggleArrayValue(filters.etats, state) });
                                                        } else {
                                                            onFiltersChange({ ...filters, etats: filters.etats.filter((e: string) => e !== state) });
                                                        }
                                                    }}
                                                />
                                                <Label htmlFor={`state-${state}`} className="text-sm text-muted-foreground font-light font-poppins">
                                                    {state}
                                                </Label>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Decorations */}
                                <div className="space-y-3">
                                    <Label className="font-normal font-poppins text-sm text-muted-foreground">Décorations</Label>
                                    <div className="max-h-40 space-y-2 overflow-y-auto rounded-lg border border-border p-3">
                                        {decorations.map((decoration) => (
                                            <div key={decoration} className="flex items-center gap-2">
                                                <Checkbox
                                                    id={`decoration-${decoration}`}
                                                    checked={filters.decorations.includes(decoration)}
                                                    onCheckedChange={(checked: boolean) => {
                                                        if (checked) {
                                                            onFiltersChange({ ...filters, decorations: toggleArrayValue(filters.decorations, decoration) });
                                                        } else {
                                                            onFiltersChange({ ...filters, decorations: filters.decorations.filter((d: string) => d !== decoration) });
                                                        }
                                                    }}
                                                />
                                                <Label htmlFor={`decoration-${decoration}`} className="text-sm text-muted-foreground font-light font-poppins">
                                                    {decoration}
                                                </Label>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Inscriptions */}
                                <div className="space-y-3">
                                    <Label className="font-normal font-poppins text-sm text-muted-foreground">Inscriptions</Label>
                                    <div className="max-h-40 space-y-2 overflow-y-auto rounded-lg border border-border p-3">
                                        {inscriptions.map((inscription) => (
                                            <div key={inscription} className="flex items-center gap-2">
                                                <Checkbox
                                                    id={`inscription-${inscription}`}
                                                    checked={filters.inscriptions.includes(inscription)}
                                                    onCheckedChange={(checked: boolean) => {
                                                        if (checked) {
                                                            onFiltersChange({ ...filters, inscriptions: toggleArrayValue(filters.inscriptions, inscription) });
                                                        } else {
                                                            onFiltersChange({ ...filters, inscriptions: filters.inscriptions.filter((i: string) => i !== inscription) });
                                                        }
                                                    }}
                                                />
                                                <Label htmlFor={`inscription-${inscription}`} className="text-sm text-muted-foreground font-light font-poppins">
                                                    {inscription}
                                                </Label>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Lieux */}
                                <div className="space-y-3">
                                    <Label className="font-normal font-poppins text-sm text-muted-foreground">Lieux</Label>
                                    <div className="max-h-40 space-y-2 overflow-y-auto rounded-lg border border-border p-3">
                                        {places.map((place) => (
                                            <div key={place} className="flex items-center gap-2">
                                                <Checkbox
                                                    id={`place-${place}`}
                                                    checked={filters.lieux.includes(place)}
                                                    onCheckedChange={(checked: boolean) => {
                                                        if (checked) {
                                                            onFiltersChange({ ...filters, lieux: toggleArrayValue(filters.lieux, place) });
                                                        } else {
                                                            onFiltersChange({ ...filters, lieux: filters.lieux.filter((l: string) => l !== place) });
                                                        }
                                                    }}
                                                />
                                                <Label htmlFor={`place-${place}`} className="text-sm text-muted-foreground font-light font-poppins">
                                                    {place}
                                                </Label>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Clear filters */}
                                {activeFiltersCount > 0 && (
                                    <Button
                                        variant="outline"
                                        className="w-full"
                                        onClick={clearFilters}
                                    >
                                        Effacer tous les filtres
                                    </Button>
                                )}
                            </div>
                        </SheetContent>
                    </Sheet>
                </div>
            </div>

            {/* Results count and active filters */}
            <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm text-muted-foreground">
                    {filteredCount} sur {totalCount} capsule{totalCount > 1 ? 's' : ''}
                </span>

                {filters.search && (
                    <Badge variant="secondary" className="gap-1">
                        Recherche : {filters.search}
                        <button onClick={() => onFiltersChange({ ...filters, search: '' })}>
                            <X className="h-3 w-3" />
                        </button>
                    </Badge>
                )}
                {filters.isFavorite && (
                    <Badge variant="secondary" className="gap-1">
                        Favoris
                        <button onClick={() => onFiltersChange({ ...filters, isFavorite: false })}>
                            <X className="h-3 w-3" />
                        </button>
                    </Badge>
                )}
                {filters.minRating > 0 && (
                    <Badge variant="secondary" className="gap-1">
                        {filters.minRating}+ étoiles
                        <button onClick={() => onFiltersChange({ ...filters, minRating: 0 })}>
                            <X className="h-3 w-3" />
                        </button>
                    </Badge>
                )}
                {filters.producers.map((producer: string) => (
                    <Badge key={producer} variant="secondary" className="gap-1">
                        {producer}
                        <button
                            onClick={() =>
                                onFiltersChange({
                                    ...filters,
                                    producers: filters.producers.filter((p: string) => p !== producer),
                                })
                            }
                        >
                            <X className="h-3 w-3" />
                        </button>
                    </Badge>
                ))}
                {filters.couleurs.map((couleur: string) => (
                    <Badge key={couleur} variant="secondary" className="gap-1">
                        Couleur : {couleur}
                        <button
                            onClick={() =>
                                onFiltersChange({
                                    ...filters,
                                    couleurs: filters.couleurs.filter((c: string) => c !== couleur),
                                })
                            }
                        >
                            <X className="h-3 w-3" />
                        </button>
                    </Badge>
                ))}
                {filters.matieres.map((matiere: string) => (
                    <Badge key={matiere} variant="secondary" className="gap-1">
                        Matière : {matiere}
                        <button onClick={() => onFiltersChange({ ...filters, matieres: filters.matieres.filter((m: string) => m !== matiere) })}>
                            <X className="h-3 w-3" />
                        </button>
                    </Badge>
                ))}
                {filters.tailles.map((taille: string) => (
                    <Badge key={taille} variant="secondary" className="gap-1">
                        Taille : {taille}
                        <button onClick={() => onFiltersChange({ ...filters, tailles: filters.tailles.filter((t: string) => t !== taille) })}>
                            <X className="h-3 w-3" />
                        </button>
                    </Badge>
                ))}
                {filters.etats.map((etat: string) => (
                    <Badge key={etat} variant="secondary" className="gap-1">
                        État : {etat}
                        <button onClick={() => onFiltersChange({ ...filters, etats: filters.etats.filter((e: string) => e !== etat) })}>
                            <X className="h-3 w-3" />
                        </button>
                    </Badge>
                ))}
                {filters.decorations.map((decoration: string) => (
                    <Badge key={decoration} variant="secondary" className="gap-1">
                        Décoration : {decoration}
                        <button onClick={() => onFiltersChange({ ...filters, decorations: filters.decorations.filter((d: string) => d !== decoration) })}>
                            <X className="h-3 w-3" />
                        </button>
                    </Badge>
                ))}
                {filters.inscriptions.map((inscription: string) => (
                    <Badge key={inscription} variant="secondary" className="gap-1">
                        Inscription : {inscription}
                        <button onClick={() => onFiltersChange({ ...filters, inscriptions: filters.inscriptions.filter((i: string) => i !== inscription) })}>
                            <X className="h-3 w-3" />
                        </button>
                    </Badge>
                ))}
                {filters.lieux.map((lieu: string) => (
                    <Badge key={lieu} variant="secondary" className="gap-1">
                        Lieu : {lieu}
                        <button onClick={() => onFiltersChange({ ...filters, lieux: filters.lieux.filter((l: string) => l !== lieu) })}>
                            <X className="h-3 w-3" />
                        </button>
                    </Badge>
                ))}
                {filters.muselet !== null && (
                    <Badge variant="secondary" className="gap-1">
                        {filters.muselet ? 'Avec muselet' : 'Sans muselet'}
                        <button onClick={() => onFiltersChange({ ...filters, muselet: null })}>
                            <X className="h-3 w-3" />
                        </button>
                    </Badge>
                )}
            </div>
        </div>
    );
}
