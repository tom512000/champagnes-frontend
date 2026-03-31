import history from '../history';

// const apiUrl = import.meta.env.BACKEND_URL;
const backendUrl = 'http://localhost:8000/api';

function disconnectUserIfTokenExpired(status: number) {
    if (status === 401) {
        localStorage.removeItem('persist:root');
        localStorage.removeItem('token');
        history.push('/login');
        window.location.reload();
    }
}

/**
 * Fetches an API resource and returns the JSON response with optional authentication headers.
 * @param {String} endpoint The API endpoint.
 * @param {'GET' | 'POST' | 'DELETE' | 'PATCH' | 'PUT'} method The HTTP method.
 * @param {Object} data The data to send in the request body.
 * @param {Object} headers The headers to include in the request.
 * @returns {Promise} A promise containing the API response.
 */
export default async function fetchApi(
    endpoint: string,
    method: 'GET' | 'POST' | 'DELETE' | 'PATCH' | 'PUT' = 'GET',
    data: object | null = null,
    headers: object = {}
): Promise<{ status: number; json: object }> {
    if (localStorage.getItem('token')) {
        Object.assign(headers, {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
        });
    }

    if (localStorage.getItem('persist:root')) {
        if (JSON.parse(localStorage.getItem('persist:root') as string).session) {
            const session = JSON.parse(
                JSON.parse(localStorage.getItem('persist:root') as string).session
            );
            if (session.permissions) {
                Object.assign(headers, {
                    Permissions: session.permissions,
                });
            }
        }
    }

    const contentType = (method === 'PATCH' || method === 'PUT')
        ? 'application/merge-patch+json'
        : 'application/ld+json';

    const res = await fetch(`${backendUrl}${endpoint}`, {
        method,
        headers: {
            'Content-Type': contentType,
            Accept: 'application/ld+json',
            ...headers,
        },
        body: data ? JSON.stringify(data) : null,
    });

    const text = await res.text();
    let json = {};
    if (text !== '') {
        json = JSON.parse(text);
    }
    disconnectUserIfTokenExpired(res.status);

    return {
        status: res.status,
        json,
    };
}

/**
 * Sends a login request to the API and returns the response JSON.
 * @param {Object} data The login credentials to be sent.
 * @returns {Promise} A promise containing the API response status and JSON data.
 */
export async function fetchApiLogin(data: object): Promise<{ status: number; json: object }> {
    const res = await fetch(`${backendUrl}/login`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Accept: 'application/ld+json',
        },
        body: data ? JSON.stringify(data) : null,
    });

    const text = await res.text();
    let json = {};
    if (text !== '') {
        json = JSON.parse(text);
    }

    return {
        status: res.status,
        json,
    };
}

/**
 * Fetches an API resource and returns the JSON response without modifying headers or data.
 * @param {String} endpoint The API endpoint.
 * @param {'GET' | 'POST' | 'DELETE' | 'PATCH'} method The HTTP method.
 * @param {Object} headers The headers to include in the request.
 * @param {Object} data The data to send in the request body.
 * @returns {Promise} A promise containing the API response.
 */
export async function fetchApiEmpty(
    endpoint: string,
    method: 'GET' | 'POST' | 'DELETE' | 'PATCH' = 'GET',
    data: object | null = null,
    headers: object = {}
): Promise<{ status: number; json: object }> {
    if (localStorage.getItem('token')) {
        Object.assign(headers, {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
        });
    }

    if (localStorage.getItem('persist:root')) {
        if (JSON.parse(localStorage.getItem('persist:root') as string).session) {
            const session = JSON.parse(
                JSON.parse(localStorage.getItem('persist:root') as string).session
            );
            if (session.permissions) {
                Object.assign(headers, {
                    Permissions: session.permissions,
                });
            }
        }
    }

    const res = await fetch(`${backendUrl}${endpoint}`, {
        method,
        headers: {
            ...headers,
        },
        body: data as any,
    });

    const text = await res.text();
    let json = {};
    if (text !== '') {
        json = JSON.parse(text);
    }

    disconnectUserIfTokenExpired(res.status);

    return {
        status: res.status,
        json,
    };
}

/**
 * Fetches an API resource for downloading and triggers the download of the received file.
 * @param {String} endpoint The API endpoint.
 * @param {'GET' | 'POST' | 'DELETE' | 'PATCH'} method The HTTP method.
 * @param {Object} headers The headers to include in the request.
 * @param {Object} data The data to send in the request body.
 * @param {String} filename The name to assign to the downloaded file.
 * @param {String} extension The file extension of the downloaded file.
 * @returns {Promise} A promise containing the API response status.
 */
export async function fetchApiDownload(
    endpoint: string,
    method = 'GET',
    data = null,
    headers = {},
    filename = '',
    extension = 'pdf'
) {
    if (localStorage.getItem('token')) {
        Object.assign(headers, {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
        });
    }

    if (localStorage.getItem('persist:root')) {
        if (JSON.parse(localStorage.getItem('persist:root') as string).session) {
            const session = JSON.parse(
                JSON.parse(localStorage.getItem('persist:root') as string).session
            );
            if (session.permissions) {
                Object.assign(headers, {
                    Permissions: session.permissions,
                });
            }
        }
    }

    const contentType = (method === 'PATCH' || method === 'PUT')
        ? 'application/merge-patch+json'
        : 'application/ld+json';

    const res = await fetch(`${backendUrl}${endpoint}`, {
        method,
        cache: 'no-store',
        headers: {
            'Content-Type': contentType,
            Accept: 'application/ld+json',
            ...headers,
        },
        body: data ? JSON.stringify(data) : null,
    });

    const blob = await res.blob();
    if (res.status === 200 && blob) {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;
        a.download = `${filename.replace(' ', '-')}.${extension}`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
    }

    disconnectUserIfTokenExpired(res.status);

    return { status: res.status };
}
