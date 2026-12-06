import { Button } from '@mui/material';
import ArrowBackRounded from '@mui/icons-material/ArrowBackRounded';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useLead } from '../hooks/useLeadQueries';
import { useLeadMutations } from '../hooks/useLeadMutations';
import { useToast } from '../components/common/Toast';
import { PageHeader } from '../components/common/PageHeader';
import { ErrorState, LoadingState } from '../components/common/PageStates';
import { LeadForm } from '../components/leads/LeadForm';
import { errorMessage } from '../api/http';
import { validId } from '../utils/format';
import type { LeadFormValues } from '../schemas/lead';
export default function LeadFormPage({ mode }: {
    mode: 'create' | 'edit';
}) {
    const location = useLocation();
    const navigate = useNavigate();
    const toast = useToast();
    const id = mode === 'edit' && validId(location.state?.leadId) ? location.state.leadId as string : '';
    const query = useLead(id);
    const { save } = useLeadMutations();
    const back = () => id ? navigate('/leads/details', { state: { leadId: id } }) : navigate('/leads');
    if (mode === 'edit' && !id)
        return <Navigate to="/leads" replace/>;
    async function submit(input: LeadFormValues) {
        try {
            const lead = await save.mutateAsync({ id: id || undefined, input });
            toast(mode === 'edit' ? 'Lead updated' : 'Lead created');
            navigate('/leads/details', { state: { leadId: lead._id }, replace: true });
        }
        catch (error) {
            toast(errorMessage(error), 'error');
            throw error;
        }
    }
    return <>
    <Button startIcon={<ArrowBackRounded />} onClick={back} sx={{ mb: 1 }}>Back</Button>
    <PageHeader title={mode === 'edit' ? 'Edit lead' : 'Add new lead'} subtitle={mode === 'edit' ? 'Update the contact and property requirements.' : 'Capture a new real estate enquiry in your pipeline.'}/>
    {mode === 'edit' && query.isPending ? <LoadingState /> : mode === 'edit' && query.isError && !query.data ? <ErrorState error={query.error} retry={() => void query.refetch()}/> : <LeadForm key={id || 'create'} lead={mode === 'edit' ? query.data : undefined} onSave={submit} onCancel={back}/>}
  </>;
}
