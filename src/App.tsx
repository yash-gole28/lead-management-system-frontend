import { CssBaseline, ThemeProvider } from '@mui/material';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import { ToastProvider } from './components/common/Toast';
import AppRoutes from './routes/AppRoutes';
import { theme } from './theme/theme';
const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: 30000, retry: false, refetchOnWindowFocus: false }, mutations: { retry: false } } });
export default function App() {
    return <ThemeProvider theme={theme}>
        <CssBaseline />
        <QueryClientProvider client={queryClient}>
            <BrowserRouter>
                <ToastProvider>
                    <AppRoutes />
                </ToastProvider>
            </BrowserRouter>
        </QueryClientProvider>
    </ThemeProvider>;
}
