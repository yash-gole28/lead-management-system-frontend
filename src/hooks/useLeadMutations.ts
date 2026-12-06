import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../api/lead.api';
import type { LeadInput, LeadStatus } from '../types/lead';
import { keys } from './useLeadQueries';
export function useLeadMutations() {
    const qc = useQueryClient();
    const refresh = () => Promise.all([qc.invalidateQueries({ queryKey: keys.lists }), qc.invalidateQueries({ queryKey: keys.dashboard })]);
    const save = useMutation({ mutationFn: ({ id, input }: {
            id?: string;
            input: LeadInput;
        }) => id ? api.update(id, input) : api.create(input), onSuccess: async (lead) => { await qc.cancelQueries({ queryKey: keys.detail(lead._id) }); qc.setQueryData(keys.detail(lead._id), lead); await refresh(); } });
    const status = useMutation({ mutationFn: ({ id, status }: {
            id: string;
            status: LeadStatus;
        }) => api.status(id, status), onSuccess: async (lead) => { await qc.cancelQueries({ queryKey: keys.detail(lead._id) }); qc.setQueryData(keys.detail(lead._id), lead); await refresh(); } });
    const remove = useMutation({ mutationFn: api.remove, onSuccess: async ({ id }) => { await Promise.all([qc.cancelQueries({ queryKey: keys.detail(id) }), qc.cancelQueries({ queryKey: keys.notes(id) })]); qc.removeQueries({ queryKey: keys.detail(id) }); qc.removeQueries({ queryKey: keys.notes(id) }); await refresh(); } });
    const note = useMutation({ mutationFn: ({ id, content }: {
            id: string;
            content: string;
        }) => api.addNote(id, content), onSuccess: async (_, { id }) => { await Promise.all([qc.invalidateQueries({ queryKey: keys.notes(id) }), qc.invalidateQueries({ queryKey: keys.detail(id) }), qc.invalidateQueries({ queryKey: keys.lists })]); } });
    return { save, status, remove, note };
}
