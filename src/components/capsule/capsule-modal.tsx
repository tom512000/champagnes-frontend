import { useEffect, useMemo, useState } from 'react';
import type {
	APICapsule,
	ApiResource,
	CapsuleFormValues,
	Couleur,
	Decoration,
	Inscription,
	Iri,
	Lieu,
	LieuPayload,
	Matiere,
	Producteur,
	Taille,
	TaillePayload,
} from '../../utils/types';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Plus, X } from 'lucide-react';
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
import { EMPTY_FORM, formFromCapsule, toCapsuleFormValues, type CapsuleFormState } from '../../utils/capsule-form';

interface CapsuleModalProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	capsule?: APICapsule | null;
	producteurs: Producteur[];
	couleurs: Couleur[];
	matieres: Matiere[];
	tailles: Taille[];
	decorations: Decoration[];
	inscriptions: Inscription[];
	onSave: (values: CapsuleFormValues) => void;
	onDelete?: (capsuleId: string) => void;
	onCreateProducteur?: (nom: string) => Promise<Producteur | null>;
	onCreateLieu?: (payload: LieuPayload) => Promise<Lieu | null>;
	onCreateMatiere?: (nom: string) => Promise<Matiere | null>;
	onCreateTaille?: (payload: TaillePayload) => Promise<Taille | null>;
	onCreateCouleur?: (nom: string) => Promise<Couleur | null>;
	onCreateDecoration?: (nom: string) => Promise<Decoration | null>;
	onCreateInscription?: (nom: string) => Promise<Inscription | null>;
}

type AddAttributeType = 'producteur' | 'lieu' | 'matiere' | 'taille' | 'couleur' | 'decoration' | 'inscription';

interface CreatedOptions {
	producteurs: Producteur[];
	couleurs: Couleur[];
	matieres: Matiere[];
	tailles: Taille[];
	decorations: Decoration[];
	inscriptions: Inscription[];
	lieuxByProducteur: Record<Iri, Lieu[]>;
}

type CreatedListKey = Exclude<keyof CreatedOptions, 'lieuxByProducteur'>;

const MAX_IMAGE_SIZE_BYTES = 20 * 1024 * 1024;

const EMPTY_CREATED: CreatedOptions = {
	producteurs: [],
	couleurs: [],
	matieres: [],
	tailles: [],
	decorations: [],
	inscriptions: [],
	lieuxByProducteur: {},
};

const EMPTY_ADD_VALUES = {
	nom: '',
	pays: '',
	region: '',
	libelle: '',
	diametreMm: '',
	diametreCm: '',
};

function toggleInArray(arr: string[], value: string): string[] {
	return arr.includes(value) ? arr.filter((item) => item !== value) : [...arr, value];
}

function mergeUniqueByIri<T extends ApiResource>(primary: T[], secondary: T[] = []): T[] {
	const map = new Map<string, T>();
	[...primary, ...secondary].forEach((item) => {
		if (!item?.['@id']) return;
		map.set(item['@id'], item);
	});
	return [...map.values()];
}

function compareText(a: string | undefined, b: string | undefined): number {
	return (a || '').localeCompare(b || '', 'fr', { sensitivity: 'base' });
}

const sortByNom = <T extends { nom: string }>(a: T, b: T) => compareText(a.nom, b.nom);

const sortLieux = (a: Lieu, b: Lieu) => compareText(a.nom, b.nom) || compareText(a.pays, b.pays);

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
	onCreateProducteur,
	onCreateLieu,
	onCreateMatiere,
	onCreateTaille,
	onCreateCouleur,
	onCreateDecoration,
	onCreateInscription,
}: CapsuleModalProps) {
	const isEditing = !!capsule;

	const [formData, setFormData] = useState<CapsuleFormState>(EMPTY_FORM);
	const [creationError, setCreationError] = useState('');
	const [imageError, setImageError] = useState('');
	const [creatingState, setCreatingState] = useState<Record<string, boolean>>({});
	const [addModalType, setAddModalType] = useState<AddAttributeType | null>(null);
	const [addModalValues, setAddModalValues] = useState(EMPTY_ADD_VALUES);
	const [createdOptions, setCreatedOptions] = useState<CreatedOptions>(EMPTY_CREATED);

	const producteurOptions = useMemo(() => {
		const options = mergeUniqueByIri(createdOptions.producteurs, producteurs);
		const current = capsule?.producteur;
		const withCurrent = current?.['@id'] && !options.some((item) => item['@id'] === current['@id'])
			? [current, ...options]
			: options;
		return [...withCurrent].sort(sortByNom);
	}, [producteurs, capsule, createdOptions.producteurs]);
	const couleurOptions = useMemo(
		() => [...mergeUniqueByIri(createdOptions.couleurs, couleurs)].sort(sortByNom),
		[couleurs, createdOptions.couleurs],
	);
	const matiereOptions = useMemo(() => mergeUniqueByIri(createdOptions.matieres, matieres), [matieres, createdOptions.matieres]);
	const tailleOptions = useMemo(() => mergeUniqueByIri(createdOptions.tailles, tailles), [tailles, createdOptions.tailles]);
	const decorationOptions = useMemo(
		() => [...mergeUniqueByIri(createdOptions.decorations, decorations)].sort(sortByNom),
		[decorations, createdOptions.decorations],
	);
	const inscriptionOptions = useMemo(
		() => [...mergeUniqueByIri(createdOptions.inscriptions, inscriptions)].sort(sortByNom),
		[inscriptions, createdOptions.inscriptions],
	);

	const selectedProducteur = useMemo(
		() => producteurOptions.find((item) => item['@id'] === formData.producteur),
		[producteurOptions, formData.producteur],
	);

	const lieuOptions = useMemo(() => {
		if (!selectedProducteur) return [];

		const options = Array.isArray(selectedProducteur.lieux) ? selectedProducteur.lieux : [];
		const createdLieux = createdOptions.lieuxByProducteur[formData.producteur] || [];
		const mergedOptions = mergeUniqueByIri(createdLieux, options);

		const current = capsule?.lieu;
		const withCurrent = current?.['@id'] && !mergedOptions.some((item) => item['@id'] === current['@id'])
			? [current, ...mergedOptions]
			: mergedOptions;
		return [...withCurrent].sort(sortLieux);
	}, [selectedProducteur, capsule, createdOptions.lieuxByProducteur, formData.producteur]);

	useEffect(() => {
		setFormData(capsule ? formFromCapsule(capsule) : EMPTY_FORM);
	}, [capsule, open]);

	useEffect(() => {
		if (!open || capsule) return;

		setFormData((prev) => ({
			...prev,
			matiere: prev.matiere || matiereOptions[0]?.['@id'] || '',
			taille: prev.taille || tailleOptions[0]?.['@id'] || '',
		}));
	}, [open, capsule, matiereOptions, tailleOptions]);

	useEffect(() => {
		if (!open || !formData.producteur || capsule) return;

		const currentLieuStillValid = lieuOptions.some((item) => item['@id'] === formData.lieu);
		if (currentLieuStillValid) return;

		setFormData((prev) => ({
			...prev,
			lieu: lieuOptions[0]?.['@id'] || '',
		}));
	}, [open, capsule, formData.producteur, formData.lieu, lieuOptions]);

	useEffect(() => {
		if (!open) return;

		setCreationError('');
		setImageError('');
		setCreatingState({});
		setAddModalType(null);
		setAddModalValues(EMPTY_ADD_VALUES);
		setCreatedOptions(EMPTY_CREATED);
	}, [open]);

	const withCreating = async (key: string, action: () => Promise<void>) => {
		setCreationError('');
		setCreatingState((prev) => ({ ...prev, [key]: true }));
		try {
			await action();
		} catch {
			setCreationError('Creation impossible pour le moment.');
		} finally {
			setCreatingState((prev) => ({ ...prev, [key]: false }));
		}
	};

	const addCreatedItem = <K extends CreatedListKey>(key: K, created: CreatedOptions[K][number]) => {
		setCreatedOptions((prev) => ({
			...prev,
			[key]: mergeUniqueByIri([created as ApiResource], prev[key] as ApiResource[]),
		}));
	};

	const openAddModal = (type: AddAttributeType) => {
		setCreationError('');
		setAddModalValues(EMPTY_ADD_VALUES);
		setAddModalType(type);
	};

	const closeAddModal = () => {
		setAddModalType(null);
		setAddModalValues(EMPTY_ADD_VALUES);
	};

	const handleAddAttribute = async () => {
		if (!addModalType) return;

		if (addModalType === 'producteur') {
			const nom = addModalValues.nom.trim();
			if (!nom || !onCreateProducteur) return;

			await withCreating('producteur', async () => {
				const created = await onCreateProducteur(nom);
				if (!created?.['@id']) {
					setCreationError('Le producteur n\'a pas pu etre cree.');
					return;
				}

				addCreatedItem('producteurs', created);
				setFormData((prev) => ({ ...prev, producteur: created['@id'], lieu: '' }));
				closeAddModal();
			});
			return;
		}

		if (addModalType === 'lieu') {
			const nom = addModalValues.nom.trim();
			const pays = addModalValues.pays.trim();
			const region = addModalValues.region.trim();
			const producteurIri = formData.producteur;
			if (!nom || !pays || !onCreateLieu || !producteurIri) return;

			await withCreating('lieu', async () => {
				const created = await onCreateLieu({
					nom,
					pays,
					...(region ? { region } : {}),
					producteurs: [producteurIri],
				});
				if (!created?.['@id']) {
					setCreationError('Le lieu n\'a pas pu etre cree.');
					return;
				}

				setCreatedOptions((prev) => ({
					...prev,
					lieuxByProducteur: {
						...prev.lieuxByProducteur,
						[producteurIri]: mergeUniqueByIri([created], prev.lieuxByProducteur[producteurIri] || []),
					},
				}));

				setFormData((prev) => ({ ...prev, lieu: created['@id'] }));
				closeAddModal();
			});
			return;
		}

		if (addModalType === 'matiere') {
			const nom = addModalValues.nom.trim();
			if (!nom || !onCreateMatiere) return;

			await withCreating('matiere', async () => {
				const created = await onCreateMatiere(nom);
				if (!created?.['@id']) {
					setCreationError('La matiere n\'a pas pu etre creee.');
					return;
				}

				addCreatedItem('matieres', created);
				setFormData((prev) => ({ ...prev, matiere: created['@id'] }));
				closeAddModal();
			});
			return;
		}

		if (addModalType === 'taille') {
			const libelle = addModalValues.libelle.trim();
			const diametreMm = Number(addModalValues.diametreMm);
			const diametreCm = Number(addModalValues.diametreCm);
			if (!libelle || !onCreateTaille || Number.isNaN(diametreMm) || Number.isNaN(diametreCm)) return;

			await withCreating('taille', async () => {
				const created = await onCreateTaille({ libelle, diametreMm, diametreCm });
				if (!created?.['@id']) {
					setCreationError('La taille n\'a pas pu etre creee.');
					return;
				}

				addCreatedItem('tailles', created);
				setFormData((prev) => ({ ...prev, taille: created['@id'] }));
				closeAddModal();
			});
			return;
		}

		if (addModalType === 'couleur') {
			const nom = addModalValues.nom.trim();
			if (!nom || !onCreateCouleur) return;

			await withCreating('couleur', async () => {
				const created = await onCreateCouleur(nom);
				if (!created?.['@id']) {
					setCreationError('La couleur n\'a pas pu etre creee.');
					return;
				}

				addCreatedItem('couleurs', created);
				setFormData((prev) => ({
					...prev,
					couleurs: toggleInArray(prev.couleurs, created['@id']),
				}));
				closeAddModal();
			});
			return;
		}

		if (addModalType === 'decoration') {
			const nom = addModalValues.nom.trim();
			if (!nom || !onCreateDecoration) return;

			await withCreating('decoration', async () => {
				const created = await onCreateDecoration(nom);
				if (!created?.['@id']) {
					setCreationError('La decoration n\'a pas pu etre creee.');
					return;
				}

				addCreatedItem('decorations', created);
				setFormData((prev) => ({
					...prev,
					decorations: toggleInArray(prev.decorations, created['@id']),
				}));
				closeAddModal();
			});
			return;
		}

		const nom = addModalValues.nom.trim();
		if (!nom || !onCreateInscription) return;

		await withCreating('inscription', async () => {
			const created = await onCreateInscription(nom);
			if (!created?.['@id']) {
				setCreationError('L\'inscription n\'a pas pu etre creee.');
				return;
			}

			addCreatedItem('inscriptions', created);
			setFormData((prev) => ({
				...prev,
				inscriptions: toggleInArray(prev.inscriptions, created['@id']),
			}));
			closeAddModal();
		});
	};

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();

		if (formData.imageFile && formData.imageFile.size > MAX_IMAGE_SIZE_BYTES) {
			setImageError('L\'image doit faire 20 Mo maximum.');
			return;
		}

		// The parent closes the modal once the capsule is saved, so nothing is lost on failure.
		onSave(toCapsuleFormValues(formData));
	};

	const handleDelete = () => {
		if (!capsule?.id || !onDelete) return;
		onDelete(capsule.id);
	};

	return (
		<>
			<Dialog open={open} onOpenChange={onOpenChange}>
				<DialogContent className="flex max-h-[90vh] max-w-3xl flex-col overflow-hidden">
					<DialogHeader>
						<DialogTitle className="font-serif text-2xl">
							{isEditing ? 'Modifier la capsule' : 'Nouvelle capsule'}
						</DialogTitle>
					</DialogHeader>
					{creationError && (
						<p className="mt-2 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
							{creationError}
						</p>
					)}

					<form onSubmit={handleSubmit} className="mt-4 flex min-h-0 flex-1 flex-col">
						<FieldGroup className="min-h-0 flex-1 overflow-y-auto pr-1 pb-3">
							<div className="grid gap-4 sm:grid-cols-2">
								<Field className="sm:col-span-2">
									<div className="mb-2 flex items-center justify-between gap-2">
										<FieldLabel htmlFor="imageUpload" className="font-medium font-poppins">Image</FieldLabel>
										<Button
											type="button"
											variant="ghost"
											onClick={() => setFormData((prev) => ({
												...prev,
												image: '',
												imageFile: null,
												removeImage: true,
											}))}
											disabled={!formData.image && !formData.imageFile}
											className="h-7 px-2 text-xs cursor-pointer"
										>
											<X className="h-4 w-4" />
										</Button>
									</div>
									<Input
										id="imageUpload"
										type="file"
										accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
										onChange={(e) => {
											const file = e.target.files?.[0] || null;
											if (file && file.size > MAX_IMAGE_SIZE_BYTES) {
												setImageError('L\'image doit faire 20 Mo maximum.');
												setFormData((prev) => ({
													...prev,
													imageFile: null,
													removeImage: false,
												}));
												e.target.value = '';
												return;
											}

											setImageError('');
											setFormData((prev) => ({
												...prev,
												imageFile: file,
												removeImage: false,
											}));
										}}
										className="font-light font-poppins"
									/>
									{imageError && (
										<p className="mt-2 text-xs text-destructive font-poppins">
											{imageError}
										</p>
									)}
									{formData.imageFile && (
										<p className="mt-2 text-xs text-muted-foreground font-poppins">
											Nouveau fichier: {formData.imageFile.name}
										</p>
									)}
									{!formData.imageFile && formData.image && !formData.removeImage && (
										<p className="mt-2 truncate text-xs text-muted-foreground font-poppins">
											Image actuelle: {formData.image}
										</p>
									)}
									{formData.removeImage && (
										<p className="mt-2 text-xs text-muted-foreground font-poppins">
											L'image sera retiree a l'enregistrement.
										</p>
									)}
								</Field>
							</div>

							<div className="grid gap-4 sm:grid-cols-2">
								<Field>
									<div className="mb-2 flex items-center justify-between gap-2">
										<FieldLabel htmlFor="producteur" className="font-medium font-poppins">Producteur</FieldLabel>
										<Button
											type="button"
											variant="ghost"
											onClick={() => openAddModal('producteur')}
											className="h-7 w-7 p-0 cursor-pointer"
										>
											<Plus className="h-4 w-4" />
										</Button>
									</div>
									<Select
										value={formData.producteur || ''}
										onValueChange={(value: string) => setFormData({ ...formData, producteur: value, lieu: '' })}
									>
										<SelectTrigger id="producteur" className="font-light font-poppins">
											<SelectValue placeholder="Selectionner un producteur" />
										</SelectTrigger>
										<SelectContent>
											{producteurOptions.map((item) => (
												<SelectItem key={item.id} value={item['@id']} className="font-light font-poppins">
													{item.nom}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
								</Field>

								<Field>
									<div className="mb-2 flex items-center justify-between gap-2">
										<FieldLabel htmlFor="lieu" className="font-medium font-poppins">Lieu</FieldLabel>
										<Button
											type="button"
											variant="ghost"
											onClick={() => openAddModal('lieu')}
											disabled={!formData.producteur}
											className="h-7 w-7 p-0 cursor-pointer"
										>
											<Plus className="h-4 w-4" />
										</Button>
									</div>
									<Select
										value={formData.lieu || ''}
										onValueChange={(value: string) => setFormData({ ...formData, lieu: value })}
										disabled={!formData.producteur}
									>
										<SelectTrigger id="lieu" className="font-light font-poppins">
											<SelectValue placeholder={formData.producteur ? 'Selectionner un lieu' : 'Selectionner d\'abord un producteur'} />
										</SelectTrigger>
										<SelectContent>
											{lieuOptions.map((item) => (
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
									<div className="mb-2 flex items-center justify-between gap-2">
										<FieldLabel htmlFor="matiere" className="font-medium font-poppins">Matière</FieldLabel>
										<Button
											type="button"
											variant="ghost"
											onClick={() => openAddModal('matiere')}
											className="h-7 w-7 p-0 cursor-pointer"
										>
											<Plus className="h-4 w-4" />
										</Button>
									</div>
									<Select
										value={formData.matiere || ''}
										onValueChange={(value: string) => setFormData({ ...formData, matiere: value })}
									>
										<SelectTrigger id="matiere" className="font-light font-poppins">
											<SelectValue placeholder="Selectionner" />
										</SelectTrigger>
										<SelectContent>
											{matiereOptions.map((item) => (
												<SelectItem key={item.id} value={item['@id']} className="font-light font-poppins">
													{item.nom}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
								</Field>

								<Field>
									<div className="mb-2 flex items-center justify-between gap-2">
										<FieldLabel htmlFor="taille" className="font-medium font-poppins">Taille</FieldLabel>
										<Button
											type="button"
											variant="ghost"
											onClick={() => openAddModal('taille')}
											className="h-7 w-7 p-0 cursor-pointer"
										>
											<Plus className="h-4 w-4" />
										</Button>
									</div>
									<Select
										value={formData.taille || ''}
										onValueChange={(value: string) => setFormData({ ...formData, taille: value })}
									>
										<SelectTrigger id="taille" className="font-light font-poppins">
											<SelectValue placeholder="Selectionner" />
										</SelectTrigger>
										<SelectContent>
											{tailleOptions.map((item) => (
												<SelectItem key={item.id} value={item['@id']} className="font-light font-poppins">
													{item.libelle}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
								</Field>
							</div>

							<div className="space-y-3">
								<div className="flex items-center justify-between gap-2">
									<Label className="text-sm font-medium font-poppins">Couleurs</Label>
									<Button
										type="button"
										variant="ghost"
										onClick={() => openAddModal('couleur')}
										className="h-7 w-7 p-0 cursor-pointer"
									>
										<Plus className="h-4 w-4" />
									</Button>
								</div>
								<div className="max-h-40 space-y-2 overflow-y-auto rounded-lg border border-border p-3">
									{couleurOptions.map((item) => (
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
									<div className="mb-2 flex items-center justify-between gap-2">
										<FieldLabel className="font-medium font-poppins">Décorations</FieldLabel>
										<Button
											type="button"
											variant="ghost"
											onClick={() => openAddModal('decoration')}
											className="h-7 w-7 p-0 cursor-pointer"
										>
											<Plus className="h-4 w-4" />
										</Button>
									</div>
									<div className="max-h-40 space-y-2 overflow-y-auto rounded-lg border border-border p-3">
										{decorationOptions.map((item) => (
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
									<div className="mb-2 flex items-center justify-between gap-2">
										<FieldLabel className="font-medium font-poppins">Inscriptions</FieldLabel>
										<Button
											type="button"
											variant="ghost"
											onClick={() => openAddModal('inscription')}
											className="h-7 w-7 p-0 cursor-pointer"
										>
											<Plus className="h-4 w-4" />
										</Button>
									</div>
									<div className="max-h-40 space-y-2 overflow-y-auto rounded-lg border border-border p-3">
										{inscriptionOptions.map((item) => (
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

			<Dialog
				open={!!addModalType}
				onOpenChange={(isOpen) => {
					if (!isOpen) closeAddModal();
				}}
			>
				<DialogContent className="sm:max-w-md">
					<DialogHeader>
						<DialogTitle className="font-serif text-xl">
							{addModalType === 'producteur' && 'Ajouter un producteur'}
							{addModalType === 'lieu' && 'Ajouter un lieu'}
							{addModalType === 'matiere' && 'Ajouter une matiere'}
							{addModalType === 'taille' && 'Ajouter une taille'}
							{addModalType === 'couleur' && 'Ajouter une couleur'}
							{addModalType === 'decoration' && 'Ajouter une decoration'}
							{addModalType === 'inscription' && 'Ajouter une inscription'}
						</DialogTitle>
					</DialogHeader>

					<div className="space-y-3">
						{(addModalType === 'producteur' || addModalType === 'matiere' || addModalType === 'couleur' || addModalType === 'decoration' || addModalType === 'inscription') && (
							<Input
								autoFocus
								value={addModalValues.nom}
								onChange={(e) => setAddModalValues((prev) => ({ ...prev, nom: e.target.value }))}
								placeholder="Nom"
								className="font-light font-poppins"
							/>
						)}

						{addModalType === 'lieu' && (
							<div className="space-y-2">
								<Input
									autoFocus
									value={addModalValues.nom}
									onChange={(e) => setAddModalValues((prev) => ({ ...prev, nom: e.target.value }))}
									placeholder="Nom du lieu"
									className="font-light font-poppins"
								/>
								<Input
									value={addModalValues.region}
									onChange={(e) => setAddModalValues((prev) => ({ ...prev, region: e.target.value }))}
									placeholder="Region"
									className="font-light font-poppins"
								/>
								<Input
									value={addModalValues.pays}
									onChange={(e) => setAddModalValues((prev) => ({ ...prev, pays: e.target.value }))}
									placeholder="Pays"
									className="font-light font-poppins"
								/>
							</div>
						)}

						{addModalType === 'taille' && (
							<div className="space-y-2">
								<Input
									autoFocus
									value={addModalValues.libelle}
									onChange={(e) => setAddModalValues((prev) => ({ ...prev, libelle: e.target.value }))}
									placeholder="Libelle"
									className="font-light font-poppins"
								/>
								<Input
									type="number"
									value={addModalValues.diametreMm}
									onChange={(e) => setAddModalValues((prev) => ({ ...prev, diametreMm: e.target.value }))}
									placeholder="Diametre en mm"
									className="font-light font-poppins"
								/>
								<Input
									type="number"
									value={addModalValues.diametreCm}
									onChange={(e) => setAddModalValues((prev) => ({ ...prev, diametreCm: e.target.value }))}
									placeholder="Diametre en cm"
									className="font-light font-poppins"
								/>
							</div>
						)}
					</div>

					<div className="mt-5 flex justify-end gap-2">
						<Button type="button" variant="outline" onClick={closeAddModal} className="font-medium font-poppins">
							Annuler
						</Button>
						<Button
							type="button"
							onClick={handleAddAttribute}
							disabled={
								(addModalType === 'lieu' && (!addModalValues.nom.trim() || !addModalValues.pays.trim())) ||
								(addModalType === 'taille' && (!addModalValues.libelle.trim() || addModalValues.diametreMm.trim() === '' || addModalValues.diametreCm.trim() === '')) ||
								((addModalType === 'producteur' || addModalType === 'matiere' || addModalType === 'couleur' || addModalType === 'decoration' || addModalType === 'inscription') && !addModalValues.nom.trim()) ||
								!!(addModalType && creatingState[addModalType])
							}
							className="font-medium font-poppins"
						>
							{addModalType && creatingState[addModalType] ? 'Ajout...' : 'Ajouter'}
						</Button>
					</div>
				</DialogContent>
			</Dialog>
		</>
	);
}
