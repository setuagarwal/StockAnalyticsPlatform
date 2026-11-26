import { useEffect, useRef, useState } from 'react';
import { Box } from '@mui/material';
import {
  ColorType,
  createChart,
  type CandlestickData,
  type HistogramData,
  type IChartApi,
  type LineData,
  type Time
} from 'lightweight-charts';

import { calculateSMA } from '../../indicators/services/sma';
import { calculateEMA } from '../../indicators/services/ema';
import { calculateRSI } from '../../indicators/services/rsi';
import { calculateMACD } from '../../indicators/services/macd';
import IndicatorLegend from '../../indicators/components/IndicatorLegend';
import type { IndicatorConfiguration } from '../../indicators/types/indicator';
import type { DrawingConfiguration } from '../../drawings/types/drawing';
import type {
  HistoricalPriceResponse
} from '../types/historicalPrice';


interface ChartCanvasProps {
  response: HistoricalPriceResponse | null;
  calculationResponse: HistoricalPriceResponse | null;
  indicators: IndicatorConfiguration[];
  drawingMode: 'TREND_LINE' | null;
  symbol: string;
}

export default function ChartCanvas({
  response,
  calculationResponse,
  indicators,
  drawingMode,
  symbol
}: ChartCanvasProps) {
  const priceChartContainerRef =
    useRef<HTMLDivElement | null>(null);

  const [trendLineStartPoint, setTrendLineStartPoint] =
    useState<{ time: string; price: number } | null>(null);

  const trendLineStartPointRef =
    useRef<{ time: string; price: number } | null>(null);

  // Drawings remain in memory separately for each instrument.
  const drawingsBySymbolRef =
    useRef<Record<string, DrawingConfiguration[]>>({});

  const rsiChartContainerRef =
    useRef<HTMLDivElement | null>(null);

  const macdChartContainerRef =
    useRef<HTMLDivElement | null>(null);

  const priceChartRef =
    useRef<IChartApi | null>(null);

  const rsiChartRef =
    useRef<IChartApi | null>(null);

  const macdChartRef =
    useRef<IChartApi | null>(null);

  const isVolumeEnabled = indicators.some(
    (indicator) =>
      indicator.type === 'VOLUME' &&
      indicator.enabled
  );

  const enabledSmaIndicators = indicators.filter(
    (indicator) =>
      indicator.type === 'SMA' &&
      indicator.enabled
  );

  const enabledEmaIndicators = indicators.filter(
    (indicator) =>
      indicator.type === 'EMA' &&
      indicator.enabled
  );

  const enabledRsiIndicators = indicators.filter(
    (indicator) =>
      indicator.type === 'RSI' &&
      indicator.enabled
  );

  const enabledMacdIndicators = indicators.filter(
    (indicator) =>
      indicator.type === 'MACD' &&
      indicator.enabled
  );

  const isRsiEnabled =
    enabledRsiIndicators.length > 0;

  const isMacdEnabled =
    enabledMacdIndicators.length > 0;

  const lowerPanelCount =
    Number(isRsiEnabled) +
    Number(isMacdEnabled);

  const indicatorResponse =
    calculationResponse ?? response;

  const visibleStartDate =
    response && response.data.length > 0
      ? response.data[0].date
      : null;

  const rsiLegendItems = enabledRsiIndicators
    .map((indicator) => {
      if (!indicatorResponse) {
        return null;
      }

      const period =
        indicator.parameters.period ?? 14;

      const rsiPoints = calculateRSI(
        indicatorResponse.data.map((point) => ({
          date: point.date,
          close: point.close
        })),
        period
      );

      if (rsiPoints.length === 0) {
        return null;
      }

      const latestPoint =
        rsiPoints[rsiPoints.length - 1];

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

  useEffect(() => {
    // Do not carry an unfinished line into a different instrument.
    trendLineStartPointRef.current = null;
    setTrendLineStartPoint(null);
  }, [symbol]);

  useEffect(() => {
    if (drawingMode !== 'TREND_LINE') {
      trendLineStartPointRef.current = null;
      setTrendLineStartPoint(null);
    }
  }, [drawingMode]);

  const macdLegendItems = enabledMacdIndicators
    .flatMap((indicator) => {
      if (!indicatorResponse) {
        return [];
      }

      const fastPeriod =
        indicator.parameters.fastPeriod ?? 12;
      const slowPeriod =
        indicator.parameters.slowPeriod ?? 26;
      const signalPeriod =
        indicator.parameters.signalPeriod ?? 9;

      const macdPoints = calculateMACD(
        indicatorResponse.data.map((point) => ({
          date: point.date,
          close: point.close
        })),
        fastPeriod,
        slowPeriod,
        signalPeriod
      );

      if (macdPoints.length === 0) {
        return [];
      }

      const latestPoint =
        macdPoints[macdPoints.length - 1];

      return [
        {
          id: `${indicator.id}-macd`,
          label: `${indicator.displayName} MACD`,
          value: latestPoint.macd,
          color: indicator.color
        },
        {
          id: `${indicator.id}-signal`,
          label: `${indicator.displayName} Signal`,
          value: latestPoint.signal,
          color: '#ff9800'
        },
        {
          id: `${indicator.id}-histogram`,
          label: `${indicator.displayName} Histogram`,
          value: latestPoint.histogram,
          color:
            latestPoint.histogram >= 0
              ? '#26a69a'
              : '#ef5350'
        }
      ];
    });


  useEffect(() => {
    const priceContainer =
      priceChartContainerRef.current;

    if (
      !priceContainer ||
      !response ||
      response.data.length === 0
    ) {
      return;
    }

    const priceChart = createChart(
      priceContainer,
      {
        width: priceContainer.clientWidth,
        height: priceContainer.clientHeight,
        layout: {
          background: {
            type: ColorType.Solid,
            color: '#121212'
          },
          textColor: '#d1d4dc'
        },
        grid: {
          vertLines: { color: '#2b2b2b' },
          horzLines: { color: '#2b2b2b' }
        },
        rightPriceScale: {
          borderColor: '#444444'
        },
        timeScale: {
          borderColor: '#444444',
          timeVisible: false
        }
      }
    );

    priceChartRef.current = priceChart;

    const candlestickSeries =
      priceChart.addCandlestickSeries({
        upColor: '#26a69a',
        downColor: '#ef5350',
        borderVisible: false,
        wickUpColor: '#26a69a',
        wickDownColor: '#ef5350'
      });

    candlestickSeries.priceScale().applyOptions({
      scaleMargins: {
        top: 0.1,
        bottom: isVolumeEnabled ? 0.25 : 0.1
      }
    });

    const candleData: CandlestickData<Time>[] =
      response.data.map((point) => ({
        time: point.date as Time,
        open: point.open,
        high: point.high,
        low: point.low,
        close: point.close
      }));

    candlestickSeries.setData(candleData);

    // Re-render completed drawings whenever the price chart is recreated.
    (drawingsBySymbolRef.current[symbol] ?? [])
      .filter(
        (drawing) =>
          drawing.type === 'TREND_LINE' &&
          drawing.visible &&
          drawing.startPoint.time !== drawing.endPoint.time
      )
      .forEach((drawing) => {
        const orderedPoints = [
          drawing.startPoint,
          drawing.endPoint
        ].sort((a, b) =>
          a.time.localeCompare(b.time)
        );

        const trendLineSeries =
          priceChart.addLineSeries({
            color: '#f5f5f5',
            lineWidth: 2,
            priceLineVisible: false,
            lastValueVisible: false
          });

        trendLineSeries.setData(
          orderedPoints.map((point) => ({
            time: point.time as Time,
            value: point.price
          }))
        );
      });

    // Temporary series belongs only to this chart instance, never to saved drawings.
    const previewSeries = priceChart.addLineSeries({
      color: '#42a5f5',
      lineWidth: 2,
      lineStyle: 2,
      priceLineVisible: false,
      lastValueVisible: false,
      pointMarkersVisible: true,
      pointMarkersRadius: 4,
      autoscaleInfoProvider: () => null
    });

    const getDrawingPoint = (event: MouseEvent) => {
      const bounds = priceContainer.getBoundingClientRect();
      const x = event.clientX - bounds.left;
      const y = event.clientY - bounds.top;
      if (x < 0 || y < 0 || x > bounds.width || y > bounds.height) {
        return null;
      }
      const time = priceChart.timeScale().coordinateToTime(x);
      const price = candlestickSeries.coordinateToPrice(y);
      if (time === null || price === null || !Number.isFinite(price)) {
        return null;
      }
      const date = typeof time === 'string'
        ? time
        : typeof time === 'number'
          ? new Date(time * 1000).toISOString().slice(0, 10)
          : `${time.year}-${String(time.month).padStart(2, '0')}-${String(time.day).padStart(2, '0')}`;
      return { time: date, price };
    };

    const updatePreview = (endPoint: { time: string; price: number } | null) => {
      const startPoint = trendLineStartPointRef.current;
      if (!startPoint) {
        previewSeries.setData([]);
        return;
      }
      const points = endPoint && endPoint.time !== startPoint.time
        ? [startPoint, endPoint].sort((a, b) => a.time.localeCompare(b.time))
        : [startPoint];
      previewSeries.setData(points.map((point) => ({
        time: point.time as Time,
        value: point.price
      })));
    };

    const handlePriceChartMouseMove = (event: MouseEvent) => {
      if (drawingMode === 'TREND_LINE' && trendLineStartPointRef.current) {
        updatePreview(getDrawingPoint(event));
      }
    };

    const handlePriceChartClick = (event: MouseEvent) => {
      if (drawingMode !== 'TREND_LINE') {
        return;
      }

      const point = getDrawingPoint(event);
      if (!point) {
        return;
      }
      const { time: date, price } = point;

      if (trendLineStartPointRef.current === null) {
        const firstAnchor = {
          time: date,
          price
        };

        trendLineStartPointRef.current = firstAnchor;
        setTrendLineStartPoint(firstAnchor);
        updatePreview(null);

        console.log(
          '[TrendLine] first anchor stored',
          firstAnchor
        );
        return;
      }

      // A line series requires distinct time coordinates. Keep the first
      // anchor active so the user can choose another candle.
      if (trendLineStartPointRef.current.time === date) {
        updatePreview(point);
        return;
      }

      const completedDrawing: DrawingConfiguration = {
        id: `trend-line-${Date.now()}`,
        type: 'TREND_LINE',
        visible: true,
        startPoint: trendLineStartPointRef.current,
        endPoint: {
          time: date,
          price
        }
      };

      drawingsBySymbolRef.current[symbol] = [
        ...(drawingsBySymbolRef.current[symbol] ?? []),
        completedDrawing
      ];

      if (
        completedDrawing.startPoint.time !==
        completedDrawing.endPoint.time
      ) {
        const orderedPoints = [
          completedDrawing.startPoint,
          completedDrawing.endPoint
        ].sort((a, b) =>
          a.time.localeCompare(b.time)
        );

        const trendLineSeries =
          priceChart.addLineSeries({
            color: '#f5f5f5',
            lineWidth: 2,
            priceLineVisible: false,
            lastValueVisible: false
          });

        trendLineSeries.setData(
          orderedPoints.map((point) => ({
            time: point.time as Time,
            value: point.price
          }))
        );
      }

      trendLineStartPointRef.current = null;
      setTrendLineStartPoint(null);
      updatePreview(null);

      console.log(
        '[TrendLine] drawing created',
        completedDrawing
      );
    };

    const handleEscapeKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' ||
          drawingMode !== 'TREND_LINE' ||
          !trendLineStartPointRef.current) {
        return;
      }

      trendLineStartPointRef.current = null;
      setTrendLineStartPoint(null);
      updatePreview(null);
    };

    priceContainer.addEventListener('click', handlePriceChartClick);
    priceContainer.addEventListener('mousemove', handlePriceChartMouseMove);
    window.addEventListener('keydown', handleEscapeKey);

    enabledSmaIndicators.forEach((indicator) => {
      const period =
        indicator.parameters.period ?? 20;

      const smaPoints = calculateSMA(
        (indicatorResponse ?? response).data.map((point) => ({
          date: point.date,
          close: point.close
        })),
        period
      );

      const smaSeries =
        priceChart.addLineSeries({
          color: indicator.color,
          lineWidth: 2,
          title: indicator.displayName,
          priceLineVisible: false,
          lastValueVisible: false
        });

      const lineData: LineData<Time>[] =
        smaPoints
          .filter(
            (point) =>
              !visibleStartDate ||
              point.date >= visibleStartDate
          )
          .map((point) => ({
            time: point.date as Time,
            value: point.value
          }));

      smaSeries.setData(lineData);
    });

    enabledEmaIndicators.forEach((indicator) => {
      const period =
        indicator.parameters.period ?? 20;

      const emaPoints = calculateEMA(
        (indicatorResponse ?? response).data.map((point) => ({
          date: point.date,
          close: point.close
        })),
        period
      );

      const emaSeries =
        priceChart.addLineSeries({
          color: indicator.color,
          lineWidth: 2,
          title: indicator.displayName,
          priceLineVisible: false,
          lastValueVisible: false
        });

      const lineData: LineData<Time>[] =
        emaPoints
          .filter(
            (point) =>
              !visibleStartDate ||
              point.date >= visibleStartDate
          )
          .map((point) => ({
            time: point.date as Time,
            value: point.value
          }));

      emaSeries.setData(lineData);
    });

    if (isVolumeEnabled) {
      const volumeSeries =
        priceChart.addHistogramSeries({
          priceFormat: {
            type: 'volume'
          },
          priceScaleId: 'volume'
        });

      volumeSeries.priceScale().applyOptions({
        scaleMargins: {
          top: 0.8,
          bottom: 0
        }
      });

      const volumeData: HistogramData<Time>[] =
        response.data
          .filter((point) => point.volume !== null)
          .map((point) => ({
            time: point.date as Time,
            value: point.volume as number,
            color:
              point.close >= point.open
                ? 'rgba(38, 166, 154, 0.55)'
                : 'rgba(239, 83, 80, 0.55)'
          }));

      volumeSeries.setData(volumeData);
    }

    let rsiChart: IChartApi | null = null;

    if (
      isRsiEnabled &&
      rsiChartContainerRef.current
    ) {
      const rsiContainer =
        rsiChartContainerRef.current;

      rsiChart = createChart(
        rsiContainer,
        {
          width: rsiContainer.clientWidth,
          height: rsiContainer.clientHeight,
          layout: {
            background: {
              type: ColorType.Solid,
              color: '#121212'
            },
            textColor: '#d1d4dc'
          },
          grid: {
            vertLines: { color: '#2b2b2b' },
            horzLines: { color: '#2b2b2b' }
          },
          rightPriceScale: {
            borderColor: '#444444',
            scaleMargins: {
              top: 0.1,
              bottom: 0.1
            }
          },
          timeScale: {
            borderColor: '#444444',
            timeVisible: false
          }
        }
      );

      rsiChartRef.current = rsiChart;

      enabledRsiIndicators.forEach((indicator) => {
        const period =
          indicator.parameters.period ?? 14;

        const rsiPoints = calculateRSI(
          (indicatorResponse ?? response).data.map((point) => ({
            date: point.date,
            close: point.close
          })),
          period
        );

        const rsiSeries =
          rsiChart!.addLineSeries({
            color: indicator.color,
            lineWidth: 2,
            title: indicator.displayName,
            priceLineVisible: false,
            lastValueVisible: false
          });

        const rsiData: LineData<Time>[] =
          rsiPoints
            .filter(
              (point) =>
                !visibleStartDate ||
                point.date >= visibleStartDate
            )
            .map((point) => ({
              time: point.date as Time,
              value: point.value
            }));

        rsiSeries.setData(rsiData);

        rsiSeries.createPriceLine({
          price: 70,
          color: '#666666',
          lineWidth: 1,
          lineStyle: 2,
          axisLabelVisible: true,
          title: '70'
        });

        rsiSeries.createPriceLine({
          price: 30,
          color: '#666666',
          lineWidth: 1,
          lineStyle: 2,
          axisLabelVisible: true,
          title: '30'
        });
      });

      rsiChart.timeScale().fitContent();
    }

    let macdChart: IChartApi | null = null;

    if (
      isMacdEnabled &&
      macdChartContainerRef.current
    ) {
      const macdContainer =
        macdChartContainerRef.current;

      macdChart = createChart(
        macdContainer,
        {
          width: macdContainer.clientWidth,
          height: macdContainer.clientHeight,
          layout: {
            background: {
              type: ColorType.Solid,
              color: '#121212'
            },
            textColor: '#d1d4dc'
          },
          grid: {
            vertLines: { color: '#2b2b2b' },
            horzLines: { color: '#2b2b2b' }
          },
          rightPriceScale: {
            borderColor: '#444444',
            scaleMargins: {
              top: 0.1,
              bottom: 0.1
            }
          },
          timeScale: {
            borderColor: '#444444',
            timeVisible: false
          }
        }
      );

      macdChartRef.current = macdChart;

      enabledMacdIndicators.forEach((indicator) => {
        const fastPeriod =
          indicator.parameters.fastPeriod ?? 12;
        const slowPeriod =
          indicator.parameters.slowPeriod ?? 26;
        const signalPeriod =
          indicator.parameters.signalPeriod ?? 9;

        const macdPoints = calculateMACD(
          (indicatorResponse ?? response).data.map((point) => ({
            date: point.date,
            close: point.close
          })),
          fastPeriod,
          slowPeriod,
          signalPeriod
        );

        const macdLineSeries =
          macdChart!.addLineSeries({
            color: indicator.color,
            lineWidth: 2,
            title: 'MACD',
            priceLineVisible: false,
            lastValueVisible: false
          });

        const signalLineSeries =
          macdChart!.addLineSeries({
            color: '#ff9800',
            lineWidth: 2,
            title: 'Signal',
            priceLineVisible: false,
            lastValueVisible: false
          });

        const histogramSeries =
          macdChart!.addHistogramSeries({
            priceLineVisible: false,
            lastValueVisible: false,
            priceFormat: {
              type: 'price'
            }
          });

        const visibleMacdPoints =
          macdPoints.filter(
            (point) =>
              !visibleStartDate ||
              point.date >= visibleStartDate
          );

        const macdLineData: LineData<Time>[] =
          visibleMacdPoints.map((point) => ({
            time: point.date as Time,
            value: point.macd
          }));

        const signalLineData: LineData<Time>[] =
          visibleMacdPoints.map((point) => ({
            time: point.date as Time,
            value: point.signal
          }));

        const histogramData: HistogramData<Time>[] =
          visibleMacdPoints.map((point) => ({
            time: point.date as Time,
            value: point.histogram,
            color:
              point.histogram >= 0
                ? 'rgba(38, 166, 154, 0.65)'
                : 'rgba(239, 83, 80, 0.65)'
          }));

        macdLineSeries.setData(macdLineData);
        signalLineSeries.setData(signalLineData);
        histogramSeries.setData(histogramData);

        macdLineSeries.createPriceLine({
          price: 0,
          color: '#666666',
          lineWidth: 1,
          lineStyle: 2,
          axisLabelVisible: true,
          title: '0'
        });
      });

      macdChart.timeScale().fitContent();
    }

    priceChart.timeScale().fitContent();

    let resizeFrameId: number | null = null;

    const resizeCharts = () => {
      if (resizeFrameId !== null) {
        cancelAnimationFrame(resizeFrameId);
      }

      resizeFrameId =
        requestAnimationFrame(() => {
          const priceWidth =
            priceContainer.clientWidth;
          const priceHeight =
            priceContainer.clientHeight;

          if (
            priceWidth > 0 &&
            priceHeight > 0
          ) {
            priceChart.applyOptions({
              width: priceWidth,
              height: priceHeight
            });

            priceChart.timeScale().fitContent();
          }

          const rsiContainer =
            rsiChartContainerRef.current;

          if (
            rsiChart &&
            rsiContainer &&
            rsiContainer.clientWidth > 0 &&
            rsiContainer.clientHeight > 0
          ) {
            rsiChart.applyOptions({
              width: rsiContainer.clientWidth,
              height: rsiContainer.clientHeight
            });

            rsiChart.timeScale().fitContent();
          }

          const macdContainer =
            macdChartContainerRef.current;

          if (
            macdChart &&
            macdContainer &&
            macdContainer.clientWidth > 0 &&
            macdContainer.clientHeight > 0
          ) {
            macdChart.applyOptions({
              width: macdContainer.clientWidth,
              height: macdContainer.clientHeight
            });

            macdChart.timeScale().fitContent();
          }
        });
    };

    resizeCharts();

    const resizeObserver =
      new ResizeObserver(resizeCharts);

    resizeObserver.observe(priceContainer);

    if (rsiChartContainerRef.current) {
      resizeObserver.observe(
        rsiChartContainerRef.current
      );
    }

    if (macdChartContainerRef.current) {
      resizeObserver.observe(
        macdChartContainerRef.current
      );
    }

    window.addEventListener(
      'resize',
      resizeCharts
    );

    return () => {
      priceContainer.removeEventListener(
        'click',
        handlePriceChartClick
      );
      priceContainer.removeEventListener('mousemove', handlePriceChartMouseMove);
      window.removeEventListener('keydown', handleEscapeKey);
      // A chart rebuild cancels an unfinished preview.
      trendLineStartPointRef.current = null;

      resizeObserver.disconnect();

      window.removeEventListener(
        'resize',
        resizeCharts
      );

      if (resizeFrameId !== null) {
        cancelAnimationFrame(resizeFrameId);
      }

      priceChart.remove();

      if (rsiChart) {
        rsiChart.remove();
      }

      if (macdChart) {
        macdChart.remove();
      }

      priceChartRef.current = null;
      rsiChartRef.current = null;
      macdChartRef.current = null;
    };
  }, [response, calculationResponse, indicators, drawingMode, symbol]);

  return (
    <Box
      sx={{
        position: 'absolute',
        inset: 0,
        minWidth: 0,
        minHeight: 0,
        zIndex: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: lowerPanelCount > 0 ? 0.5 : 0
      }}
    >
      <Box
        ref={priceChartContainerRef}
        sx={{
          position: 'relative',
          flex:
            lowerPanelCount === 0
              ? '1 1 100%'
              : lowerPanelCount === 1
                ? '1 1 72%'
                : '1 1 44%',
          minWidth: 0,
          minHeight: 0,
          cursor: drawingMode === 'TREND_LINE' ? 'crosshair' : 'default'
        }}
      />

      {isRsiEnabled && (
        <Box
          sx={{
            position: 'relative',
            flex: '0 0 28%',
            minWidth: 0,
            minHeight: 120,
            borderTop: '1px solid #444444'
          }}
        >
          <Box
            ref={rsiChartContainerRef}
            sx={{
              position: 'absolute',
              inset: 0,
              minWidth: 0,
              minHeight: 0,
              zIndex: 0
            }}
          />

          <IndicatorLegend
            items={rsiLegendItems}
          />
        </Box>
      )}

      {isMacdEnabled && (
        <Box
          sx={{
            position: 'relative',
            flex: '0 0 28%',
            minWidth: 0,
            minHeight: 120,
            borderTop: '1px solid #444444'
          }}
        >
          <Box
            ref={macdChartContainerRef}
            sx={{
              position: 'absolute',
              inset: 0,
              minWidth: 0,
              minHeight: 0,
              zIndex: 0
            }}
          />

          <IndicatorLegend
            items={macdLegendItems}
          />
        </Box>
      )}
    </Box>
  );
}
