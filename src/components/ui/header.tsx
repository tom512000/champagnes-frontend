import { Wine, Plus, BarChart3, Sparkles, LogOut, Crown, UserCircle } from 'lucide-react';
import { Button } from './button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '../../components/ui/dropdown-menu';
import type { AppTab, AuthUser } from '../../utils/types';

interface HeaderProps {
    onAddCapsule: () => void;
    activeTab: AppTab;
    onTabChange: (tab: AppTab) => void;
    user: AuthUser | null;
    onLogout: () => void;
    canAddCapsule: boolean;
}

export function Header({ onAddCapsule, activeTab, onTabChange, user, onLogout, canAddCapsule }: HeaderProps) {
    const tabs: Array<{ id: AppTab; label: string; icon: typeof Wine }> = [
        { id: 'collection', label: 'Ma Collection', icon: Wine },
        { id: 'stats', label: 'Statistiques', icon: BarChart3 },
        { id: 'showcase', label: 'Vitrine', icon: Sparkles },
    ];

    const isAdmin = user?.role === 'admin';

    return (
        <header className="sticky top-0 z-50 border-b border-border bg-card/80 backdrop-blur-xl">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="flex h-16 items-center justify-between sm:h-20">
                    {/* Logo */}
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary sm:h-12 sm:w-12">
                            <Wine className="h-5 w-5 text-primary-foreground sm:h-6 sm:w-6" />
                        </div>
                        <div className="flex flex-col">
                            <span className="font-serif text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                                Champagnes
                            </span>
                            <span className="hidden text-xs text-muted-foreground sm:block">
                                Collection de capsules
                            </span>
                        </div>
                    </div>

                    {/* Navigation - Desktop */}
                    <nav className="hidden items-center gap-1 md:flex">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => onTabChange(tab.id)}
                                className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all duration-200 cursor-pointer ${activeTab === tab.id
                                    ? 'bg-primary/10 text-primary'
                                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                                    }`}
                            >
                                <tab.icon className="h-4 w-4" />
                                {tab.label}
                            </button>
                        ))}
                    </nav>

                    <div className="flex items-center gap-2 sm:gap-3">
                        {/* Add Button - Only for admins */}
                        {canAddCapsule && (
                            <Button
                                onClick={onAddCapsule}
                                className="group gap-2 bg-primary text-primary-foreground shadow-lg shadow-primary/20 transition-all duration-300 hover:shadow-xl hover:shadow-primary/30 cursor-pointer"
                            >
                                <Plus className="h-4 w-4 transition-transform group-hover:rotate-90" />
                                <span className="hidden sm:inline">Ajouter</span>
                            </Button>
                        )}

                        {/* User Menu */}
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild className="cursor-pointer">
                                <Button
                                    variant="outline"
                                    className="gap-2 border-2 border-border hover:border-primary/50 hover:bg-primary/5"
                                >
                                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10">
                                        {isAdmin ? (
                                            <Crown className="h-3.5 w-3.5 text-primary" />
                                        ) : (
                                            <UserCircle className="h-3.5 w-3.5 text-muted-foreground" />
                                        )}
                                    </div>
                                    <span className="hidden text-sm font-medium sm:inline">
                                        {user?.name || 'Utilisateur'}
                                    </span>
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-48">
                                <div className="px-2 py-1.5">
                                    <p className="font-serif font-bold tracking-tight text-foreground">{user?.name}</p>
                                    <p className="text-xs text-muted-foreground font-poppins">
                                        {isAdmin ? 'Administrateur' : 'Invité'}
                                    </p>
                                </div>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                    onClick={onLogout}
                                    className="text-destructive focus:bg-destructive/10 focus:text-destructive font-poppins cursor-pointer"
                                >
                                    <LogOut className="mr-2 h-4 w-4 text-destructive" />
                                    Se déconnecter
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </div>

                {/* Navigation - Mobile */}
                <nav className="flex items-center gap-1 border-t border-border py-2 md:hidden">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => onTabChange(tab.id)}
                            className={`flex flex-1 flex-col items-center gap-1 rounded-lg py-2 text-xs font-medium transition-all duration-200 ${activeTab === tab.id
                                ? 'bg-primary/10 text-primary'
                                : 'text-muted-foreground'
                                }`}
                        >
                            <tab.icon className="h-4 w-4" />
                            {tab.label}
                        </button>
                    ))}
                </nav>
            </div>
        </header>
    );
}
