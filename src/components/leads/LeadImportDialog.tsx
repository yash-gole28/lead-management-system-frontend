import { useRef, useState } from 'react';
import type { DragEvent } from 'react';
import {
  Alert, Box, Button, Checkbox, Chip, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle,
  FormControlLabel, LinearProgress, MenuItem, Paper, Stack, Table, TableBody, TableCell, TableContainer,
  TableHead, TablePagination, TableRow, TextField, Typography,
} from '@mui/material';
import CloudUploadOutlined from '@mui/icons-material/CloudUploadOutlined';
import DownloadOutlined from '@mui/icons-material/DownloadOutlined';
import { useLeadImport } from '../../hooks/useLeadImport';
import { useToast } from '../common/Toast';
import { errorMessage } from '../../api/http';
import { PROPERTY_TYPES, SOURCES } from '../../constants/lead';
import type { ImportPreview, ImportResult, PreviewRow } from '../../types/lead-import';
import { downloadBlob, downloadImportReport } from '../../utils/import-download';
import { currency } from '../../utils/format';

const MAX_BYTES = 5 * 1024 * 1024;
const PAGE_SIZE = 10;
const duplicateText = (reason: string) => reason === 'existing' ? 'Phone already exists in your leads' : 'Phone repeated earlier in this file';

function Counts({ items }: { items: { label: string; value: number }[] }) {
  return <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(4, 1fr)' }, gap: 1.5 }}>
    {items.map(item => <Paper key={item.label} variant="outlined" sx={{ p: 1.5 }}>
      <Typography variant="caption" color="text.secondary">{item.label}</Typography>
      <Typography variant="h5" fontWeight={700}>{item.value}</Typography>
    </Paper>)}
  </Box>;
}
function rowState(row: PreviewRow) { return row.errors.length ? 'invalid' : row.duplicates.length ? 'duplicate' : 'valid'; }

export function LeadImportDialog({ onClose }: { onClose: () => void }) {
  const { template, preview, confirm } = useLeadImport();
  const toast = useToast();
  const input = useRef<HTMLInputElement>(null);
  const lock = useRef(false);
  const [file, setFile] = useState<File | null>(null);
  const [review, setReview] = useState<ImportPreview | null>(null);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [includeDuplicates, setIncludeDuplicates] = useState(false);
  const [problem, setProblem] = useState('');
  const [uncertain, setUncertain] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [page, setPage] = useState(0);
  const [filter, setFilter] = useState('all');
  const busy = preview.isPending || confirm.isPending;
  const eligible = review ? review.valid - (includeDuplicates ? 0 : review.duplicate) : 0;

  function selectFile(next: File) {
    if (busy || lock.current || uncertain || result) return;
    setFile(null); setReview(null); setIncludeDuplicates(false); setPage(0); setFilter('all'); setProblem('');
    if (!/\.xlsx$/i.test(next.name)) { setProblem('Select an .xlsx Excel file.'); return; }
    if (!next.size || next.size > MAX_BYTES) { setProblem('File must be non-empty and no larger than 5 MB.'); return; }
    setFile(next);
  }
  function drop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault(); setDragging(false);
    if (busy || lock.current) return;
    if (event.dataTransfer.files.length !== 1) { setProblem('Select one Excel file at a time.'); return; }
    selectFile(event.dataTransfer.files[0]);
  }
  async function getTemplate() {
    try { downloadBlob(await template.mutateAsync(), 'lead-import-template.xlsx'); }
    catch (error) { toast(errorMessage(error), 'error'); }
  }
  async function getPreview() {
    if (!file || lock.current || uncertain) return;
    lock.current = true; setProblem(''); setReview(null); setIncludeDuplicates(false); setPage(0); setFilter('all');
    try { setReview(await preview.mutateAsync(file)); }
    catch (error) { setProblem(errorMessage(error)); }
    finally { lock.current = false; }
  }
  async function importLeads() {
    if (!file || !review || !eligible || lock.current || uncertain || result) return;
    lock.current = true; setProblem('');
    try {
      const actual = await confirm.mutateAsync({ file, fileHash: review.fileHash, includeDuplicates });
      setResult(actual); setPage(0); setFilter('all');
      toast(`${actual.inserted} lead(s) imported`, actual.failed || actual.unknown || !actual.inserted ? 'warning' : 'success');
    } catch (error) {
      setUncertain(true);
      setProblem(`${errorMessage(error)} The import may have partially completed. Close this dialog and check the lead list before trying again.`);
    } finally { lock.current = false; }
  }
  const close = () => { if (!busy && !lock.current) onClose(); };
  const visible = review?.rows.filter(row => filter === 'all' || rowState(row) === filter) ?? [];
  const outcomeRows = result?.rows.filter(row => filter === 'all' || row.outcome === filter) ?? [];

  return <Dialog open onClose={close} disableEscapeKeyDown={busy} maxWidth="lg" fullWidth aria-labelledby="lead-import-title">
    <DialogTitle id="lead-import-title">Import leads</DialogTitle>
    <DialogContent dividers>
      <Stack spacing={2.5}>
        {problem && <Alert severity="error">{problem}</Alert>}
        {busy && <LinearProgress aria-label={confirm.isPending ? 'Importing leads' : 'Validating workbook'}/>}
        {!result && !uncertain && <>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="space-between" alignItems={{ xs: 'flex-start', sm: 'center' }}>
            <Box><Typography fontWeight={600}>1. Prepare your spreadsheet</Typography><Typography variant="body2" color="text.secondary">Use the template headers. Email is optional; all other fields are required.</Typography></Box>
            <Button startIcon={<DownloadOutlined/>} variant="outlined" disabled={busy || template.isPending} onClick={() => void getTemplate()}>Download template</Button>
          </Stack>
          <Typography variant="caption" color="text.secondary">Property types: {PROPERTY_TYPES.join(', ')}. Sources: {SOURCES.join(', ')}.</Typography>
          <Box onDragOver={e => { e.preventDefault(); if (!busy) setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={drop} sx={{ border: '2px dashed', borderColor: dragging ? 'primary.main' : 'divider', bgcolor: dragging ? 'action.hover' : 'background.paper', borderRadius: 2, p: 3, textAlign: 'center' }}>
            <CloudUploadOutlined color="primary" sx={{ fontSize: 40 }}/>
            <Typography fontWeight={600}>2. {file ? file.name : 'Drag and drop your Excel file'}</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>.xlsx only · 5 MB maximum · 1,000 non-empty rows</Typography>
            <input ref={input} type="file" accept=".xlsx" hidden onChange={e => { const selected = e.target.files?.[0]; e.target.value = ''; if (selected) selectFile(selected); }}/>
            <Button variant="outlined" disabled={busy} onClick={() => input.current?.click()}>{file ? 'Choose another file' : 'Browse files'}</Button>
            {file && <Typography variant="caption" display="block" sx={{ mt: 1 }}>{(file.size / 1024).toFixed(1)} KB</Typography>}
          </Box>
          {!review && <Button variant="contained" disabled={!file || busy} onClick={() => void getPreview()} sx={{ alignSelf: 'flex-end' }}>{preview.isPending ? 'Validating…' : 'Preview records'}</Button>}
          {review && <>
            <Typography fontWeight={600}>3. Review and confirm</Typography>
            <Counts items={[{ label: 'Total records', value: review.total }, { label: 'Valid (includes duplicates)', value: review.valid }, { label: 'Invalid', value: review.invalid }, { label: 'Potential duplicates', value: review.duplicate }]}/>
            <Alert severity="info">Invalid records are always skipped. By default, existing phone numbers and repeated valid rows are skipped; the first valid occurrence in the file is kept if it does not already exist.</Alert>
            <FormControlLabel control={<Checkbox checked={includeDuplicates} disabled={busy || !review.duplicate} onChange={e => setIncludeDuplicates(e.target.checked)}/>} label="Include valid duplicate records"/>
            {includeDuplicates && <Alert severity="warning">Duplicate phone numbers will be imported as separate leads.</Alert>}
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} justifyContent="space-between" alignItems={{ xs: 'stretch', sm: 'center' }}>
              <TextField select label="Show rows" size="small" value={filter} onChange={e => { setFilter(e.target.value); setPage(0); }} sx={{ minWidth: 160 }}>
                <MenuItem value="all">All rows</MenuItem><MenuItem value="valid">Ready (no duplicate)</MenuItem><MenuItem value="invalid">Invalid</MenuItem><MenuItem value="duplicate">Duplicates</MenuItem>
              </TextField>
              <Button startIcon={<DownloadOutlined/>} disabled={!review.invalid && !review.duplicate} onClick={() => downloadImportReport(review)}>Download validation report</Button>
            </Stack>
            <TableContainer component={Paper} variant="outlined" sx={{ maxHeight: 380 }}><Table size="small" stickyHeader aria-label="Lead import preview"><TableHead><TableRow>{['Row', 'Name / Phone', 'Lead details', 'Status', 'Issues'].map(label => <TableCell key={label}>{label}</TableCell>)}</TableRow></TableHead><TableBody>
              {visible.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE).map(row => <TableRow key={row.row}>
                <TableCell>{row.row}</TableCell><TableCell><Typography variant="body2" sx={{ overflowWrap: 'anywhere' }}>{row.name || '—'}</Typography><Typography variant="caption">{row.phone || '—'}</Typography></TableCell>
                <TableCell>{row.data ? <Stack spacing={.25}><Typography variant="body2">{currency(row.data.budget)} · {row.data.propertyType}</Typography><Typography variant="caption" sx={{ overflowWrap: 'anywhere' }}>{row.data.location} · {row.data.source}</Typography><Typography variant="caption" sx={{ overflowWrap: 'anywhere' }}>{row.data.email || 'No email'}</Typography></Stack> : '—'}</TableCell>
                <TableCell><Chip size="small" label={rowState(row)} color={row.errors.length ? 'error' : row.duplicates.length ? 'warning' : 'success'}/></TableCell>
                <TableCell sx={{ minWidth: 180, overflowWrap: 'anywhere' }}>{row.errors.map((issue, i) => <Typography key={i} variant="caption" display="block" color="error.main">{issue.field}: {issue.message}</Typography>)}{row.duplicates.map(reason => <Typography key={reason} variant="caption" display="block">{duplicateText(reason)}</Typography>)}{!row.errors.length && !row.duplicates.length && '—'}</TableCell>
              </TableRow>)}{!visible.length && <TableRow><TableCell colSpan={5} align="center">No matching rows</TableCell></TableRow>}
            </TableBody></Table></TableContainer>
            <TablePagination component="div" count={visible.length} page={page} rowsPerPage={PAGE_SIZE} rowsPerPageOptions={[PAGE_SIZE]} onPageChange={(_, value) => setPage(value)}/>
            <Typography variant="body2" color="text.secondary">{eligible} record(s) eligible based on this preview. The server checks again on confirmation, so actual counts may change.</Typography>
          </>}
        </>}
        {result && review && <>
          <Typography fontWeight={600}>Import result</Typography>
          <Counts items={[{ label: 'Total', value: result.total }, { label: 'Inserted', value: result.inserted }, { label: 'Skipped invalid', value: result.skippedInvalid }, { label: 'Skipped duplicates', value: result.skippedDuplicate }, { label: 'Failed', value: result.failed }, { label: 'Unconfirmed', value: result.unknown }]}/>
          <Alert severity={result.unknown || result.failed || !result.inserted ? 'warning' : 'success'}>{result.unknown ? 'Some writes could not be confirmed. Check your lead list before importing again.' : result.failed ? 'Import completed with some failed records.' : `Import processed. ${result.inserted} lead(s) inserted.`}</Alert>
          <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" spacing={1}>
            <TextField select size="small" label="Show outcomes" value={filter} onChange={e => { setFilter(e.target.value); setPage(0); }} sx={{ minWidth: 160 }}>{['all','inserted','invalid','duplicate','failed','unknown'].map(value => <MenuItem key={value} value={value}>{value}</MenuItem>)}</TextField>
            <Button startIcon={<DownloadOutlined/>} disabled={result.inserted === result.total} onClick={() => downloadImportReport(review, result)}>Download result report</Button>
          </Stack>
          <TableContainer component={Paper} variant="outlined" sx={{ maxHeight: 350 }}><Table size="small" stickyHeader aria-label="Import results"><TableHead><TableRow><TableCell>Excel row</TableCell><TableCell>Outcome</TableCell><TableCell>Issues</TableCell></TableRow></TableHead><TableBody>{outcomeRows.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE).map(row => <TableRow key={row.row}><TableCell>{row.row}</TableCell><TableCell>{row.outcome}</TableCell><TableCell>{[...row.errors.map(e => `${e.field}: ${e.message}`), ...row.duplicates.map(duplicateText)].join('; ') || '—'}</TableCell></TableRow>)}{!outcomeRows.length && <TableRow><TableCell colSpan={3} align="center">No matching rows</TableCell></TableRow>}</TableBody></Table></TableContainer>
          <TablePagination component="div" count={outcomeRows.length} page={page} rowsPerPage={PAGE_SIZE} rowsPerPageOptions={[PAGE_SIZE]} onPageChange={(_, value) => setPage(value)}/>
        </>}
      </Stack>
    </DialogContent>
    <DialogActions sx={{ p: 2 }}><Button disabled={busy} onClick={close}>{result || uncertain ? 'Done' : 'Cancel'}</Button>{review && !result && !uncertain && <Button variant="contained" disabled={busy || !eligible} onClick={() => void importLeads()} startIcon={confirm.isPending ? <CircularProgress size={16} color="inherit"/> : undefined}>{confirm.isPending ? 'Importing…' : `Import ${eligible} lead(s)`}</Button>}</DialogActions>
  </Dialog>;
}
