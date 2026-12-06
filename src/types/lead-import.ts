import type { LeadInput } from './lead';
export interface ImportIssue { field: string; message: string }
export type DuplicateReason = 'existing' | 'in-file';
export interface PreviewRow { row: number; name: string; phone: string; data?: LeadInput; errors: ImportIssue[]; duplicates: DuplicateReason[] }
export interface ImportPreview { fileHash: string; total: number; valid: number; invalid: number; duplicate: number; rows: PreviewRow[] }
export type ImportOutcome = 'inserted' | 'invalid' | 'duplicate' | 'failed' | 'unknown';
export interface ImportResultRow { row: number; outcome: ImportOutcome; errors: ImportIssue[]; duplicates: DuplicateReason[] }
export interface ImportResult { total: number; inserted: number; skippedInvalid: number; skippedDuplicate: number; failed: number; unknown: number; rows: ImportResultRow[] }
