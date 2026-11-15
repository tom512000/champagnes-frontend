import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { CapsuleItemModal } from './capsule-item-modal';
import { capsule, capsuleItem, etat } from '../../test/fixtures';

describe('CapsuleItemModal', () => {
    const tresBon = etat('Très bon', 4);
    const parfait = etat('Parfait', 5);
    const krug = capsule('Krug');

    it('creates an item for the given capsule with the default etat and a decimal price', () => {
        const onSave = vi.fn();
        render(
            <CapsuleItemModal open onOpenChange={() => undefined} capsule={krug} etats={[parfait, tresBon]} onSave={onSave} />,
        );

        expect(screen.getByLabelText('Capsule')).toHaveValue('Krug - Reims');
        fireEvent.change(screen.getByLabelText('Prix estimé (en €)'), { target: { value: '12.5' } });
        fireEvent.click(screen.getByRole('button', { name: 'Ajouter' }));

        expect(onSave).toHaveBeenCalledWith({ etat: tresBon['@id'], prixEstime: '12.50', capsule: krug['@id'] }, undefined);
    });

    it('edits an existing item without changing its capsule and keeps the modal open until saved', () => {
        const onSave = vi.fn();
        const onOpenChange = vi.fn();
        const item = capsuleItem({ etat: parfait, prixEstime: '3.00' });
        render(
            <CapsuleItemModal open onOpenChange={onOpenChange} capsule={krug} etats={[parfait, tresBon]} item={item} onSave={onSave} />,
        );

        expect(screen.getByLabelText('Prix estimé (en €)')).toHaveValue(3);
        fireEvent.change(screen.getByLabelText('Prix estimé (en €)'), { target: { value: '' } });
        fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }));

        expect(onSave).toHaveBeenCalledWith({ etat: parfait['@id'], prixEstime: null }, item.id);
        expect(onOpenChange).not.toHaveBeenCalled();
    });

    it('deletes an item', () => {
        const onDelete = vi.fn();
        const item = capsuleItem();
        render(
            <CapsuleItemModal open onOpenChange={() => undefined} capsule={krug} etats={[tresBon]} item={item} onSave={() => undefined} onDelete={onDelete} />,
        );

        fireEvent.click(screen.getByRole('button', { name: 'Supprimer' }));

        expect(onDelete).toHaveBeenCalledWith(item.id);
    });
});
