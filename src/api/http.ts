import axios from 'axios';
import type { ApiError } from '../types/lead';
export const http = axios.create({ baseURL: (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1').replace(/\/$/, ''), timeout: 20000, headers: { 'Content-Type': 'application/json' } });
export function errorMessage(error: unknown) {
    if (axios.isAxiosError<ApiError>(error)) {
        if (error.response?.data?.message)
            return error.response.data.message;
        if (!error.response)
            return 'Cannot reach the API. Check the server and API URL, then retry.';
    }
    return error instanceof Error ? error.message : 'Something went wrong';
}
export function fieldErrors(error: unknown) { return axios.isAxiosError<ApiError>(error) ? error.response?.data?.errors ?? [] : []; }
