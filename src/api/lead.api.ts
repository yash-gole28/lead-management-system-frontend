import { http } from './http';
import type { ApiResponse, DashboardStats, Lead, LeadFilters, LeadInput, LeadList, LeadStatus, Note } from '../types/lead';
export const api = {
  async list(filters: LeadFilters, signal?: AbortSignal) {
    const params = { ...filters, search: filters.search || undefined, source: filters.source || undefined, status: filters.status || undefined };
    return (await http.get<ApiResponse<LeadList>>('/leads', { params, signal })).data.data;
  },
  async detail(id: string, signal?: AbortSignal) {
    return (await http.get<ApiResponse<Lead>>(`/leads/${id}`, { signal })).data.data;
  },
  async create(input: LeadInput) {
    return (await http.post<ApiResponse<Lead>>('/leads', input)).data.data;
  },
  async update(id: string, input: LeadInput) {
    return (await http.patch<ApiResponse<Lead>>(`/leads/${id}`, input)).data.data;
  },
  async status(id: string, status: LeadStatus) {
    return (await http.patch<ApiResponse<Lead>>(`/leads/${id}/status`, { status })).data.data;
  },
  async remove(id: string) { return (await http.delete<ApiResponse<{ id: string }>>(`/leads/${id}`)).data.data; },
  async notes(id: string, signal?: AbortSignal) {
    return (await http.get<ApiResponse<Note[]>>(`/leads/${id}/notes`, { signal })).data.data;
  },
  async addNote(id: string, content: string) {
    return (await http.post<ApiResponse<Note>>(`/leads/${id}/notes`, { content })).data.data;
  },
  async dashboard(signal?: AbortSignal) {
    return (await http.get<ApiResponse<DashboardStats>>('/dashboard/stats', { signal })).data.data;
  },
};
