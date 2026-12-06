import { createContext, useContext } from 'react';
import type { LeadFilters } from '../types/lead';
export const DEFAULT_FILTERS: LeadFilters = { search: '', source: '', status: '', sortBy: 'createdAt', sortOrder: 'desc', page: 1, limit: 10 };
export const ListingContext = createContext<{
    filters: LeadFilters;
    setFilters: React.Dispatch<React.SetStateAction<LeadFilters>>;
} | null>(null);
export function useListingState() { const value = useContext(ListingContext); if (!value)
    throw new Error('Listing provider missing'); return value; }
