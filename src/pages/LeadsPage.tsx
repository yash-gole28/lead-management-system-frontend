import { useEffect, useState } from 'react';
import { Button, LinearProgress, Stack, Typography } from '@mui/material';
import AddRounded from '@mui/icons-material/AddRounded';
import FileUploadOutlined from '@mui/icons-material/FileUploadOutlined';
import { LeadImportDialog } from '../components/leads/LeadImportDialog';
import { Link, useNavigate } from 'react-router-dom';
import { DEFAULT_FILTERS, useListingState } from '../hooks/useListingState';
import { useDebounce } from '../hooks/useDebounce';
import { useLeads } from '../hooks/useLeadQueries';
import { useLeadMutations } from '../hooks/useLeadMutations';
import { useToast } from '../components/common/Toast';
import { PageHeader } from '../components/common/PageHeader';
import { EmptyState, ErrorState, LoadingState } from '../components/common/PageStates';
import { DeleteDialog } from '../components/common/DeleteDialog';
import { LeadFilters } from '../components/leads/LeadFilters';
import { LeadTable } from '../components/leads/LeadTable';
import { errorMessage } from '../api/http';
import type { Lead, LeadStatus } from '../types/lead';
export default function LeadsPage() {
  const { filters, setFilters } = useListingState();
  const search = useDebounce(filters.search);
  const waiting = search !== filters.search;
  const query = useLeads({ ...filters, search: search.trim() }, !waiting);
  const { remove, status } = useLeadMutations();
  const [importOpen, setImportOpen] = useState(false);
  const [target, setTarget] = useState<Lead | null>(null);
  const navigate = useNavigate(); const toast = useToast();
  const data = query.data;
  useEffect(() => {
    if (!waiting && data && !query.isPlaceholderData && !query.isFetching && filters.page > Math.max(1, data.pagination.totalPages)) setFilters(prev => ({ ...prev, page: Math.max(1, data.pagination.totalPages) }));
  }, [data, filters.page, query.isPlaceholderData, query.isFetching, waiting, setFilters]);
  const open = (lead: Lead, mode: 'details' | 'edit') => navigate(`/leads/${mode}`, { state: { leadId: lead._id } });
  async function changeStatus(lead: Lead, value: LeadStatus) { if (value === lead.status || status.isPending) return; try { await status.mutateAsync({ id: lead._id, status: value }); toast('Status updated'); } catch (e) { toast(errorMessage(e), 'error'); } }
  async function deleteLead() { if (!target || remove.isPending) return; try { await remove.mutateAsync(target._id); setTarget(null); toast('Lead deleted'); } catch (e) { toast(errorMessage(e), 'error'); } }
  const busy = waiting || query.isFetching || query.isPlaceholderData;
  return <><PageHeader title="Leads" subtitle="Manage enquiries and move prospects through your pipeline." action={<Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap><Button variant="outlined" startIcon={<FileUploadOutlined/>} onClick={() => setImportOpen(true)}>Import leads</Button><Button component={Link} to="/leads/new" variant="contained" startIcon={<AddRounded/>}>New lead</Button></Stack>}/><LeadFilters/><Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}><Typography variant="body2" color="text.secondary">{data && !busy ? `${data.pagination.total} leads found` : 'Lead directory'}</Typography><Typography variant="caption" color="text.secondary">{busy ? 'Updating…' : 'Click a row to view details'}</Typography></Stack>{busy && <LinearProgress sx={{ mb: 1 }}/>} {query.isError && !waiting ? <ErrorState error={query.error} retry={() => void query.refetch()}/> : !data ? <LoadingState/> : data.items.length === 0 && !busy ? <EmptyState title="No leads found" description="Try changing your filters or capture a new enquiry." action={<Button onClick={() => setFilters({ ...DEFAULT_FILTERS })}>Reset filters</Button>}/> : <LeadTable data={data} page={filters.page} limit={filters.limit} busy={busy} statusBusy={status.isPending} onPage={page => setFilters(prev => ({ ...prev, page }))} onLimit={limit => setFilters(prev => ({ ...prev, limit, page: 1 }))} onView={l => open(l,'details')} onEdit={l => open(l,'edit')} onDelete={setTarget} onStatus={(l,s) => void changeStatus(l,s)}/>}<DeleteDialog name={target?.name ?? null} pending={remove.isPending} onClose={() => setTarget(null)} onConfirm={() => void deleteLead()}/>{importOpen && <LeadImportDialog onClose={() => setImportOpen(false)}/>}</>;
}
