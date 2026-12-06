import { createContext, useContext, useState, type ReactNode } from 'react';
import { Alert, Snackbar, type AlertColor } from '@mui/material';
const ToastContext = createContext<(message: string, severity?: AlertColor) => void>(() => undefined);
export const useToast = () => useContext(ToastContext);
export function ToastProvider({ children }: {
    children: ReactNode;
}) {
    const [toast, setToast] = useState<{
        message: string;
        severity: AlertColor;
        key: number;
    } | null>(null);
    return <ToastContext.Provider value={(message, severity = 'success') => setToast({ message, severity, key: Date.now() })}>
    {children}
    <Snackbar key={toast?.key} open={!!toast} autoHideDuration={4500} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }} onClose={(_, reason) => { if (reason !== 'clickaway')
        setToast(null); }}>
      {toast ? <Alert variant="filled" severity={toast.severity} onClose={() => setToast(null)}>
        {toast.message}
      </Alert> : undefined}
    </Snackbar>
  </ToastContext.Provider>;
}
