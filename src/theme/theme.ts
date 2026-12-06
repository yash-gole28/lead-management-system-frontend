import { createTheme } from '@mui/material/styles';
export const theme = createTheme({
    palette: { mode: 'light', primary: { main: '#2856c7', dark: '#1944a7' }, background: { default: '#f5f7fb', paper: '#ffffff' }, text: { primary: '#18243a', secondary: '#617086' }, divider: '#e5e9f1' },
    typography: { fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif', h4: { fontWeight: 750, letterSpacing: '-0.035em' }, h5: { fontWeight: 700, letterSpacing: '-0.025em' }, h6: { fontWeight: 700, fontSize: '1.05rem' }, button: { fontWeight: 650, textTransform: 'none' } },
    shape: { borderRadius: 10 },
    components: {
        MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
        MuiCard: { defaultProps: { variant: 'outlined' }, styleOverrides: { root: { borderRadius: 14 } } },
        MuiButton: { defaultProps: { disableElevation: true }, styleOverrides: { root: { borderRadius: 9, minHeight: 38 } } },
        MuiTableCell: { styleOverrides: { head: { backgroundColor: '#f8f9fc', color: '#617086', fontWeight: 650, fontSize: '0.75rem', whiteSpace: 'nowrap' }, root: { borderColor: '#edf0f5' } } },
        MuiTextField: { defaultProps: { size: 'small' } },
    },
});
