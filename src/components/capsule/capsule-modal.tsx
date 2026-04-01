import { useEffect, useMemo, useState } from 'react';
import { APICapsule } from '../../utils/types';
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
	onCreateProducteur?: (nom: string) => Promise<any>;
	onCreateLieu?: (payload: { nom: string; pays: string; producteurId?: string }) => Promise<any>;
	onCreateMatiere?: (nom: string) => Promise<any>;
	onCreateTaille?: (payload: {
		libelle: string;
		diametreMm: number;
		diametreCm: number;
	}) => Promise<any>;
	onCreateCouleur?: (nom: string) => Promise<any>;
	onCreateDecoration?: (nom: string) => Promise<any>;
	onCreateInscription?: (nom: string) => Promise<any>;
}

type AddAttributeType = 'producteur' | 'lieu' | 'matiere' | 'taille' | 'couleur' | 'decoration' | 'inscription';

const MAX_IMAGE_SIZE_BYTES = 20 * 1024 * 1024;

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

	const [formData, setFormData] = useState<any>({
		producteur: '',
		couleurs: [],
		image: '',
		imageFile: null,
		removeImage: false,
		lieu: '',
		matiere: '',
		taille: '',
		decorations: [],
		inscriptions: [],
		muselet: false,
		isFavorite: false,
	});

	const [creationError, setCreationError] = useState('');
	const [imageError, setImageError] = useState('');
	const [creatingState, setCreatingState] = useState<Record<string, boolean>>({});
	const [addModalType, setAddModalType] = useState<AddAttributeType | null>(null);
	const [addModalValues, setAddModalValues] = useState({
		nom: '',
		pays: '',
		region: '',
		libelle: '',
		diametreMm: '',
		diametreCm: '',
	});

	const [createdOptions, setCreatedOptions] = useState<any>({
		producteurs: [],
		couleurs: [],
		matieres: [],
		tailles: [],
		decorations: [],
		inscriptions: [],
		lieuxByProducteur: {},
	});

	const toggleInArray = (arr: string[], value: string) => (
		arr.includes(value) ? arr.filter((item) => item !== value) : [...arr, value]
	);

	const toOptions = (source: any) => {
		if (Array.isArray(source)) return source;
		if (source?.member && Array.isArray(source.member)) return source.member;
		return [];
	};

	const mergeUniqueByIri = (primary: any[], secondary: any[] = []) => {
		const map = new Map<string, any>();
		[...primary, ...secondary].forEach((item) => {
			if (!item?.['@id']) return;
			map.set(item['@id'], item);
		});
		return [...map.values()];
	};

	const sortByNom = (a: any, b: any) => (
		(a?.nom || '').localeCompare(b?.nom || '', 'fr', { sensitivity: 'base' })
	);

	const sortLieux = (a: any, b: any) => {
		const byNom = (a?.nom || '').localeCompare(b?.nom || '', 'fr', { sensitivity: 'base' });
		if (byNom !== 0) return byNom;

		return (a?.pays || '').localeCompare(b?.pays || '', 'fr', { sensitivity: 'base' });
	};

	const producteurOptions = useMemo(() => {
		const options = mergeUniqueByIri(createdOptions.producteurs, toOptions(producteurs));
		if (!capsule?.producteur?.['@id']) return [...options].sort(sortByNom);

		const alreadyPresent = options.some((item: any) => item['@id'] === capsule.producteur['@id']);
		const nextOptions = alreadyPresent ? options : [capsule.producteur, ...options];
		return [...nextOptions].sort(sortByNom);
	}, [producteurs, capsule, createdOptions.producteurs]);
	const couleurOptions = useMemo(
		() => [...mergeUniqueByIri(createdOptions.couleurs, toOptions(couleurs))]
			.sort((a: any, b: any) => (a?.nom || '').localeCompare(b?.nom || '', 'fr', { sensitivity: 'base' })),
		[couleurs, createdOptions.couleurs],
	);
	const matiereOptions = useMemo(() => mergeUniqueByIri(createdOptions.matieres, toOptions(matieres)), [matieres, createdOptions.matieres]);
	const tailleOptions = useMemo(() => mergeUniqueByIri(createdOptions.tailles, toOptions(tailles)), [tailles, createdOptions.tailles]);
	const decorationOptions = useMemo(
		() => [...mergeUniqueByIri(createdOptions.decorations, toOptions(decorations))]
			.sort((a: any, b: any) => (a?.nom || '').localeCompare(b?.nom || '', 'fr', { sensitivity: 'base' })),
		[decorations, createdOptions.decorations],
	);
	const inscriptionOptions = useMemo(
		() => [...mergeUniqueByIri(createdOptions.inscriptions, toOptions(inscriptions))]
			.sort((a: any, b: any) => (a?.nom || '').localeCompare(b?.nom || '', 'fr', { sensitivity: 'base' })),
		[inscriptions, createdOptions.inscriptions],
	);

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

		const createdLieux = createdOptions.lieuxByProducteur?.[formData.producteur] || [];
		const mergedOptions = mergeUniqueByIri(createdLieux, options);

		if (!capsule?.lieu?.['@id']) return [...mergedOptions].sort(sortLieux);
		const alreadyPresent = options.some((item: any) => item['@id'] === capsule.lieu['@id']);
		const nextOptions = alreadyPresent ? mergedOptions : [capsule.lieu, ...mergedOptions];
		return [...nextOptions].sort(sortLieux);
	}, [selectedProducteur, capsule, createdOptions.lieuxByProducteur, formData.producteur]);

	useEffect(() => {
		if (capsule) {
			setFormData({
				producteur: capsule.producteur?.['@id'] || '',
				couleurs: capsule.couleurs?.map((c) => c['@id']) || [],
				image: capsule.image || '',
				imageFile: null,
				removeImage: false,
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
				imageFile: null,
				removeImage: false,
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

	useEffect(() => {
		if (!open) return;

		setCreationError('');
		setImageError('');
		setCreatingState({});
		setAddModalType(null);
		setAddModalValues({
			nom: '',
			pays: '',
			region: '',
			libelle: '',
			diametreMm: '',
			diametreCm: '',
		});
		setCreatedOptions({
			producteurs: [],
			couleurs: [],
			matieres: [],
			tailles: [],
			decorations: [],
			inscriptions: [],
			lieuxByProducteur: {},
		});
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

	const addCreatedItem = (key: string, created: any) => {
		setCreatedOptions((prev: any) => ({
			...prev,
			[key]: mergeUniqueByIri([created], prev[key]),
		}));
	};

	const openAddModal = (type: AddAttributeType) => {
		setCreationError('');
		setAddModalValues({
			nom: '',
			pays: '',
			region: '',
			libelle: '',
			diametreMm: '',
			diametreCm: '',
		});
		setAddModalType(type);
	};

	const closeAddModal = () => {
		setAddModalType(null);
		setAddModalValues({
			nom: '',
			pays: '',
			region: '',
			libelle: '',
			diametreMm: '',
			diametreCm: '',
		});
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
				setFormData((prev: any) => ({ ...prev, producteur: created['@id'], lieu: '' }));
				closeAddModal();
			});
			return;
		}

		if (addModalType === 'lieu') {
			const nom = addModalValues.nom.trim();
			const pays = addModalValues.pays.trim();
			if (!nom || !pays || !onCreateLieu || !formData.producteur) return;

			await withCreating('lieu', async () => {
				const created = await onCreateLieu({ nom, pays, producteurId: formData.producteur });
				if (!created?.['@id']) {
					setCreationError('Le lieu n\'a pas pu etre cree.');
					return;
				}

				setCreatedOptions((prev: any) => ({
					...prev,
					lieuxByProducteur: {
						...prev.lieuxByProducteur,
						[formData.producteur]: mergeUniqueByIri(
							[created],
							prev.lieuxByProducteur?.[formData.producteur] || [],
						),
					},
				}));

				setFormData((prev: any) => ({ ...prev, lieu: created['@id'] }));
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
				setFormData((prev: any) => ({ ...prev, matiere: created['@id'] }));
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
				setFormData((prev: any) => ({ ...prev, taille: created['@id'] }));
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
				setFormData((prev: any) => ({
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
				setFormData((prev: any) => ({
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
			setFormData((prev: any) => ({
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

		const payload: any = {
			producteur: formData.producteur,
			couleurs: formData.couleurs,
			image: formData.image,
			imageFile: formData.imageFile,
			removeImage: formData.removeImage,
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
											onClick={() => setFormData((prev: any) => ({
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
										accept="image/*"
										onChange={(e) => {
											const file = e.target.files?.[0] || null;
											if (file && file.size > MAX_IMAGE_SIZE_BYTES) {
												setImageError('L\'image doit faire 20 Mo maximum.');
												setFormData((prev: any) => ({
													...prev,
													imageFile: null,
													removeImage: false,
												}));
												e.target.value = '';
												return;
											}

											setImageError('');
											setFormData((prev: any) => ({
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
											{producteurOptions.map((item: any) => (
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
											{matiereOptions.map((item: any) => (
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
