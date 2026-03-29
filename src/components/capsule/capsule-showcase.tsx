import { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Heart, Star, Sparkles, Pause, Play } from 'lucide-react';
import { APICapsule } from '../../utils/types';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

interface CapsuleShowcaseProps {
	capsules: APICapsule[];
	onView: (capsule: APICapsule) => void;
}

function CapsuleDisplay({ capsule, isActive }: { capsule: APICapsule; isActive: boolean }) {
	const imagePath = capsule.image ? `/assets/capsules/${capsule.image}` : '';

	return (
		<div
			className={`transition-all duration-700 ${isActive ? 'scale-100 opacity-100' : 'scale-75 opacity-30'
				}`}
		>
			<div
				className="relative h-48 w-48 rounded-full shadow-2xl ring-4 ring-primary/30 sm:h-64 sm:w-64 md:h-80 md:w-80 overflow-hidden"
			>
				{imagePath ? (
					<img
						src={imagePath}
						alt={`Capsule ${capsule.id}`}
						className="w-full h-full object-cover"
					/>
				) : (
					<div className="w-full h-full bg-linear-to-br from-white/30 via-transparent to-transparent" />
				)}
				{/* Animated shine */}
				<div className="absolute inset-0 animate-pulse rounded-full bg-linear-to-br from-white/40 via-transparent to-transparent" />
				{/* Inner ring */}
				<div className="absolute inset-4 rounded-full border-2 border-white/30 sm:inset-6" />
				{/* Center emblem */}
				<div className="absolute inset-0 flex items-center justify-center">
					<div className="h-12 w-12 rounded-full bg-white/25 backdrop-blur-sm sm:h-16 sm:w-16 md:h-20 md:w-20" />
				</div>
				{/* Favorite indicator */}
				{capsule.isFavorite && (
					<div className="absolute -right-2 -top-2 flex h-8 w-8 items-center justify-center rounded-full bg-card shadow-lg sm:h-10 sm:w-10">
						<Heart className="h-4 w-4 fill-red-500 text-red-500 sm:h-5 sm:w-5" />
					</div>
				)}
			</div>
		</div>
	);
}

export function CapsuleShowcase({ capsules, onView }: CapsuleShowcaseProps) {
	const [currentIndex, setCurrentIndex] = useState(0);
	const [isPlaying, setIsPlaying] = useState(true);
	const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

	// Featured capsules (favorites first, then by rating)
	const featuredCapsules = [...capsules]
		.sort((a, b) => {
			if (a.isFavorite && !b.isFavorite) return -1;
			if (!a.isFavorite && b.isFavorite) return 1;
			const ratingA = a.capsuleItems[0]?.etat?.note || 0;
			const ratingB = b.capsuleItems[0]?.etat?.note || 0;
			return ratingB - ratingA;
		})
		.slice(0, 10);

	useEffect(() => {
		if (isPlaying && featuredCapsules.length > 1) {
			intervalRef.current = setInterval(() => {
				setCurrentIndex((prev) => (prev + 1) % featuredCapsules.length);
			}, 4000);
		}

		return () => {
			if (intervalRef.current) {
				clearInterval(intervalRef.current);
			}
		};
	}, [isPlaying, featuredCapsules.length]);

	const goToPrevious = () => {
		setCurrentIndex((prev) => (prev - 1 + featuredCapsules.length) % featuredCapsules.length);
	};

	const goToNext = () => {
		setCurrentIndex((prev) => (prev + 1) % featuredCapsules.length);
	};

	if (featuredCapsules.length === 0) {
		return (
			<div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
				<Sparkles className="h-16 w-16 text-muted-foreground" />
				<h2 className="mt-4 font-serif text-2xl font-bold text-foreground">
					Votre Vitrine est Vide
				</h2>
				<p className="mt-2 text-muted-foreground">
					Ajoutez des capsules a votre collection pour les voir ici
				</p>
			</div>
		);
	}

	const currentCapsule = featuredCapsules[currentIndex];

	return (
		<div className="space-y-8">
			{/* Header */}
			<div className="text-center">
				<h2 className="font-serif text-3xl font-bold text-foreground">
					Vitrine de Collection
				</h2>
				<p className="mt-2 text-muted-foreground">
					Vos plus belles pieces en vedette
				</p>
			</div>

			{/* Showcase */}
			<div className="relative mx-auto max-w-4xl">
				{/* Background decoration */}
				<div className="absolute inset-0 flex items-center justify-center">
					<div className="h-[300px] w-[300px] rounded-full bg-primary/5 blur-3xl sm:h-[400px] sm:w-[400px]" />
				</div>

				{/* Main display */}
				<div className="relative flex items-center justify-center py-8 sm:py-12">
					{/* Navigation arrows */}
					{featuredCapsules.length > 1 && (
						<>
							<Button
								variant="outline"
								size="icon"
								onClick={goToPrevious}
								className="absolute left-0 z-10 h-10 w-10 rounded-full bg-card shadow-lg sm:left-4 sm:h-12 sm:w-12"
							>
								<ChevronLeft className="h-5 w-5 sm:h-6 sm:w-6" />
							</Button>
							<Button
								variant="outline"
								size="icon"
								onClick={goToNext}
								className="absolute right-0 z-10 h-10 w-10 rounded-full bg-card shadow-lg sm:right-4 sm:h-12 sm:w-12"
							>
								<ChevronRight className="h-5 w-5 sm:h-6 sm:w-6" />
							</Button>
						</>
					)}

					{/* Capsule display */}
					<button
						onClick={() => onView(currentCapsule)}
						className="cursor-pointer transition-transform hover:scale-105"
					>
						<CapsuleDisplay capsule={currentCapsule} isActive={true} />
					</button>
				</div>

				{/* Capsule info */}
				<div className="text-center">
					<h3 className="font-serif text-2xl font-bold text-foreground sm:text-3xl">
						{currentCapsule.producteur.nom}
					</h3>
					<p className="mt-1 text-lg text-muted-foreground">{currentCapsule.lieu.nom}, {currentCapsule.lieu.pays}</p>

					{/* Rating */}
					{(() => {
						const rating = currentCapsule.capsuleItems[0]?.etat?.note || 3;
						return (
							<div className="mt-4 flex items-center justify-center gap-1">
								{[...Array(5)].map((_, i) => (
									<Star
										key={i}
										className={`h-5 w-5 sm:h-6 sm:w-6 ${i < Math.round(rating) ? 'fill-primary text-primary' : 'text-muted'
											}`}
									/>
								))}
								<span className="ml-2 text-sm font-medium">{rating.toFixed(1)}/5</span>
							</div>
						);
					})()}

					{/* Quick stats */}
					<div className="mt-4 flex flex-wrap items-center justify-center gap-3">
						<Badge variant="secondary">{currentCapsule.matiere.nom}</Badge>
						<Badge variant="outline">{currentCapsule.taille.libelle}</Badge>
						{currentCapsule.decorations.length > 0 && (
							<Badge variant="secondary">{currentCapsule.decorations.length} décor</Badge>
						)}
					</div>
				</div>

				{/* Dots navigation */}
				{featuredCapsules.length > 1 && (
					<div className="mt-8 flex items-center justify-center gap-2">
						<Button
							variant="ghost"
							size="icon"
							onClick={() => setIsPlaying(!isPlaying)}
							className="mr-2 h-8 w-8"
						>
							{isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
						</Button>
						{featuredCapsules.map((_, index) => (
							<button
								key={index}
								onClick={() => setCurrentIndex(index)}
								className={`h-2 w-2 rounded-full transition-all duration-300 ${index === currentIndex
									? 'w-6 bg-primary'
									: 'bg-muted hover:bg-muted-foreground/50'
									}`}
							/>
						))}
					</div>
				)}
			</div>
		</div>
	);
}
