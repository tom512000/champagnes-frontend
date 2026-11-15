import { toast } from '../hooks/use-toast';

export type ActionResult<T> = { ok: true; value: T } | { ok: false; error: string };

const DEFAULT_ERROR = 'Une erreur est survenue, veuillez réessayer.';

/** Turns whatever an unwrapped thunk rejected with into a message. */
export function toErrorMessage(error: unknown, fallback = DEFAULT_ERROR): string {
    if (typeof error === 'string' && error.trim() !== '') return error;
    if (error && typeof error === 'object' && 'message' in error && typeof error.message === 'string' && error.message) {
        return error.message;
    }

    return fallback;
}

/**
 * Runs an action (typically `dispatch(thunk).unwrap()`) and shows a destructive toast titled
 * `errorTitle` when it fails.
 */
export async function runAction<T>(action: () => Promise<T>, errorTitle: string): Promise<ActionResult<T>> {
    try {
        return { ok: true, value: await action() };
    } catch (error) {
        const message = toErrorMessage(error);
        toast({ title: errorTitle, description: message, variant: 'destructive' });

        return { ok: false, error: message };
    }
}

export function notifySuccess(title: string, description: string): void {
    toast({ title, description });
}
