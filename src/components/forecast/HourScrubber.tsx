import React, { useState } from 'react';
import { Clock } from 'lucide-react';
import { useTranslation } from '../../i18n';
import type { HourlyRowData } from '../../types/weather.types';

interface HourScrubberProps {
  hourly: HourlyRowData[];
  minHour?: number;
  defaultHour?: number;
}

export const HourScrubber: React.FC<HourScrubberProps> = ({
  hourly,
  minHour = 0,
  defaultHour = 12,
}) => {
  const { t } = useTranslation();
  const safeMin = Math.max(0, Math.min(23, minHour));
  const targetDefault = Math.max(safeMin, Math.min(23, defaultHour));
  const scrubberKey = `${hourly[0]?.time ?? ''}-${safeMin}-${targetDefault}`;
  const [selection, setSelection] = useState<{ key: string; hour: number } | null>(null);
  const selectedHour =
    selection && selection.key === scrubberKey
      ? Math.max(safeMin, Math.min(23, selection.hour))
      : targetDefault;

  const scrollToHour = (hourNum: number) => {
    const clamped = Math.max(safeMin, Math.min(23, hourNum));
    setSelection({ key: scrubberKey, hour: clamped });
    const element = document.getElementById(`hour-row-${clamped}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const quickHours = [0, 6, 12, 18];
  const visibleTicks = hourly.slice(0, 24).filter((h) => {
    const hourNum = parseInt(h.hour.slice(0, 2), 10);
    return hourNum >= safeMin;
  });
  const isDisabled = safeMin >= 23;

  return (
    <div className="bg-slate-900/60 border-y border-slate-800/80 px-4 py-2 backdrop-blur-md card-surface">
      <div className="flex items-center justify-between gap-3 mb-1.5">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
          <Clock className="w-3.5 h-3.5 text-sky-400" />
          <span>{t.hourly.scrubberJumpTo}</span>
          <span className="text-sky-300 font-bold ml-1 num-tabular">
            {selectedHour.toString().padStart(2, '0')}:00
          </span>
        </div>

        <div className="flex items-center gap-1 num-tabular">
          {quickHours.map((h) => {
            const disabled = h < safeMin;
            return (
              <button
                key={h}
                onClick={() => scrollToHour(h)}
                disabled={disabled}
                className={`px-2 py-0.5 rounded-md text-[11px] font-medium border transition-colors ${
                  disabled
                    ? 'bg-slate-900/40 border-slate-800/40 text-slate-600 opacity-35 cursor-not-allowed'
                    : selectedHour === h
                    ? 'bg-sky-500/20 border-sky-500/60 text-sky-300'
                    : 'bg-slate-800/80 border-slate-700/60 text-slate-400 hover:text-slate-200'
                }`}
                type="button"
              >
                {h.toString().padStart(2, '0')}
              </button>
            );
          })}
        </div>
      </div>

      <div className="relative flex items-center">
        <div className="absolute inset-x-0 h-1 flex pointer-events-none px-1">
          {visibleTicks.map((h) => (
            <div
              key={h.time}
              className={`flex-1 h-full mx-[0.5px] rounded-full ${
                h.precipitation > 0 ? 'bg-cyan-400/70' : 'transparent'
              }`}
            />
          ))}
        </div>

        <input
          type="range"
          min={safeMin}
          max={23}
          step="1"
          disabled={isDisabled}
          value={Math.max(safeMin, selectedHour)}
          onChange={(e) => scrollToHour(parseInt(e.target.value, 10))}
          className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-400 focus:outline-none disabled:opacity-40 disabled:cursor-not-allowed"
        />
      </div>

      <div className="flex justify-between text-[9px] text-slate-500 mt-1 px-0.5 num-tabular">
        <span>{safeMin.toString().padStart(2, '0')}:00</span>
        {safeMin < 6 && <span>06:00</span>}
        {safeMin < 12 && <span>12:00</span>}
        {safeMin < 18 && <span>18:00</span>}
        <span>23:00</span>
      </div>
    </div>
  );
};
