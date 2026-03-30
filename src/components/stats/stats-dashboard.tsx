import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Dispatch } from 'redux';
import { Wine, Star, TrendingUp, Heart, Award, InspectionPanel } from 'lucide-react';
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
import { getStatistics, statisticsSelector } from '../../store/slices/statistics-slice';

interface StatsItem {
	name: string;
	value: number;
}

interface StatisticsPayload {
	nbCapsules?: number;
	nbTotalItems?: number;
	totalEstimee?: number;
	avgNote?: number;
	nbFavoris?: number;
	nbMuselet?: number;
	repartitionNote?: StatsItem[];
	topProducteurs?: StatsItem[];
	topInscriptions?: StatsItem[];
	topCouleurs?: StatsItem[];
	repartitionLieu?: StatsItem[];
}

export function StatsDashboard() {
	const dispatch = useDispatch<Dispatch>();
	const { statistics, isFetching, isError, errorMessage } = useSelector(statisticsSelector);

	useEffect(() => {
		dispatch(getStatistics());
	}, [dispatch]);

	const statsApi: StatisticsPayload = statistics && typeof statistics === 'object'
		? (statistics as StatisticsPayload)
		: {};

	const totalCapsules = statsApi.nbCapsules ?? 0;
	const totalItems = statsApi.nbTotalItems ?? 0;
	const totalValue = statsApi.totalEstimee ?? 0;
	const averageRating = statsApi.avgNote ?? 0;
	const favoritesCount = statsApi.nbFavoris ?? 0;
	const museletCount = statsApi.nbMuselet ?? 0;

	const conditionData = Array.isArray(statsApi.repartitionNote) ? statsApi.repartitionNote : [];
	const topProducers = Array.isArray(statsApi.topProducteurs) ? statsApi.topProducteurs : [];
	const topInscriptions = Array.isArray(statsApi.topInscriptions) ? statsApi.topInscriptions : [];
	const topColors = Array.isArray(statsApi.topCouleurs) ? statsApi.topCouleurs : [];
	const locationData = Array.isArray(statsApi.repartitionLieu) ? statsApi.repartitionLieu : [];

	const PIE_COLORS = ['#d97706', '#0ea5e9', '#10b981', '#f97316', '#8b5cf6', '#64748b'];
	const truncateAxisLabel = (label: string, maxLength = 14) => {
		if (!label) return '';
		return label.length > maxLength ? `${label.slice(0, maxLength)}...` : label;
	};

	const stats = [
		{
			title: 'Capsules',
			value: totalCapsules,
			icon: Wine,
			color: 'text-primary',
			bgColor: 'bg-primary/10',
		},
		{
			title: 'Total capsules',
			value: totalItems,
			icon: Award,
			color: 'text-sky-600',
			bgColor: 'bg-sky-100',
		},
		{
			title: 'Valeur estimée',
			value: `${totalValue.toFixed(2)} €`,
			icon: TrendingUp,
			color: 'text-emerald-600',
			bgColor: 'bg-emerald-100',
		},
		{
			title: 'Note moyenne',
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
			title: 'Avec muselet',
			value: museletCount,
			icon: InspectionPanel,
			color: 'text-primary',
			bgColor: 'bg-primary/10',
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
					Vue d'ensemble de votre collection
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
				{/* Top Couleurs */}
				<Card>
					<CardHeader>
						<CardTitle className="font-serif">Top Couleurs</CardTitle>
					</CardHeader>
					<CardContent>
						{topColors.length > 0 ? (
							<>
								<div className="h-64">
									<ResponsiveContainer width="100%" height="100%">
										<PieChart>
											<Pie
												data={topColors}
												cx="50%"
												cy="50%"
												innerRadius={60}
												outerRadius={84}
												paddingAngle={3}
												dataKey="value"
												label={({ name, value }) => `${name}: ${value}`}
											>
												{topColors.map((entry, index) => (
													<Cell key={entry.name} fill={PIE_COLORS[index % PIE_COLORS.length]} />
												))}
											</Pie>
											<Tooltip />
										</PieChart>
									</ResponsiveContainer>
								</div>
								<div className="mt-4 flex flex-wrap justify-center gap-3">
									{topColors.map((item, index) => (
										<div key={item.name} className="flex items-center gap-2">
											<div
												className="h-3 w-3 rounded-full"
												style={{ backgroundColor: PIE_COLORS[index % PIE_COLORS.length] }}
											/>
											<span className="text-xs text-muted-foreground">{item.name}</span>
										</div>
									))}
								</div>
							</>
						) : (
							<p className="text-center text-muted-foreground">Aucune donnee de couleur disponible</p>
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
										<span className="text-sm text-muted-foreground">{producer.value} capsules</span>
									</div>
									<Progress value={totalCapsules > 0 ? (producer.value / totalCapsules) * 100 : 0} className="h-2" />
								</div>
							))}
							{topProducers.length === 0 && (
								<p className="text-center text-muted-foreground">Aucune capsule dans la collection</p>
							)}
						</div>
					</CardContent>
				</Card>

				{/* Top Inscriptions */}
				<Card>
					<CardHeader>
						<CardTitle className="font-serif">Top Inscriptions</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="space-y-4">
							{topInscriptions.map((inscription, index) => (
								<div key={inscription.name} className="space-y-2">
									<div className="flex items-center justify-between">
										<div className="flex items-center gap-2">
											<span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
												{index + 1}
											</span>
											<span className="font-medium text-foreground">{inscription.name}</span>
										</div>
										<span className="text-sm text-muted-foreground">{inscription.value} capsules</span>
									</div>
									<Progress value={totalCapsules > 0 ? (inscription.value / totalCapsules) * 100 : 0} className="h-2" />
								</div>
							))}
							{topInscriptions.length === 0 && (
								<p className="text-center text-muted-foreground">Aucune inscription disponible</p>
							)}
						</div>
					</CardContent>
				</Card>

				{/* Repartition des Etats */}
				{conditionData.length > 0 && (
					<Card>
						<CardHeader>
							<CardTitle className="font-serif">Répartition des états</CardTitle>
						</CardHeader>
						<CardContent>
							<div className="h-64">
								<ResponsiveContainer width="100%" height="100%">
									<BarChart data={conditionData}>
										<XAxis dataKey="name" tick={{ fontSize: 12 }} />
										<YAxis tick={{ fontSize: 12 }} />
										<Tooltip
											contentStyle={{
												backgroundColor: 'var(--card)',
												border: '1px solid var(--border)',
												borderRadius: '8px',
											}}
										/>
										<Bar
											dataKey="value"
											fill="var(--primary)"
											radius={[4, 4, 0, 0]}
										/>
									</BarChart>
								</ResponsiveContainer>
							</div>
						</CardContent>
					</Card>
				)}

				{/* Repartition des Lieux */}
				{locationData.length > 0 && (
					<Card className="lg:col-span-2">
						<CardHeader>
							<CardTitle className="font-serif">Répartition par Lieu</CardTitle>
						</CardHeader>
						<CardContent>
							<div className="h-64">
								<ResponsiveContainer width="100%" height="100%">
									<BarChart data={locationData}>
										<XAxis
											dataKey="name"
											height={72}
											interval={0}
											minTickGap={20}
											tick={{ fontSize: 12 }}
											angle={-20}
											textAnchor="end"
											tickFormatter={(value) => truncateAxisLabel(String(value))}
										/>
										<YAxis tick={{ fontSize: 12 }} />
										<Tooltip
											contentStyle={{
												backgroundColor: 'var(--card)',
												border: '1px solid var(--border)',
												borderRadius: '8px',
											}}
										/>
										<Bar
											dataKey="value"
											fill="#0ea5e9"
											radius={[4, 4, 0, 0]}
										/>
									</BarChart>
								</ResponsiveContainer>
							</div>
						</CardContent>
					</Card>
				)}
			</div>

			{isFetching && (
				<p className="text-center text-sm text-muted-foreground">Chargement des statistiques...</p>
			)}
			{isError && (
				<p className="text-center text-sm text-red-500">{errorMessage || 'Impossible de charger les statistiques'}</p>
			)}
		</div>
	);
}
