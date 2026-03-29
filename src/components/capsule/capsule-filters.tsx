import { Search, SlidersHorizontal, Grid3X3, List, X, Heart } from 'lucide-react';
import { FilterState, RARITY_CONFIG, CONDITION_CONFIG, ViewMode } from '../../utils/types';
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

interface CapsuleFiltersProps {
    filters: FilterState;
    onFiltersChange: (filters: FilterState) => void;
    viewMode: ViewMode;
    onViewModeChange: (mode: ViewMode) => void;
    sortBy: string;
    onSortChange: (sort: string) => void;
    totalCount: number;
    filteredCount: number;
    producers: string[];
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
}: CapsuleFiltersProps) {
    const activeFiltersCount = [
        filters.search,
        filters.producers.length > 0,
        filters.rarities.length > 0,
        filters.minRating > 0,
        filters.conditions.length > 0,
        filters.favoritesOnly,
    ].filter(Boolean).length;

    const clearFilters = () => {
        onFiltersChange({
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
    };

    return (
        <div className="space-y-4">
            {/* Search and controls bar */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
                {/* Search */}
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        placeholder="Rechercher une capsule..."
                        value={filters.search}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => onFiltersChange({ ...filters, search: e.target.value })}
                        className="bg-card pl-10"
                    />
                    {filters.search && (
                        <button
                            onClick={() => onFiltersChange({ ...filters, search: '' })}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    )}
                </div>

                {/* Controls */}
                <div className="flex items-center gap-2">
                    {/* Favorites toggle */}
                    <Button
                        variant={filters.favoritesOnly ? 'default' : 'outline'}
                        size="icon"
                        onClick={() => onFiltersChange({ ...filters, favoritesOnly: !filters.favoritesOnly })}
                        className="shrink-0"
                    >
                        <Heart className={`h-4 w-4 ${filters.favoritesOnly ? 'fill-current' : ''}`} />
                    </Button>

                    {/* Sort */}
                    <Select value={sortBy} onValueChange={onSortChange}>
                        <SelectTrigger className="w-[140px] bg-card sm:w-[180px]">
                            <SelectValue placeholder="Trier par" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="name">Nom</SelectItem>
                            <SelectItem value="producer">Producteur</SelectItem>
                            <SelectItem value="year">Annee</SelectItem>
                            <SelectItem value="rating">Note</SelectItem>
                            <SelectItem value="rarity">Rarete</SelectItem>
                            <SelectItem value="acquired">Date acquisition</SelectItem>
                            <SelectItem value="value">Valeur</SelectItem>
                        </SelectContent>
                    </Select>

                    {/* View mode toggle */}
                    <div className="hidden items-center rounded-lg border border-border bg-card p-1 sm:flex">
                        <button
                            onClick={() => onViewModeChange('grid')}
                            className={`rounded-md p-2 transition-colors ${viewMode === 'grid' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
                                }`}
                        >
                            <Grid3X3 className="h-4 w-4" />
                        </button>
                        <button
                            onClick={() => onViewModeChange('list')}
                            className={`rounded-md p-2 transition-colors ${viewMode === 'list' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
                                }`}
                        >
                            <List className="h-4 w-4" />
                        </button>
                    </div>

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
                        <SheetContent className="w-full overflow-y-auto sm:max-w-md">
                            <SheetHeader>
                                <SheetTitle className="font-serif">Filtres avances</SheetTitle>
                            </SheetHeader>

                            <div className="mt-6 space-y-8">
                                {/* Favorites */}
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="favorites" className="font-medium">
                                        Favoris uniquement
                                    </Label>
                                    <Switch
                                        id="favorites"
                                        checked={filters.favoritesOnly}
                                        onCheckedChange={(checked: boolean) =>
                                            onFiltersChange({ ...filters, favoritesOnly: checked })
                                        }
                                    />
                                </div>

                                {/* Minimum Rating */}
                                <div className="space-y-3">
                                    <Label className="font-medium">Note minimum: {filters.minRating} etoiles</Label>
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
                                    <Label className="font-medium">Producteurs</Label>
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
                                                    className="text-sm text-muted-foreground"
                                                >
                                                    {producer}
                                                </Label>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Rarities */}
                                <div className="space-y-3">
                                    <Label className="font-medium">Rarete</Label>
                                    <div className="flex flex-wrap gap-2">
                                        {(Object.entries(RARITY_CONFIG) as [keyof typeof RARITY_CONFIG, typeof RARITY_CONFIG[keyof typeof RARITY_CONFIG]][]).map(([key, config]) => (
                                            <button
                                                key={key}
                                                onClick={() => {
                                                    const newRarities = filters.rarities.includes(key)
                                                        ? filters.rarities.filter((r: string) => r !== key)
                                                        : [...filters.rarities, key];
                                                    onFiltersChange({ ...filters, rarities: newRarities });
                                                }}
                                                className={`rounded-full px-3 py-1 text-sm transition-all ${filters.rarities.includes(key)
                                                    ? config.color + ' ring-2 ring-primary ring-offset-2'
                                                    : 'bg-muted text-muted-foreground hover:bg-muted/80'
                                                    }`}
                                            >
                                                {config.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Conditions */}
                                <div className="space-y-3">
                                    <Label className="font-medium">Etat</Label>
                                    <div className="flex flex-wrap gap-2">
                                        {(Object.entries(CONDITION_CONFIG) as [keyof typeof CONDITION_CONFIG, typeof CONDITION_CONFIG[keyof typeof CONDITION_CONFIG]][]).map(([key, config]) => (
                                            <button
                                                key={key}
                                                onClick={() => {
                                                    const newConditions = filters.conditions.includes(key)
                                                        ? filters.conditions.filter((c: string) => c !== key)
                                                        : [...filters.conditions, key];
                                                    onFiltersChange({ ...filters, conditions: newConditions });
                                                }}
                                                className={`rounded-full px-3 py-1 text-sm transition-all ${filters.conditions.includes(key)
                                                    ? 'bg-primary text-primary-foreground ring-2 ring-primary ring-offset-2'
                                                    : 'bg-muted text-muted-foreground hover:bg-muted/80'
                                                    }`}
                                            >
                                                {config.label}
                                            </button>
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

                {/* Active filter badges */}
                {filters.favoritesOnly && (
                    <Badge variant="secondary" className="gap-1">
                        Favoris
                        <button onClick={() => onFiltersChange({ ...filters, favoritesOnly: false })}>
                            <X className="h-3 w-3" />
                        </button>
                    </Badge>
                )}
                {filters.minRating > 0 && (
                    <Badge variant="secondary" className="gap-1">
                        {filters.minRating}+ etoiles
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
                {filters.rarities.map((rarity: string) => (
                    <Badge key={rarity} variant="secondary" className="gap-1">
                        {RARITY_CONFIG[rarity as keyof typeof RARITY_CONFIG].label}
                        <button
                            onClick={() =>
                                onFiltersChange({
                                    ...filters,
                                    rarities: filters.rarities.filter((r: string) => r !== rarity),
                                })
                            }
                        >
                            <X className="h-3 w-3" />
                        </button>
                    </Badge>
                ))}
            </div>
        </div>
    );
}
