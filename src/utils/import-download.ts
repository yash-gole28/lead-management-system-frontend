import type { ImportPreview, ImportResult } from '../types/lead-import';

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
// CSV quoting alone is not enough to prevent spreadsheet formula injection.
export function csvCell(value: string | number) {
  let text = String(value);
  if (/^[\s\u0000-\u001f]*[=+@-]|^[\t\r\n]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}
export function downloadImportReport(preview: ImportPreview, result?: ImportResult) {
  const rows: (string | number)[][] = [['Excel row', 'Name', 'Phone', 'Status', 'Issues', 'Duplicate reasons']];
  const results = new Map(result?.rows.map(row => [row.row, row]));
  for (const row of preview.rows) {
    const actual = results.get(row.row);
    const status = actual?.outcome ?? (row.errors.length ? 'invalid' : row.duplicates.length ? 'duplicate' : 'valid');
    if (status === 'inserted' || status === 'valid') continue;
    const errors = actual?.errors ?? row.errors;
    const duplicates = actual?.duplicates ?? row.duplicates;
    rows.push([row.row, row.name, row.phone, status, errors.map(issue => `${issue.field}: ${issue.message}`).join('; '), duplicates.join('; ')]);
  }
  const csv = '\ufeff' + rows.map(row => row.map(csvCell).join(',')).join('\r\n');
  downloadBlob(new Blob([csv], { type: 'text/csv;charset=utf-8' }), 'lead-import-report.csv');
}
