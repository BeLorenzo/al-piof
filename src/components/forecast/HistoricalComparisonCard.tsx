import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { fetchHistoricalAlmanac } from '../../api/historicalApi';
import { getWmoInfo } from '../../utils/wmoCodes';
import { formatTemperature } from '../../utils/formatters';
import { useAppStore } from '../../store/useAppStore';
import { formatTemplate, useTranslation } from '../../i18n';

interface HistoricalComparisonCardProps {
  latitude: number;
  longitude: number;
  selectedDate: string; // "YYYY-MM-DD"
  currentTempMax: number;
}

export const HistoricalComparisonCard: React.FC<HistoricalComparisonCardProps> = ({
  latitude,
  longitude,
  selectedDate,
  currentTempMax,
}) => {
  const preferences = useAppStore((state) => state.preferences);
  const { t, lang } = useTranslation();

  const { data, isLoading } = useQuery({
    queryKey: ['almanac', latitude, longitude, selectedDate, currentTempMax],
    queryFn: () =>
      fetchHistoricalAlmanac(latitude, longitude, selectedDate, currentTempMax),
    enabled: preferences.showHistoricalAlmanac,
    staleTime: 1000 * 60 * 60 * 24,
  });

  if (!preferences.showHistoricalAlmanac) return null;

  if (isLoading) {
    const refYear = parseInt(selectedDate.slice(0, 4), 10) || new Date().getFullYear();
    return (
      <div className="mx-4 mt-5 p-3.5 rounded-2xl bg-slate-900/50 border border-slate-800/70 flex items-center justify-center gap-2 text-xs text-slate-400 card-surface">
        <Loader2 className="w-3.5 h-3.5 animate-spin text-sky-400" />
        <span>
          {formatTemplate(t.almanac.loading, { from: refYear - 5, to: refYear - 1 })}
        </span>
      </div>
    );
  }

  if (!data || data.records.length === 0) return null;

  const isWarmer = data.tempMaxAnomaly >= 0;
  const anomalyStrong = Math.abs(data.tempMaxAnomaly) >= 2.0;

  return (
    <section className="mx-4 mt-5 space-y-2">
      <div className="flex items-center justify-between gap-2 px-1">
        <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
          {t.almanac.title}
        </span>
        <span
          className={`text-[11px] font-medium num-tabular ${
            anomalyStrong
              ? isWarmer
                ? 'text-amber-400'
                : 'text-cyan-400'
              : 'text-slate-400'
          }`}
        >
          {formatTemplate(t.almanac.vsAvg, {
            delta: isWarmer ? `+${data.tempMaxAnomaly.toFixed(1)}` : data.tempMaxAnomaly.toFixed(1),
            avg: data.avgTempMax.toFixed(1),
          })}
        </span>
      </div>

      <div className="rounded-2xl bg-slate-900/55 border border-slate-800/75 overflow-hidden grid grid-cols-5 divide-x divide-slate-800/60 num-tabular card-surface">
        {data.records.map((rec) => {
          const wmo = getWmoInfo(rec.weatherCode, true, lang);
          const WmoIcon = wmo.icon;
          const hasRain = rec.precipitation > 0;

          return (
            <div
              key={rec.year}
              title={formatTemplate(t.almanac.tooltip, {
                date: rec.date,
                cond: wmo.label,
                max: rec.tempMax,
                min: rec.tempMin,
                rain: rec.precipitation,
              })}
              className="py-3 px-1 flex flex-col items-center justify-between text-center gap-1"
            >
              <div>
                <div className="text-[11px] font-medium text-slate-300">{rec.year}</div>
                <div className="text-[9px] text-slate-600">
                  {formatTemplate(t.almanac.yearsAgo, { years: rec.yearsAgo })}
                </div>
              </div>

              <WmoIcon className={`w-4 h-4 stroke-[1.7] ${hasRain ? 'text-cyan-400' : wmo.colorClass}`} />

              <div className="leading-tight">
                <div className="text-[11.5px] font-semibold text-slate-100">
                  {formatTemperature(rec.tempMax, preferences.roundTemperatures)}
                </div>
                <div className="text-[10px] text-slate-500">
                  {formatTemperature(rec.tempMin, preferences.roundTemperatures)}
                </div>
              </div>

              <div
                className={`text-[9.5px] leading-none ${
                  hasRain ? 'text-cyan-400 font-medium' : 'text-slate-600'
                }`}
              >
                {hasRain ? `${rec.precipitation} mm` : '—'}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
