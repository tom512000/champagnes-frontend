import { BACKEND_URL } from '../../config';

/** URL of an uploaded capsule image ("capsule-xxx.png" -> "<backend>/upload/capsule-xxx.png"). */
export function getImageUrl(path: string): string {
    if (/^https?:\/\//.test(path)) return path;

    return `${BACKEND_URL}/upload/${encodeURIComponent(path)}`;
}
