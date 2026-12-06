import { Alert, Box, Button, Paper, Skeleton, Stack, Typography } from '@mui/material';
import InboxOutlined from '@mui/icons-material/InboxOutlined';
import { errorMessage } from '../../api/http';
export function LoadingState({ rows = 4 }: { rows?: number }) {
    return <Stack spacing={2} aria-label="Loading" aria-busy="true">{Array.from({ length: rows }, (_, i) => <Skeleton key={i} variant="rounded" height={i === 0 ? 72 : 52} />)}
    </Stack>;
}
export function ErrorState({ error, retry }: { error: unknown; retry: () => void }) {
    return <Alert severity="error" action={<Button color="inherit" size="small" onClick={retry}>Retry</Button>}>{errorMessage(error)}</Alert>;
}
export function EmptyState({ title, description, action }: { title: string; description: string; action?: React.ReactNode }) {
    return <Paper variant="outlined" sx={{ p: 5, textAlign: 'center', borderStyle: 'dashed' }}>
        <Box sx={{ color: 'text.secondary', mb: 1 }}>
            <InboxOutlined sx={{ fontSize: 36 }} />
        </Box>
        <Typography variant="h6">{title}</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: action ? 2 : 0 }}>{description}</Typography>{action}
    </Paper>;
}
