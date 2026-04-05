import { backendUrl } from "../../services/fetch-api";

export function getImageUrl(path: string): string {
    return path.startsWith('http') ? path : `${backendUrl}/upload/${path}`;
}
