import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { api } from '../api/lead.api';
import type { LeadFilters } from '../types/lead';
export const keys = { lists: ['leads', 'list'] as const, list: (filters: LeadFilters) => ['leads', 'list', filters] as const, detail: (id: string) => ['leads', 'detail', id] as const, notes: (id: string) => ['notes', id] as const, dashboard: ['dashboard', 'stats'] as const };
export const useLeads = (filters: LeadFilters, enabled = true) => useQuery({ queryKey: keys.list(filters), queryFn: ({ signal }) => api.list(filters, signal), placeholderData: keepPreviousData, enabled });
export const useLead = (id: string) => useQuery({ queryKey: keys.detail(id), queryFn: ({ signal }) => api.detail(id, signal), enabled: Boolean(id) });
export const useNotes = (id: string) => useQuery({ queryKey: keys.notes(id), queryFn: ({ signal }) => api.notes(id, signal), enabled: Boolean(id) });
export const useDashboard = () => useQuery({ queryKey: keys.dashboard, queryFn: ({ signal }) => api.dashboard(signal) });
