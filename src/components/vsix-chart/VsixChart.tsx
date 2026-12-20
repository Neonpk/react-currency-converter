import React, { useMemo, useCallback } from 'react';
import { AreaClosed, Line, Bar } from '@visx/shape';
import { curveMonotoneX } from '@visx/curve';
import { GridRows, GridColumns } from '@visx/grid';
import { scaleTime, scaleLinear } from '@visx/scale';
import { withTooltip, Tooltip, TooltipWithBounds, defaultStyles } from '@visx/tooltip';
import type { WithTooltipProvidedProps } from '@visx/tooltip';
import { localPoint } from '@visx/event';
import { LinearGradient } from '@visx/gradient';
import { max, extent, bisector, min } from '@visx/vendor/d3-array';
import { timeFormat } from '@visx/vendor/d3-time-format';
import type { ChartPoint } from './ChartPoint';
import { cbrService } from '../../services/cbr-api.serivce';
import { CURRENCIES, type CurrencyCode } from '../../entities/models/types';
import { QueryBoundary } from '../../features/query-boundary/QueryBoundary';
import { useQueries } from '@tanstack/react-query';

type TooltipData = ChartPoint;

const EMPTY_STOCK: ChartPoint[] = [];


export const background = '#852d4e';
export const background2 = '#7c3902';
export const accentColor = '#edffea';
export const accentColorDark = '#75daad';
const tooltipStyles = {
  ...defaultStyles,
  background,
  border: '1px solid white',
  color: 'white',
};

// util
const formatDate = timeFormat("%b %d, '%y");

// accessors

const getDate = (d: ChartPoint) => {
  const [day, month, year] = d.date.split('.');
  return new Date(Number(year), Number(month) - 1, Number(day));
};

const getStockValue = (d: ChartPoint) => d.value;

const bisectDate = bisector<ChartPoint, Date>((d) => getDate(d)).left;

export type AreaProps = {
  width: number;
  height: number;
  fromCurrency: CurrencyCode; // Валюта ИЗ первого SelectCustom
  toCurrency: CurrencyCode;   // Валюта ИЗ второго SelectCustom
  margin?: { top: number; right: number; bottom: number; left: number };
};

export default withTooltip<AreaProps, TooltipData>(
  ({
    width,
    height,
    fromCurrency,
    toCurrency,
    margin = { top: 0, right: 0, bottom: 0, left: 0 },
    showTooltip,
    hideTooltip,
    tooltipData,
    tooltipTop = 0,
    tooltipLeft = 0,
  }: AreaProps & WithTooltipProvidedProps<TooltipData>) => {

    const combinedQuery = useQueries({
      queries: [
        {
          queryKey: ['currencyHistory', fromCurrency, 30],
          queryFn: () => cbrService.getCurrencyHistory(fromCurrency, 30),
          staleTime: 1000 * 60 * 60
        },
        {
          queryKey: ['currencyHistory', toCurrency, 30],
          queryFn: () => cbrService.getCurrencyHistory(toCurrency, 30),
          staleTime: 1000 * 60 * 60,
        }
      ],
      combine: (results) => {
        const [fromRes, toRes] = results;
        return {
          fromData: fromRes.data,
          toData: toRes.data,
          isLoading: results.some((r) => r.isLoading),
          isError: results.some((r) => r.isError),
          error: results.find((r) => r.error)?.error ?? null,
        };
      },
    });

    const stock: ChartPoint[] = useMemo(() => {

      if (!combinedQuery.fromData || !combinedQuery.toData) return EMPTY_STOCK;

      const toRatesMap = new Map(combinedQuery.toData.map((item) => [item.date, item.rate]));

      return combinedQuery.fromData.map((fromItem) => {
          const toRate = toRatesMap.get(fromItem.date) || 1;
          return {
            date: fromItem.date,
            value: Number((fromItem.rate / toRate).toFixed(4)),
          }
        }).sort((a,b) => getDate(a).getTime() - getDate(b).getTime());;

    }, [combinedQuery.fromData, combinedQuery.toData]);

    // bounds
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    // scales
    const dateScale = useMemo(
      () =>
        scaleTime({
          range: [margin.left, innerWidth + margin.left],
          domain: extent(stock, getDate) as [Date, Date],
        }),
      [innerWidth, margin.left, stock],
    );
    const stockValueScale = useMemo(
      () => {
        const minVal = min(stock, getStockValue) ?? 0;
        const maxVal = max(stock, getStockValue) ?? 0;
        const padding = (maxVal - minVal) * 0.15 || 1; // 15% отступа сверху и снизу (или 1 руб., если курс не менялся)
        return scaleLinear({
          range: [innerHeight + margin.top, margin.top],
          domain: [minVal - padding, maxVal + padding],
          nice: true,
        });
      }, [margin.top, innerHeight, stock]);

    // tooltip handler
    const handleTooltip = useCallback(
      (event: React.TouchEvent<SVGRectElement> | React.MouseEvent<SVGRectElement>) => {
        const { x } = localPoint(event) || { x: 0 };
        const x0 = dateScale.invert(x);
        const index = bisectDate(stock, x0, 1);
        const d0 = stock[index - 1];
        const d1 = stock[index];
        let d = d0;
        if (d1 && getDate(d1)) {
          d = x0.valueOf() - getDate(d0).valueOf() > getDate(d1).valueOf() - x0.valueOf() ? d1 : d0;
        }
        showTooltip({
          tooltipData: d,
          tooltipLeft: x,
          tooltipTop: stockValueScale(getStockValue(d)),
        });
      },
      [showTooltip, stockValueScale, dateScale, stock],
    );


    if (width < 10) return null;

    return (
      <QueryBoundary query={combinedQuery}>
        {stock.length > 0 && (
      <div>
        <svg width={width} height={height}>
          <rect
            x={0}
            y={0}
            width={width}
            height={height}
            fill="url(#area-background-gradient)"
            rx={14}
          />
          <LinearGradient id="area-background-gradient" from={background} to={background2} />
          <LinearGradient id="area-gradient" from={accentColor} to={accentColor} toOpacity={0.1} />
          <GridRows
            left={margin.left}
            scale={stockValueScale}
            width={innerWidth}
            strokeDasharray="1,3"
            stroke={accentColor}
            strokeOpacity={0}
            pointerEvents="none"
          />
          <GridColumns
            top={margin.top}
            scale={dateScale}
            height={innerHeight}
            strokeDasharray="1,3"
            stroke={accentColor}
            strokeOpacity={0.2}
            pointerEvents="none"
          />
          <AreaClosed<ChartPoint>
            data={stock}
            x={(d) => dateScale(getDate(d)) ?? 0}
            y={(d) => stockValueScale(getStockValue(d)) ?? 0}
            yScale={stockValueScale}
            strokeWidth={1}
            stroke="url(#area-gradient)"
            fill="url(#area-gradient)"
            curve={curveMonotoneX}
          />
          <Bar
            x={margin.left}
            y={margin.top}
            width={innerWidth}
            height={innerHeight}
            fill="transparent"
            rx={14}
            onTouchStart={handleTooltip}
            onTouchMove={handleTooltip}
            onMouseMove={handleTooltip}
            onMouseLeave={() => hideTooltip()}
          />
          {tooltipData && (
            <g>
              <Line
                from={{ x: tooltipLeft, y: margin.top }}
                to={{ x: tooltipLeft, y: innerHeight + margin.top }}
                stroke={accentColorDark}
                strokeWidth={2}
                pointerEvents="none"
                strokeDasharray="5,2"
              />
              <circle
                cx={tooltipLeft}
                cy={tooltipTop + 1}
                r={4}
                fill="black"
                fillOpacity={0.1}
                stroke="black"
                strokeOpacity={0.1}
                strokeWidth={2}
                pointerEvents="none"
              />
              <circle
                cx={tooltipLeft}
                cy={tooltipTop}
                r={4}
                fill={accentColorDark}
                stroke="white"
                strokeWidth={2}
                pointerEvents="none"
              />
            </g>
          )}
        </svg>
        {tooltipData && (
          <div>
            <TooltipWithBounds
              key={Math.random()}
              top={tooltipTop - 12}
              left={tooltipLeft + 12}
              style={tooltipStyles}
            >
              {`${getStockValue(tooltipData)} ${CURRENCIES[toCurrency].symbol}`}
            </TooltipWithBounds>
            <Tooltip
              top={innerHeight + margin.top - 14}
              left={tooltipLeft}
              style={{
                ...defaultStyles,
                minWidth: 72,
                textAlign: 'center',
                transform: 'translateX(-50%)',
              }}
            >
              {formatDate(getDate(tooltipData))}
            </Tooltip>
          </div>
        )}
      </div>
        )}
      </QueryBoundary>
    );
  },
);
