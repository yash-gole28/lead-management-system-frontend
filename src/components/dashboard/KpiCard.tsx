import { Box, Card, CardContent, Stack, Typography } from '@mui/material';
import type { ReactNode } from 'react';
export function KpiCard({ label, value, icon, color, description }: { label: string; value: string | number; icon: ReactNode; color: string; description: string }) {
    return <Card>
        <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
            <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
                <Typography variant="body2" color="text.secondary" fontWeight={600}>{label}</Typography>
                <Box sx={{ width: 36, height: 36, display: 'grid', placeItems: 'center', borderRadius: 2, color, bgcolor: `${color}15` }}>{icon}</Box>
            </Stack>
            <Typography variant="h4" sx={{ mt: 1, fontSize: '1.9rem' }}>{value}</Typography>
            <Typography variant="caption" color="text.secondary">{description}</Typography>
        </CardContent>
    </Card>;
}
