import { Heart, Star, Edit2, Eye } from 'lucide-react';
import { Capsule, RARITY_CONFIG, CONDITION_CONFIG } from '../../utils/types';
import { Badge } from '../ui/badge';

interface CapsuleCardProps {
    capsule: Capsule;
    onEdit: (capsule: Capsule) => void;
    onView: (capsule: Capsule) => void;
    onToggleFavorite: (id: string) => void;
    viewMode?: 'grid' | 'list';
}

function CapsuleVisual({ capsule, size = 'md' }: { capsule: Capsule; size?: 'sm' | 'md' | 'lg' }) {
    const sizeClasses = {
        sm: 'h-16 w-16',
        md: 'h-24 w-24 sm:h-28 sm:w-28',
        lg: 'h-32 w-32',
    };

    const getPattern = () => {
        switch (capsule.pattern) {
            case 'striped':
                return `repeating-linear-gradient(45deg, ${capsule.color}, ${capsule.color} 4px, ${capsule.secondaryColor || '#d4af37'} 4px, ${capsule.secondaryColor || '#d4af37'} 8px)`;
            case 'dotted':
                return `radial-gradient(circle at 25% 25%, ${capsule.secondaryColor || '#d4af37'} 2px, transparent 2px), radial-gradient(circle at 75% 75%, ${capsule.secondaryColor || '#d4af37'} 2px, transparent 2px), ${capsule.color}`;
            case 'checkered':
                return `repeating-conic-gradient(${capsule.color} 0% 25%, ${capsule.secondaryColor || '#d4af37'} 0% 50%) 50% / 16px 16px`;
            case 'gradient':
                return `linear-gradient(135deg, ${capsule.color} 0%, ${capsule.secondaryColor || capsule.color} 100%)`;
            default:
                return capsule.color;
        }
    };

    return (
        <div
            className={`${sizeClasses[size]} relative shrink-0 rounded-full shadow-lg ring-2 ring-primary/20 transition-all duration-300 group-hover:shadow-xl group-hover:ring-primary/40`}
            style={{ background: getPattern() }}
        >
            {/* Shine effect */}
            <div className="absolute inset-0 rounded-full bg-linear-to-br from-white/30 via-transparent to-transparent" />
            {/* Inner ring */}
            <div className="absolute inset-2 rounded-full border border-white/20" />
            {/* Center emblem */}
            <div className="absolute inset-0 flex items-center justify-center">
                <div className="h-6 w-6 rounded-full bg-white/20 backdrop-blur-sm sm:h-8 sm:w-8" />
            </div>
        </div>
    );
}

export function CapsuleCard({ capsule, onEdit, onView, onToggleFavorite, viewMode = 'grid' }: CapsuleCardProps) {
    const rarityConfig = RARITY_CONFIG[capsule.rarity];
    const conditionConfig = CONDITION_CONFIG[capsule.condition];

    if (viewMode === 'list') {
        return (
            <div className="group flex items-center gap-4 rounded-xl border border-border bg-card p-3 transition-all duration-300 hover:border-primary/30 hover:bg-card/80 hover:shadow-lg sm:gap-6 sm:p-4">
                <CapsuleVisual capsule={capsule} size="sm" />

                <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                            <h3 className="truncate font-serif text-base font-semibold text-foreground sm:text-lg">
                                {capsule.name}
                            </h3>
                            <p className="truncate text-sm text-muted-foreground">{capsule.producer}</p>
                        </div>
                        <div className="flex items-center gap-1">
                            {[...Array(5)].map((_, i) => (
                                <Star
                                    key={i}
                                    className={`h-3 w-3 sm:h-4 sm:w-4 ${i < capsule.rating ? 'fill-primary text-primary' : 'text-muted'
                                        }`}
                                />
                            ))}
                        </div>
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-2">
                        <Badge variant="secondary" className={`text-xs ${rarityConfig.color}`}>
                            {rarityConfig.label}
                        </Badge>
                        {capsule.year && (
                            <Badge variant="outline" className="text-xs">
                                {capsule.year}
                            </Badge>
                        )}
                        <span className={`text-xs ${conditionConfig.color}`}>
                            {conditionConfig.label}
                        </span>
                    </div>
                </div>

                <div className="flex items-center gap-1 sm:gap-2">
                    <button
                        onClick={() => onToggleFavorite(capsule.id)}
                        className="rounded-lg p-2 transition-colors hover:bg-muted"
                    >
                        <Heart
                            className={`h-4 w-4 sm:h-5 sm:w-5 ${capsule.isFavorite ? 'fill-red-500 text-red-500' : 'text-muted-foreground'
                                }`}
                        />
                    </button>
                    <button
                        onClick={() => onView(capsule)}
                        className="rounded-lg p-2 transition-colors hover:bg-muted"
                    >
                        <Eye className="h-4 w-4 text-muted-foreground sm:h-5 sm:w-5" />
                    </button>
                    <button
                        onClick={() => onEdit(capsule)}
                        className="rounded-lg p-2 transition-colors hover:bg-muted"
                    >
                        <Edit2 className="h-4 w-4 text-muted-foreground sm:h-5 sm:w-5" />
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="group relative overflow-hidden rounded-2xl border border-border bg-card transition-all duration-500 hover:border-primary/30 hover:shadow-2xl hover:shadow-primary/10">
            {/* Favorite button */}
            <button
                onClick={() => onToggleFavorite(capsule.id)}
                className="absolute right-3 top-3 z-10 rounded-full bg-card/80 p-2 opacity-0 shadow-lg backdrop-blur-sm transition-all duration-300 hover:scale-110 group-hover:opacity-100"
            >
                <Heart
                    className={`h-4 w-4 ${capsule.isFavorite ? 'fill-red-500 text-red-500' : 'text-muted-foreground'
                        }`}
                />
            </button>

            {/* Rarity indicator */}
            <div className="absolute left-3 top-3 z-10">
                <Badge className={`text-xs shadow-lg ${rarityConfig.color}`}>
                    {rarityConfig.label}
                </Badge>
            </div>

            {/* Capsule visual */}
            <div className="flex items-center justify-center bg-linear-to-b from-muted/50 to-transparent px-6 pb-4 pt-14">
                <CapsuleVisual capsule={capsule} />
            </div>

            {/* Content */}
            <div className="space-y-3 p-4 pt-0">
                <div className="text-center">
                    <h3 className="font-serif text-lg font-semibold leading-tight text-foreground">
                        {capsule.name}
                    </h3>
                    <p className="mt-1 text-sm text-muted-foreground">{capsule.producer}</p>
                </div>

                {/* Rating */}
                <div className="flex items-center justify-center gap-1">
                    {[...Array(5)].map((_, i) => (
                        <Star
                            key={i}
                            className={`h-4 w-4 ${i < capsule.rating ? 'fill-primary text-primary' : 'text-muted'
                                }`}
                        />
                    ))}
                </div>

                {/* Meta info */}
                <div className="flex flex-wrap items-center justify-center gap-2">
                    {capsule.year && (
                        <Badge variant="outline" className="text-xs">
                            {capsule.year}
                        </Badge>
                    )}
                    <span className={`text-xs font-medium ${conditionConfig.color}`}>
                        {conditionConfig.label}
                    </span>
                    {capsule.estimatedValue && (
                        <Badge variant="secondary" className="text-xs">
                            {capsule.estimatedValue}EUR
                        </Badge>
                    )}
                </div>

                {/* Action buttons */}
                <div className="flex gap-2 pt-2">
                    <button
                        onClick={() => onView(capsule)}
                        className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-muted py-2 text-sm font-medium text-foreground transition-all duration-200 hover:bg-muted/80"
                    >
                        <Eye className="h-4 w-4" />
                        Voir
                    </button>
                    <button
                        onClick={() => onEdit(capsule)}
                        className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary py-2 text-sm font-medium text-primary-foreground transition-all duration-200 hover:bg-primary/90"
                    >
                        <Edit2 className="h-4 w-4" />
                        Modifier
                    </button>
                </div>
            </div>
        </div>
    );
}
