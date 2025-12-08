import api from '../api';

export interface Office {
    id: string;
    office_code: string;
    office_name: string;
    subscription_plan: string;
    whatsapp_phone_number?: string;
    created_at: string;
}

export interface Property {
    id: string;
    property_code: string;
    property_type: string;
    listing_type: 'sale' | 'rent';
    location_city?: string;
    location_district?: string;
    price?: number;
    currency?: string;
    area_sqm?: number;
    bedrooms?: number;
    bathrooms?: number;
    title: string;
    description?: string;
    slug: string;
    status: string;
    images?: PropertyImage[];
}

export interface PropertyImage {
    id: string;
    image_url: string;
    is_featured: boolean;
}

export const publicApi = {
    async getOffice(officeCode: string): Promise<Office> {
        const { data } = await api.get(`/offices/public/${officeCode}`);
        return data;
    },

    async getProperties(officeCode: string, filters?: any) {
        const { data } = await api.get(`/public/offices/${officeCode}/listings`, { params: filters });
        return data;
    },

    async getProperty(officeCode: string, slug: string): Promise<Property> {
        const { data } = await api.get(`/public/offices/${officeCode}/properties/${slug}`);
        return data;
    },
};
