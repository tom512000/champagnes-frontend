/// <reference types="vite/client" />

interface ImportMetaEnv {
    /** Base URL of the API, e.g. http://localhost:8000/api */
    readonly VITE_API_URL?: string;
    /** Origin serving uploaded files, e.g. http://localhost:8000 (defaults to VITE_API_URL without /api) */
    readonly VITE_BACKEND_URL?: string;
}

interface ImportMeta {
    readonly env: ImportMetaEnv;
}
