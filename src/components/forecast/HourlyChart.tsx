import React, { useState, useEffect, useRef } from 'react';
import { Wind } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { formatTemperature, formatWindSpeed } from '../../utils/formatters';
import { formatTemplate, useTranslation } from '../../i18n';
import { HourlyChartSvg } from './HourlyChartSvg';
import type { HourlyRowData } from '../../types/weather.types';

interface HourlyChartProps {
  hourly: HourlyRowData[];
  isToday?: boolean;
  currentHourNum?: number;
}

export const HourlyChart: React.FC<HourlyChartProps> = ({
  hourly,
  isToday = false,
  currentHourNum: currentHourProp,
}) => {
  const preferences = useAppStore((state) => state.preferences);
  const { t } = useTranslation();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const currentHourNum = currentHourProp ?? new Date().getHours();
  const chartKey = `${hourly[0]?.time ?? ''}-${isToday ? 'today' : 'future'}-${currentHourNum}`;
  const [selection, setSelection] = useState<{ key: string; index: number } | null>(null);
  const activeHourIndex =
    selection && selection.key === chartKey
      ? selection.index
      : isToday
      ? Math.min(currentHourNum, Math.max(0, hourly.length - 1))
      : null;
  const setActiveHourIndex = (index: number) => setSelection({ key: chartKey, index });

  const svgWidth = 840;
  const svgHeight = 260;
  const paddingX = 35;
  const tempTop = 25;
  const tempBottom = 155;
  const tempPlotHeight = tempBottom - tempTop;
  const rainBaseline = 225;
  const maxBarHeight = 36;

  useEffect(() => {
    if (isToday && scrollContainerRef.current) {
      const currentX =
        paddingX + (currentHourNum / Math.max(1, hourly.length - 1)) * (svgWidth - paddingX * 2);
      scrollContainerRef.current.scrollTo({
        left: Math.max(0, currentX - 160),
        behavior: 'smooth',
      });
    }
  }, [isToday, currentHourNum, hourly.length]);

  if (!hourly || hourly.length === 0) return null;

  const temps = hourly.map((h) => h.temperature);
  const minTemp = Math.min(...temps);
  const maxTemp = Math.max(...temps);
  const tempRange = Math.max(1, maxTemp - minTemp);
  const maxRain = Math.max(1, ...hourly.map((h) => h.precipitation));

  const points = hourly.map((h, i) => {
    const x = paddingX + (i / (hourly.length - 1)) * (svgWidth - paddingX * 2);
    const normalizedTemp = (h.temperature - minTemp) / tempRange;
    const y = tempBottom - normalizedTemp * tempPlotHeight;
    return {
      index: i,
      x,
      y,
      temp: h.temperature,
      hour: h.hour,
      hourNum: parseInt(h.hour.split(':')[0], 10),
      rain: h.precipitation,
      windSpeed: h.windSpeed,
    };
  });

  const pathD = points.reduce((acc, pt, i) => {
    return i === 0 ? `M ${pt.x} ${pt.y}` : `${acc} L ${pt.x} ${pt.y}`;
  }, '');

  const areaD = `${pathD} L ${points[points.length - 1].x} ${tempBottom} L ${points[0].x} ${tempBottom} Z`;
  const activePoint = activeHourIndex !== null ? points[activeHourIndex] : null;
  const currentHourPoint = isToday
    ? points.find((p) => p.hourNum === currentHourNum) || null
    : null;

  return (
    <div className="w-full px-4 pt-3 pb-1 space-y-2.5">
      {/* Hairline Obsidian header */}
      <div className="flex items-center justify-between px-1">
        <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
          {t.chart.title}
        </span>
        <div className="flex items-center gap-3 text-slate-400 text-[11px]">
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 inline-block" />
            <span>{t.chart.temp}</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 inline-block" />
            <span>{t.chart.rain}</span>
          </span>
        </div>
      </div>

      {/* Hairline active point readout */}
      {activePoint && (
        <div className="px-3.5 py-2 bg-slate-900/55 border border-slate-800/75 rounded-2xl flex items-center justify-between text-xs text-slate-300 animate-fade-in card-surface num-tabular">
          <span className="font-medium text-sky-400">
            {formatTemplate(t.chart.hourPrefix, { hour: activePoint.hour })}
          </span>
          <span className="text-slate-100 font-semibold">
            {formatTemperature(activePoint.temp, preferences.roundTemperatures)}
          </span>
          <span className={activePoint.rain > 0 ? 'text-cyan-400 font-medium' : 'text-slate-500'}>
            {activePoint.rain > 0 ? `${activePoint.rain} mm` : '0 mm'}
          </span>
          <span className="text-slate-400 flex items-center gap-1">
            <Wind className="w-3 h-3 text-slate-500" />
            {formatWindSpeed(activePoint.windSpeed, preferences.windUnit)}
          </span>
        </div>
      )}

      <HourlyChartSvg
        points={points}
        pathD={pathD}
        areaD={areaD}
        currentHourPoint={currentHourPoint}
        activeHourIndex={activeHourIndex}
        setActiveHourIndex={setActiveHourIndex}
        maxRain={maxRain}
        preferences={preferences}
        nowLabel={t.hourly.nowBadge}
        svgWidth={svgWidth}
        svgHeight={svgHeight}
        paddingX={paddingX}
        tempTop={tempTop}
        tempBottom={tempBottom}
        rainBaseline={rainBaseline}
        maxBarHeight={maxBarHeight}
        scrollContainerRef={scrollContainerRef}
      />

      <div className="flex items-center justify-between text-[11px] text-slate-500 px-1 num-tabular">
        <span>
          {t.chart.minLabel}{' '}
          <strong className="text-slate-300 font-medium">
            {formatTemperature(minTemp, preferences.roundTemperatures)}
          </strong>
        </span>
        <span>
          {t.chart.maxLabel}{' '}
          <strong className="text-slate-300 font-medium">
            {formatTemperature(maxTemp, preferences.roundTemperatures)}
          </strong>
        </span>
        <span className="text-slate-500">{t.chart.tapHint}</span>
      </div>
    </div>
  );
};
