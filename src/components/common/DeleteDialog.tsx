import { Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from '@mui/material';
export function DeleteDialog({ name, pending, onClose, onConfirm }: {
    name: string | null;
    pending: boolean;
    onClose: () => void;
    onConfirm: () => void;
}) { return <Dialog open={name !== null} onClose={() => { if (!pending)
    onClose(); }} fullWidth maxWidth="xs">
    <DialogTitle>Delete lead?</DialogTitle>
    <DialogContent>
      <DialogContentText>Delete {name} and all associated notes permanently? This action cannot be undone.</DialogContentText>
    </DialogContent>
    <DialogActions sx={{ p: 2 }}>
      <Button onClick={onClose} disabled={pending}>Cancel</Button>
      <Button variant="contained" color="error" onClick={onConfirm} disabled={pending}>
        {pending ? 'Deleting…' : 'Delete lead'}
      </Button>
    </DialogActions>
  </Dialog>; }
