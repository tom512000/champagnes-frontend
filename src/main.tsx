import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { store } from './store';
import { logout } from './store/slices/auth-slice';
import { setUnauthorizedHandler } from './services/fetch-api';
import { toast } from './hooks/use-toast';
import { Toaster } from './components/ui/toaster';
import App from './App';

// Expired or revoked token: go back to the login page without reloading the app.
setUnauthorizedHandler(() => {
    store.dispatch(logout());
    toast({ title: 'Session expirée', description: 'Veuillez vous reconnecter.', variant: 'destructive' });
});

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <Provider store={store}>
            <App />
            <Toaster />
        </Provider>
    </StrictMode>,
);
