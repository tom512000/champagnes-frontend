export function getImageUrl(path: string): string {
    const base = import.meta.env.VITE_BACKEND_URL || '';
    return path.startsWith('http') ? path : `${base}/upload/${path}`;
}
