import { useEffect, useMemo, useState } from 'react';
import { APICapsule } from '../../utils/types';
import { Button } from '../ui/button';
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
	producteurs: any;
	couleurs: any;
	matieres: any;
	tailles: any;
	decorations: any;
	inscriptions: any;
	onSave: (payload: any) => void;
	onDelete?: (capsuleId: number) => void;
}

export function CapsuleModal({
	open,
	onOpenChange,
	capsule,
	producteurs,
	couleurs,
	matieres,
	tailles,
	decorations,
	inscriptions,
	onSave,
	onDelete,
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

	const toOptions = (source: any) => {
		if (Array.isArray(source)) return source;
		if (source?.member && Array.isArray(source.member)) return source.member;
		return [];
	};

	const producteurOptions = useMemo(() => {
		const options = toOptions(producteurs);
		if (!capsule?.producteur?.['@id']) return options;

		const alreadyPresent = options.some((item: any) => item['@id'] === capsule.producteur['@id']);
		return alreadyPresent ? options : [capsule.producteur, ...options];
	}, [producteurs, capsule]);
	const couleurOptions = useMemo(
		() => [...toOptions(couleurs)].sort((a: any, b: any) => (a?.nom || '').localeCompare(b?.nom || '', 'fr', { sensitivity: 'base' })),
		[couleurs],
	);
	const matiereOptions = useMemo(() => toOptions(matieres), [matieres]);
	const tailleOptions = useMemo(() => toOptions(tailles), [tailles]);
	const decorationOptions = useMemo(() => toOptions(decorations), [decorations]);
	const inscriptionOptions = useMemo(() => toOptions(inscriptions), [inscriptions]);

	const selectedProducteur = useMemo(
		() => producteurOptions.find((item: any) => item['@id'] === formData.producteur),
		[producteurOptions, formData.producteur],
	);

	const lieuOptions = useMemo(() => {
		if (!selectedProducteur) return [];

		let options: any[] = [];
		if (Array.isArray(selectedProducteur.lieux)) options = selectedProducteur.lieux;
		if (Array.isArray(selectedProducteur.lieu)) options = selectedProducteur.lieu;
		if (selectedProducteur.lieux?.member && Array.isArray(selectedProducteur.lieux.member)) {
			options = selectedProducteur.lieux.member;
		}

		if (!capsule?.lieu?.['@id']) return options;
		const alreadyPresent = options.some((item: any) => item['@id'] === capsule.lieu['@id']);
		return alreadyPresent ? options : [capsule.lieu, ...options];
	}, [selectedProducteur, capsule]);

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

	useEffect(() => {
		if (!open || capsule) return;

		setFormData((prev: any) => ({
			...prev,
			matiere: prev.matiere || matiereOptions[0]?.['@id'] || '',
			taille: prev.taille || tailleOptions[0]?.['@id'] || '',
		}));
	}, [open, capsule, matiereOptions, tailleOptions]);

	useEffect(() => {
		if (!open || !formData.producteur || capsule) return;

		const currentLieuStillValid = lieuOptions.some((item: any) => item['@id'] === formData.lieu);
		if (currentLieuStillValid) return;

		setFormData((prev: any) => ({
			...prev,
			lieu: lieuOptions[0]?.['@id'] || '',
		}));
	}, [open, formData.producteur, formData.lieu, lieuOptions]);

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

	const handleDelete = () => {
		if (!capsule?.id || !onDelete) return;
		onDelete(capsule.id);
	};

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="flex max-h-[90vh] max-w-3xl flex-col overflow-hidden">
				<DialogHeader>
					<DialogTitle className="font-serif text-2xl">
						{isEditing ? 'Modifier la capsule' : 'Nouvelle capsule'}
					</DialogTitle>
				</DialogHeader>

				<form onSubmit={handleSubmit} className="mt-4 flex min-h-0 flex-1 flex-col">
					<FieldGroup className="min-h-0 flex-1 overflow-y-auto pr-1 pb-3">
						<div className="grid gap-4 sm:grid-cols-2">
							<Field>
								<FieldLabel htmlFor="producteur" className="font-medium font-poppins">Producteur</FieldLabel>
								<Select
									value={formData.producteur || ''}
									onValueChange={(value: string) => setFormData({ ...formData, producteur: value, lieu: '' })}
								>
									<SelectTrigger id="producteur" className="font-light font-poppins">
										<SelectValue placeholder="Selectionner un producteur" />
									</SelectTrigger>
									<SelectContent>
										{producteurOptions.map((item: any) => (
											<SelectItem key={item.id} value={item['@id']} className="font-light font-poppins">
												{item.nom}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</Field>

							<Field>
								<FieldLabel htmlFor="lieu" className="font-medium font-poppins">Lieu</FieldLabel>
								<Select
									value={formData.lieu || ''}
									onValueChange={(value: string) => setFormData({ ...formData, lieu: value })}
									disabled={!formData.producteur}
								>
									<SelectTrigger id="lieu" className="font-light font-poppins">
										<SelectValue placeholder={formData.producteur ? 'Selectionner un lieu' : 'Selectionner d\'abord un producteur'} />
									</SelectTrigger>
									<SelectContent>
										{lieuOptions.map((item: any) => (
											<SelectItem key={item.id} value={item['@id']} className="font-light font-poppins">
												{item.nom} ({item.pays})
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</Field>
						</div>

						<div className="grid gap-4 sm:grid-cols-2">
							<Field>
								<FieldLabel htmlFor="matiere" className="font-medium font-poppins">Matiere</FieldLabel>
								<Select
									value={formData.matiere || ''}
									onValueChange={(value: string) => setFormData({ ...formData, matiere: value })}
								>
									<SelectTrigger id="matiere" className="font-light font-poppins">
										<SelectValue placeholder="Selectionner" />
									</SelectTrigger>
									<SelectContent>
										{matiereOptions.map((item: any) => (
											<SelectItem key={item.id} value={item['@id']} className="font-light font-poppins">
												{item.nom}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</Field>

							<Field>
								<FieldLabel htmlFor="taille" className="font-medium font-poppins">Taille</FieldLabel>
								<Select
									value={formData.taille || ''}
									onValueChange={(value: string) => setFormData({ ...formData, taille: value })}
								>
									<SelectTrigger id="taille" className="font-light font-poppins">
										<SelectValue placeholder="Selectionner" />
									</SelectTrigger>
									<SelectContent>
										{tailleOptions.map((item: any) => (
											<SelectItem key={item.id} value={item['@id']} className="font-light font-poppins">
												{item.libelle}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</Field>
						</div>

						<div className="space-y-3">
							<Label className="text-sm font-medium font-poppins">Couleurs</Label>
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
										<Label htmlFor={`couleur-${item.id}`} className="font-light font-poppins">{item.nom}</Label>
									</div>
								))}
							</div>
						</div>

						<div className="grid gap-4 sm:grid-cols-2">
							<Field>
								<FieldLabel className="font-medium font-poppins">Decorations</FieldLabel>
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
											<Label htmlFor={`decoration-${item.id}`} className="font-light font-poppins">{item.nom}</Label>
										</div>
									))}
								</div>
							</Field>

							<Field>
								<FieldLabel className="font-medium font-poppins">Inscriptions</FieldLabel>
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
											<Label htmlFor={`inscription-${item.id}`} className="font-light font-poppins">{item.nom}</Label>
										</div>
									))}
								</div>
							</Field>
						</div>

						<div className="grid gap-4 sm:grid-cols-2">
							<div className="flex items-center justify-between rounded-lg border border-border p-3">
								<Label htmlFor="muselet" className="font-medium font-poppins">Avec muselet</Label>
								<Checkbox
									id="muselet"
									checked={formData.muselet}
									onCheckedChange={(checked: boolean) => setFormData({ ...formData, muselet: checked })}
								/>
							</div>
							<div className="flex items-center justify-between rounded-lg border border-border p-3">
								<Label htmlFor="favorite" className="font-medium font-poppins">Favori</Label>
								<Checkbox
									id="favorite"
									checked={formData.isFavorite}
									onCheckedChange={(checked: boolean) => setFormData({ ...formData, isFavorite: checked })}
								/>
							</div>
						</div>
					</FieldGroup>

					<div className="mt-6 flex items-center justify-between gap-3 sm:ml-auto">
						<div>
							{isEditing && onDelete && capsule?.id && (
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
							<Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="font-medium font-poppins cursor-pointer">
								Annuler
							</Button>
							<Button type="submit" className="font-medium font-poppins cursor-pointer">
								{isEditing ? 'Enregistrer' : 'Ajouter a la collection'}
							</Button>
						</div>
					</div>
				</form>
			</DialogContent>
		</Dialog>
	);
}
