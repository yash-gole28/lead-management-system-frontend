import { Avatar, Box, IconButton, Paper, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, Tooltip, Typography } from '@mui/material';
import VisibilityOutlined from '@mui/icons-material/VisibilityOutlined';
import EditOutlined from '@mui/icons-material/EditOutlined';
import DeleteOutline from '@mui/icons-material/DeleteOutline';
import { StatusSelect } from './StatusSelect';
import { currency, initials } from '../../utils/format';
import type { Lead, LeadList, LeadStatus } from '../../types/lead';
export function LeadTable({ data, page, limit, busy, statusBusy, onPage, onLimit, onView, onEdit, onDelete, onStatus }: {
    data: LeadList;
    page: number;
    limit: number;
    busy: boolean;
    statusBusy: boolean;
    onPage: (page: number) => void;
    onLimit: (limit: number) => void;
    onView: (lead: Lead) => void;
    onEdit: (lead: Lead) => void;
    onDelete: (lead: Lead) => void;
    onStatus: (lead: Lead, status: LeadStatus) => void;
}) {
    return <Paper variant="outlined" sx={{ borderRadius: 3, overflow: 'hidden' }}>
    <TableContainer>
      <Table size="medium" aria-label="Real estate leads" sx={{ minWidth: 870 }}>
        <TableHead>
          <TableRow>
            {['Name', 'Contact', 'Budget', 'Location', 'Source', 'Status', 'Actions'].map(h => <TableCell key={h} align={h === 'Actions' ? 'right' : 'left'}>
              {h}
            </TableCell>)}
          </TableRow>
        </TableHead>
        <TableBody>
          {data.items.map(lead => <TableRow hover key={lead._id} onClick={() => onView(lead)} sx={{ cursor: 'pointer' }}>
            <TableCell>
              <Stack direction="row" alignItems="center" spacing={1.2}>
                <Avatar sx={{ width: 35, height: 35, bgcolor: '#eaf0ff', color: 'primary.main', fontSize: 13, fontWeight: 700 }}>
                  {initials(lead.name)}
                </Avatar>
                <Box>
                  <Typography variant="body2" fontWeight={650}>
                    {lead.name}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {lead.propertyType}
                  </Typography>
                </Box>
              </Stack>
            </TableCell>
            <TableCell>
              <Typography variant="body2">
                {lead.phone}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {lead.email || '—'}
              </Typography>
            </TableCell>
            <TableCell sx={{ whiteSpace: 'nowrap', fontWeight: 600 }}>
              {currency(lead.budget)}
            </TableCell>
            <TableCell>
              {lead.location}
            </TableCell>
            <TableCell>
              {lead.source}
            </TableCell>
            <TableCell onClick={e => e.stopPropagation()}>
              <StatusSelect status={lead.status} disabled={statusBusy || busy} onChange={s => onStatus(lead, s)}/>
            </TableCell>
            <TableCell align="right" onClick={e => e.stopPropagation()}>
              <Stack direction="row" justifyContent="flex-end" spacing={.25}>
                <Tooltip title="View details">
                  <IconButton aria-label={`View ${lead.name}`} size="small" onClick={() => onView(lead)}>
                    <VisibilityOutlined fontSize="small"/>
                  </IconButton>
                </Tooltip>
                <Tooltip title="Edit">
                  <IconButton aria-label={`Edit ${lead.name}`} size="small" onClick={() => onEdit(lead)}>
                    <EditOutlined fontSize="small"/>
                  </IconButton>
                </Tooltip>
                <Tooltip title="Delete">
                  <IconButton aria-label={`Delete ${lead.name}`} size="small" color="error" onClick={() => onDelete(lead)}>
                    <DeleteOutline fontSize="small"/>
                  </IconButton>
                </Tooltip>
              </Stack>
            </TableCell>
          </TableRow>)}
        </TableBody>
      </Table>
    </TableContainer>
    <TablePagination component="div" count={data.pagination.total} page={Math.min(page - 1, Math.max(0, Math.ceil(data.pagination.total / limit) - 1))} rowsPerPage={limit} rowsPerPageOptions={[10, 25, 50, 100]} onPageChange={(_, value) => onPage(value + 1)} onRowsPerPageChange={e => onLimit(Number(e.target.value))} slotProps={{ actions: { previousButton: { disabled: busy || page <= 1 }, nextButton: { disabled: busy || page >= Math.ceil(data.pagination.total / limit) } } }}/>
  </Paper>;
}
