import React from 'react';
import { ChevronDown, ArrowUp } from 'lucide-react';
import { getWmoInfo } from '../../utils/wmoCodes';
import { getWindArrowStyle, getWindDirection } from '../../utils/windUtils';
import { formatTemperature, formatWindSpeed } from '../../utils/formatters';
import { HourlyAccordionDetails } from './HourlyAccordionDetails';
import { useAppStore } from '../../store/useAppStore';
import { formatTemplate, useTranslation } from '../../i18n';
import type { HourlyRowData } from '../../types/weather.types';

interface HourlyRowProps {
  row: HourlyRowData;
  isCurrentHour: boolean;
  isExpanded: boolean;
  onToggle: () => void;
}

export const HourlyRow: React.FC<HourlyRowProps> = ({
  row,
  isCurrentHour,
  isExpanded,
  onToggle,
}) => {
  const preferences = useAppStore((state) => state.preferences);
  const { t, lang } = useTranslation();
  const hourNum = parseInt(row.hour.split(':')[0], 10);
  const wmo = getWmoInfo(row.weatherCode, row.isDay, lang);
  const WmoIcon = wmo.icon;
  const windDir = getWindDirection(row.windDirection);
  const isCompact = preferences.compactHourlyRows;
  const isWet = row.precipitation > 0;
  const isWindStrong = row.windSpeed >= 30;

  return (
    <div
      id={`hour-row-${hourNum}`}
      className={`border-b border-slate-800/50 last:border-b-0 transition-colors ${
        isCurrentHour ? 'bg-sky-500/8' : isExpanded ? 'bg-slate-900/55' : ''
      }`}
    >
      <div
        onClick={onToggle}
        className={`grid grid-cols-[56px_minmax(0,1fr)_48px_50px_76px_14px] items-center px-3 cursor-pointer select-none text-xs gap-1.5 transition-colors hover:bg-slate-800/25 active:bg-slate-800/40 ${
          isCompact ? 'py-2' : 'py-2.5'
        }`}
      >
        <div className="flex flex-col items-start leading-none">
          <div className="flex items-center gap-1.5">
            <span
              className={`text-[12.5px] tracking-tight num-tabular ${
                isCurrentHour ? 'font-semibold text-sky-400' : 'font-medium text-slate-200'
              }`}
            >
              {row.hour}
            </span>
            {row.comparison && (
              <span
                className={`w-1.5 h-1.5 rounded-full shrink-0 ${row.comparison.dotColorClass}`}
                title={formatTemplate(t.hourly.reliabilityTooltip, {
                  hour: row.hour,
                  reliability: t.comparison.agreement[row.comparison.overallReliability],
                  score: row.comparison.overallScore,
                })}
              />
            )}
          </div>
          {isCurrentHour && (
            <span className="text-[8px] tracking-wider text-sky-400 font-semibold uppercase mt-0.5">
              {t.hourly.nowBadge}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 min-w-0">
          <WmoIcon
            className={`w-4 h-4 stroke-[1.7] shrink-0 ${
              isWet ? 'text-cyan-400' : 'text-slate-400'
            }`}
          />
          <span className="truncate text-slate-400 text-[11.5px]">
            {wmo.shortLabel}
          </span>
        </div>

        <div className="text-right leading-tight num-tabular">
          <div className="font-semibold text-slate-100 text-[13px]">
            {formatTemperature(row.temperature, preferences.roundTemperatures)}
          </div>
          <div className="text-[10px] text-slate-500">
            {formatTemperature(row.apparentTemperature, preferences.roundTemperatures)}
          </div>
        </div>

        <div className="text-right leading-tight num-tabular">
          <div
            className={`text-[11px] whitespace-nowrap ${
              isWet ? 'text-cyan-400 font-semibold' : 'text-slate-600'
            }`}
          >
            {isWet ? `${row.precipitation} mm` : '0 mm'}
          </div>
          <div
            className={`text-[9.5px] ${
              row.precipitationProbability >= 25 ? 'text-cyan-400/90' : 'text-slate-600'
            }`}
          >
            {row.precipitationProbability}%
          </div>
        </div>

        <div className="flex items-center justify-end gap-1 text-right num-tabular whitespace-nowrap">
          <div className="leading-tight">
            <div
              className={`text-[11px] whitespace-nowrap ${
                isWindStrong ? 'text-amber-400 font-semibold' : 'text-slate-300 font-medium'
              }`}
            >
              {formatWindSpeed(row.windSpeed, preferences.windUnit)}
            </div>
            <div className="text-[9.5px] text-slate-500">{windDir}</div>
          </div>
          <span
            style={getWindArrowStyle(row.windDirection)}
            className={`shrink-0 ${isWindStrong ? 'text-amber-400' : 'text-slate-500'}`}
          >
            <ArrowUp className="w-3 h-3" />
          </span>
        </div>

        <div className="flex justify-end text-slate-600">
          <ChevronDown
            className={`w-3.5 h-3.5 transition-transform duration-200 ${
              isExpanded ? 'rotate-180 text-sky-400' : ''
            }`}
          />
        </div>
      </div>

      {isExpanded && <HourlyAccordionDetails row={row} />}
    </div>
  );
};
