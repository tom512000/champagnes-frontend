import { useEffect, useMemo, useState } from 'react';
import { APICapsule } from '../../utils/types';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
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
import { Checkbox } from '../ui/checkbox';
import { FieldGroup, Field, FieldLabel } from '../ui/field';

interface CapsuleModalProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	capsule?: APICapsule | null;
	producteurs: any[];
	couleurs: any[];
	matieres: any[];
	tailles: any[];
	lieux: any[];
	decorations: any[];
	inscriptions: any[];
	onSave: (payload: any) => void;
}

export function CapsuleModal({
	open,
	onOpenChange,
	capsule,
	producteurs,
	couleurs,
	matieres,
	tailles,
	lieux,
	decorations,
	inscriptions,
	onSave,
}: CapsuleModalProps) {
	const isEditing = !!capsule;

	const [formData, setFormData] = useState<any>({
		producteur: '',
		couleurs: [],
		image: '',
		lieu: '',
		matiere: '',
		taille: '',
		decorations: [],
		inscriptions: [],
		muselet: false,
		isFavorite: false,
	});

	const toggleInArray = (arr: string[], value: string) => (
		arr.includes(value) ? arr.filter((item) => item !== value) : [...arr, value]
	);

	const producteurOptions = useMemo(() => producteurs?.member || [], [producteurs]);
	const couleurOptions = useMemo(() => couleurs?.member || [], [couleurs]);
	const matiereOptions = useMemo(() => matieres?.member || [], [matieres]);
	const tailleOptions = useMemo(() => tailles?.member || [], [tailles]);
	const lieuOptions = useMemo(() => lieux?.member || [], [lieux]);
	const decorationOptions = useMemo(() => decorations?.member || [], [decorations]);
	const inscriptionOptions = useMemo(() => inscriptions?.member || [], [inscriptions]);

	useEffect(() => {
		if (capsule) {
			setFormData({
				producteur: capsule.producteur?.['@id'] || '',
				couleurs: capsule.couleurs?.map((c) => c['@id']) || [],
				image: capsule.image || '',
				lieu: capsule.lieu?.['@id'] || '',
				matiere: capsule.matiere?.['@id'] || '',
				taille: capsule.taille?.['@id'] || '',
				decorations: capsule.decorations?.map((d) => d['@id']) || [],
				inscriptions: capsule.inscriptions?.map((i) => i['@id']) || [],
				muselet: capsule.muselet,
				isFavorite: capsule.isFavorite,
			});
		} else {
			setFormData({
				producteur: '',
				couleurs: [],
				image: '',
				lieu: '',
				matiere: '',
				taille: '',
				decorations: [],
				inscriptions: [],
				muselet: false,
				isFavorite: false,
			});
		}
	}, [capsule, open]);

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();

		const payload: any = {
			producteur: formData.producteur,
			couleurs: formData.couleurs,
			image: formData.image,
			lieu: formData.lieu,
			matiere: formData.matiere,
			taille: formData.taille,
			decorations: formData.decorations,
			inscriptions: formData.inscriptions,
			muselet: formData.muselet,
			isFavorite: formData.isFavorite,
		};

		onSave(payload);
		onOpenChange(false);
	};

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
				<DialogHeader>
					<DialogTitle className="font-serif text-2xl">
						{isEditing ? 'Modifier la capsule' : 'Nouvelle capsule'}
					</DialogTitle>
				</DialogHeader>

				<form onSubmit={handleSubmit} className="mt-4 space-y-6">
					<FieldGroup>
						<div className="grid gap-4 sm:grid-cols-2">
							<Field>
								<FieldLabel htmlFor="producteur">Producteur</FieldLabel>
								<Select
									value={formData.producteur || ''}
									onValueChange={(value: string) => setFormData({ ...formData, producteur: value })}
								>
									<SelectTrigger id="producteur">
										<SelectValue placeholder="Selectionner un producteur" />
									</SelectTrigger>
									<SelectContent>
										{producteurOptions.map((item: any) => (
											<SelectItem key={item.id} value={item['@id']}>
												{item.nom}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</Field>

							<Field>
								<FieldLabel htmlFor="lieu">Lieu</FieldLabel>
								<Select
									value={formData.lieu || ''}
									onValueChange={(value: string) => setFormData({ ...formData, lieu: value })}
								>
									<SelectTrigger id="lieu">
										<SelectValue placeholder="Selectionner un lieu" />
									</SelectTrigger>
									<SelectContent>
										{lieuOptions.map((item: any) => (
											<SelectItem key={item.id} value={item['@id']}>
												{item.nom} ({item.pays})
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</Field>
						</div>

						<div className="grid gap-4 sm:grid-cols-3">
							<Field>
								<FieldLabel htmlFor="matiere">Matiere</FieldLabel>
								<Select
									value={formData.matiere || ''}
									onValueChange={(value: string) => setFormData({ ...formData, matiere: value })}
								>
									<SelectTrigger id="matiere">
										<SelectValue placeholder="Selectionner" />
									</SelectTrigger>
									<SelectContent>
										{matiereOptions.map((item: any) => (
											<SelectItem key={item.id} value={item['@id']}>
												{item.nom}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</Field>

							<Field>
								<FieldLabel htmlFor="taille">Taille</FieldLabel>
								<Select
									value={formData.taille || ''}
									onValueChange={(value: string) => setFormData({ ...formData, taille: value })}
								>
									<SelectTrigger id="taille">
										<SelectValue placeholder="Selectionner" />
									</SelectTrigger>
									<SelectContent>
										{tailleOptions.map((item: any) => (
											<SelectItem key={item.id} value={item['@id']}>
												{item.libelle}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</Field>

							<Field>
								<FieldLabel htmlFor="image">Image (nom du fichier)</FieldLabel>
								<Input
									id="image"
									value={formData.image || ''}
									onChange={(e) => setFormData({ ...formData, image: e.target.value })}
									placeholder="capsule-123.jpg"
								/>
							</Field>
						</div>

						<div className="space-y-3">
							<Label className="text-sm font-medium">Couleurs</Label>
							<div className="max-h-40 space-y-2 overflow-y-auto rounded-lg border border-border p-3">
								{couleurOptions.map((item: any) => (
									<div key={item.id} className="flex items-center gap-2">
										<Checkbox
											id={`couleur-${item.id}`}
											checked={formData.couleurs.includes(item['@id'])}
											onCheckedChange={() => setFormData({
												...formData,
												couleurs: toggleInArray(formData.couleurs, item['@id']),
											})}
										/>
										<Label htmlFor={`couleur-${item.id}`}>{item.nom}</Label>
									</div>
								))}
							</div>
						</div>

						<div className="grid gap-4 sm:grid-cols-2">
							<Field>
								<FieldLabel>Decorations</FieldLabel>
								<div className="max-h-40 space-y-2 overflow-y-auto rounded-lg border border-border p-3">
									{decorationOptions.map((item: any) => (
										<div key={item.id} className="flex items-center gap-2">
											<Checkbox
												id={`decoration-${item.id}`}
												checked={formData.decorations.includes(item['@id'])}
												onCheckedChange={() => setFormData({
													...formData,
													decorations: toggleInArray(formData.decorations, item['@id']),
												})}
											/>
											<Label htmlFor={`decoration-${item.id}`}>{item.nom}</Label>
										</div>
									))}
								</div>
							</Field>

							<Field>
								<FieldLabel>Inscriptions</FieldLabel>
								<div className="max-h-40 space-y-2 overflow-y-auto rounded-lg border border-border p-3">
									{inscriptionOptions.map((item: any) => (
										<div key={item.id} className="flex items-center gap-2">
											<Checkbox
												id={`inscription-${item.id}`}
												checked={formData.inscriptions.includes(item['@id'])}
												onCheckedChange={() => setFormData({
													...formData,
													inscriptions: toggleInArray(formData.inscriptions, item['@id']),
												})}
											/>
											<Label htmlFor={`inscription-${item.id}`}>{item.nom}</Label>
										</div>
									))}
								</div>
							</Field>
						</div>

						<div className="grid gap-4 sm:grid-cols-2">
							<div className="flex items-center justify-between rounded-lg border border-border p-3">
								<Label htmlFor="muselet">Avec muselet</Label>
								<Checkbox
									id="muselet"
									checked={formData.muselet}
									onCheckedChange={(checked: boolean) => setFormData({ ...formData, muselet: checked })}
								/>
							</div>
							<div className="flex items-center justify-between rounded-lg border border-border p-3">
								<Label htmlFor="favorite">Favori</Label>
								<Checkbox
									id="favorite"
									checked={formData.isFavorite}
									onCheckedChange={(checked: boolean) => setFormData({ ...formData, isFavorite: checked })}
								/>
							</div>
						</div>
					</FieldGroup>

					<div className="flex gap-3 sm:ml-auto">
						<Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
							Annuler
						</Button>
						<Button type="submit">
							{isEditing ? 'Enregistrer' : 'Ajouter a la collection'}
						</Button>
					</div>
				</form>
			</DialogContent>
		</Dialog>
	);
}
