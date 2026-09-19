import {
  Box,
  Typography
} from '@mui/material';

export interface IndicatorLegendItem {
  id: string;
  label: string;
  value: number;
  color: string;
}

interface IndicatorLegendProps {
  items: IndicatorLegendItem[];
}

export default function IndicatorLegend({
  items
}: IndicatorLegendProps) {
  if (items.length === 0) {
    return null;
  }

  return (
    <Box
      sx={{
        position: 'absolute',
        top: 8,
        left: 12,
        zIndex: 1,
        display: 'flex',
        flexDirection: 'column',
        gap: 0.25,
        pointerEvents: 'none'
      }}
    >
      {items.map((item) => (
        <Typography
          key={item.id}
          variant="caption"
          sx={{
            color: item.color,
            fontWeight: 600
          }}
        >
          {item.label} {item.value.toFixed(2)}
        </Typography>
      ))}
    </Box>
  );
}
