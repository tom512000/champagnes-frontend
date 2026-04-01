import { useEffect, useMemo, useState } from 'react';
import { APICapsule } from '../../utils/types';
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
    capsules: APICapsule[];
    etats: any;
    selectedCapsuleId?: number | null;
    item?: any | null;
    onSave: (payload: any, itemId?: number) => void;
    onDelete?: (itemId: number) => void;
}

export function CapsuleItemModal({
    open,
    onOpenChange,
    capsules,
    etats,
    selectedCapsuleId,
    item,
    onSave,
    onDelete,
}: CapsuleItemModalProps) {
    const isEditing = !!item;

    const capsuleOptions = useMemo(() => capsules || [], [capsules]);
    const etatOptions = useMemo(() => {
        const options = Array.isArray(etats)
            ? etats
            : etats?.member && Array.isArray(etats.member)
                ? etats.member
                : [];

        return [...options].sort((a: any, b: any) => {
            const noteDiff = Number(b?.note || 0) - Number(a?.note || 0);
            if (noteDiff !== 0) return noteDiff;

            return (a?.libelle || '').localeCompare(b?.libelle || '', 'fr', { sensitivity: 'base' });
        });
    }, [etats]);

    const [formData, setFormData] = useState<any>({
        capsule: '',
        etat: '',
        prixEstime: '',
    });

    useEffect(() => {
        if (item) {
            const itemCapsuleIri = item.capsule?.['@id'] || item.capsule;
            setFormData({
                capsule: itemCapsuleIri || '',
                etat: item.etat?.['@id'] || '',
                prixEstime: item.prixEstime || '',
            });
            return;
        }

        const preselectedCapsule = capsuleOptions.find((capsule) => capsule.id === selectedCapsuleId);
        setFormData({
            capsule: preselectedCapsule?.['@id'] || '',
            etat: '',
            prixEstime: '',
        });
    }, [item, selectedCapsuleId, capsuleOptions, open]);

    useEffect(() => {
        if (!open || isEditing || formData.etat) return;

        const normalize = (value: string) =>
            value
                .normalize('NFD')
                .replace(/[\u0300-\u036f]/g, '')
                .toLowerCase()
                .trim();

        const preferredByNameAndNote = etatOptions.find((etat: any) => {
            const label = normalize(etat?.libelle || '');
            return label.includes('tres bon') && Number(etat?.note) === 4;
        });

        const preferredByNote = etatOptions.find((etat: any) => Number(etat?.note) === 4);
        const fallback = etatOptions[0];
        const selected = preferredByNameAndNote || preferredByNote || fallback;

        if (!selected?.['@id']) return;

        setFormData((prev: any) => ({
            ...prev,
            etat: prev.etat || selected['@id'],
        }));
    }, [open, isEditing, formData.etat, etatOptions]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        const payload: any = {
            etat: formData.etat,
            prixEstime: formData.prixEstime === '' ? null : Number(formData.prixEstime),
        };

        if (!isEditing) {
            payload.capsule = formData.capsule;
        }

        onSave(payload, item?.id);
        onOpenChange(false);
    };

    const handleDelete = () => {
        if (!item?.id || !onDelete) return;
        onDelete(item.id);
        onOpenChange(false);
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
                            <Select
                                value={formData.capsule || ''}
                                onValueChange={(value: string) => setFormData({ ...formData, capsule: value })}
                                disabled
                            >
                                <SelectTrigger id="capsule" className="font-light font-poppins">
                                    <SelectValue placeholder="Selectionner une capsule" />
                                </SelectTrigger>
                                <SelectContent>
                                    {capsuleOptions.map((capsule) => (
                                        <SelectItem
                                            key={capsule.id}
                                            value={capsule['@id']}
                                            className="font-light font-poppins"
                                        >
                                            {capsule.producteur.nom} - {capsule.lieu.nom}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="etat" className="font-medium font-poppins">
                                État
                            </FieldLabel>
                            <Select
                                value={formData.etat || ''}
                                onValueChange={(value: string) => setFormData({ ...formData, etat: value })}
                            >
                                <SelectTrigger id="etat" className="font-light font-poppins">
                                    <SelectValue placeholder="Selectionner un etat" />
                                </SelectTrigger>
                                <SelectContent>
                                    {etatOptions.map((etat: any) => (
                                        <SelectItem
                                            key={etat.id}
                                            value={etat['@id']}
                                            className="font-light font-poppins"
                                        >
                                            {etat.libelle} ({etat.note}/5)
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
                                value={formData.prixEstime}
                                onChange={(e) => setFormData({ ...formData, prixEstime: e.target.value })}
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
                            <Button type="submit" className="font-medium font-poppins cursor-pointer">
                                {isEditing ? 'Enregistrer' : 'Ajouter'}
                            </Button>
                        </div>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
