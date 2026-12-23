import React from 'react';
import { CloudRain } from 'lucide-react';
import { formatTemplate, useTranslation } from '../../i18n';
import type { Minutely15Slot } from '../../types/weather.types';

interface MinutelyCastAlertProps {
  slots: Minutely15Slot[];
}

const MINUTELY_RAIN_THRESHOLD_MM = 0.2;

export const MinutelyCastAlert: React.FC<MinutelyCastAlertProps> = ({ slots }) => {
  const { t } = useTranslation();
  if (!slots || slots.length === 0) return null;

  const rainySlots = slots.filter((s) => s.precipitation >= MINUTELY_RAIN_THRESHOLD_MM);
  if (rainySlots.length === 0) return null;

  const firstRainSlot = rainySlots[0];
  const maxRain = Math.max(...slots.map((s) => s.precipitation));

  return (
    <div className="mx-4 mt-3 p-3.5 bg-slate-900/70 border border-sky-500/30 rounded-2xl card-surface">
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <CloudRain className="w-4 h-4 text-cyan-400 shrink-0" />
          <div className="min-w-0">
            <div className="text-xs font-semibold text-slate-100">
              {formatTemplate(t.minutely.rainIncoming, { time: firstRainSlot.timeLabel })}
            </div>
            <div className="text-[11px] text-slate-400 num-tabular">
              {formatTemplate(t.minutely.next2Hours, { max: maxRain })}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-8 gap-1 pt-2 border-t border-slate-800/60">
        {slots.slice(0, 8).map((slot) => {
          const isRain = slot.precipitation >= MINUTELY_RAIN_THRESHOLD_MM;
          return (
            <div key={slot.time} className="flex flex-col items-center gap-1">
              <div className="w-full h-7 bg-slate-950/60 rounded overflow-hidden flex flex-col justify-end p-0.5">
                <div
                  className={`w-full rounded-sm transition-all ${
                    isRain
                      ? slot.precipitation > 2
                        ? 'bg-sky-400'
                        : 'bg-cyan-400/80'
                      : 'bg-slate-800/70'
                  }`}
                  style={{
                    height: `${Math.min(100, Math.max(15, slot.precipitation * 30))}%`,
                  }}
                />
              </div>
              <span className="text-[9px] text-slate-500 leading-none num-tabular">
                {slot.timeLabel}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
