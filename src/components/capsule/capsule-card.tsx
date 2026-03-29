import { Heart, Star, Edit2, Eye } from 'lucide-react';
import { APICapsule } from '../../utils/types';
import { Badge } from '../ui/badge';

interface CapsuleCardProps {
	capsule: APICapsule;
	onEdit: (capsule: APICapsule) => void;
	onView: (capsule: APICapsule) => void;
	onToggleFavorite: (id: number) => void;
	viewMode?: 'grid' | 'list';
}

function CapsuleVisual({ capsule, size = 'md' }: { capsule: APICapsule; size?: 'sm' | 'md' | 'lg' }) {
	const sizeClasses = {
		sm: 'h-16 w-16',
		md: 'h-24 w-24 sm:h-28 sm:w-28',
		lg: 'h-32 w-32',
	};

	const imagePath = capsule.image ? `/assets/capsules/${capsule.image}` : '';
	const primaryColor = capsule.couleurs[0]?.nom || 'transparent';

	return (
		<div
			className={`${sizeClasses[size]} relative shrink-0 rounded-full shadow-lg ring-2 ring-primary/20 transition-all duration-300 group-hover:shadow-xl group-hover:ring-primary/40 overflow-hidden`}
		>
			{imagePath ? (
				<img
					src={imagePath}
					alt={`Capsule ${capsule.id}`}
					className="w-full h-full object-cover"
				/>
			) : (
				<div
					className="w-full h-full"
					title={primaryColor}
				/>
			)}
			{/* Shine effect */}
			<div className="absolute inset-0 rounded-full bg-linear-to-br from-white/20 via-transparent to-transparent" />
			{/* Inner ring */}
			<div className="absolute inset-2 rounded-full border border-white/20" />
		</div>
	);
}

export function CapsuleCard({ capsule, onEdit, onView, onToggleFavorite, viewMode = 'grid' }: CapsuleCardProps) {
	const rating = capsule.capsuleItems[0]?.etat?.note || 3;
	const etatLabel = capsule.capsuleItems[0]?.etat?.libelle || 'Non évalué';

	if (viewMode === 'list') {
		return (
			<div className="group flex items-center gap-4 rounded-xl border border-border bg-card p-3 transition-all duration-300 hover:border-primary/30 hover:bg-card/80 hover:shadow-lg sm:gap-6 sm:p-4">
				<CapsuleVisual capsule={capsule} size="sm" />

				<div className="min-w-0 flex-1">
					<div className="flex items-start justify-between gap-2">
						<div className="min-w-0 flex-1">
							<h3 className="truncate font-serif text-base font-semibold text-foreground sm:text-lg">
								ID #{capsule.id}
							</h3>
							<p className="truncate text-sm text-muted-foreground">{capsule.producteur.nom}</p>
						</div>
						<div className="flex items-center gap-1">
							{[...Array(5)].map((_, i) => (
								<Star
									key={i}
									className={`h-3 w-3 sm:h-4 sm:w-4 ${i < rating ? 'fill-primary text-primary' : 'text-muted'
										}`}
								/>
							))}
						</div>
					</div>

					<div className="mt-2 flex flex-wrap items-center gap-2">
						<Badge variant="secondary" className="text-xs">
							{etatLabel}
						</Badge>
						<Badge variant="outline" className="text-xs">
							{capsule.matiere.nom}
						</Badge>
						<span className="text-xs text-muted-foreground">
							{capsule.lieu.nom} • {capsule.taille.libelle}
						</span>
					</div>
				</div>

				<div className="flex items-center gap-1 sm:gap-2">
					<button
						onClick={() => onToggleFavorite(capsule.id)}
						className="rounded-lg p-2 transition-colors hover:bg-muted"
					>
						<Heart
							className={`h-4 w-4 sm:h-5 sm:w-5 ${capsule.isFavorite ? 'fill-red-500 text-red-500' : 'text-muted-foreground'
								}`}
						/>
					</button>
					<button
						onClick={() => onView(capsule)}
						className="rounded-lg p-2 transition-colors hover:bg-muted"
					>
						<Eye className="h-4 w-4 text-muted-foreground sm:h-5 sm:w-5" />
					</button>
					<button
						onClick={() => onEdit(capsule)}
						className="rounded-lg p-2 transition-colors hover:bg-muted"
					>
						<Edit2 className="h-4 w-4 text-muted-foreground sm:h-5 sm:w-5" />
					</button>
				</div>
			</div>
		);
	}

	return (
		<div className="group relative overflow-hidden rounded-2xl border border-border bg-card transition-all duration-500 hover:border-primary/30 hover:shadow-2xl hover:shadow-primary/10">
			{/* Favorite button */}
			<button
				onClick={() => onToggleFavorite(capsule.id)}
				className="absolute right-3 top-3 z-10 rounded-full bg-card/80 p-2 opacity-0 shadow-lg backdrop-blur-sm transition-all duration-300 hover:scale-110 group-hover:opacity-100"
			>
				<Heart
					className={`h-4 w-4 ${capsule.isFavorite ? 'fill-red-500 text-red-500' : 'text-muted-foreground'}`}
				/>
			</button>

			{/* Decoration indicator */}
			{capsule.decorations.length > 0 && (
				<div className="absolute left-3 top-3 z-10">
					<Badge className="text-xs shadow-lg bg-primary/90">
						{capsule.capsuleItems.length} capsule{capsule.capsuleItems.length > 1 ? 's' : ''}
					</Badge>
				</div>
			)}

			{/* Capsule visual */}
			<div className="flex items-center justify-center bg-linear-to-b from-muted/50 to-transparent px-6 pb-4 pt-14">
				<CapsuleVisual capsule={capsule} />
			</div>

			{/* Content */}
			<div className="space-y-3 p-4 pt-0">
				<div className="text-center">
					<h3 className="font-serif text-lg font-semibold leading-tight text-foreground">
						Capsule #{capsule.id}
					</h3>
					<p className="mt-1 text-sm text-muted-foreground">{capsule.producteur.nom}</p>
				</div>

				{/* Rating */}
				<div className="flex items-center justify-center gap-1">
					{[...Array(5)].map((_, i) => (
						<Star
							key={i}
							className={`h-4 w-4 ${i < rating ? 'fill-primary text-primary' : 'text-muted'
								}`}
						/>
					))}
				</div>

				{/* Meta info */}
				<div className="flex flex-wrap items-center justify-center gap-2">
					<Badge variant="outline" className="text-xs">
						{capsule.matiere.nom}
					</Badge>
					<Badge variant="secondary" className="text-xs">
						{etatLabel}
					</Badge>
					<Badge variant="outline" className="text-xs">
						{capsule.taille.libelle}
					</Badge>
				</div>

				{/* Colors and location */}
				<div className="space-y-2">
					<div className="flex flex-wrap justify-center gap-1">
						{capsule.couleurs.map((couleur) => (
							<span key={couleur.id} className="text-xs px-2 py-1 rounded-full bg-muted text-muted-foreground">
								{couleur.nom}
							</span>
						))}
					</div>
					<p className="text-xs text-center text-muted-foreground">
						{capsule.lieu.nom}, {capsule.lieu.pays}
					</p>
				</div>

				{/* Inscriptions */}
				{capsule.inscriptions.length > 0 && (
					<div className="flex flex-wrap justify-center gap-1">
						{capsule.inscriptions.map((insc) => (
							<Badge key={insc.id} variant="secondary" className="text-xs">
								{insc.nom}
							</Badge>
						))}
					</div>
				)}

				{/* Action buttons */}
				<div className="flex gap-2 pt-2">
					<button
						onClick={() => onView(capsule)}
						className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-muted py-2 text-sm font-medium text-foreground transition-all duration-200 hover:bg-muted/80"
					>
						<Eye className="h-4 w-4" />
						Voir
					</button>
					<button
						onClick={() => onEdit(capsule)}
						className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary py-2 text-sm font-medium text-primary-foreground transition-all duration-200 hover:bg-primary/90"
					>
						<Edit2 className="h-4 w-4" />
						Modifier
					</button>
				</div>
			</div>
		</div>
	);
}
