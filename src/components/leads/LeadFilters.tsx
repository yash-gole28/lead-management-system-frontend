import { Box, Button, InputAdornment, MenuItem, Paper, TextField } from '@mui/material';
import SearchRounded from '@mui/icons-material/SearchRounded';
import RestartAltRounded from '@mui/icons-material/RestartAltRounded';
import { SOURCES, STATUSES } from '../../constants/lead';
import { DEFAULT_FILTERS, useListingState } from '../../hooks/useListingState';
import type { LeadFilters as Filters } from '../../types/lead';
export function LeadFilters() {
  const { filters, setFilters } = useListingState();
  const change = (patch: Partial<Filters>) => setFilters(prev => ({ ...prev, ...patch, page: 1 }));
  return (
    <Paper variant="outlined" sx={{ p: 2, mb: 2, borderRadius: 3 }}>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2,minmax(0,1fr))', lg: 'minmax(230px,2fr) 1fr 1fr 1.2fr auto' }, gap: 1.5 }}>
        <TextField label="Search leads" value={filters.search} onChange={e => change({ search: e.target.value })} placeholder="Name or phone" slotProps={{
          htmlInput: { maxLength: 100 }, input: {
            startAdornment: <InputAdornment position="start">
              <SearchRounded fontSize="small" />
            </InputAdornment>
          }
        }} />
        <TextField select label="Source" value={filters.source} onChange={e => change({ source: e.target.value as Filters['source'] })}>
          <MenuItem value="">All sources</MenuItem>
          {SOURCES.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
        </TextField>
        <TextField select label="Status" value={filters.status} onChange={e => change({ status: e.target.value as Filters['status'] })}>
          <MenuItem value="">All statuses</MenuItem>
          {STATUSES.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
        </TextField>
        <TextField select label="Sort by" value={`${filters.sortBy}:${filters.sortOrder}`} onChange={e => { const [sortBy, sortOrder] = e.target.value.split(':') as [Filters['sortBy'], Filters['sortOrder']]; change({ sortBy, sortOrder }); }}>
          <MenuItem value="createdAt:desc">Newest first</MenuItem>
          <MenuItem value="createdAt:asc">Oldest first</MenuItem>
          <MenuItem value="budget:desc">Budget: high to low</MenuItem>
          <MenuItem value="budget:asc">Budget: low to high</MenuItem>
        </TextField>
        <Button startIcon={<RestartAltRounded />} onClick={() => setFilters({ ...DEFAULT_FILTERS })}>Reset</Button>
      </Box>
    </Paper>
  )
}
