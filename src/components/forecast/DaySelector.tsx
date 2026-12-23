import React from 'react';
import { format, parseISO } from 'date-fns';
import { useAppStore } from '../../store/useAppStore';
import { getWmoInfo } from '../../utils/wmoCodes';
import { formatTemperature } from '../../utils/formatters';
import { formatTemplate, useTranslation } from '../../i18n';
import type { DailyForecastData } from '../../types/weather.types';

interface DaySelectorProps {
  days: DailyForecastData[];
}

export const DaySelector: React.FC<DaySelectorProps> = ({ days }) => {
  const { selectedDayIndex, setSelectedDayIndex, preferences } = useAppStore();
  const { t, lang, dateLocale } = useTranslation();

  return (
    <div className="w-full border-t border-slate-800/60 py-3 px-4">
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        {days.map((day, idx) => {
          const isSelected = selectedDayIndex === idx;
          const wmo = getWmoInfo(day.weatherCode, true, lang);
          const WmoIcon = wmo.icon;
          const hasRain = day.precipitationSum > 0;

          const rel = day.comparison;
          const relLabel = rel ? t.comparison.agreement[rel.overallReliability] : '';
          const relDotClass =
            rel?.overallReliability === 'Alta'
              ? 'bg-emerald-400'
              : rel?.overallReliability === 'Media'
              ? 'bg-yellow-400'
              : rel?.overallReliability === 'Bassa'
              ? 'bg-orange-400'
              : 'bg-slate-600';
          const relTextClass =
            rel?.overallReliability === 'Alta'
              ? 'text-emerald-400'
              : rel?.overallReliability === 'Media'
              ? 'text-yellow-400'
              : rel?.overallReliability === 'Bassa'
              ? 'text-orange-400'
              : 'text-slate-500';

          const rawShort = day.isToday
            ? t.common.today
            : format(parseISO(day.date), 'EEE', { locale: dateLocale }).replace(/\.$/, '');
          const shortDayLabel = rawShort.charAt(0).toUpperCase() + rawShort.slice(1);

          return (
            <button
              key={day.date}
              onClick={() => setSelectedDayIndex(idx)}
              type="button"
              title={
                rel
                  ? formatTemplate(t.days.reliabilityTooltip, {
                      day: day.dayName,
                      reliability: relLabel,
                      score: rel.overallScore,
                    })
                  : day.dayName
              }
              className={`shrink-0 flex flex-col items-center justify-between py-2.5 px-2 rounded-2xl border transition-all w-[74px] h-[108px] select-none ${
                isSelected
                  ? 'bg-slate-900/90 border-sky-400/50 shadow-sm text-slate-100 card-surface'
                  : 'bg-transparent border-transparent text-slate-300 hover:bg-slate-900/45'
              }`}
            >
              <div className="flex items-center gap-1 num-tabular">
                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${relDotClass}`} />
                <span className={`text-[9.5px] font-semibold leading-none ${relTextClass}`}>
                  {rel ? `${rel.overallScore}%` : '--'}
                </span>
              </div>

              <div className="text-center leading-tight">
                <div
                  className={`text-xs truncate max-w-[56px] ${
                    isSelected ? 'font-semibold text-slate-50' : 'font-medium text-slate-300'
                  }`}
                >
                  {shortDayLabel}
                </div>
                <div className="text-[10px] text-slate-500 num-tabular">
                  {day.date.slice(8, 10)}/{day.date.slice(5, 7)}
                </div>
              </div>

              <WmoIcon
                className={`w-[18px] h-[18px] stroke-[1.7] ${
                  hasRain ? 'text-cyan-400' : wmo.colorClass
                }`}
              />

              <div className="text-center w-full num-tabular leading-tight">
                <div className="text-[11px] font-semibold text-slate-100">
                  {formatTemperature(day.tempMax, preferences.roundTemperatures)}
                  <span className="text-[10px] font-normal text-slate-500 ml-1">
                    {formatTemperature(day.tempMin, preferences.roundTemperatures)}
                  </span>
                </div>
                <div
                  className={`text-[9px] mt-0.5 h-3 ${
                    hasRain ? 'text-cyan-400 font-medium' : ''
                  }`}
                >
                  {hasRain ? `${day.precipitationSum} mm` : ''}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
