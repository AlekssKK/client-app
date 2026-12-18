import { request } from './client';
import type { Apartment, CreateApartmentPayload, UpdateApartmentPayload } from '../types/models';

export function getAllApartments(): Promise<Apartment[]> {
    return request<Apartment[]>('/api/apartments');
}

export function getApartmentById(id: number): Promise<Apartment> {
    return request<Apartment>(`/api/apartments/${id}`);
}

export function createApartment(payload: CreateApartmentPayload): Promise<Apartment> {
    return request<Apartment>('/api/apartments', {
        method: 'POST',
        body: JSON.stringify(payload),
    });
}

export function updateApartment(id: number, payload: UpdateApartmentPayload): Promise<void> {
    return request<void>(`/api/apartments/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
    });
}

export function deleteApartment(id: number): Promise<void> {
    return request<void>(`/api/apartments/${id}`, { method: 'DELETE' });
}
