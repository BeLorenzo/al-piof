import React from 'react';
import {
  ArrowUp,
  TrendingUp,
  TrendingDown,
  ChevronRight,
} from 'lucide-react';
import { getWindDirection, getWindArrowStyle } from '../../utils/windUtils';
import { getUvInfo, getDewPointComfort } from '../../utils/thermodynamics';
import { formatTemperature, formatWindSpeed } from '../../utils/formatters';
import { useAppStore } from '../../store/useAppStore';
import { useTranslation } from '../../i18n';
import type { BentoCardId, NormalizedWeatherData } from '../../types/weather.types';

interface HeroBentoGridProps {
  data: NormalizedWeatherData;
  selectedDayIndex: number;
  onOpenAirQuality: () => void;
}

export const HeroBentoGrid: React.FC<HeroBentoGridProps> = ({
  data,
  selectedDayIndex,
  onOpenAirQuality,
}) => {
  const preferences = useAppStore((state) => state.preferences);
  const { t, lang } = useTranslation();
  const isToday = selectedDayIndex === 0;
  const currentDay = data.daily[selectedDayIndex] || data.daily[0];

  const windAngle = isToday ? data.current.windDirection : currentDay.windDirectionDominant;
  const windDir = getWindDirection(windAngle);
  const windSpeedVal = isToday ? data.current.windSpeed : currentDay.windSpeedMax;
  const windGustsVal = isToday ? data.current.windGusts : currentDay.windGustsMax;
  const windAlert = windGustsVal >= 35;

  const uvInfo = getUvInfo(currentDay.uvIndexMax, lang);
  const uvAlert = currentDay.uvIndexMax >= 6;

  const dewPointVal = isToday ? data.current.dewPoint : currentDay.dewPointMax;
  const dewComfort = getDewPointComfort(dewPointVal, lang);
  const pressureTrend = isToday ? data.current.pressureTrend : currentDay.pressureTrend;
  const pressureVal = isToday ? data.current.surfacePressure : currentDay.pressureAvg;

  const displayEaqi = isToday ? data.airQuality?.europeanAqi ?? null : currentDay.airQualityEaqi;
  const displayEaqiLabel = isToday
    ? data.airQuality?.label ?? t.common.na
    : currentDay.airQualityLabel ?? t.common.na;
  const displayEaqiColor = isToday
    ? data.airQuality?.colorClass ?? 'text-slate-400'
    : currentDay.airQualityColor ?? 'text-slate-400';
  const aqiAlert = displayEaqi !== null && displayEaqi >= 40;

  const visVal = isToday ? data.current.visibility : currentDay.visibilityMin;
  const visLabel =
    visVal >= 10
      ? t.details.visExcellent
      : visVal >= 4
      ? t.details.visGood
      : visVal >= 1
      ? t.details.visHaze
      : t.details.visDenseFog;
  const cloudVal = isToday ? data.current.cloudCover : currentDay.cloudCoverAvg;
  const humidityVal = isToday ? data.current.relativeHumidity : currentDay.humidityAvg;

  const visibleCards = preferences.visibleBentoCards;

  const orderedIds: BentoCardId[] = [
    'airQuality',
    'wind',
    'humidity',
    'sunMoon',
    'pressureDew',
    'uv',
    'visibility',
    'cloudSun',
    'freezingLevel',
  ];
  const activeIds = orderedIds.filter((id) => visibleCards.includes(id));

  if (activeIds.length === 0) return null;

  const renderCell = (id: BentoCardId) => {
    switch (id) {
      case 'airQuality':
        return (
          <button
            onClick={onOpenAirQuality}
            type="button"
            className="w-full h-full p-3.5 text-left flex flex-col justify-between hover:bg-slate-800/25 transition-colors group"
          >
            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span>{t.details.airQuality}</span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-slate-300 transition-colors shrink-0" />
            </div>
            {displayEaqi !== null ? (
              <div className="mt-1">
                <div className={`text-[15px] font-semibold num-tabular ${aqiAlert ? displayEaqiColor : 'text-slate-100'}`}>
                  EAQI {displayEaqi}
                </div>
                <div className={`text-[11px] mt-0.5 ${aqiAlert ? displayEaqiColor : 'text-slate-400'}`}>
                  {displayEaqiLabel} · {t.details.pollen}
                </div>
              </div>
            ) : (
              <div className="text-xs text-slate-500 mt-1">{t.details.notAvailable}</div>
            )}
          </button>
        );

      case 'wind':
        return (
          <div>
            <div className="text-[11px] text-slate-500">{t.details.wind}</div>
            <div className={`flex items-center gap-1.5 text-[15px] font-semibold mt-1 num-tabular ${windAlert ? 'text-amber-400' : 'text-slate-100'}`}>
              <span style={getWindArrowStyle(windAngle)} className="inline-block">
                <ArrowUp className={`w-3.5 h-3.5 ${windAlert ? 'text-amber-400' : 'text-slate-400'}`} />
              </span>
              <span>{formatWindSpeed(windSpeedVal, preferences.windUnit)}</span>
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5 num-tabular">
              {windDir} · {t.details.gustShort} {formatWindSpeed(windGustsVal, preferences.windUnit)}
            </div>
          </div>
        );

      case 'humidity':
        return (
          <div>
            <div className="text-[11px] text-slate-500">{t.details.humidity}</div>
            <div className="text-[15px] font-semibold text-slate-100 mt-1 num-tabular">
              {humidityVal}%
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5 num-tabular">
              {t.details.dewPoint} {formatTemperature(dewPointVal, preferences.roundTemperatures)}
            </div>
          </div>
        );

      case 'sunMoon':
        return (
          <div>
            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span>{t.details.sunMoon}</span>
              <span title={currentDay.moon.phaseName}>{currentDay.moon.phaseIcon}</span>
            </div>
            <div className="text-[15px] font-semibold text-slate-100 mt-1 num-tabular">
              {currentDay.sunrise} – {currentDay.sunset}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5 num-tabular truncate">
              {currentDay.moon.phaseName} · {currentDay.moon.illuminationPct}%
            </div>
          </div>
        );

      case 'pressureDew':
        return (
          <div>
            <div className="text-[11px] text-slate-500">{t.details.pressure}</div>
            <div className="flex items-center gap-1.5 text-[15px] font-semibold text-slate-100 mt-1 num-tabular">
              <span>{pressureVal} hPa</span>
              {pressureTrend === 'rising' ? (
                <TrendingUp className="w-3.5 h-3.5 text-slate-400" />
              ) : pressureTrend === 'falling' ? (
                <TrendingDown className="w-3.5 h-3.5 text-amber-400" />
              ) : null}
            </div>
            <div className={`text-[11px] mt-0.5 ${dewPointVal > 20 ? dewComfort.colorClass : 'text-slate-400'}`}>
              {pressureTrend === 'rising'
                ? t.details.pressureRising
                : pressureTrend === 'falling'
                ? t.details.pressureFalling
                : t.details.pressureSteady}{' '}
              · {dewComfort.label}
            </div>
          </div>
        );

      case 'uv':
        return (
          <div>
            <div className="text-[11px] text-slate-500">{t.details.uvMax}</div>
            <div className={`text-[15px] font-semibold mt-1 num-tabular ${uvAlert ? uvInfo.colorClass : 'text-slate-100'}`}>
              {uvInfo.ratioText}
            </div>
            <div className={`text-[11px] mt-0.5 ${uvAlert ? uvInfo.colorClass : 'text-slate-400'}`}>
              {uvInfo.label}
            </div>
          </div>
        );

      case 'visibility':
        return (
          <div>
            <div className="text-[11px] text-slate-500">{t.details.visibility}</div>
            <div className={`text-[15px] font-semibold mt-1 num-tabular ${visVal < 2 ? 'text-amber-400' : 'text-slate-100'}`}>
              {visVal} km
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">{visLabel}</div>
          </div>
        );

      case 'cloudSun':
        return (
          <div>
            <div className="text-[11px] text-slate-500">{t.details.cloudCover}</div>
            <div className="text-[15px] font-semibold text-slate-100 mt-1 num-tabular">
              {cloudVal}%
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              {cloudVal < 20
                ? t.details.skyClear
                : cloudVal < 60
                ? t.details.skyPartlyCloudy
                : t.details.skyOvercast}
            </div>
          </div>
        );

      case 'freezingLevel':
        return (
          <div>
            <div className="text-[11px] text-slate-500">{t.details.freezingLevel}</div>
            <div className="text-[15px] font-semibold text-slate-100 mt-1 num-tabular">
              {isToday ? data.current.freezingLevel : currentDay.freezingLevelMax} m
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5 num-tabular">
              {t.details.minShort} {currentDay.freezingLevelMin} m
            </div>
          </div>
        );
    }
  };

  return (
    <section className="space-y-2">
      <div className="flex items-center px-1">
        <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
          {t.details.title}
        </span>
      </div>

      {/* Unified hairline grid (one surface, thin 1px dividers) */}
      <div className="rounded-2xl bg-slate-900/55 border border-slate-800/75 overflow-hidden grid grid-cols-2 card-surface">
        {activeIds.map((id, idx) => {
          const isLeft = idx % 2 === 0;
          const hasTop = idx >= 2;
          const isOddLast = idx === activeIds.length - 1 && activeIds.length % 2 === 1;
          const isButtonCell = id === 'airQuality';
          return (
            <div
              key={id}
              className={`${isButtonCell ? 'p-0' : 'p-3.5'} min-w-0 ${isOddLast ? 'col-span-2' : ''} ${
                isLeft && !isOddLast ? 'border-r border-slate-800/65' : ''
              } ${hasTop ? 'border-t border-slate-800/65' : ''}`}
            >
              {renderCell(id)}
            </div>
          );
        })}
      </div>
    </section>
  );
};
