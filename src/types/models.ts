export interface Street {
    id: number;
    name: string;
}

export interface Deal {
    id: number;
    apartmentId: number;
    price: number;
    date: string;
    buyer: string;
}

export interface Apartment {
    id: number;
    streetId: number;
    street: Street | null;
    houseNumber: string;
    apartmentNumber: string;
    area: number;
    rooms: number;
    price: number;
    deals: Deal[];
}

export interface CreateApartmentPayload {
    streetId: number;
    houseNumber: string;
    apartmentNumber: string;
    area: number;
    rooms: number;
    price: number;
}

export type UpdateApartmentPayload = CreateApartmentPayload;

export interface AuthPayload {
    token: string;
    username?: string;
}
