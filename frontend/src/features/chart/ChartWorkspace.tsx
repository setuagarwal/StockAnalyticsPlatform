import { useEffect, useState } from 'react';
import {
  Box,
  Button,
  ButtonGroup,
  CircularProgress,
  Paper,
  Typography
} from '@mui/material';

import { getHistoricalPrices } from './api/historicalPriceApi';
import { calculateSMA } from '../indicators/services/sma';
import { calculateEMA } from '../indicators/services/ema';
import AddSmaDialog from '../indicators/components/AddSmaDialog';
import AddEmaDialog from '../indicators/components/AddEmaDialog';
import AddRsiDialog from '../indicators/components/AddRsiDialog';
import AddMacdDialog from '../indicators/components/AddMacdDialog';
import IndicatorDrawer from '../indicators/components/IndicatorDrawer';
import IndicatorLegend from '../indicators/components/IndicatorLegend';
import type { IndicatorConfiguration } from '../indicators/types/indicator';
import { INITIAL_INDICATORS } from '../indicators/config/defaultIndicators';
import ChartCanvas from './components/ChartCanvas';
import type {
  HistoricalPriceResponse
} from './types/historicalPrice';

type HistoricalRange =
  | 'ONE_MONTH'
  | 'ONE_YEAR'
  | 'TWO_YEARS'
  | 'FIVE_YEARS';


interface TimeframeOption {
  label: string;
  description: string;
  range: HistoricalRange;
}


interface ChartWorkspaceProps {
  symbol: string;
  companyName: string;
}

const TIMEFRAME_OPTIONS: TimeframeOption[] = [
  { label: '1M', description: '1 Month', range: 'ONE_MONTH' },
  { label: '1Y', description: '1 Year', range: 'ONE_YEAR' },
  { label: '2Y', description: '2 Years', range: 'TWO_YEARS' },
  { label: '5Y', description: '5 Years', range: 'FIVE_YEARS' }
];

const getCalculationRange = (
  selectedRange: HistoricalRange
): HistoricalRange => {
  switch (selectedRange) {
    case 'ONE_MONTH':
      return 'ONE_YEAR';
    case 'ONE_YEAR':
      return 'TWO_YEARS';
    case 'TWO_YEARS':
      return 'FIVE_YEARS';
    case 'FIVE_YEARS':
    default:
      return 'FIVE_YEARS';
  }
};




export function ChartWorkspace({
  symbol,
  companyName
}: ChartWorkspaceProps) {

  const [response, setResponse] =
    useState<HistoricalPriceResponse | null>(null);
  const [calculationResponse, setCalculationResponse] =
    useState<HistoricalPriceResponse | null>(null);
  const [selectedRange, setSelectedRange] =
    useState<HistoricalRange>('ONE_MONTH');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isIndicatorDrawerOpen, setIsIndicatorDrawerOpen] =
    useState(false);
  const [drawingMode, setDrawingMode] =
    useState<'TREND_LINE' | null>(null);
  const [indicators, setIndicators] =
    useState<IndicatorConfiguration[]>(INITIAL_INDICATORS);

  const [isAddSmaDialogOpen, setIsAddSmaDialogOpen] =
    useState(false);
  const [newSmaPeriod, setNewSmaPeriod] =
    useState('');

  const [isAddEmaDialogOpen, setIsAddEmaDialogOpen] =
    useState(false);
  const [newEmaPeriod, setNewEmaPeriod] =
    useState('');

  const [isAddRsiDialogOpen, setIsAddRsiDialogOpen] =
    useState(false);
  const [newRsiPeriod, setNewRsiPeriod] =
    useState('');

  const [isAddMacdDialogOpen, setIsAddMacdDialogOpen] =
    useState(false);
  const [newMacdFastPeriod, setNewMacdFastPeriod] =
    useState('12');
  const [newMacdSlowPeriod, setNewMacdSlowPeriod] =
    useState('26');
  const [newMacdSignalPeriod, setNewMacdSignalPeriod] =
    useState('9');

  const selectedTimeframe = TIMEFRAME_OPTIONS.find(
    (option) => option.range === selectedRange
  );

  const isVolumeEnabled = indicators.some(
    (indicator) =>
      indicator.type === 'VOLUME' && indicator.enabled
  );

  const enabledSmaIndicators = indicators.filter(
    (indicator) =>
      indicator.type === 'SMA' && indicator.enabled
  );

  const enabledEmaIndicators = indicators.filter(
    (indicator) =>
      indicator.type === 'EMA' && indicator.enabled
  );
  const smaLegendItems = enabledSmaIndicators
    .map((indicator) => {
      if (!calculationResponse) {
        return null;
      }

      const period = indicator.parameters.period ?? 20;

      const smaPoints = calculateSMA(
        calculationResponse.data.map((point) => ({
          date: point.date,
          close: point.close
        })),
        period
      );

      if (smaPoints.length === 0) {
        return null;
      }

      const latestPoint = smaPoints[smaPoints.length - 1];

      return {
        id: indicator.id,
        label: indicator.displayName,
        value: latestPoint.value,
        color: indicator.color
      };
    })
    .filter(
      (
        item
      ): item is {
        id: string;
        label: string;
        value: number;
        color: string;
      } => item !== null
    );

  const emaLegendItems = enabledEmaIndicators
    .map((indicator) => {
      if (!calculationResponse) {
        return null;
      }

      const period = indicator.parameters.period ?? 20;

      const emaPoints = calculateEMA(
        calculationResponse.data.map((point) => ({
          date: point.date,
          close: point.close
        })),
        period
      );

      if (emaPoints.length === 0) {
        return null;
      }

      const latestPoint = emaPoints[emaPoints.length - 1];

      return {
        id: indicator.id,
        label: indicator.displayName,
        value: latestPoint.value,
        color: indicator.color
      };
    })
    .filter(
      (
        item
      ): item is {
        id: string;
        label: string;
        value: number;
        color: string;
      } => item !== null
    );

  const indicatorLegendItems = [
    ...smaLegendItems,
    ...emaLegendItems
  ];


  const toggleIndicator = (indicatorId: string) => {
    setIndicators((current) =>
      current.map((indicator) =>
        indicator.id === indicatorId
          ? {
              ...indicator,
              enabled: !indicator.enabled
            }
          : indicator
      )
    );
  };

  const addSmaIndicator = () => {
    const period = Number(newSmaPeriod);

    if (!Number.isInteger(period) || period <= 0) {
      return;
    }

    const alreadyExists = indicators.some(
      (indicator) =>
        indicator.type === 'SMA' &&
        indicator.parameters.period === period
    );

    if (alreadyExists) {
      return;
    }

    const smaColors = [
      '#2196f3',
      '#ff9800',
      '#9c27b0',
      '#4caf50',
      '#f44336',
      '#00bcd4'
    ];

    const existingSmaCount = indicators.filter(
      (indicator) => indicator.type === 'SMA'
    ).length;

    const color =
      smaColors[existingSmaCount % smaColors.length];

    setIndicators((current) => [
      ...current,
      {
        id: `sma-${period}`,
        type: 'SMA',
        displayName: `SMA (${period})`,
        enabled: true,
        color,
        parameters: {
          period
        }
      }
    ]);

    setNewSmaPeriod('');
    setIsAddSmaDialogOpen(false);
  };

  const addEmaIndicator = () => {
    const period = Number(newEmaPeriod);

    if (!Number.isInteger(period) || period <= 0) {
      return;
    }

    const alreadyExists = indicators.some(
      (indicator) =>
        indicator.type === 'EMA' &&
        indicator.parameters.period === period
    );

    if (alreadyExists) {
      return;
    }

    const emaColors = [
      '#3f51b5',
      '#ff5722',
      '#009688',
      '#e91e63',
      '#8bc34a',
      '#795548'
    ];

    const existingEmaCount = indicators.filter(
      (indicator) => indicator.type === 'EMA'
    ).length;

    const color =
      emaColors[existingEmaCount % emaColors.length];

    setIndicators((current) => [
      ...current,
      {
        id: `ema-${period}`,
        type: 'EMA',
        displayName: `EMA (${period})`,
        enabled: true,
        color,
        parameters: {
          period
        }
      }
    ]);

    setNewEmaPeriod('');
    setIsAddEmaDialogOpen(false);
  };

  const addRsiIndicator = () => {
    const period = Number(newRsiPeriod);

    if (!Number.isInteger(period) || period <= 0) {
      return;
    }

    const alreadyExists = indicators.some(
      (indicator) =>
        indicator.type === 'RSI' &&
        indicator.parameters.period === period
    );

    if (alreadyExists) {
      return;
    }

    const rsiColors = [
      '#ab47bc',
      '#42a5f5',
      '#26a69a',
      '#ffa726',
      '#ef5350',
      '#8d6e63'
    ];

    const existingRsiCount = indicators.filter(
      (indicator) => indicator.type === 'RSI'
    ).length;

    const color =
      rsiColors[existingRsiCount % rsiColors.length];

    setIndicators((current) => [
      ...current,
      {
        id: `rsi-${period}`,
        type: 'RSI',
        displayName: `RSI (${period})`,
        enabled: true,
        color,
        parameters: {
          period
        }
      }
    ]);

    setNewRsiPeriod('');
    setIsAddRsiDialogOpen(false);
  };

  const addMacdIndicator = () => {
    const fastPeriod = Number(newMacdFastPeriod);
    const slowPeriod = Number(newMacdSlowPeriod);
    const signalPeriod = Number(newMacdSignalPeriod);

    if (
      !Number.isInteger(fastPeriod) ||
      fastPeriod <= 0 ||
      !Number.isInteger(slowPeriod) ||
      slowPeriod <= 0 ||
      !Number.isInteger(signalPeriod) ||
      signalPeriod <= 0 ||
      fastPeriod >= slowPeriod
    ) {
      return;
    }

    const alreadyExists = indicators.some(
      (indicator) =>
        indicator.type === 'MACD' &&
        (indicator.parameters.fastPeriod ?? 12) ===
          fastPeriod &&
        (indicator.parameters.slowPeriod ?? 26) ===
          slowPeriod &&
        (indicator.parameters.signalPeriod ?? 9) ===
          signalPeriod
    );

    if (alreadyExists) {
      return;
    }

    const macdColors = [
      '#4caf50',
      '#42a5f5',
      '#ab47bc',
      '#ef5350',
      '#26a69a',
      '#ffa726'
    ];

    const existingMacdCount = indicators.filter(
      (indicator) => indicator.type === 'MACD'
    ).length;

    const color =
      macdColors[
        existingMacdCount % macdColors.length
      ];

    setIndicators((current) => [
      ...current,
      {
        id: `macd-${fastPeriod}-${slowPeriod}-${signalPeriod}`,
        type: 'MACD',
        displayName:
          `MACD (${fastPeriod}, ${slowPeriod}, ${signalPeriod})`,
        enabled: true,
        color,
        parameters: {
          fastPeriod,
          slowPeriod,
          signalPeriod
        }
      }
    ]);

    setNewMacdFastPeriod('12');
    setNewMacdSlowPeriod('26');
    setNewMacdSignalPeriod('9');
    setIsAddMacdDialogOpen(false);
  };

  const removeIndicator = (indicatorId: string) => {
    setIndicators((current) =>
      current.filter(
        (indicator) => indicator.id !== indicatorId
      )
    );
  };


  useEffect(() => {
    let isCancelled = false;

    setIsLoading(true);
    setError(null);

    const calculationRange =
      getCalculationRange(selectedRange);

    Promise.all([
      getHistoricalPrices(
        symbol,
        selectedRange,
        'ONE_DAY'
      ),
      getHistoricalPrices(
        symbol,
        calculationRange,
        'ONE_DAY'
      )
    ])
      .then(
        ([
          visibleRangeResponse,
          calculationRangeResponse
        ]) => {
          if (isCancelled) {
            return;
          }

          setResponse(visibleRangeResponse);
          setCalculationResponse(
            calculationRangeResponse
          );

        }
      )
      .catch((requestError: unknown) => {
        console.error(
          'Historical-price request failed:',
          requestError
        );

        if (!isCancelled) {
          setResponse(null);
          setCalculationResponse(null);
          setError('Unable to load historical prices');
        }
      })
      .finally(() => {
        if (!isCancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [symbol, selectedRange]);


  return (
    <Box
      component="main"
      sx={{
        flex: 1,
        minWidth: 0,
        minHeight: 0,
        p: 2,
        bgcolor: 'background.default'
      }}
    >
      <Paper
        variant="outlined"
        sx={{
          height: '100%',
          minHeight: 0,
          minWidth: 0,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden'
        }}
      >
        <Box
          sx={{
            px: 2,
            py: 1.5,
            flexShrink: 0,
            borderBottom: '1px solid',
            borderColor: 'divider'
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 2
            }}
          >
            <Typography variant="h6">
              {companyName}
            </Typography>

            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1
              }}
            >
              <Button
                variant="outlined"
                size="small"
                onClick={() => {
                  setIsIndicatorDrawerOpen(true);
                }}
              >
                Indicators
              </Button>

              <Button
                variant={
                  drawingMode === 'TREND_LINE'
                    ? 'contained'
                    : 'outlined'
                }
                size="small"
                onClick={() => {
                  setDrawingMode((current) =>
                    current === 'TREND_LINE'
                      ? null
                      : 'TREND_LINE'
                  );
                }}
              >
                Trend Line
              </Button>

              <ButtonGroup
                size="small"
                aria-label="Historical timeframe"
              >
                {TIMEFRAME_OPTIONS.map((option) => (
                  <Button
                    key={option.range}
                    variant={
                      selectedRange === option.range
                        ? 'contained'
                        : 'outlined'
                    }
                    disabled={isLoading}
                    onClick={() => {
                      setSelectedRange(option.range);
                    }}
                  >
                    {option.label}
                  </Button>
                ))}
              </ButtonGroup>
            </Box>
          </Box>

          {response && (
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mt: 0.5 }}
            >
              {symbol} ·{' '}
              {selectedTimeframe?.description ?? selectedRange}{' '}
              · {response.providerDisplayName}
            </Typography>
          )}
        </Box>

        <Box
          sx={{
            flex: 1,
            minHeight: 0,
            minWidth: 0,
            position: 'relative'
          }}
        >
          <IndicatorLegend items={indicatorLegendItems} />

          {isLoading && (
            <Box
              sx={{
                position: 'absolute',
                inset: 0,
                zIndex: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: 'rgba(18, 18, 18, 0.45)'
              }}
            >
              <CircularProgress />
            </Box>
          )}

          {error && (
            <Box
              sx={{
                position: 'absolute',
                inset: 0,
                zIndex: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <Typography color="error">
                {error}
              </Typography>
            </Box>
          )}

          {!isLoading &&
            !error &&
            response?.data.length === 0 && (
              <Box
                sx={{
                  position: 'absolute',
                  inset: 0,
                  zIndex: 2,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <Typography color="text.secondary">
                  No historical prices found.
                </Typography>
              </Box>
            )}

          <ChartCanvas
            response={response}
            calculationResponse={calculationResponse}
            indicators={indicators}
            symbol={symbol}
			drawingMode={drawingMode}
          />
        </Box>
      </Paper>

      <IndicatorDrawer
        open={isIndicatorDrawerOpen}
        indicators={indicators}
        onClose={() => {
          setIsIndicatorDrawerOpen(false);
        }}
        onToggleIndicator={toggleIndicator}
        onRemoveIndicator={removeIndicator}
        onAddSma={() => {
          setNewSmaPeriod('');
          setIsAddSmaDialogOpen(true);
        }}
        onAddEma={() => {
          setNewEmaPeriod('');
          setIsAddEmaDialogOpen(true);
        }}
        onAddRsi={() => {
          setNewRsiPeriod('');
          setIsAddRsiDialogOpen(true);
        }}
        onAddMacd={() => {
          setNewMacdFastPeriod('12');
          setNewMacdSlowPeriod('26');
          setNewMacdSignalPeriod('9');
          setIsAddMacdDialogOpen(true);
        }}
      />

      <AddSmaDialog
        open={isAddSmaDialogOpen}
        period={newSmaPeriod}
        onPeriodChange={setNewSmaPeriod}
        onAdd={addSmaIndicator}
        onCancel={() => {
          setIsAddSmaDialogOpen(false);
          setNewSmaPeriod('');
        }}
      />

      <AddEmaDialog
        open={isAddEmaDialogOpen}
        period={newEmaPeriod}
        onPeriodChange={setNewEmaPeriod}
        onAdd={addEmaIndicator}
        onCancel={() => {
          setIsAddEmaDialogOpen(false);
          setNewEmaPeriod('');
        }}
      />

      <AddRsiDialog
        open={isAddRsiDialogOpen}
        period={newRsiPeriod}
        onPeriodChange={setNewRsiPeriod}
        onAdd={addRsiIndicator}
        onCancel={() => {
          setIsAddRsiDialogOpen(false);
          setNewRsiPeriod('');
        }}
      />

      <AddMacdDialog
        open={isAddMacdDialogOpen}
        fastPeriod={newMacdFastPeriod}
        slowPeriod={newMacdSlowPeriod}
        signalPeriod={newMacdSignalPeriod}
        onFastPeriodChange={setNewMacdFastPeriod}
        onSlowPeriodChange={setNewMacdSlowPeriod}
        onSignalPeriodChange={setNewMacdSignalPeriod}
        onAdd={addMacdIndicator}
        onCancel={() => {
          setIsAddMacdDialogOpen(false);
          setNewMacdFastPeriod('12');
          setNewMacdSlowPeriod('26');
          setNewMacdSignalPeriod('9');
        }}
      />

    </Box>
  );
}
