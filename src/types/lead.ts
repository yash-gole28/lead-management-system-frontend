import type { PROPERTY_TYPES, SOURCES, STATUSES } from '../constants/lead';
export type PropertyType = typeof PROPERTY_TYPES[number];
export type LeadSource = typeof SOURCES[number];
export type LeadStatus = typeof STATUSES[number];
export interface LeadInput {
    name: string;
    phone: string;
    email?: string;
    budget: number;
    location: string;
    propertyType: PropertyType;
    source: LeadSource;
}
export interface Lead extends LeadInput {
    _id: string;
    status: LeadStatus;
    createdAt: string;
    updatedAt: string;
}
export interface Note {
    _id: string;
    leadId: string;
    content: string;
    createdAt: string;
    updatedAt: string;
}
export interface LeadFilters {
    search: string;
    source: LeadSource | '';
    status: LeadStatus | '';
    sortBy: 'createdAt' | 'budget';
    sortOrder: 'asc' | 'desc';
    page: number;
    limit: number;
}
export interface LeadList {
    items: Lead[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}
export interface DashboardStats {
    total: number;
    conversionRate: number;
    statuses: {
        label: LeadStatus;
        count: number;
    }[];
    sources: {
        label: LeadSource;
        count: number;
    }[];
}
export interface ApiResponse<T> {
    success: true;
    message: string;
    data: T;
}
export interface ApiError {
    success: false;
    message: string;
    errors?: {
        field: string;
        message: string;
    }[];
}
