import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField
} from '@mui/material';

interface AddRsiDialogProps {
  open: boolean;
  period: string;
  onPeriodChange: (value: string) => void;
  onAdd: () => void;
  onCancel: () => void;
}

export default function AddRsiDialog({
  open,
  period,
  onPeriodChange,
  onAdd,
  onCancel
}: AddRsiDialogProps) {
  const parsedPeriod = Number(period);

  const isValidPeriod =
    Number.isInteger(parsedPeriod) &&
    parsedPeriod > 0;

  return (
    <Dialog
      open={open}
      onClose={onCancel}
      fullWidth
      maxWidth="xs"
    >
      <DialogTitle>Add RSI</DialogTitle>

      <DialogContent>
        <TextField
          autoFocus
          margin="dense"
          label="Period"
          type="number"
          fullWidth
          variant="outlined"
          value={period}
          inputProps={{
            min: 1
          }}
          onChange={(event) => {
            onPeriodChange(event.target.value);
          }}
          onKeyDown={(event) => {
            if (
              event.key === 'Enter' &&
              isValidPeriod
            ) {
              onAdd();
            }
          }}
        />
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button
          variant="outlined"
          onClick={onCancel}
        >
          Cancel
        </Button>

        <Button
          variant="contained"
          onClick={onAdd}
          disabled={!isValidPeriod}
        >
          Add
        </Button>
      </DialogActions>
    </Dialog>
  );
}
