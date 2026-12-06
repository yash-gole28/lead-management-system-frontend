import { useMutation, useQueryClient } from '@tanstack/react-query';
import { leadImportApi } from '../api/lead-import.api';
import { keys } from './useLeadQueries';

export function useLeadImport() {
  const qc = useQueryClient();
  const template = useMutation({ mutationFn: leadImportApi.template, retry: false });
  const preview = useMutation({ mutationFn: leadImportApi.preview, retry: false });
  const confirm = useMutation({
    mutationFn: leadImportApi.confirm,
    retry: false, // writes must not be silently replayed after a timeout
    onSettled: async () => {
      // Even an interrupted or partial import may have inserted some records.
      await Promise.all([qc.invalidateQueries({ queryKey: keys.lists }), qc.invalidateQueries({ queryKey: keys.dashboard })]);
    },
  });
  return { template, preview, confirm };
}
