import type { AuthPayload } from '../types/models';

interface AuthState {
    token: string | null;
    username: string | null;
}

const state: AuthState = {
    token: null,
    username: null,
};

export function getAuthHeader(): Record<string, string> {
    return state.token ? { Authorization: `Bearer ${state.token}` } : {};
}

export function isAuthenticated(): boolean {
    return state.token !== null;
}

export function getCurrentUser(): string | null {
    return state.username;
}

export function clearAuth(): void {
    state.token = null;
    state.username = null;
}

export async function login(username: string, password: string): Promise<void> {
    const response = await fetch('http://localhost:5129/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
    });
    if (!response.ok) {
        throw new Error('Неверный логин или пароль');
    }
    const data = (await response.json()) as AuthPayload;
    state.token = data.token;
    state.username = username;
}

export async function logout(): Promise<void> {
    clearAuth();
}
