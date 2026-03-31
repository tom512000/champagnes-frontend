import { Heart, Edit2, Eye } from 'lucide-react';
import { APICapsule } from '../../utils/types';
import { Badge } from '../ui/badge';
import { getImageUrl } from '../../utils/functions/get-image-url';

interface CapsuleCardProps {
	capsule: APICapsule;
	onEdit: (capsule: APICapsule) => void;
	onView: (capsule: APICapsule) => void;
	onToggleFavorite: (id: number) => void;
	viewMode?: 'grid' | 'list';
	canManage?: boolean;
}

const colorNameMap: Record<string, string> = {
	noir: '#111111',
	blanc: '#f5f5f5',
	rouge: '#c1121f',
	bleu: '#1d4ed8',
	vert: '#15803d',
	jaune: '#eab308',
	or: '#d4af37',
	argent: '#9ca3af',
	rose: '#ec4899',
	orange: '#f97316',
	violet: '#7c3aed',
	marron: '#8b5a2b',
	gris: '#6b7280',
};

function toCssColor(color: string | undefined, fallback = '#d4af37') {
	if (!color) return fallback;
	const normalized = color.toLowerCase().trim();
	if (normalized.startsWith('#')) return normalized;
	if (normalized.startsWith('rgb(') || normalized.startsWith('hsl(')) return normalized;
	return colorNameMap[normalized] || fallback;
}

function getPatternStyle(capsule: APICapsule): string {
	const first = toCssColor(capsule.couleurs[0]?.nom, '#d4af37');
	const second = toCssColor(capsule.couleurs[1]?.nom, '#8b6914');
	const patterns = ['striped', 'dotted', 'checkered', 'gradient', 'solid'] as const;
	const pattern = patterns[capsule.id % patterns.length];

	switch (pattern) {
		case 'striped':
			return `repeating-linear-gradient(45deg, ${first}, ${first} 4px, ${second} 4px, ${second} 8px)`;
		case 'dotted':
			return `radial-gradient(circle at 25% 25%, ${second} 2px, transparent 2px), radial-gradient(circle at 75% 75%, ${second} 2px, transparent 2px), ${first}`;
		case 'checkered':
			return `repeating-conic-gradient(${first} 0% 25%, ${second} 0% 50%) 50% / 16px 16px`;
		case 'gradient':
			return `linear-gradient(135deg, ${first} 0%, ${second} 100%)`;
		default:
			return first;
	}
}

function CapsuleVisual({ capsule, size = 'md' }: { capsule: APICapsule; size?: 'sm' | 'md' | 'lg' }) {
	const sizeClasses = {
		sm: 'h-16 w-16',
		md: 'h-24 w-24 sm:h-28 sm:w-28',
		lg: 'h-32 w-32',
	};

	const imagePath = capsule.image ? getImageUrl(capsule.image) : '';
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
					style={{ background: getPatternStyle(capsule) }}
				/>
			)}
			{/* Shine effect */}
			<div className="absolute inset-0 rounded-full bg-linear-to-br from-white/20 via-transparent to-transparent" />
			{/* Inner ring */}
			<div className="absolute inset-2 rounded-full border border-white/20" />
		</div>
	);
}

export function CapsuleCard({ capsule, onEdit, onView, onToggleFavorite, viewMode = 'grid', canManage = true }: CapsuleCardProps) {
	if (viewMode === 'list') {
		return (
			<div className="group flex items-center gap-4 rounded-xl border border-border bg-card p-3 transition-all duration-300 hover:border-primary/30 hover:bg-card/80 hover:shadow-lg sm:gap-6 sm:p-4">
				<CapsuleVisual capsule={capsule} size="sm" />

				<div className="min-w-0 flex-1">
					<div className="flex items-start justify-between gap-2">
						<div className="min-w-0 flex-1">
							<h3 className="truncate font-serif text-base font-semibold text-foreground sm:text-lg">
								{capsule.producteur.nom}
							</h3>
							<p className="truncate text-sm text-muted-foreground">
								{capsule.lieu.nom}
							</p>
						</div>
					</div>

					<div className="mt-2 flex flex-wrap items-center gap-2">
						<Badge variant="outline" className="text-xs">
							{capsule.matiere.nom}
						</Badge>
						<Badge variant="outline" className="text-xs">
							{capsule.taille.libelle}
						</Badge>
						<Badge variant="outline" className="text-xs">
							{capsule.muselet ? 'Avec muselet' : 'Sans muselet'}
						</Badge>
						<Badge className="text-xs shadow-lg bg-primary/90">
							{capsule.capsuleItems.length} capsule{capsule.capsuleItems.length > 1 ? 's' : ''}
						</Badge>
					</div>
				</div>

				<div className="flex items-center gap-1 sm:gap-2">
					<button
						onClick={() => onToggleFavorite(capsule.id)}
						className="rounded-lg p-2 transition-colors hover:bg-muted"
					>
						<Heart
							className={`h-4 w-4 sm:h-5 sm:w-5 ${capsule.isFavorite ? 'fill-red-500 text-red-500' : 'text-muted-foreground'} ${canManage && 'cursor-pointer'}`}
						/>
					</button>
					<button
						onClick={() => onView(capsule)}
						className="rounded-lg p-2 transition-colors hover:bg-muted"
					>
						<Eye className="h-4 w-4 text-muted-foreground sm:h-5 sm:w-5" />
					</button>
					{canManage && (
						<button
							onClick={() => onEdit(capsule)}
							className="rounded-lg p-2 transition-colors hover:bg-muted"
						>
							<Edit2 className="h-4 w-4 text-muted-foreground sm:h-5 sm:w-5" />
						</button>
					)}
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
					className={`h-4 w-4 ${capsule.isFavorite ? 'fill-red-500 text-red-500' : 'text-muted-foreground'} ${canManage && 'cursor-pointer'}`}
				/>
			</button>

			{/* Capsule count badge */}
			<div className="absolute left-3 top-3 z-10">
				<Badge className="text-xs shadow-lg bg-primary/90">
					{capsule.capsuleItems.length} capsule{capsule.capsuleItems.length > 1 ? 's' : ''}
				</Badge>
			</div>

			{/* Capsule visual */}
			<div className="flex items-center justify-center bg-linear-to-b from-muted/50 to-transparent px-6 pb-4 pt-14">
				<CapsuleVisual capsule={capsule} />
			</div>

			{/* Content */}
			<div className="space-y-3 p-4 pt-0">
				<div className="text-center">
					<h3 className="font-serif text-lg font-semibold leading-tight text-foreground text-ellipsis whitespace-nowrap overflow-hidden">
						{capsule.producteur.nom}
					</h3>
					<p className="mt-1 text-sm text-muted-foreground">
						{capsule.lieu.nom}, {capsule.lieu.pays}
					</p>
				</div>

				{/* Meta info */}
				<div className="flex flex-wrap items-center justify-center gap-2">
					<Badge variant="outline" className="text-xs">
						{capsule.matiere.nom}
					</Badge>
					<Badge variant="outline" className="text-xs">
						{capsule.taille.libelle}
					</Badge>
					<Badge variant="outline" className="text-xs">
						{capsule.muselet ? 'Avec muselet' : 'Sans muselet'}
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
				</div>

				{/* Action buttons */}
				<div className="flex gap-2">
					<button
						onClick={() => onView(capsule)}
						className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-muted py-2 text-sm font-medium text-foreground transition-all duration-200 hover:bg-muted/80 cursor-pointer"
					>
						<Eye className="h-4 w-4" />
						Voir
					</button>
					{canManage && (
						<button
							onClick={() => onEdit(capsule)}
							className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary py-2 text-sm font-medium text-primary-foreground transition-all duration-200 hover:bg-primary/90 cursor-pointer"
						>
							<Edit2 className="h-4 w-4" />
							Modifier
						</button>
					)}
				</div>
			</div>
		</div>
	);
}
