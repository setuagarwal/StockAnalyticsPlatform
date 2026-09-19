import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField
} from '@mui/material';

interface AddMacdDialogProps {
  open: boolean;
  fastPeriod: string;
  slowPeriod: string;
  signalPeriod: string;
  onFastPeriodChange: (value: string) => void;
  onSlowPeriodChange: (value: string) => void;
  onSignalPeriodChange: (value: string) => void;
  onAdd: () => void;
  onCancel: () => void;
}

export default function AddMacdDialog({
  open,
  fastPeriod,
  slowPeriod,
  signalPeriod,
  onFastPeriodChange,
  onSlowPeriodChange,
  onSignalPeriodChange,
  onAdd,
  onCancel
}: AddMacdDialogProps) {
  const parsedFastPeriod = Number(fastPeriod);
  const parsedSlowPeriod = Number(slowPeriod);
  const parsedSignalPeriod = Number(signalPeriod);

  const periodsArePositiveIntegers =
    Number.isInteger(parsedFastPeriod) &&
    parsedFastPeriod > 0 &&
    Number.isInteger(parsedSlowPeriod) &&
    parsedSlowPeriod > 0 &&
    Number.isInteger(parsedSignalPeriod) &&
    parsedSignalPeriod > 0;

  const fastIsLessThanSlow =
    parsedFastPeriod < parsedSlowPeriod;

  const isValid =
    periodsArePositiveIntegers &&
    fastIsLessThanSlow;

  return (
    <Dialog
      open={open}
      onClose={onCancel}
      fullWidth
      maxWidth="xs"
    >
      <DialogTitle>Add MACD</DialogTitle>

      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          <TextField
            autoFocus
            label="Fast period"
            type="number"
            fullWidth
            variant="outlined"
            value={fastPeriod}
            inputProps={{ min: 1 }}
            onChange={(event) => {
              onFastPeriodChange(event.target.value);
            }}
          />

          <TextField
            label="Slow period"
            type="number"
            fullWidth
            variant="outlined"
            value={slowPeriod}
            inputProps={{ min: 1 }}
            onChange={(event) => {
              onSlowPeriodChange(event.target.value);
            }}
          />

          <TextField
            label="Signal period"
            type="number"
            fullWidth
            variant="outlined"
            value={signalPeriod}
            inputProps={{ min: 1 }}
            onChange={(event) => {
              onSignalPeriodChange(event.target.value);
            }}
            onKeyDown={(event) => {
              if (
                event.key === 'Enter' &&
                isValid
              ) {
                onAdd();
              }
            }}
          />

          {periodsArePositiveIntegers &&
            !fastIsLessThanSlow && (
              <Alert severity="warning">
                Fast period must be less than slow period.
              </Alert>
            )}
        </Stack>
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
          disabled={!isValid}
        >
          Add
        </Button>
      </DialogActions>
    </Dialog>
  );
}
