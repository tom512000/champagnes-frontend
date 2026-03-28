import { Wine, Star, TrendingUp, Heart, Award, Calendar } from 'lucide-react';
import { Capsule, RARITY_CONFIG } from '../../utils/types';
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
    capsules: Capsule[];
}

export function StatsDashboard({ capsules }: StatsDashboardProps) {
    // Calculate statistics
    const totalCapsules = capsules.length;
    const totalValue = capsules.reduce((sum, c) => sum + (c.estimatedValue || 0), 0);
    const averageRating = totalCapsules > 0
        ? capsules.reduce((sum, c) => sum + c.rating, 0) / totalCapsules
        : 0;
    const favoritesCount = capsules.filter((c) => c.isFavorite).length;
    const legendaryCount = capsules.filter((c) => c.rarity === 'legendary').length;

    // Producer distribution
    const producerCounts = capsules.reduce((acc, c) => {
        acc[c.producer] = (acc[c.producer] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);

    const topProducers = Object.entries(producerCounts)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 5)
        .map(([name, count]) => ({ name, count }));

    // Rarity distribution
    const rarityDistribution = Object.keys(RARITY_CONFIG).map((rarity) => ({
        name: RARITY_CONFIG[rarity as keyof typeof RARITY_CONFIG].label,
        value: capsules.filter((c) => c.rarity === rarity).length,
        rarity,
    }));

    const RARITY_COLORS: Record<string, string> = {
        'common': '#a1a1aa',
        'uncommon': '#10b981',
        'rare': '#0ea5e9',
        'very-rare': '#f59e0b',
        'legendary': '#d4af37',
    };

    // Year distribution
    const yearCounts = capsules.reduce((acc, c) => {
        if (c.year) {
            const decade = Math.floor(c.year / 10) * 10;
            acc[decade] = (acc[decade] || 0) + 1;
        }
        return acc;
    }, {} as Record<number, number>);

    const yearData = Object.entries(yearCounts)
        .sort(([a], [b]) => Number(a) - Number(b))
        .map(([decade, count]) => ({ decade: `${decade}s`, count }));

    const stats = [
        {
            title: 'Total Capsules',
            value: totalCapsules,
            icon: Wine,
            color: 'text-primary',
            bgColor: 'bg-primary/10',
        },
        {
            title: 'Valeur Totale',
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
            title: 'Legendaires',
            value: legendaryCount,
            icon: Award,
            color: 'text-primary',
            bgColor: 'bg-primary/10',
        },
        {
            title: 'Cette Annee',
            value: capsules.filter((c) => {
                const thisYear = new Date().getFullYear();
                return c.acquired && new Date(c.acquired).getFullYear() === thisYear;
            }).length,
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
                {/* Rarity Distribution */}
                <Card>
                    <CardHeader>
                        <CardTitle className="font-serif">Repartition par Rarete</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={rarityDistribution.filter((d) => d.value > 0)}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={80}
                                        paddingAngle={5}
                                        dataKey="value"
                                        label={({ name, value }) => `${name}: ${value}`}
                                    >
                                        {rarityDistribution.map((entry) => (
                                            <Cell key={entry.rarity} fill={RARITY_COLORS[entry.rarity]} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                        <div className="mt-4 flex flex-wrap justify-center gap-3">
                            {rarityDistribution.map((item) => (
                                <div key={item.rarity} className="flex items-center gap-2">
                                    <div
                                        className="h-3 w-3 rounded-full"
                                        style={{ backgroundColor: RARITY_COLORS[item.rarity] }}
                                    />
                                    <span className="text-xs text-muted-foreground">{item.name}</span>
                                </div>
                            ))}
                        </div>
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

                {/* Year Distribution */}
                {yearData.length > 0 && (
                    <Card className="lg:col-span-2">
                        <CardHeader>
                            <CardTitle className="font-serif">Capsules par Decennie</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="h-64">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={yearData}>
                                        <XAxis dataKey="decade" tick={{ fontSize: 12 }} />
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
