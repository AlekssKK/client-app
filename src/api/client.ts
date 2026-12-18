import { getAuthHeader, clearAuth } from './auth';
import { ApiError } from '../types/api';

const BASE_URL = 'http://localhost:5129';

export async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const config: RequestInit = {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...getAuthHeader(),
            ...options.headers,
        },
    };

    let response: Response;
    try {
        response = await fetch(`${BASE_URL}${endpoint}`, config);
    } catch {
        throw new ApiError(0, 'Сетевая ошибка. Проверьте, что API-сервер запущен.');
    }

    if (response.status === 401) {
        clearAuth();
        window.location.hash = '#/login';
        throw new ApiError(401, 'Сессия истекла. Пожалуйста, войдите заново.');
    }

    if (!response.ok) {
        let message = `Ошибка ${response.status}`;
        try {
            const body = (await response.json()) as { message?: string };
            message = body.message || message;
        } catch {
            // ответ не в JSON
        }
        throw new ApiError(response.status, message);
    }

    if (response.status === 204) {
        return undefined as T;
    }
    return response.json() as Promise<T>;
}
