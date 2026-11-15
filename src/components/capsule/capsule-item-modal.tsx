import { useEffect, useMemo, useState } from 'react';
import type { APICapsule, CapsuleItem, CapsuleItemPayload, Etat } from '../../utils/types';
import { pickDefaultEtat, sortEtats } from '../../utils/etat';
import { toApiPrice } from '../../utils/price';
import { Button } from '../ui/button';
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
import { Field, FieldGroup, FieldLabel } from '../ui/field';
import { Input } from '../ui/input';

interface CapsuleItemModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    /** Capsule the item belongs to. */
    capsule: APICapsule | null;
    etats: Etat[];
    item?: CapsuleItem | null;
    onSave: (payload: CapsuleItemPayload, itemId?: string) => void;
    onDelete?: (itemId: string) => void;
}

export function CapsuleItemModal({
    open,
    onOpenChange,
    capsule,
    etats,
    item,
    onSave,
    onDelete,
}: CapsuleItemModalProps) {
    const isEditing = !!item;
    const etatOptions = useMemo(() => sortEtats(etats), [etats]);

    const [etat, setEtat] = useState('');
    const [prixEstime, setPrixEstime] = useState('');

    useEffect(() => {
        if (!open) return;

        setEtat(item?.etat?.['@id'] || pickDefaultEtat(etatOptions)?.['@id'] || '');
        setPrixEstime(item?.prixEstime ?? '');
    }, [open, item, etatOptions]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!etat) return;

        const payload: CapsuleItemPayload = {
            etat,
            prixEstime: toApiPrice(prixEstime),
        };

        if (!isEditing && capsule) {
            payload.capsule = capsule['@id'];
        }

        // The parent closes the modal once the item is saved, so nothing is lost on failure.
        onSave(payload, item?.id);
    };

    const handleDelete = () => {
        if (!item?.id || !onDelete) return;
        onDelete(item.id);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] max-w-xl overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="font-serif text-2xl">
                        {isEditing ? 'Modifier une capsule' : 'Nouvelle capsule'}
                    </DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="mt-4 space-y-6">
                    <FieldGroup>
                        <Field>
                            <FieldLabel htmlFor="capsule" className="font-medium font-poppins">
                                Capsule
                            </FieldLabel>
                            <Input
                                id="capsule"
                                value={capsule ? `${capsule.producteur.nom} - ${capsule.lieu.nom}` : ''}
                                readOnly
                                disabled
                                className="font-light font-poppins"
                            />
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="etat" className="font-medium font-poppins">
                                État
                            </FieldLabel>
                            <Select value={etat} onValueChange={setEtat}>
                                <SelectTrigger id="etat" className="font-light font-poppins">
                                    <SelectValue placeholder="Selectionner un etat" />
                                </SelectTrigger>
                                <SelectContent>
                                    {etatOptions.map((option) => (
                                        <SelectItem
                                            key={option.id}
                                            value={option['@id']}
                                            className="font-light font-poppins"
                                        >
                                            {option.libelle} ({option.note}/5)
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="prixEstime" className="font-medium font-poppins">
                                Prix estimé (en €)
                            </FieldLabel>
                            <Input
                                id="prixEstime"
                                type="number"
                                step="0.01"
                                min="0"
                                value={prixEstime}
                                onChange={(e) => setPrixEstime(e.target.value)}
                                placeholder="Exemple : 2.50"
                                className="font-light font-poppins"
                            />
                        </Field>
                    </FieldGroup>

                    <div className="flex items-center justify-between gap-3 sm:ml-auto">
                        <div>
                            {isEditing && onDelete && item?.id && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={handleDelete}
                                    className="text-destructive hover:text-destructive font-medium font-poppins cursor-pointer"
                                >
                                    Supprimer
                                </Button>
                            )}
                        </div>
                        <div className="flex gap-3">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => onOpenChange(false)}
                                className="font-medium font-poppins cursor-pointer"
                            >
                                Annuler
                            </Button>
                            <Button type="submit" disabled={!etat} className="font-medium font-poppins cursor-pointer">
                                {isEditing ? 'Enregistrer' : 'Ajouter'}
                            </Button>
                        </div>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
