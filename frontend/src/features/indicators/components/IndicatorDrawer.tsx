import {
  Box,
  Button,
  Checkbox,
  Chip,
  Divider,
  Drawer,
  Typography
} from '@mui/material';

import type {
  IndicatorConfiguration,
  IndicatorType
} from '../types/indicator';
import {
  DEFAULT_INDICATOR_IDS,
  DEFAULT_MACD_PARAMETERS
} from '../config/defaultIndicators';

interface IndicatorDrawerProps {
  open: boolean;
  indicators: IndicatorConfiguration[];
  onClose: () => void;
  onToggleIndicator: (indicatorId: string) => void;
  onRemoveIndicator: (indicatorId: string) => void;
  onAddSma: () => void;
  onAddEma: () => void;
  onAddRsi: () => void;
  onAddMacd: () => void;
}

const INDICATOR_TYPE_ORDER: IndicatorType[] = [
  'VOLUME',
  'SMA',
  'EMA',
  'RSI',
  'MACD'
];

export default function IndicatorDrawer({
  open,
  indicators,
  onClose,
  onToggleIndicator,
  onRemoveIndicator,
  onAddSma,
  onAddEma,
  onAddRsi,
  onAddMacd
}: IndicatorDrawerProps) {
  const groupedIndicators =
    INDICATOR_TYPE_ORDER.map((type) => ({
      type,
      instances: indicators.filter(
        (indicator) => indicator.type === type
      )
    }));

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
    >
      <Box
        sx={{
          width: 320,
          p: 2
        }}
      >
        <Typography
          variant="h6"
          sx={{ mb: 2 }}
        >
          Indicators
        </Typography>

        {groupedIndicators.map((group, groupIndex) => (
          <Box key={group.type}>
            {groupIndex > 0 && (
              <Divider sx={{ my: 2 }} />
            )}

            <Typography
              variant="subtitle2"
              sx={{ mb: 1 }}
            >
              {group.type === 'VOLUME'
                ? 'Volume'
                : group.type}
            </Typography>

            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 1
              }}
            >
              {group.instances.map((indicator) => {
                const period =
                  indicator.parameters.period;

                const instanceLabel =
                  indicator.type === 'VOLUME'
                    ? 'Volume'
                    : indicator.type === 'MACD'
                      ? `${
                          indicator.parameters.fastPeriod ??
                          DEFAULT_MACD_PARAMETERS.fastPeriod
                        }/${
                          indicator.parameters.slowPeriod ??
                          DEFAULT_MACD_PARAMETERS.slowPeriod
                        }/${
                          indicator.parameters.signalPeriod ??
                          DEFAULT_MACD_PARAMETERS.signalPeriod
                        }`
                      : period
                        ? String(period)
                        : 'Default';

                const isRemovableCustomIndicator =
                  indicator.type !== 'VOLUME' &&
                  !DEFAULT_INDICATOR_IDS.has(indicator.id);

                return (
                  <Chip
                    key={indicator.id}
                    label={instanceLabel}
                    clickable
                    variant={
                      indicator.enabled
                        ? 'filled'
                        : 'outlined'
                    }
                    onClick={() => {
                      onToggleIndicator(indicator.id);
                    }}
                    onDelete={
                      isRemovableCustomIndicator
                        ? () =>
                            onRemoveIndicator(indicator.id)
                        : undefined
                    }
                    icon={
                      <Checkbox
                        checked={indicator.enabled}
                        tabIndex={-1}
                        disableRipple
                        size="small"
                        sx={{
                          p: 0,
                          color: indicator.color,
                          '&.Mui-checked': {
                            color: indicator.color
                          }
                        }}
                      />
                    }
                    sx={{
                      '& .MuiChip-label': {
                        px: 1
                      },
                      borderColor: indicator.color,
                      color: indicator.enabled
                        ? 'text.primary'
                        : 'text.secondary'
                    }}
                  />
                );
              })}

              {group.type !== 'VOLUME' && (
                <Button
                  size="small"
                  variant="text"
                  onClick={() => {
                    if (group.type === 'SMA') {
                      onAddSma();
                    }

                    if (group.type === 'EMA') {
                      onAddEma();
                    }

                    if (group.type === 'RSI') {
                      onAddRsi();
                    }

                    if (group.type === 'MACD') {
                      onAddMacd();
                    }
                  }}
                >
                  + Add
                </Button>
              )}
            </Box>
          </Box>
        ))}

        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ mt: 3 }}
        >
          MACD uses fast / slow / signal periods.
        </Typography>
      </Box>
    </Drawer>
  );
}
