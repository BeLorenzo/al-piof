import React from 'react';
import { getWmoInfo } from '../../utils/wmoCodes';
import { formatTemperature } from '../../utils/formatters';
import { formatTemplate, useTranslation } from '../../i18n';
import type {
  Location,
  NormalizedWeatherData,
  WidgetConfig,
  WidgetTheme,
} from '../../types/weather.types';

interface WidgetLivePreviewProps {
  selectedLocation: Location;
  widgetConfig: WidgetConfig;
  previewSize: '4x1' | '4x2';
  weatherData?: NormalizedWeatherData;
}

const THEME_STYLES: Record<
  WidgetTheme,
  {
    container: string;
    primary: string;
    secondary: string;
    divider: string;
    chip: string;
    rainSignal: string;
    warnSignal: string;
    dangerSignal: string;
  }
> = {
  obsidian: {
    container: 'bg-[#0D1016] border-[#222734]',
    primary: 'text-[#F4F6FA]',
    secondary: 'text-[#8B95A5]',
    divider: 'border-white/10',
    chip: 'bg-white/[0.06] border-white/10 text-[#94A3B8]',
    rainSignal: 'text-sky-400',
    warnSignal: 'text-amber-400',
    dangerSignal: 'text-red-400',
  },
  glass: {
    container: 'bg-[#0B0E14]/85 border-white/15 backdrop-blur-md',
    primary: 'text-[#F8FAFC]',
    secondary: 'text-[#94A3B8]',
    divider: 'border-white/12',
    chip: 'bg-white/[0.07] border-white/12 text-[#94A3B8]',
    rainSignal: 'text-sky-400',
    warnSignal: 'text-amber-400',
    dangerSignal: 'text-red-400',
  },
  slate_dark: {
    container: 'bg-[#0F141F] border-[#1E2636]',
    primary: 'text-[#F1F5F9]',
    secondary: 'text-[#94A3B8]',
    divider: 'border-white/10',
    chip: 'bg-white/[0.06] border-white/10 text-[#94A3B8]',
    rainSignal: 'text-sky-400',
    warnSignal: 'text-amber-400',
    dangerSignal: 'text-red-400',
  },
  oled: {
    container: 'bg-black border-[#1E2026]',
    primary: 'text-white',
    secondary: 'text-zinc-400',
    divider: 'border-white/12',
    chip: 'bg-white/[0.06] border-white/12 text-zinc-400',
    rainSignal: 'text-sky-400',
    warnSignal: 'text-amber-400',
    dangerSignal: 'text-red-400',
  },
  light: {
    container: 'bg-[#FAFAF9] border-[#E2E5EA] shadow-sm',
    primary: 'text-[#0F172A]',
    secondary: 'text-[#64748B]',
    divider: 'border-slate-900/10',
    chip: 'bg-slate-900/[0.04] border-slate-900/10 text-slate-600',
    rainSignal: 'text-sky-600',
    warnSignal: 'text-amber-600',
    dangerSignal: 'text-red-600',
  },
  rose_milk: {
    container: 'bg-[#FDF2F4] border-[#F3CBD3]',
    primary: 'text-[#881337]',
    secondary: 'text-[#9F1239]/80',
    divider: 'border-rose-500/15',
    chip: 'bg-rose-500/[0.06] border-rose-500/15 text-[#9F1239]',
    rainSignal: 'text-sky-600',
    warnSignal: 'text-amber-600',
    dangerSignal: 'text-red-600',
  },
};

export const WidgetLivePreview: React.FC<WidgetLivePreviewProps> = ({
  selectedLocation,
  widgetConfig,
  previewSize,
  weatherData,
}) => {
  const { t, lang } = useTranslation();
  const isCompact = previewSize === '4x1';
  const style = THEME_STYLES[widgetConfig.theme] ?? THEME_STYLES.glass;
  const today = weatherData?.daily[0];
  const current = weatherData?.current;

  const mainWmo = getWmoInfo(current?.weatherCode ?? 0, current?.isDay ?? true, lang);
  const MainIcon = mainWmo.icon;
  const tempLabel = current ? formatTemperature(current.temperature, false) : '--°';
  const timeLabel = current ? current.localTimeIso.slice(11, 16) : '--:--';
  const descLabel = current
    ? `${mainWmo.label}${
        today
          ? ` · ${t.hero.max} ${Math.round(today.tempMax)}° ${t.hero.min} ${Math.round(today.tempMin)}° · ${t.hero.feelsLike} ${Math.round(current.apparentTemperature)}°`
          : ''
      }`
    : t.settings.widget.waitingData;

  const rainProb = Math.round(today?.precipitationProbabilityMax ?? 0);
  const rainSum = today?.precipitationSum ?? 0;
  const windKmh = Math.round(current?.windSpeed ?? 0);
  const aqiVal = weatherData?.airQuality?.europeanAqi ?? null;
  const uvVal = Math.round(today?.uvIndexMax ?? 0);

  const activeChips = [
    widgetConfig.showRain && {
      key: 'rain',
      text: today ? `${rainProb}% · ${rainSum}mm` : '--% · --mm',
      signal: rainProb >= 20 || rainSum > 0 ? style.rainSignal : '',
    },
    widgetConfig.showWind && {
      key: 'wind',
      text: current ? `${windKmh} km/h` : '-- km/h',
      signal: windKmh >= 35 ? style.warnSignal : '',
    },
    widgetConfig.showAqi && {
      key: 'aqi',
      text: aqiVal != null ? `AQI ${aqiVal}` : 'AQI --',
      signal:
        aqiVal != null && aqiVal >= 80
          ? style.dangerSignal
          : aqiVal != null && aqiVal >= 40
          ? style.warnSignal
          : '',
    },
    widgetConfig.showUv && {
      key: 'uv',
      text: today ? `UV ${uvVal}` : 'UV --',
      signal: uvVal >= 8 ? style.dangerSignal : uvVal >= 6 ? style.warnSignal : '',
    },
    widgetConfig.showPressure && {
      key: 'pressure',
      text: current ? `${Math.round(current.surfacePressure)} hPa` : '-- hPa',
      signal: '',
    },
    widgetConfig.showHumidity && {
      key: 'humidity',
      text: current ? `${Math.round(current.relativeHumidity)}%` : '--%',
      signal: '',
    },
  ].filter(Boolean) as { key: string; text: string; signal: string }[];

  const row1Chips = activeChips.slice(0, 4);
  const row2Chips = isCompact ? [] : activeChips.slice(4, 6);

  const combinedHourly = weatherData
    ? [...(weatherData.daily[0]?.hourly || []), ...(weatherData.daily[1]?.hourly || [])]
    : [];
  const currentPrefix = current?.localTimeIso.slice(0, 13) ?? '';
  const currentIdx = currentPrefix
    ? combinedHourly.findIndex((h) => h.time.startsWith(currentPrefix))
    : -1;
  const startIdx = currentIdx >= 0 ? currentIdx + 1 : 0;
  const next4Hours = Array.from({ length: 4 }, (_, i) => {
    const h = combinedHourly[startIdx + i];
    const wmo = getWmoInfo(h?.weatherCode ?? 0, h?.isDay ?? true, lang);
    return {
      time: h ? h.hour : '--:--',
      Icon: wmo.icon,
      colorClass: wmo.isRain ? style.rainSignal : wmo.colorClass,
      temp: h ? `${Math.round(h.temperature)}°` : '--°',
    };
  });

  const next5Days = Array.from({ length: 5 }, (_, i) => {
    const d = weatherData?.daily[i + 1];
    const wmo = getWmoInfo(d?.weatherCode ?? 0, true, lang);
    return {
      name: d
        ? d.dateLabel.split(' ').slice(0, 2).join(' ')
        : formatTemplate(t.settings.widget.dayShortFallback, { day: i + 1 }),
      Icon: wmo.icon,
      colorClass: wmo.isRain ? style.rainSignal : wmo.colorClass,
      label: d ? wmo.label : '--',
      rain: d && d.precipitationProbabilityMax >= 15 ? `${d.precipitationProbabilityMax}%` : '',
      temp: d ? `${Math.round(d.tempMax)}° / ${Math.round(d.tempMin)}°` : '--° / --°',
    };
  });

  return (
    <div
      className={`rounded-[24px] border transition-all duration-200 ${
        isCompact ? 'px-3 py-2' : 'px-3.5 py-2.5'
      } ${style.container}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div
            className={`${isCompact ? 'text-[12.5px]' : 'text-[13.5px]'} font-medium truncate leading-tight ${style.primary}`}
          >
            {selectedLocation.name}
          </div>
          <div
            className={`${isCompact ? 'text-[9px]' : 'text-[10px]'} truncate mt-0.5 ${style.secondary}`}
          >
            {descLabel}
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <MainIcon
            className={`${isCompact ? 'w-5 h-5' : 'w-7 h-7'} stroke-[1.6] ${
              mainWmo.isRain ? style.rainSignal : mainWmo.colorClass
            }`}
          />
          <div className="text-right">
            <div
              className={`${isCompact ? 'text-xl' : 'text-2xl'} font-light tracking-tight num-tabular leading-none ${style.primary}`}
            >
              {tempLabel}
            </div>
            <div className="text-[8px] mt-0.5 num-tabular text-slate-500">{timeLabel}</div>
          </div>
        </div>
      </div>

      {/* Dynamic Chip Rows (1 row max 4 chips in 4x1; 2 rows max 6 chips in 4x2+) */}
      {(row1Chips.length > 0 || row2Chips.length > 0) && (
        <div className={isCompact ? 'mt-1.5' : 'mt-2 space-y-1'}>
          {row1Chips.length > 0 && (
            <div className="flex items-center gap-1 flex-nowrap overflow-hidden">
              {row1Chips.map((chip) => (
                <span
                  key={chip.key}
                  className={`${
                    isCompact ? 'px-1.5 py-0.5 text-[8.5px]' : 'px-2 py-0.5 text-[9.5px]'
                  } rounded-[9px] border font-medium num-tabular leading-tight whitespace-nowrap ${style.chip} ${chip.signal}`}
                >
                  {chip.text}
                </span>
              ))}
            </div>
          )}
          {row2Chips.length > 0 && (
            <div className="flex items-center gap-1 flex-nowrap overflow-hidden">
              {row2Chips.map((chip) => (
                <span
                  key={chip.key}
                  className={`px-2 py-0.5 rounded-[9px] border text-[9.5px] font-medium num-tabular leading-tight whitespace-nowrap ${style.chip} ${chip.signal}`}
                >
                  {chip.text}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 4-hour strip */}
      <div
        className={`${isCompact ? 'mt-1.5 pt-1.5' : 'mt-2 pt-2'} border-t grid grid-cols-4 gap-1 text-center ${style.divider}`}
      >
        {next4Hours.map((slot, idx) => {
          const SlotIcon = slot.Icon;
          return (
            <div key={`${slot.time}-${idx}`} className="flex flex-col items-center gap-0.5">
              <span className={`${isCompact ? 'text-[8px]' : 'text-[9px]'} num-tabular ${style.secondary}`}>
                {slot.time}
              </span>
              <SlotIcon className={`${isCompact ? 'w-3.5 h-3.5' : 'w-4 h-4'} stroke-[1.7] ${slot.colorClass}`} />
              <span className={`${isCompact ? 'text-[9.5px]' : 'text-[10.5px]'} font-medium num-tabular ${style.primary}`}>
                {slot.temp}
              </span>
            </div>
          );
        })}
      </div>

      {/* 5-day expanded strip */}
      {!isCompact && (
        <div className={`mt-2 pt-1.5 border-t space-y-1 ${style.divider}`}>
          {next5Days.map((d) => {
            const DayIcon = d.Icon;
            return (
              <div key={d.name} className="flex items-center justify-between text-[10px] gap-1.5">
                <span className={`w-[52px] font-medium truncate ${style.primary}`}>{d.name}</span>
                <DayIcon className={`w-3.5 h-3.5 stroke-[1.7] shrink-0 ${d.colorClass}`} />
                <span className={`flex-1 truncate ${style.secondary}`}>{d.label}</span>
                {d.rain && <span className={`text-[9.5px] num-tabular ${style.rainSignal}`}>{d.rain}</span>}
                <span className={`w-[54px] text-right font-medium num-tabular ${style.primary}`}>
                  {d.temp}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
