import {
	Star,
	Heart,
	Edit2,
	Tag,
	Info,
	Ruler,
	Paintbrush,
	WholeWord,
	SprayCan,
	ListOrdered,
	InspectionPanel,
	Search,
} from 'lucide-react';
import type { APICapsule, CapsuleItem } from '../../utils/types';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import {
	Sheet,
	SheetContent,
	SheetHeader,
} from '../ui/sheet';
import { getImageUrl } from '../../utils/functions/get-image-url';
import { formatPrice } from '../../utils/price';

interface CapsuleDetailProps {
	capsule: APICapsule | null;
	open: boolean;
	onOpenChange: (open: boolean) => void;
	onEdit: (capsule: APICapsule) => void;
	onToggleFavorite: (id: string) => void;
	onCreateCapsuleItem: (capsule: APICapsule) => void;
	onEditCapsuleItem: (capsule: APICapsule, item: CapsuleItem) => void;
	canManage?: boolean;
}

export function CapsuleDetail({
	capsule,
	open,
	onOpenChange,
	onEdit,
	onToggleFavorite,
	onCreateCapsuleItem,
	onEditCapsuleItem,
	canManage = true,
}: CapsuleDetailProps) {
	if (!capsule) return null;

	const imagePath = capsule.image ? getImageUrl(capsule.image) : '';
	const handleQuickWebSearch = () => {
		const inscriptionsQuery = capsule.inscriptions.map((inscription) => inscription.nom).join(' ');
		const query = `capsule ${capsule.producteur.nom} ${inscriptionsQuery}`.trim();
		const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(query)}`;
		window.open(searchUrl, '_blank', 'noopener,noreferrer');
	};

	return (
		<Sheet open={open} onOpenChange={onOpenChange}>
			<SheetContent showClose={false} className="w-full overflow-y-auto sm:max-w-lg">
				<SheetHeader className="text-left">
					<div className="flex items-start justify-between">
						<div>
							<h2 className="font-serif text-2xl font-bold text-foreground">{capsule.producteur.nom}</h2>
							<p className="mt-1 text-muted-foreground font-poppins">
								{capsule.lieu.nom}, {capsule.lieu.pays}
							</p>
						</div>
						<button
							onClick={() => onToggleFavorite(capsule.id)}
							className="rounded-full p-2 transition-colors hover:bg-muted"
						>
							<Heart
								className={`h-6 w-6 ${capsule.isFavorite ? 'fill-red-500 text-red-500' : 'text-muted-foreground'}`}
							/>
						</button>
					</div>
				</SheetHeader>

				{/* Large Capsule Visual */}
				<div className="my-4 flex justify-center">
					<div className="relative h-48 w-48 rounded-full shadow-2xl ring-4 ring-primary/20 overflow-hidden">
						{imagePath ? (
							<img
								src={imagePath}
								alt={`Capsule ${capsule.id}`}
								className="w-full h-full object-cover"
							/>
						) : (
							<div className="w-full h-full bg-linear-to-br from-white/30 via-transparent to-transparent" />
						)}
						{/* Shine effect */}
						<div className="absolute inset-0 rounded-full bg-linear-to-br from-white/30 via-transparent to-transparent" />
						{/* Inner ring */}
						<div className="absolute inset-4 rounded-full border-2 border-white/20" />
					</div>
				</div>

				{/* Details */}
				<div className="mx-4 mt-4 space-y-4">
					<div className="grid grid-cols-2 gap-4">
						<div className="rounded-xl bg-muted p-4">
							<div className="flex items-center gap-2 text-muted-foreground">
								<Tag className="h-4 w-4" />
								<span className="text-sm font-lexend">Matière</span>
							</div>
							<p className="mt-1 text-lg font-semibold text-foreground font-poppins">
								{capsule.matiere?.nom ?? '—'}
							</p>
						</div>

						<div className="rounded-xl bg-muted p-4">
							<div className="flex items-center gap-2 text-muted-foreground">
								<Ruler className="h-4 w-4" />
								<span className="text-sm font-lexend">Taille</span>
							</div>
							<p className="mt-1 text-lg font-semibold text-foreground font-poppins">
								{capsule.taille?.libelle ?? '—'}
							</p>
						</div>

						<div className="rounded-xl bg-muted p-4">
							<div className="flex items-center gap-2 text-muted-foreground">
								<InspectionPanel className="h-4 w-4" />
								<span className="text-sm font-lexend">Avec muselet ?</span>
							</div>
							<p className="mt-1 text-lg font-semibold text-foreground font-poppins">
								{capsule.muselet ? 'Oui' : 'Non'}
							</p>
						</div>

						<div className="rounded-xl bg-muted p-4">
							<div className="flex items-center gap-2 text-muted-foreground">
								<ListOrdered className="h-4 w-4" />
								<span className="text-sm font-lexend">Quantité</span>
							</div>
							<p className="mt-1 text-lg font-semibold text-foreground font-poppins">
								{capsule.capsuleItems.length} capsule{capsule.capsuleItems.length > 1 ? 's' : ''}
							</p>
						</div>
					</div>

					{/* Couleurs */}
					{capsule.couleurs.length > 0 && (
						<div className="rounded-xl bg-muted p-4">
							<div className="flex items-center gap-2 text-muted-foreground">
								<Paintbrush className="h-4 w-4" />
								<span className="text-sm font-lexend">Couleurs ({capsule.couleurs.length})</span>
							</div>
							<div className="mt-2 flex flex-wrap gap-2 text-sm text-foreground font-medium font-poppins">
								{capsule.couleurs.map((couleur) => (
									<Badge
										key={couleur.id}
										variant="secondary"
										className="rounded-[5px] px-2 py-1"
									>
										{couleur.nom}
									</Badge>
								))}
							</div>
						</div>
					)}

					{/* Inscriptions */}
					{capsule.inscriptions.length > 0 && (
						<div className="rounded-xl bg-muted p-4">
							<div className="flex items-center gap-2 text-muted-foreground">
								<WholeWord className="h-4 w-4" />
								<span className="text-sm font-lexend">Inscriptions ({capsule.inscriptions.length})</span>
							</div>
							<div className="mt-2 flex flex-wrap gap-2 text-sm text-foreground font-medium font-poppins">
								{capsule.inscriptions.map((inscription) => (
									<Badge
										key={inscription.id}
										variant="secondary"
										className="rounded-[5px] px-2 py-1"
									>
										{inscription.nom}
									</Badge>
								))}
							</div>
						</div>
					)}

					{/* Decorations */}
					{capsule.decorations.length > 0 && (
						<div className="rounded-xl bg-muted p-4">
							<div className="flex items-center gap-2 text-muted-foreground">
								<SprayCan className="h-4 w-4" />
								<span className="text-sm font-lexend">Décorations ({capsule.decorations.length})</span>
							</div>
							<div className="mt-2 flex flex-wrap gap-2 text-sm text-foreground font-medium font-poppins">
								{capsule.decorations.map((decoration) => (
									<Badge
										key={decoration.id}
										variant="secondary"
										className="rounded-[5px] px-2 py-1"
									>
										{decoration.nom}
									</Badge>
								))}
							</div>
						</div>
					)}
				</div>

				{/* Capsule Items */}
				<div className="mx-4 space-y-4">
					<div className="flex items-center justify-between">
						<h3 className="font-serif text-xl font-bold text-foreground">Détails des Capsules</h3>
						{canManage && (
							<Button
								variant="outline"
								size="sm"
								onClick={() => onCreateCapsuleItem(capsule)}
								className="font-medium font-poppins cursor-pointer"
							>
								Ajouter une capsule
							</Button>
						)}
					</div>
					{capsule.capsuleItems.map((item, index) => (
						(() => {
							const etatNote = typeof item.etat?.note === 'number' ? item.etat.note : 0;
							const etatLibelle = item.etat?.libelle || 'Etat indisponible';

							return (
								<div
									key={item.id}
									onClick={() => {
										if (canManage) onEditCapsuleItem(capsule, item);
									}}
									className={`relative flex flex-col rounded-xl bg-muted p-4 gap-2 ${canManage ? 'cursor-pointer' : ''}`}
								>
									{formatPrice(item.prixEstime) && (
										<div className="absolute right-3 top-3 z-10">
											<Badge className="text-xs shadow-lg bg-primary/90 font-poppins">
												{formatPrice(item.prixEstime)}
											</Badge>
										</div>
									)}
									<div className="flex items-center gap-2 text-muted-foreground">
										<Info className="h-4 w-4" />
										<span className="text-sm font-lexend">Capsule #{index + 1}</span>
									</div>
									<div className="flex items-center gap-1">
										{[...Array(5)].map((_, i) => (
											<Star
												key={i}
												className={`h-4 w-4 ${i < Math.round(etatNote) ? 'fill-primary text-primary' : 'text-muted'}`}
											/>
										))}
										<p className="text-sm font-medium font-poppins">
											<span className="font-bold">{etatNote.toFixed(1)} / 5.0</span> <span className="text-muted-foreground">({etatLibelle})</span>
										</p>
									</div>
								</div>
							);
						})()
					))}
				</div>

				<div className="mx-4 mb-4 space-y-2">
					{/* Quick Web Search */}
					<Button
						onClick={handleQuickWebSearch}
						variant="outline"
						className="w-full gap-2 font-medium font-poppins cursor-pointer"
					>
						<Search className="h-4 w-4" />
						Recherche web rapide
					</Button>

					{/* Edit Button */}
					{canManage && (
						<Button
							onClick={() => {
								onOpenChange(false);
								onEdit(capsule);
							}}
							className="w-full gap-2 font-medium font-poppins cursor-pointer"
						>
							<Edit2 className="h-4 w-4" />
							Modifier cette capsule
						</Button>
					)}
				</div>
			</SheetContent>
		</Sheet>
	);
}
