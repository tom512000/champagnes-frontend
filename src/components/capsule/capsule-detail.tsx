import { Star, Heart, Edit2, Calendar, Tag, Info, Euro } from 'lucide-react';
import { Capsule, RARITY_CONFIG, CONDITION_CONFIG } from '../../utils/types';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '../ui/sheet';

interface CapsuleDetailProps {
  capsule: Capsule | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit: (capsule: Capsule) => void;
  onToggleFavorite: (id: string) => void;
}

export function CapsuleDetail({ capsule, open, onOpenChange, onEdit, onToggleFavorite }: CapsuleDetailProps) {
  if (!capsule) return null;

  const rarityConfig = RARITY_CONFIG[capsule.rarity];
  const conditionConfig = CONDITION_CONFIG[capsule.condition];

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
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
        <SheetHeader className="text-left">
          <div className="flex items-start justify-between">
            <Badge className={`${rarityConfig.color}`}>
              {rarityConfig.label}
            </Badge>
            <button
              onClick={() => onToggleFavorite(capsule.id)}
              className="rounded-full p-2 transition-colors hover:bg-muted"
            >
              <Heart
                className={`h-6 w-6 ${capsule.isFavorite ? 'fill-red-500 text-red-500' : 'text-muted-foreground'
                  }`}
              />
            </button>
          </div>
          <SheetTitle className="mt-2 font-serif text-2xl">{capsule.name}</SheetTitle>
          <p className="text-muted-foreground">{capsule.producer}</p>
        </SheetHeader>

        {/* Large Capsule Visual */}
        <div className="my-8 flex justify-center">
          <div
            className="h-48 w-48 rounded-full shadow-2xl ring-4 ring-primary/20"
            style={{ background: getPattern() }}
          >
            <div className="relative flex h-full items-center justify-center">
              {/* Shine effect */}
              <div className="absolute inset-0 rounded-full bg-gradient-to-br from-white/30 via-transparent to-transparent" />
              {/* Inner ring */}
              <div className="absolute inset-4 rounded-full border-2 border-white/20" />
              {/* Center emblem */}
              <div className="h-16 w-16 rounded-full bg-white/20 backdrop-blur-sm" />
            </div>
          </div>
        </div>

        {/* Rating */}
        <div className="flex items-center justify-center gap-2">
          {[...Array(5)].map((_, i) => (
            <Star
              key={i}
              className={`h-6 w-6 ${i < capsule.rating ? 'fill-primary text-primary' : 'text-muted'
                }`}
            />
          ))}
          <span className="ml-2 text-lg font-medium text-foreground">{capsule.rating}/5</span>
        </div>

        {/* Details */}
        <div className="mt-8 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            {capsule.year && (
              <div className="rounded-xl bg-muted p-4">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  <span className="text-sm">Annee</span>
                </div>
                <p className="mt-1 text-xl font-semibold text-foreground">{capsule.year}</p>
              </div>
            )}

            <div className="rounded-xl bg-muted p-4">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Info className="h-4 w-4" />
                <span className="text-sm">Etat</span>
              </div>
              <p className={`mt-1 text-xl font-semibold ${conditionConfig.color}`}>
                {conditionConfig.label}
              </p>
            </div>

            {capsule.estimatedValue && (
              <div className="rounded-xl bg-muted p-4">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Euro className="h-4 w-4" />
                  <span className="text-sm">Valeur estimee</span>
                </div>
                <p className="mt-1 text-xl font-semibold text-foreground">{capsule.estimatedValue} EUR</p>
              </div>
            )}

            {capsule.acquired && (
              <div className="rounded-xl bg-muted p-4">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  <span className="text-sm">Acquisition</span>
                </div>
                <p className="mt-1 font-semibold text-foreground">
                  {new Date(capsule.acquired).toLocaleDateString('fr-FR')}
                </p>
              </div>
            )}
          </div>

          {/* Tags */}
          {capsule.tags.length > 0 && (
            <div className="rounded-xl bg-muted p-4">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Tag className="h-4 w-4" />
                <span className="text-sm">Tags</span>
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {capsule.tags.map((tag) => (
                  <Badge key={tag} variant="secondary">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Notes */}
          {capsule.notes && (
            <div className="rounded-xl bg-muted p-4">
              <p className="text-sm text-muted-foreground">Notes</p>
              <p className="mt-2 text-foreground">{capsule.notes}</p>
            </div>
          )}
        </div>

        {/* Edit Button */}
        <div className="mt-8">
          <Button
            onClick={() => {
              onOpenChange(false);
              onEdit(capsule);
            }}
            className="w-full gap-2"
          >
            <Edit2 className="h-4 w-4" />
            Modifier cette capsule
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
