import { useState, useEffect } from 'react';
import { Star, Trash2 } from 'lucide-react';
import { Capsule, RARITY_CONFIG, CONDITION_CONFIG } from '../../utils/types';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '../ui/alert-dialog';
import { FieldGroup, Field, FieldLabel } from '../ui/field';

interface CapsuleModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  capsule?: Capsule | null;
  onSave: (capsule: Capsule) => void;
  onDelete?: (id: string) => void;
}

const PRESET_COLORS = [
  '#d4af37', '#1a472a', '#8B0000', '#000080', '#ff9f00',
  '#228B22', '#8B4513', '#E8E4C9', '#FFB6C1', '#4169E1',
  '#800080', '#DC143C', '#008B8B', '#FFFFF0', '#2F4F4F',
];

export function CapsuleModal({ open, onOpenChange, capsule, onSave, onDelete }: CapsuleModalProps) {
  const isEditing = !!capsule;

  const [formData, setFormData] = useState<Partial<Capsule>>({
    name: '',
    producer: '',
    year: undefined,
    color: '#d4af37',
    secondaryColor: '',
    pattern: 'solid',
    rarity: 'common',
    rating: 3,
    notes: '',
    estimatedValue: undefined,
    condition: 'excellent',
    tags: [],
    isFavorite: false,
  });

  useEffect(() => {
    if (capsule) {
      setFormData(capsule);
    } else {
      setFormData({
        name: '',
        producer: '',
        year: undefined,
        color: '#d4af37',
        secondaryColor: '',
        pattern: 'solid',
        rarity: 'common',
        rating: 3,
        notes: '',
        estimatedValue: undefined,
        condition: 'excellent',
        tags: [],
        isFavorite: false,
      });
    }
  }, [capsule, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const now = new Date().toISOString();
    const newCapsule: Capsule = {
      id: capsule?.id || `capsule-${Date.now()}`,
      name: formData.name || 'Sans nom',
      producer: formData.producer || 'Inconnu',
      year: formData.year,
      color: formData.color || '#d4af37',
      secondaryColor: formData.secondaryColor,
      pattern: formData.pattern || 'solid',
      rarity: formData.rarity || 'common',
      rating: formData.rating || 3,
      notes: formData.notes,
      estimatedValue: formData.estimatedValue,
      condition: formData.condition || 'excellent',
      tags: formData.tags || [],
      isFavorite: formData.isFavorite || false,
      acquired: formData.acquired || now.split('T')[0],
      createdAt: capsule?.createdAt || now,
      updatedAt: now,
    };

    onSave(newCapsule);
    onOpenChange(false);
  };

  const getPreviewPattern = () => {
    switch (formData.pattern) {
      case 'striped':
        return `repeating-linear-gradient(45deg, ${formData.color}, ${formData.color} 4px, ${formData.secondaryColor || '#d4af37'} 4px, ${formData.secondaryColor || '#d4af37'} 8px)`;
      case 'dotted':
        return `radial-gradient(circle at 25% 25%, ${formData.secondaryColor || '#d4af37'} 2px, transparent 2px), radial-gradient(circle at 75% 75%, ${formData.secondaryColor || '#d4af37'} 2px, transparent 2px), ${formData.color}`;
      case 'checkered':
        return `repeating-conic-gradient(${formData.color} 0% 25%, ${formData.secondaryColor || '#d4af37'} 0% 50%) 50% / 16px 16px`;
      case 'gradient':
        return `linear-gradient(135deg, ${formData.color} 0%, ${formData.secondaryColor || formData.color} 100%)`;
      default:
        return formData.color;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl">
            {isEditing ? 'Modifier la capsule' : 'Nouvelle capsule'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="mt-4 space-y-6">
          {/* Preview */}
          <div className="flex justify-center py-4">
            <div
              className="h-32 w-32 rounded-full shadow-xl ring-4 ring-primary/20"
              style={{ background: getPreviewPattern() }}
            >
              <div className="flex h-full items-center justify-center">
                <div className="h-10 w-10 rounded-full bg-white/20 backdrop-blur-sm" />
              </div>
            </div>
          </div>

          <FieldGroup>
            {/* Basic Info */}
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="name">Nom de la capsule</FieldLabel>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Ex: Dom Perignon Vintage"
                  required
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="producer">Producteur</FieldLabel>
                <Input
                  id="producer"
                  value={formData.producer}
                  onChange={(e) => setFormData({ ...formData, producer: e.target.value })}
                  placeholder="Ex: Moet & Chandon"
                  required
                />
              </Field>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <Field>
                <FieldLabel htmlFor="year">Annee</FieldLabel>
                <Input
                  id="year"
                  type="number"
                  min="1800"
                  max={new Date().getFullYear()}
                  value={formData.year || ''}
                  onChange={(e) => setFormData({ ...formData, year: e.target.value ? parseInt(e.target.value) : undefined })}
                  placeholder="2020"
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="value">Valeur estimee (EUR)</FieldLabel>
                <Input
                  id="value"
                  type="number"
                  min="0"
                  value={formData.estimatedValue || ''}
                  onChange={(e) => setFormData({ ...formData, estimatedValue: e.target.value ? parseInt(e.target.value) : undefined })}
                  placeholder="100"
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="acquired">Date acquisition</FieldLabel>
                <Input
                  id="acquired"
                  type="date"
                  value={formData.acquired || ''}
                  onChange={(e) => setFormData({ ...formData, acquired: e.target.value })}
                />
              </Field>
            </div>

            {/* Colors */}
            <div className="space-y-3">
              <Label className="text-sm font-medium">Couleur principale</Label>
              <div className="flex flex-wrap gap-2">
                {PRESET_COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setFormData({ ...formData, color })}
                    className={`h-8 w-8 rounded-full border-2 transition-all ${formData.color === color ? 'scale-110 border-foreground ring-2 ring-primary ring-offset-2' : 'border-transparent hover:scale-105'
                      }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
                <input
                  type="color"
                  value={formData.color}
                  onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                  className="h-8 w-8 cursor-pointer rounded-full"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="secondaryColor">Couleur secondaire</FieldLabel>
                <div className="flex gap-2">
                  <Input
                    id="secondaryColor"
                    type="color"
                    value={formData.secondaryColor || '#d4af37'}
                    onChange={(e) => setFormData({ ...formData, secondaryColor: e.target.value })}
                    className="h-10 w-16 cursor-pointer p-1"
                  />
                  <Input
                    value={formData.secondaryColor || ''}
                    onChange={(e) => setFormData({ ...formData, secondaryColor: e.target.value })}
                    placeholder="#d4af37"
                    className="flex-1"
                  />
                </div>
              </Field>

              <Field>
                <FieldLabel htmlFor="pattern">Motif</FieldLabel>
                <Select
                  value={formData.pattern}
                  onValueChange={(value: Capsule['pattern']) => setFormData({ ...formData, pattern: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="solid">Uni</SelectItem>
                    <SelectItem value="striped">Rayures</SelectItem>
                    <SelectItem value="dotted">Points</SelectItem>
                    <SelectItem value="checkered">Damier</SelectItem>
                    <SelectItem value="gradient">Degrade</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
            </div>

            {/* Rating */}
            <div className="space-y-3">
              <Label className="text-sm font-medium">Note</Label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setFormData({ ...formData, rating: star })}
                    className="transition-transform hover:scale-110"
                  >
                    <Star
                      className={`h-8 w-8 ${star <= (formData.rating || 0)
                        ? 'fill-primary text-primary'
                        : 'text-muted'
                        }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="rarity">Rarete</FieldLabel>
                <Select
                  value={formData.rarity}
                  onValueChange={(value: Capsule['rarity']) => setFormData({ ...formData, rarity: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(Object.entries(RARITY_CONFIG) as [keyof typeof RARITY_CONFIG, typeof RARITY_CONFIG[keyof typeof RARITY_CONFIG]][]).map(([key, config]) => (
                      <SelectItem key={key} value={key}>
                        {config.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>

              <Field>
                <FieldLabel htmlFor="condition">Etat</FieldLabel>
                <Select
                  value={formData.condition}
                  onValueChange={(value: Capsule['condition']) => setFormData({ ...formData, condition: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(Object.entries(CONDITION_CONFIG) as [keyof typeof CONDITION_CONFIG, typeof CONDITION_CONFIG[keyof typeof CONDITION_CONFIG]][]).map(([key, config]) => (
                      <SelectItem key={key} value={key}>
                        {config.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            </div>

            {/* Notes */}
            <Field>
              <FieldLabel htmlFor="notes">Notes</FieldLabel>
              <Textarea
                id="notes"
                value={formData.notes || ''}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Ajoutez des notes sur cette capsule..."
                rows={3}
              />
            </Field>
          </FieldGroup>

          {/* Actions */}
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
            {isEditing && onDelete && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button type="button" variant="destructive" className="gap-2">
                    <Trash2 className="h-4 w-4" />
                    Supprimer
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Supprimer cette capsule ?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Cette action est irreversible. La capsule sera definitivement supprimee de votre collection.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Annuler</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => {
                        onDelete(capsule!.id);
                        onOpenChange(false);
                      }}
                    >
                      Supprimer
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}

            <div className="flex gap-3 sm:ml-auto">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Annuler
              </Button>
              <Button type="submit">
                {isEditing ? 'Enregistrer' : 'Ajouter a la collection'}
              </Button>
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
