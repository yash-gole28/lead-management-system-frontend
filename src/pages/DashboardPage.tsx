import { Box, Button, Card, CardContent, Chip, Stack, Typography } from '@mui/material';
import GroupsOutlined from '@mui/icons-material/GroupsOutlined';
import PersonAddAltOutlined from '@mui/icons-material/PersonAddAltOutlined';
import PhoneInTalkOutlined from '@mui/icons-material/PhoneInTalkOutlined';
import HomeWorkOutlined from '@mui/icons-material/HomeWorkOutlined';
import CheckCircleOutline from '@mui/icons-material/CheckCircleOutline';
import TrendingUpRounded from '@mui/icons-material/TrendingUpRounded';
import ArrowForwardRounded from '@mui/icons-material/ArrowForwardRounded';
import { BarChart } from '@mui/x-charts/BarChart';
import { PieChart } from '@mui/x-charts/PieChart';
import { Link } from 'react-router-dom';
import { useDashboard } from '../hooks/useLeadQueries';
import { STATUS_COLORS } from '../constants/lead';
import { KpiCard } from '../components/dashboard/KpiCard';
import { PageHeader } from '../components/common/PageHeader';
import { EmptyState, ErrorState, LoadingState } from '../components/common/PageStates';
export default function DashboardPage() {
    const query = useDashboard();
    const stats = query.data;
    return <>
    <PageHeader title="Dashboard" subtitle="Track your pipeline, lead sources and conversions." action={<Button component={Link} to="/leads" variant="outlined" endIcon={<ArrowForwardRounded />}>View all leads</Button>}/>
    {query.isPending ? <LoadingState rows={6}/> : query.isError ? <ErrorState error={query.error} retry={() => void query.refetch()}/> : stats && <>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2,minmax(0,1fr))', md: 'repeat(3,minmax(0,1fr))', lg: 'repeat(6,minmax(0,1fr))' }, gap: 2, mb: 3 }}>
        {[
                { label: 'Total leads', value: stats.total, icon: <GroupsOutlined fontSize="small"/>, color: '#2856c7', description: 'All captured leads' },
                { label: 'New leads', value: stats.statuses.find(s => s.label === 'New')?.count ?? 0, icon: <PersonAddAltOutlined fontSize="small"/>, color: STATUS_COLORS.New, description: 'Awaiting contact' },
                { label: 'Contacted', value: stats.statuses.find(s => s.label === 'Contacted')?.count ?? 0, icon: <PhoneInTalkOutlined fontSize="small"/>, color: STATUS_COLORS.Contacted, description: 'Initial outreach' },
                { label: 'Site visits', value: stats.statuses.find(s => s.label === 'Site Visit')?.count ?? 0, icon: <HomeWorkOutlined fontSize="small"/>, color: STATUS_COLORS['Site Visit'], description: 'Viewing stage' },
                { label: 'Closed', value: stats.statuses.find(s => s.label === 'Closed')?.count ?? 0, icon: <CheckCircleOutline fontSize="small"/>, color: STATUS_COLORS.Closed, description: 'Converted leads' },
                { label: 'Conversion rate', value: `${stats.conversionRate}%`, icon: <TrendingUpRounded fontSize="small"/>, color: '#16805e', description: 'Closed / total' },
            ].map(card => <KpiCard key={card.label} {...card}/>)}
      </Box>
      {stats.total === 0 ? <EmptyState title="Your pipeline starts here" description="Add a lead to see live dashboard analytics." action={<Button component={Link} to="/leads/new" variant="contained">Create first lead</Button>}/> : <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0,1fr)', lg: 'minmax(0,1.4fr) minmax(0,1fr)' }, gap: 3 }}>
        <Card>
          <CardContent sx={{ p: 3 }}>
            <Stack direction="row" alignItems="center" justifyContent="space-between">
              <Typography variant="h6">Leads by source</Typography>
              <Chip label="All time" size="small" variant="outlined"/>
            </Stack>
            <Typography variant="body2" color="text.secondary">Where your enquiries come from</Typography>
            <BarChart height={310} xAxis={[{ scaleType: 'band', data: stats.sources.map(s => s.label), tickLabelStyle: { fontSize: 10 } }]} yAxis={[{ min: 0, tickMinStep: 1 }]} series={[{ data: stats.sources.map(s => s.count), label: 'Leads', color: '#4772db' }]} hideLegend margin={{ left: 45, right: 10, top: 25, bottom: 55 }} grid={{ horizontal: true }}/>
          </CardContent>
        </Card>
        <Card>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6">Status distribution</Typography>
            <Typography variant="body2" color="text.secondary">Current position in your sales pipeline</Typography>
            <PieChart height={235} hideLegend series={[{ innerRadius: 62, outerRadius: 95, paddingAngle: 3, cornerRadius: 4, data: stats.statuses.filter(s => s.count > 0).map(s => ({ id: s.label, value: s.count, label: s.label, color: STATUS_COLORS[s.label] })) }]}/>
            <Stack spacing={1.2}>
              {stats.statuses.map(s => <Stack key={s.label} direction="row" alignItems="center" spacing={1}>
                <Box sx={{ width: 9, height: 9, borderRadius: '50%', bgcolor: STATUS_COLORS[s.label] }}/>
                <Typography variant="body2" sx={{ flex: 1 }}>
                  {s.label}
                </Typography>
                <Typography variant="body2" fontWeight={700}>
                  {s.count}
                </Typography>
              </Stack>)}
            </Stack>
          </CardContent>
        </Card>
      </Box>}
      <Typography color="text.secondary" variant="caption" sx={{ display: 'block', mt: 2 }}>Conversion assumes every Closed lead is successfully converted. Metrics are computed from the database.</Typography>
    </>}
  </>;
}
