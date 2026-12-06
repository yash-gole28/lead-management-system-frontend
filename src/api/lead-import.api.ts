import { http } from './http';
import type { ApiResponse } from '../types/lead';
import type { ImportPreview, ImportResult } from '../types/lead-import';

function uploadBody(file: File) {
  const form = new FormData();
  form.append('file', file);
  return form;
}
// Override the shared Axios JSON header; the browser sets the multipart boundary.
const multipart = { headers: { 'Content-Type': undefined }, timeout: 120000 };
export const leadImportApi = {
  async template() {
    return (await http.get<Blob>('/leads/import/template', { responseType: 'blob' })).data;
  },
  async preview(file: File) {
    return (await http.post<ApiResponse<ImportPreview>>('/leads/import/preview', uploadBody(file), multipart)).data.data;
  },
  async confirm({ file, fileHash, includeDuplicates }: { file: File; fileHash: string; includeDuplicates: boolean }) {
    const body = uploadBody(file);
    body.append('fileHash', fileHash);
    body.append('includeDuplicates', String(includeDuplicates));
    return (await http.post<ApiResponse<ImportResult>>('/leads/import', body, multipart)).data.data;
  },
};
