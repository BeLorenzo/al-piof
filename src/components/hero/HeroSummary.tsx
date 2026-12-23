import React from 'react';
import { getWmoInfo } from '../../utils/wmoCodes';
import { formatTemperature } from '../../utils/formatters';
import { ModelComparisonCard } from '../forecast/ModelComparisonCard';
import { useAppStore } from '../../store/useAppStore';
import { useTranslation } from '../../i18n';
import type { NormalizedWeatherData } from '../../types/weather.types';

interface HeroSummaryProps {
  data: NormalizedWeatherData;
  selectedDayIndex: number;
}

export const HeroSummary: React.FC<HeroSummaryProps> = ({
  data,
  selectedDayIndex,
}) => {
  const preferences = useAppStore((state) => state.preferences);
  const { t, lang } = useTranslation();
  const isToday = selectedDayIndex === 0;
  const currentDay = data.daily[selectedDayIndex] || data.daily[0];

  const isDay = isToday ? data.current.isDay : true;
  const wmoCode = isToday ? data.current.weatherCode : currentDay.weatherCode;
  const wmo = getWmoInfo(wmoCode, isDay, lang);
  const WmoIcon = wmo.icon;
  const elevationSuffix = data.location.elevation != null ? ` · ${data.location.elevation} m` : '';

  // Subtle architectural matte wash (4–5% opacity, strictly non-neon)
  const washGradient =
    wmoCode <= 1 && isDay
      ? 'radial-gradient(ellipse 68% 52% at 86% 14%, rgba(255, 245, 228, 0.055), transparent 72%)'
      : wmo.isRain || wmo.isSnow
      ? 'radial-gradient(ellipse 68% 52% at 86% 14%, rgba(203, 225, 245, 0.045), transparent 72%)'
      : 'radial-gradient(ellipse 68% 52% at 86% 14%, rgba(255, 255, 255, 0.038), transparent 72%)';

  return (
    <section className="relative overflow-hidden px-4 pt-5 pb-4">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: washGradient }}
      />

      <div className="relative z-10 space-y-3">
        {/* Editorial boxless Hero */}
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="text-[11px] font-medium uppercase tracking-wider text-slate-500 mb-1 num-tabular">
              {isToday ? t.common.now : `${currentDay.dayName} · ${currentDay.dateLabel}`}
              {elevationSuffix}
            </div>

            <div className="text-[60px] leading-[0.95] font-light tracking-[-0.04em] text-slate-50 num-tabular">
              {isToday
                ? formatTemperature(data.current.temperature, preferences.roundTemperatures)
                : formatTemperature(currentDay.tempMax, preferences.roundTemperatures)}
            </div>

            <div className="mt-2.5 text-xs text-slate-400 num-tabular leading-snug flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
              <span className="text-slate-200 font-medium">{wmo.label}</span>
              {isToday ? (
                <>
                  <span className="whitespace-nowrap">
                    · {t.hero.feelsLike} {formatTemperature(data.current.apparentTemperature, preferences.roundTemperatures)}
                  </span>
                  <span className="whitespace-nowrap">
                    · {t.hero.max} {formatTemperature(currentDay.tempMax, preferences.roundTemperatures)} / {t.hero.min} {formatTemperature(currentDay.tempMin, preferences.roundTemperatures)}
                  </span>
                </>
              ) : (
                <>
                  <span className="whitespace-nowrap">
                    · {t.hero.min} {formatTemperature(currentDay.tempMin, preferences.roundTemperatures)}
                  </span>
                  <span className="whitespace-nowrap">
                    · {t.hero.rain}{' '}
                    <span className={currentDay.precipitationSum > 0 ? 'text-cyan-400 font-medium' : ''}>
                      {currentDay.precipitationSum} mm
                    </span>
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="pt-4 pr-1 shrink-0">
            <WmoIcon className={`w-12 h-12 stroke-[1.5] ${wmo.colorClass}`} />
          </div>
        </div>

        {/* Editorial smart summary */}
        {preferences.showTextSummary && currentDay.summaryText && (
          <p className="text-xs leading-relaxed text-slate-400 max-w-[42ch]">
            {currentDay.summaryText}
          </p>
        )}

        {/* Single unified reliability pill (expands in-place) */}
        {preferences.showModelComparison && (
          <div id="model-comparison-section" className="pt-0.5">
            <ModelComparisonCard
              comparison={currentDay.comparison}
              dayName={isToday ? t.common.today : currentDay.dayName}
            />
          </div>
        )}
      </div>
    </section>
  );
};
