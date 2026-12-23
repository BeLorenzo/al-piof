import React from 'react';
import {
  Mountain,
  Droplets,
  Cloud,
  Wind,
  Sun,
  Leaf,
  Thermometer,
} from 'lucide-react';
import { getEaqiInfo } from '../../utils/aqiScale';
import { getUvInfo } from '../../utils/thermodynamics';
import { formatTemperature, formatWindSpeed } from '../../utils/formatters';
import { useAppStore } from '../../store/useAppStore';
import { formatTemplate, useTranslation } from '../../i18n';
import type { HourlyRowData } from '../../types/weather.types';

interface HourlyAccordionDetailsProps {
  row: HourlyRowData;
}

export const HourlyAccordionDetails: React.FC<HourlyAccordionDetailsProps> = ({ row }) => {
  const preferences = useAppStore((state) => state.preferences);
  const { t, lang } = useTranslation();
  const aqiInfo = getEaqiInfo(row.europeanAqi, lang);
  const uvInfo = getUvInfo(row.uvIndex, lang);

  return (
    <div className="px-3 pb-3 pt-2 grid grid-cols-3 gap-2 bg-slate-950/70 text-[11px] border-t border-slate-800/60 animate-fade-in num-tabular">
      <div className="p-2 rounded-lg bg-slate-900/40 border border-slate-800/80">
        <div className="flex items-center gap-1 text-slate-400 text-[10px]">
          <Mountain className="w-3 h-3 text-sky-400 shrink-0" />
          <span className="truncate">{t.hourly.freezingLevel}</span>
        </div>
        <div className="font-bold text-slate-200 mt-0.5">{row.freezingLevel} m</div>
      </div>

      <div className="p-2 rounded-lg bg-slate-900/40 border border-slate-800/80">
        <div className="flex items-center gap-1 text-slate-400 text-[10px]">
          <Thermometer className="w-3 h-3 text-cyan-400 shrink-0" />
          <span className="truncate">{t.hourly.dewPoint}</span>
        </div>
        <div className="font-bold text-slate-200 mt-0.5">
          {formatTemperature(row.dewPoint, preferences.roundTemperatures)}C
        </div>
      </div>

      <div className="p-2 rounded-lg bg-slate-900/40 border border-slate-800/80">
        <div className="flex items-center gap-1 text-slate-400 text-[10px]">
          <Droplets className="w-3 h-3 text-blue-400 shrink-0" />
          <span className="truncate">{t.hourly.humidity}</span>
        </div>
        <div className="font-bold text-slate-200 mt-0.5">{row.relativeHumidity}%</div>
      </div>

      <div className="p-2 rounded-lg bg-slate-900/40 border border-slate-800/80">
        <div className="flex items-center gap-1 text-slate-400 text-[10px]">
          <Cloud className="w-3 h-3 text-slate-400 shrink-0" />
          <span className="truncate">{t.hourly.cloudCover}</span>
        </div>
        <div className="font-bold text-slate-200 mt-0.5">{row.cloudCover}%</div>
      </div>

      <div className="p-2 rounded-lg bg-slate-900/40 border border-slate-800/80">
        <div className="flex items-center gap-1 text-slate-400 text-[10px]">
          <Wind className="w-3 h-3 text-cyan-400 shrink-0" />
          <span className="truncate">{t.hourly.maxGust}</span>
        </div>
        <div className="font-bold text-slate-200 mt-0.5">
          {formatWindSpeed(row.windGusts, preferences.windUnit)}
        </div>
      </div>

      <div className="p-2 rounded-lg bg-slate-900/40 border border-slate-800/80">
        <div className="flex items-center gap-1 text-slate-400 text-[10px]">
          <Sun className="w-3 h-3 text-amber-400 shrink-0" />
          <span className="truncate">{t.hourly.uvIndex}</span>
        </div>
        <div className="font-bold text-slate-200 mt-0.5 truncate">
          {uvInfo.ratioText} ({uvInfo.label})
        </div>
      </div>

      {row.comparison && (
        <div className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800/80 col-span-3 space-y-1.5">
          <div className="flex items-center justify-between text-[11px] text-slate-300 gap-2">
            <span className="font-semibold flex items-center gap-1.5 min-w-0 truncate">
              <span className={`w-2 h-2 rounded-full shrink-0 ${row.comparison.dotColorClass}`} />
              {formatTemplate(t.hourly.modelComparison, {
                reliability: t.comparison.agreement[row.comparison.overallReliability],
                score: row.comparison.overallScore,
              })}
            </span>
            <span className="text-[10px] text-slate-400 shrink-0">
              {formatTemplate(t.hourly.spread, {
                spread: row.comparison.temperature.spread,
                agreement: t.comparison.agreement[row.comparison.temperature.agreement],
              })}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-1.5 text-center text-[10px]">
            {row.comparison.temperature.values.map((v) => (
              <div key={v.modelId} className="p-1 rounded bg-slate-950/70 border border-slate-800/80">
                <span className="text-slate-400 block truncate">{v.modelName}</span>
                <strong className="text-slate-100 text-[11px]">
                  {formatTemperature(v.value, false)}C
                </strong>
              </div>
            ))}
          </div>

          {row.comparison.temperature.average != null && (
            <div className="text-[10px] text-sky-300 font-medium text-center bg-sky-950/40 rounded py-0.5 border border-sky-800/40">
              {t.hourly.blendAverage}{' '}
              <strong>{formatTemperature(row.comparison.temperature.average, false)}C</strong>
            </div>
          )}

          <div className="flex items-center justify-between text-[10px] text-slate-400 pt-0.5 border-t border-slate-800/50 gap-2">
            <span>{t.hourly.modelRain}</span>
            <span className="text-cyan-300 font-medium text-right">
              {row.comparison.rain.concordanceLabel}
            </span>
          </div>
        </div>
      )}

      <div className="p-2 rounded-lg bg-slate-900/40 border border-slate-800/80 col-span-3 flex items-center justify-between">
        <div className="flex items-center gap-1 text-slate-400 text-[10px]">
          <Leaf className="w-3 h-3 text-emerald-400" />
          <span>{t.hourly.airQualityEaqi}</span>
        </div>
        <div className={`font-bold ${aqiInfo.colorClass}`}>
          {row.europeanAqi !== null ? `${row.europeanAqi} - ${aqiInfo.label}` : t.common.na}
        </div>
      </div>
    </div>
  );
};
