import { useState } from 'react';
import { Avatar, Box, Button, Card, CardContent, Divider, Stack, Typography } from '@mui/material';
import ArrowBackRounded from '@mui/icons-material/ArrowBackRounded';
import EditOutlined from '@mui/icons-material/EditOutlined';
import DeleteOutline from '@mui/icons-material/DeleteOutline';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useLead } from '../hooks/useLeadQueries';
import { useLeadMutations } from '../hooks/useLeadMutations';
import { useToast } from '../components/common/Toast';
import { ErrorState, LoadingState } from '../components/common/PageStates';
import { DeleteDialog } from '../components/common/DeleteDialog';
import { StatusSelect } from '../components/leads/StatusSelect';
import { NotesPanel } from '../components/leads/NotesPanel';
import { currency, dateTime, initials, validId } from '../utils/format';
import { errorMessage } from '../api/http';
import type { LeadStatus } from '../types/lead';
export default function LeadDetailsPage() {
    const location = useLocation();
    const navigate = useNavigate();
    const toast = useToast();
    const id = validId(location.state?.leadId) ? location.state.leadId as string : '';
    const query = useLead(id);
    const { status, remove } = useLeadMutations();
    const [confirm, setConfirm] = useState(false);
    if (!id)
        return <Navigate to="/leads" replace/>;
    const lead = query.data;
    async function changeStatus(value: LeadStatus) { if (status.isPending || value === lead?.status)
        return; try {
        await status.mutateAsync({ id, status: value });
        toast('Status updated');
    }
    catch (e) {
        toast(errorMessage(e), 'error');
    } }
    async function deleteLead() { if (remove.isPending)
        return; try {
        await remove.mutateAsync(id);
        toast('Lead deleted');
        navigate('/leads', { replace: true });
    }
    catch (e) {
        toast(errorMessage(e), 'error');
    } }
    return <>
    <Button component={Link} to="/leads" startIcon={<ArrowBackRounded />} sx={{ mb: 2 }}>Back to leads</Button>
    {query.isPending ? <LoadingState /> : query.isError && !lead ? <ErrorState error={query.error} retry={() => void query.refetch()}/> : lead && <>
      <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" spacing={2} alignItems={{ xs: 'flex-start', sm: 'center' }} sx={{ mb: 3 }}>
        <Stack direction="row" alignItems="center" spacing={2}>
          <Avatar sx={{ width: 58, height: 58, bgcolor: '#eaf0ff', color: 'primary.main', fontSize: 22, fontWeight: 700 }}>
            {initials(lead.name)}
          </Avatar>
          <Box>
            <Typography variant="h4" component="h1" sx={{ overflowWrap: 'anywhere' }}>
              {lead.name}
            </Typography>
            <Typography variant="body2" color="text.secondary">Lead profile • {lead.propertyType}</Typography>
          </Box>
        </Stack>
        <Stack direction="row" spacing={1} flexWrap="wrap">
          <Button variant="outlined" startIcon={<EditOutlined />} onClick={() => navigate('/leads/edit', { state: { leadId: id } })}>Edit lead</Button>
          <Button color="error" startIcon={<DeleteOutline />} onClick={() => setConfirm(true)}>Delete</Button>
        </Stack>
      </Stack>
      <Card>
        <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Typography variant="h6">Lead information</Typography>
            <StatusSelect status={lead.status} disabled={status.isPending || remove.isPending} onChange={s => void changeStatus(s)}/>
          </Stack>
          <Divider sx={{ my: 2.5 }}/>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2,minmax(0,1fr))', lg: 'repeat(3,minmax(0,1fr))' }, gap: 3 }}>
            {[['Full name', lead.name], ['Phone', lead.phone], ['Email', lead.email || 'Not provided'], ['Budget', currency(lead.budget)], ['Location', lead.location], ['Property type', lead.propertyType], ['Source', lead.source], ['Created', dateTime(lead.createdAt)], ['Last updated', dateTime(lead.updatedAt)]].map(([label, value]) => <Box key={label}>
              <Typography variant="caption" color="text.secondary">
                {label}
              </Typography>
              <Typography variant="body1" fontWeight={550} sx={{ mt: .4, overflowWrap: 'anywhere' }}>
                {value}
              </Typography>
            </Box>)}
          </Box>
        </CardContent>
      </Card>
      <NotesPanel key={id} id={id}/>
      <DeleteDialog name={confirm ? lead.name : null} pending={remove.isPending} onClose={() => setConfirm(false)} onConfirm={() => void deleteLead()}/>
    </>}
  </>;
}
