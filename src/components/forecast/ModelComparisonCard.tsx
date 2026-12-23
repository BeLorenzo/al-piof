import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { formatTemperature } from '../../utils/formatters';
import { formatTemplate, useTranslation } from '../../i18n';
import type { DayModelComparison } from '../../types/weather.types';

interface ModelComparisonCardProps {
  comparison?: DayModelComparison;
  dayName: string;
}

export const ModelComparisonCard: React.FC<ModelComparisonCardProps> = ({
  comparison,
  dayName,
}) => {
  const { t } = useTranslation();
  const [isExpanded, setIsExpanded] = useState(false);

  if (!comparison) {
    return (
      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900/50 border border-slate-800/70 text-[11px] text-slate-400">
        <span className="w-1.5 h-1.5 rounded-full bg-slate-500" />
        <span>{t.hero.singleModelActive}</span>
      </div>
    );
  }

  const { tempMax, tempMin, rain, overallReliability, overallScore } = comparison;
  const relLabel = t.comparison.agreement[overallReliability];

  const dotClass =
    overallReliability === 'Alta'
      ? 'bg-emerald-400'
      : overallReliability === 'Media'
      ? 'bg-yellow-400'
      : 'bg-orange-400';

  const scoreTextClass =
    overallReliability === 'Alta'
      ? 'text-emerald-400'
      : overallReliability === 'Media'
      ? 'text-yellow-400'
      : 'text-orange-400';

  return (
    <div className="w-full">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        type="button"
        aria-expanded={isExpanded}
        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/65 hover:bg-slate-900 border border-slate-800/80 text-xs transition-colors num-tabular card-surface"
      >
        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotClass}`} />
        <span className="text-slate-300 font-medium">
          {t.hero.reliability}{' '}
          <span className={`font-semibold ${scoreTextClass}`}>
            {relLabel} {overallScore}%
          </span>
        </span>
        <span className="text-slate-500">·</span>
        <span className="text-slate-400">Δ {tempMax.spread}°</span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-500 transition-transform duration-200 ${
            isExpanded ? 'rotate-180' : ''
          }`}
        />
      </button>

      {isExpanded && (
        <div className="mt-2.5 rounded-2xl bg-slate-900/60 border border-slate-800/80 overflow-hidden text-xs animate-fade-in card-surface">
          <div className="px-3.5 py-2 border-b border-slate-800/70 flex items-center justify-between gap-2 text-[11px]">
            <span className="text-slate-300 font-medium">
              {formatTemplate(t.modelCard.header, { day: dayName })}
            </span>
            <span className="text-slate-400 truncate">
              {comparison.leadTimeHorizon}
            </span>
          </div>

          <div className="border-b border-slate-800/70">
            <div className="px-3.5 pt-2 pb-1 flex items-center justify-between text-[11px] text-slate-400">
              <span>
                {formatTemplate(t.modelCard.maxMean, {
                  avg: tempMax.average != null ? tempMax.average.toFixed(1) : '--',
                })}
              </span>
              <span className="num-tabular">
                Δ {tempMax.spread}° · {t.comparison.agreement[tempMax.agreement]}
              </span>
            </div>
            <div className="grid grid-cols-3 text-center divide-x divide-slate-800/60 num-tabular pb-2">
              {tempMax.values.map((v) => (
                <div key={v.modelId} className="px-2 py-1">
                  <div className="text-[10px] text-slate-500 truncate">{v.modelName}</div>
                  <div className="text-sm font-semibold text-slate-100">
                    {formatTemperature(v.value, false)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="border-b border-slate-800/70">
            <div className="px-3.5 pt-2 pb-1 flex items-center justify-between text-[11px] text-slate-400">
              <span>
                {formatTemplate(t.modelCard.minMean, {
                  avg: tempMin.average != null ? tempMin.average.toFixed(1) : '--',
                })}
              </span>
              <span className="num-tabular">
                Δ {tempMin.spread}° · {t.comparison.agreement[tempMin.agreement]}
              </span>
            </div>
            <div className="grid grid-cols-3 text-center divide-x divide-slate-800/60 num-tabular pb-2">
              {tempMin.values.map((v) => (
                <div key={v.modelId} className="px-2 py-1">
                  <div className="text-[10px] text-slate-500 truncate">{v.modelName}</div>
                  <div className="text-sm font-semibold text-slate-100">
                    {formatTemperature(v.value, false)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="px-3.5 pt-2 pb-1 flex items-center justify-between text-[11px] text-slate-400 gap-2">
              <span>{t.modelCard.precipitation}</span>
              <span className={rain.wetModelsCount > 0 ? 'text-cyan-400 font-medium text-right' : 'text-slate-400 text-right'}>
                {rain.concordanceLabel}
              </span>
            </div>
            <div className="grid grid-cols-3 text-center divide-x divide-slate-800/60 num-tabular pb-2.5">
              {rain.values.map((v) => (
                <div key={v.modelId} className="px-2 py-1">
                  <div className="text-[10px] text-slate-500 truncate">{v.modelName}</div>
                  <div
                    className={`text-sm font-semibold ${
                      v.value >= 0.5 ? 'text-cyan-400' : 'text-slate-400'
                    }`}
                  >
                    {v.value} mm
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
