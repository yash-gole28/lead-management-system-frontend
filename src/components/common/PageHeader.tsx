import { Stack, Typography } from '@mui/material';
import type { ReactNode } from 'react';
export function PageHeader({ title, subtitle, action }: { title: string; subtitle: string; action?: ReactNode }) {
    return (
        <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ xs: 'flex-start', sm: 'center' }} justifyContent="space-between" spacing={2} sx={{ mb: 3 }}>
            <div>
                <Typography variant="h4" component="h1" sx={{ fontSize: { xs: '1.75rem', sm: '2rem' } }}>{title}</Typography>
                <Typography color="text.secondary" variant="body2" sx={{ mt: .75 }}>{subtitle}</Typography>
            </div>{action}
        </Stack>
    )
}
