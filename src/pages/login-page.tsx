import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Field, FieldLabel, FieldError, FieldGroup, FieldSeparator } from '../components/ui/field';
import { Wine, Sparkles, Eye, EyeOff, Crown, UserCircle, Lock, Mail } from 'lucide-react';
import { cn } from '../utils/functions';
import { authSelector, continueAsGuest, loginUser } from '../store/slices/auth-slice';
import { toast } from '../hooks/use-toast';

export function LoginPage() {
    const dispatch: any = useDispatch();
    const auth = useSelector(authSelector);

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const isLoading = auth.isFetching;

    const handleAdminLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        const action = await dispatch(loginUser({ email, password }));
        if (action?.meta?.requestStatus !== 'fulfilled') {
            const message = action?.payload || 'Identifiants invalides.';
            setError(message);
            toast({
                title: 'Connexion impossible',
                description: message,
                variant: 'destructive',
            });
            return;
        }

        toast({
            title: 'Connexion réussie',
            description: 'Bienvenue dans votre collection.',
        });
    };

    const handleGuestLogin = async () => {
        setError('');
        const action = await dispatch(continueAsGuest());
        if (action?.meta?.requestStatus !== 'fulfilled') {
            const message = 'Impossible de continuer en mode invité.';
            setError(message);
            toast({
                title: 'Mode invité indisponible',
                description: message,
                variant: 'destructive',
            });
            return;
        }

        toast({
            title: 'Mode invité activé',
            description: 'Vous pouvez consulter la collection.',
        });
    };

    return (
        <div className="min-h-screen bg-background flex flex-col">
            {/* Decorative background */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-primary/5 blur-3xl" />
                <div className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full bg-primary/5 blur-3xl" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full bg-primary/3 blur-3xl opacity-50" />

                {/* Floating capsules decoration */}
                <div className="absolute top-20 left-[10%] animate-pulse">
                    <FloatingCapsule delay={0} />
                </div>
                <div className="absolute top-40 right-[15%] animate-pulse" style={{ animationDelay: '1s' }}>
                    <FloatingCapsule delay={1} />
                </div>
                <div className="absolute bottom-32 left-[20%] animate-pulse" style={{ animationDelay: '2s' }}>
                    <FloatingCapsule delay={2} />
                </div>
                <div className="absolute bottom-48 right-[25%] animate-pulse" style={{ animationDelay: '0.5s' }}>
                    <FloatingCapsule delay={0.5} />
                </div>
            </div>

            {/* Main content */}
            <div className="relative flex-1 flex items-center justify-center px-4 py-12">
                <div className="w-full max-w-md space-y-8">
                    {/* Logo & Title */}
                    <div className="text-center space-y-4">
                        <div className="inline-flex items-center justify-center">
                            <div className="relative">
                                <div className="absolute inset-0 bg-primary/20 rounded-full blur-xl animate-pulse" />
                                <div className="relative h-20 w-20 rounded-full bg-linear-to-br from-primary via-accent to-primary/80 flex items-center justify-center shadow-lg ring-4 ring-background">
                                    <Wine className="h-10 w-10 text-primary-foreground" />
                                </div>
                                <Sparkles className="absolute -top-1 -right-1 h-6 w-6 text-primary animate-pulse" />
                            </div>
                        </div>
                        <div>
                            <h1 className="font-serif text-4xl font-bold text-foreground tracking-tight">
                                Champagnes
                            </h1>
                            <p className="mt-2 text-muted-foreground text-lg">
                                Votre collection de capsules de champagne
                            </p>
                        </div>
                    </div>

                    {/* Login Card */}
                    <Card className="border-2 border-border/50 shadow-xl bg-card/80 backdrop-blur-sm">
                        <CardHeader className="text-center pb-2">
                            <CardTitle className="font-serif text-2xl">Bienvenue</CardTitle>
                            <CardDescription className="text-base">
                                Connectez-vous pour accéder à votre collection
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6 pt-4">
                            {/* Admin Login Form */}
                            <form onSubmit={handleAdminLogin} className="space-y-4">
                                <div className="flex items-center gap-2 text-sm font-medium text-primary">
                                    <Crown className="h-4 w-4" />
                                    <span>Connexion Administrateur</span>
                                </div>

                                <FieldGroup>
                                    <Field>
                                        <FieldLabel className="sr-only">Email</FieldLabel>
                                        <div className="relative">
                                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                            <Input
                                                type="email"
                                                placeholder="admin@champagnes.fr"
                                                value={email}
                                                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                                                className="pl-10 h-11 bg-background/50"
                                                required
                                            />
                                        </div>
                                    </Field>

                                    <Field>
                                        <FieldLabel className="sr-only">Mot de passe</FieldLabel>
                                        <div className="relative">
                                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                            <Input
                                                type={showPassword ? 'text' : 'password'}
                                                placeholder="Mot de passe"
                                                value={password}
                                                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
                                                className="pl-10 pr-10 h-11 bg-background/50"
                                                required
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowPassword(!showPassword)}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                                            >
                                                {showPassword ? (
                                                    <EyeOff className="h-4 w-4" />
                                                ) : (
                                                    <Eye className="h-4 w-4" />
                                                )}
                                            </button>
                                        </div>
                                        {error && <FieldError>{error}</FieldError>}
                                    </Field>
                                </FieldGroup>

                                <Button
                                    type="submit"
                                    className="w-full h-11 bg-primary hover:bg-primary/90 text-primary-foreground font-medium cursor-pointer"
                                    disabled={isLoading}
                                >
                                    {isLoading ? (
                                        <span className="flex items-center gap-2">
                                            <span className="h-4 w-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                                            Connexion...
                                        </span>
                                    ) : (
                                        <span className="flex items-center gap-2">
                                            <Crown className="h-4 w-4" />
                                            Se connecter
                                        </span>
                                    )}
                                </Button>
                            </form>

                            {/* Separator */}
                            <FieldSeparator>ou</FieldSeparator>

                            {/* Guest Login */}
                            <div className="space-y-3">
                                <Button
                                    type="button"
                                    variant="outline"
                                    className="w-full h-11 mt-6 border-2 border-border hover:border-primary/50 hover:bg-primary/5 transition-all cursor-pointer"
                                    onClick={handleGuestLogin}
                                    disabled={isLoading}
                                >
                                    {isLoading ? (
                                        <span className="flex items-center gap-2">
                                            <span className="h-4 w-4 border-2 border-muted-foreground/30 border-t-muted-foreground rounded-full animate-spin" />
                                            Chargement...
                                        </span>
                                    ) : (
                                        <span className="flex items-center gap-2">
                                            <UserCircle className="h-4 w-4" />
                                            Continuer en tant qu&apos;invité
                                        </span>
                                    )}
                                </Button>
                                <p className="text-xs text-center text-muted-foreground">
                                    Les invités peuvent consulter la collection mais ne peuvent pas la modifier.
                                </p>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Demo credentials hint */}
                    {/* <Card className="border border-dashed border-primary/30 bg-primary/5">
                        <CardContent className="py-3 px-4">
                            <p className="text-xs text-muted-foreground text-center">
                                <span className="font-medium text-primary">Démo : </span>
                                admin@champagnes.fr / champagnes123
                            </p>
                        </CardContent>
                    </Card> */}

                    {/* Footer */}
                    <p className="text-center text-sm text-muted-foreground">
                        Collection de capsules de champagne
                    </p>
                </div>
            </div>
        </div>
    );
}

// Floating capsule decoration component
function FloatingCapsule({ delay }: { delay: number }) {
    const colors = [
        ['#D4AF37', '#C49B0F'],
        ['#B8860B', '#8B6914'],
        ['#FFD700', '#DAA520'],
        ['#CD853F', '#A0522D'],
    ];
    const [primary, secondary] = colors[Math.floor(delay * 2) % colors.length];

    return (
        <div
            className={cn(
                'w-12 h-12 rounded-full opacity-20 shadow-lg',
                'transition-transform duration-3000 ease-in-out'
            )}
            style={{
                background: `radial-gradient(circle at 30% 30%, ${primary}, ${secondary})`,
                animation: `float ${3 + delay}s ease-in-out infinite`,
                animationDelay: `${delay}s`,
            }}
        />
    );
}
