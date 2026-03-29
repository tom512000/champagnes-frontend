import { Wine, Star, TrendingUp, Heart, Award, Calendar } from 'lucide-react';
import { APICapsule } from '../../utils/types';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Progress } from '../ui/progress';
import {
	BarChart,
	Bar,
	XAxis,
	YAxis,
	Tooltip,
	ResponsiveContainer,
	PieChart,
	Pie,
	Cell,
} from 'recharts';

interface StatsDashboardProps {
	capsules: APICapsule[];
}

export function StatsDashboard({ capsules }: StatsDashboardProps) {
	// Calculate statistics from API structure
	const totalCapsules = capsules.length;
	const allItems = capsules.flatMap((capsule) => capsule.capsuleItems || []);
	const totalItems = allItems.length;

	const totalValue = allItems.reduce((sum, item) => {
		const parsed = Number(item.prixEstime);
		return Number.isFinite(parsed) ? sum + parsed : sum;
	}, 0);

	const averageRating = totalItems > 0
		? allItems.reduce((sum, item) => sum + item.etat.note, 0) / totalItems
		: 0;

	const favoritesCount = capsules.filter((capsule) => capsule.isFavorite).length;
	const museletCount = capsules.filter((capsule) => capsule.muselet).length;
	const multiColorCount = capsules.filter((capsule) => capsule.couleurs.length > 1).length;

	// Producer distribution
	const producerCounts = capsules.reduce((acc, capsule) => {
		const producerName = capsule.producteur?.nom || 'Inconnu';
		acc[producerName] = (acc[producerName] || 0) + 1;
		return acc;
	}, {} as Record<string, number>);

	const topProducers = Object.entries(producerCounts)
		.sort(([, a], [, b]) => b - a)
		.slice(0, 5)
		.map(([name, count]) => ({ name, count }));

	// Material distribution
	const materialCounts = capsules.reduce((acc, capsule) => {
		const materialName = capsule.matiere?.nom || 'Inconnue';
		acc[materialName] = (acc[materialName] || 0) + 1;
		return acc;
	}, {} as Record<string, number>);

	const materialDistribution = Object.entries(materialCounts)
		.sort(([, a], [, b]) => b - a)
		.map(([name, value], index) => ({
			name,
			value,
			color: ['#d97706', '#0ea5e9', '#10b981', '#f97316', '#8b5cf6', '#64748b'][index % 6],
		}));

	// Condition distribution from capsule items
	const conditionCounts = allItems.reduce((acc, item) => {
		const conditionLabel = item.etat?.libelle || 'Inconnu';
		acc[conditionLabel] = (acc[conditionLabel] || 0) + 1;
		return acc;
	}, {} as Record<string, number>);

	const conditionData = Object.entries(conditionCounts)
		.sort(([, a], [, b]) => b - a)
		.map(([condition, count]) => ({ condition, count }));

	const stats = [
		{
			title: 'Total Capsules',
			value: totalCapsules,
			icon: Wine,
			color: 'text-primary',
			bgColor: 'bg-primary/10',
		},
		{
			title: 'Valeur Estimee',
			value: `${totalValue.toLocaleString()} EUR`,
			icon: TrendingUp,
			color: 'text-emerald-600',
			bgColor: 'bg-emerald-100',
		},
		{
			title: 'Note Moyenne',
			value: averageRating.toFixed(1),
			icon: Star,
			color: 'text-amber-600',
			bgColor: 'bg-amber-100',
		},
		{
			title: 'Favoris',
			value: favoritesCount,
			icon: Heart,
			color: 'text-red-500',
			bgColor: 'bg-red-100',
		},
		{
			title: 'Avec Muselet',
			value: museletCount,
			icon: Award,
			color: 'text-primary',
			bgColor: 'bg-primary/10',
		},
		{
			title: 'Multi-couleurs',
			value: multiColorCount,
			icon: Calendar,
			color: 'text-sky-600',
			bgColor: 'bg-sky-100',
		},
	];

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="text-center">
				<h2 className="font-serif text-3xl font-bold text-foreground">
					Tableau de Bord
				</h2>
				<p className="mt-2 text-muted-foreground">
					Vue ensemble de votre collection
				</p>
			</div>

			{/* Stats Grid */}
			<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
				{stats.map((stat) => (
					<Card key={stat.title} className="overflow-hidden">
						<CardContent className="p-6">
							<div className="flex items-center gap-4">
								<div className={`rounded-xl p-3 ${stat.bgColor}`}>
									<stat.icon className={`h-6 w-6 ${stat.color}`} />
								</div>
								<div>
									<p className="text-sm text-muted-foreground">{stat.title}</p>
									<p className="text-2xl font-bold text-foreground">{stat.value}</p>
								</div>
							</div>
						</CardContent>
					</Card>
				))}
			</div>

			{/* Charts */}
			<div className="grid gap-6 lg:grid-cols-2">
				{/* Material Distribution */}
				<Card>
					<CardHeader>
						<CardTitle className="font-serif">Repartition par Matiere</CardTitle>
					</CardHeader>
					<CardContent>
						{materialDistribution.length > 0 ? (
							<>
								<div className="h-64">
									<ResponsiveContainer width="100%" height="100%">
										<PieChart>
											<Pie
												data={materialDistribution}
												cx="50%"
												cy="50%"
												innerRadius={60}
												outerRadius={84}
												paddingAngle={3}
												dataKey="value"
												label={({ name, value }) => `${name}: ${value}`}
											>
												{materialDistribution.map((entry) => (
													<Cell key={entry.name} fill={entry.color} />
												))}
											</Pie>
											<Tooltip />
										</PieChart>
									</ResponsiveContainer>
								</div>
								<div className="mt-4 flex flex-wrap justify-center gap-3">
									{materialDistribution.map((item) => (
										<div key={item.name} className="flex items-center gap-2">
											<div
												className="h-3 w-3 rounded-full"
												style={{ backgroundColor: item.color }}
											/>
											<span className="text-xs text-muted-foreground">{item.name}</span>
										</div>
									))}
								</div>
							</>
						) : (
							<p className="text-center text-muted-foreground">Aucune donnee de matiere disponible</p>
						)}
					</CardContent>
				</Card>

				{/* Top Producers */}
				<Card>
					<CardHeader>
						<CardTitle className="font-serif">Top Producteurs</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="space-y-4">
							{topProducers.map((producer, index) => (
								<div key={producer.name} className="space-y-2">
									<div className="flex items-center justify-between">
										<div className="flex items-center gap-2">
											<span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
												{index + 1}
											</span>
											<span className="font-medium text-foreground">{producer.name}</span>
										</div>
										<span className="text-sm text-muted-foreground">{producer.count} capsules</span>
									</div>
									<Progress value={(producer.count / totalCapsules) * 100} className="h-2" />
								</div>
							))}
							{topProducers.length === 0 && (
								<p className="text-center text-muted-foreground">Aucune capsule dans la collection</p>
							)}
						</div>
					</CardContent>
				</Card>

				{/* Condition Distribution */}
				{conditionData.length > 0 && (
					<Card className="lg:col-span-2">
						<CardHeader>
							<CardTitle className="font-serif">Repartition des Etats (Capsule Items)</CardTitle>
						</CardHeader>
						<CardContent>
							<div className="h-64">
								<ResponsiveContainer width="100%" height="100%">
									<BarChart data={conditionData}>
										<XAxis dataKey="condition" tick={{ fontSize: 12 }} />
										<YAxis tick={{ fontSize: 12 }} />
										<Tooltip
											contentStyle={{
												backgroundColor: 'var(--card)',
												border: '1px solid var(--border)',
												borderRadius: '8px',
											}}
										/>
										<Bar
											dataKey="count"
											fill="var(--primary)"
											radius={[4, 4, 0, 0]}
										/>
									</BarChart>
								</ResponsiveContainer>
							</div>
						</CardContent>
					</Card>
				)}
			</div>
		</div>
	);
}
