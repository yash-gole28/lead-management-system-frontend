import { useState } from 'react';
import { AppBar, Box, Button, Chip, Container, Stack, Toolbar, Typography } from '@mui/material';
import ApartmentRounded from '@mui/icons-material/ApartmentRounded';
import AddRounded from '@mui/icons-material/AddRounded';
import SpaceDashboardOutlined from '@mui/icons-material/SpaceDashboardOutlined';
import PeopleOutlineRounded from '@mui/icons-material/PeopleOutlineRounded';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { DEFAULT_FILTERS, ListingContext } from '../hooks/useListingState';
export default function AppLayout() {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const { pathname } = useLocation();
  const nav = [{ path: '/dashboard', label: 'Dashboard', icon: <SpaceDashboardOutlined fontSize="small" /> },
  { path: '/leads', label: 'Leads', icon: <PeopleOutlineRounded fontSize="small" /> }];
  return (
    <ListingContext.Provider value={{ filters, setFilters }}>
      <AppBar position="sticky" color="inherit" elevation={0} sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Container maxWidth="xl">
          <Toolbar disableGutters sx={{ minHeight: 72, flexWrap: 'wrap', gap: { xs: 1, sm: 3 }, py: 1 }}>
            <Stack component={Link} to="/dashboard" direction="row" alignItems="center" spacing={1.2} sx={{ textDecoration: 'none', color: 'text.primary', mr: { md: 2 } }}>
              <Box sx={{ bgcolor: 'primary.main', color: '#fff', width: 38, height: 38, display: 'grid', placeItems: 'center', borderRadius: 2.5 }}>
                <ApartmentRounded />
              </Box>
              <Box>
                <Typography fontWeight={800} letterSpacing="-.04em" lineHeight={1.15}>EstateFlow</Typography>
                <Typography variant="caption" color="text.secondary">REAL ESTATE CRM</Typography>
              </Box>
            </Stack>
            <Stack direction="row" spacing={.5} sx={{ order: { xs: 3, sm: 0 }, width: { xs: '100%', sm: 'auto' } }}>
              {nav.map(item => {
                const active = pathname.startsWith(item.path);
                return <Button key={item.path} component={Link} to={item.path} startIcon={item.icon} aria-current={active ? 'page' : undefined} sx={{ color: active ? 'primary.main' : 'text.secondary', bgcolor: active ? '#edf2ff' : 'transparent', px: 1.5 }}>{item.label}</Button>;
              })}
            </Stack>
            <Box sx={{ flexGrow: 1 }} />
            {/* <Chip label="Demo workspace" size="small" variant="outlined" sx={{ display: { xs: 'none', md: 'inline-flex' } }} /> */}
            <Button component={Link} to="/leads/new" variant="contained" startIcon={<AddRounded />}>Add lead</Button>
          </Toolbar>
        </Container>
      </AppBar>
      <Container component="main" maxWidth="xl" sx={{ py: { xs: 3, md: 4 }, minHeight: 'calc(100vh - 130px)' }}>
        <Outlet />
      </Container>
      {/* <Container maxWidth="xl" sx={{ pb: 3 }}>
        <Typography variant="caption" color="text.secondary">EstateFlow • Demo workspace — fictional data only</Typography>
      </Container> */}
    </ListingContext.Provider>
  )
}
