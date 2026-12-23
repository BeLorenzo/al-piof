import React, { useState } from 'react';
import { HourlyRow } from './HourlyRow';
import { Filter } from 'lucide-react';
import { formatTemplate, useTranslation } from '../../i18n';
import type { HourlyRowData } from '../../types/weather.types';

interface HourlyVerticalListProps {
  hourly: HourlyRowData[];
  isToday: boolean;
  currentHourNum: number;
  onlyFromNow: boolean;
  onToggleOnlyFromNow: () => void;
}

export const HourlyVerticalList: React.FC<HourlyVerticalListProps> = ({
  hourly,
  isToday,
  currentHourNum,
  onlyFromNow,
  onToggleOnlyFromNow,
}) => {
  const { t } = useTranslation();
  const [expandedTime, setExpandedTime] = useState<string | null>(null);

  const handleToggle = (time: string) => {
    setExpandedTime((prev) => (prev === time ? null : time));
  };

  const displayedRows =
    isToday && onlyFromNow
      ? hourly.filter((row) => {
          const h = parseInt(row.hour.split(':')[0], 10);
          return h >= currentHourNum;
        })
      : hourly;

  return (
    <div className="w-full px-4 pt-3 pb-1 space-y-2">
      <div className="flex items-center justify-between px-1 text-xs text-slate-400">
        <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500 flex items-center gap-2">
          <span>{t.hourly.title}</span>
          <span className="text-[10px] text-slate-600 normal-case num-tabular">
            {formatTemplate(t.hourly.hoursCount, { count: displayedRows.length })}
          </span>
        </span>

        {isToday && (
          <button
            onClick={onToggleOnlyFromNow}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-full border text-[11px] font-medium transition-colors ${
              onlyFromNow
                ? 'bg-sky-500/15 border-sky-400/40 text-sky-400'
                : 'bg-transparent border-slate-800/80 text-slate-400 hover:text-slate-200'
            }`}
            type="button"
          >
            <Filter className="w-3 h-3" />
            <span>{t.hourly.fromNow}</span>
          </button>
        )}
      </div>

      <div className="rounded-2xl bg-slate-900/55 border border-slate-800/75 overflow-hidden card-surface">
        {displayedRows.map((row) => {
          const hourNum = parseInt(row.hour.split(':')[0], 10);
          const isCurrent = isToday && hourNum === currentHourNum;

          return (
            <HourlyRow
              key={row.time}
              row={row}
              isCurrentHour={isCurrent}
              isExpanded={expandedTime === row.time}
              onToggle={() => handleToggle(row.time)}
            />
          );
        })}
      </div>
    </div>
  );
};
