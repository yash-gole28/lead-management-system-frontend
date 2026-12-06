import { Alert, Box, Button, Card, CardContent, Divider, Stack, TextField, Typography } from '@mui/material';
import NotesRounded from '@mui/icons-material/NotesRounded';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNotes } from '../../hooks/useLeadQueries';
import { useLeadMutations } from '../../hooks/useLeadMutations';
import { useToast } from '../common/Toast';
import { ErrorState, LoadingState } from '../common/PageStates';
import { noteSchema } from '../../schemas/lead';
import { errorMessage } from '../../api/http';
import { dateTime } from '../../utils/format';
export function NotesPanel({ id }: {
    id: string;
}) {
    const query = useNotes(id);
    const { note } = useLeadMutations();
    const toast = useToast();
    const { register, handleSubmit, reset, watch, formState: { errors, isSubmitting } } = useForm<{
        content: string;
    }>({ resolver: zodResolver(noteSchema), defaultValues: { content: '' } });
    const content = watch('content');
    const { ref: noteRef, ...noteField } = register('content');
    const submit = handleSubmit(async (values) => { try {
        await note.mutateAsync({ id, content: values.content });
        reset();
        toast('Note added');
    }
    catch (e) {
        toast(errorMessage(e), 'error');
    } });
    return <Card sx={{ mt: 3 }}>
    <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
      <Stack direction="row" alignItems="center" spacing={1}>
        <NotesRounded color="primary"/>
        <Typography variant="h6">Notes & comments</Typography>
      </Stack>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>Keep a record of conversations, preferences and follow-ups.</Typography>
      <Box component="form" onSubmit={submit} noValidate>
        <TextField fullWidth multiline minRows={3} label="Add a note" placeholder="What did you discuss with this prospect?" {...noteField} inputRef={noteRef} error={!!errors.content} helperText={errors.content?.message || `${content.length}/2000 characters`} disabled={isSubmitting} slotProps={{ htmlInput: { maxLength: 2000 } }}/>
        <Stack direction="row" justifyContent="flex-end" sx={{ my: 1.5 }}>
          <Button variant="contained" type="submit" disabled={isSubmitting || !content.trim()}>
            {isSubmitting ? 'Adding…' : 'Add note'}
          </Button>
        </Stack>
      </Box>
      <Divider sx={{ my: 2 }}/>
      {note.isError && <Alert severity="error" sx={{ mb: 2 }}>
        {errorMessage(note.error)}
      </Alert>}
      {query.isPending ? <LoadingState rows={2}/> : query.isError ? <ErrorState error={query.error} retry={() => void query.refetch()}/> : query.data.length === 0 ? <Typography color="text.secondary" variant="body2">No notes yet. Add the first conversation above.</Typography> : <Stack spacing={1.5}>
        {query.data.map(n => <Box key={n._id} sx={{ border: 1, borderColor: 'divider', borderRadius: 2, p: 2 }}>
          <Typography variant="caption" color="text.secondary" fontWeight={600}>
            {dateTime(n.createdAt)}
          </Typography>
          <Typography variant="body2" sx={{ mt: .7, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
            {n.content}
          </Typography>
        </Box>)}
      </Stack>}
    </CardContent>
  </Card>;
}
