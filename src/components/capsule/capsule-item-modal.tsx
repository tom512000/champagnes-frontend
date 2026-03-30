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
}

export function CapsuleItemModal({
    open,
    onOpenChange,
    capsules,
    etats,
    selectedCapsuleId,
    item,
    onSave,
}: CapsuleItemModalProps) {
    const isEditing = !!item;

    const capsuleOptions = useMemo(() => capsules || [], [capsules]);
    const etatOptions = useMemo(() => {
        if (Array.isArray(etats)) return etats;
        if (etats?.member && Array.isArray(etats.member)) return etats.member;
        return [];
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

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] max-w-xl overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="font-serif text-2xl">
                        {isEditing ? 'Modifier une capsule item' : 'Nouvelle capsule item'}
                    </DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="mt-4 space-y-6">
                    <FieldGroup>
                        <Field>
                            <FieldLabel htmlFor="capsule">Capsule</FieldLabel>
                            <Select
                                value={formData.capsule || ''}
                                onValueChange={(value: string) => setFormData({ ...formData, capsule: value })}
                                disabled={isEditing}
                            >
                                <SelectTrigger id="capsule">
                                    <SelectValue placeholder="Selectionner une capsule" />
                                </SelectTrigger>
                                <SelectContent>
                                    {capsuleOptions.map((capsule) => (
                                        <SelectItem key={capsule.id} value={capsule['@id']}>
                                            {capsule.producteur.nom} - {capsule.lieu.nom}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="etat">Etat</FieldLabel>
                            <Select
                                value={formData.etat || ''}
                                onValueChange={(value: string) => setFormData({ ...formData, etat: value })}
                            >
                                <SelectTrigger id="etat">
                                    <SelectValue placeholder="Selectionner un etat" />
                                </SelectTrigger>
                                <SelectContent>
                                    {etatOptions.map((etat: any) => (
                                        <SelectItem key={etat.id} value={etat['@id']}>
                                            {etat.libelle} ({etat.note}/5)
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="prixEstime">Prix estime (EUR)</FieldLabel>
                            <Input
                                id="prixEstime"
                                type="number"
                                step="0.01"
                                min="0"
                                value={formData.prixEstime}
                                onChange={(e) => setFormData({ ...formData, prixEstime: e.target.value })}
                                placeholder="Ex: 24.50"
                            />
                        </Field>
                    </FieldGroup>

                    <div className="flex gap-3 sm:ml-auto">
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                            Annuler
                        </Button>
                        <Button type="submit">
                            {isEditing ? 'Enregistrer' : 'Ajouter capsule item'}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
