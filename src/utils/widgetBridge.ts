import { Capacitor, registerPlugin } from '@capacitor/core';
import { format } from 'date-fns';
import { getTranslations } from '../i18n';
import { formatTemperature } from './formatters';
import type { AppLanguage, NormalizedWeatherData, WidgetConfig } from '../types/weather.types';
import { getWmoInfo } from './wmoCodes';

interface WidgetBridgePlugin {
  openUrl?(options: { url: string }): Promise<{ success: boolean }>;
  updateWidgetData(
    data: Record<string, string | number | boolean | undefined>
  ): Promise<{ success: boolean }>;
}

const NativeWidgetBridge = registerPlugin<WidgetBridgePlugin>('WidgetBridge');

export function getEmojiForWmoCode(code: number, isDay: boolean): string {
  if (code === 0) return isDay ? '☀️' : '🌙';
  if (code === 1 || code === 2) return isDay ? '⛅' : '☁️';
  if (code === 3) return '☁️';
  if (code === 45 || code === 48) return '🌫️';
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return '🌧️';
  if ((code >= 71 && code <= 77) || (code >= 85 && code <= 86)) return '❄️';
  if (code >= 95) return '⛈️';
  return isDay ? '☀️' : '🌙';
}

export async function syncWidgetWithData(
  data: NormalizedWeatherData,
  config?: WidgetConfig,
  lang: AppLanguage = 'it'
): Promise<void> {
  if (!Capacitor.isNativePlatform()) {
    return;
  }

  try {
    const t = getTranslations(lang);
    const currentDay = data.daily[0];
    const isDay = data.current.isDay;
    const emoji = getEmojiForWmoCode(data.current.weatherCode, isDay);
    const shortCondition =
      data.current.weatherCode === 0 && !isDay
        ? t.wmo.clearNight
        : getWmoInfo(data.current.weatherCode, isDay, lang).label;

    let cityName = data.location.name;
    if (cityName.includes('(')) {
      cityName = cityName.split('(')[0].trim();
    }
    if (cityName.length > 22) {
      cityName = cityName.slice(0, 21) + '…';
    }

    const tempStr = formatTemperature(data.current.temperature, false);
    const minMaxStr = currentDay
      ? `${t.hero.max} ${Math.round(currentDay.tempMax)}° ${t.hero.min} ${Math.round(currentDay.tempMin)}° · ${t.hero.feelsLike} ${Math.round(data.current.apparentTemperature)}°`
      : `${t.hero.feelsLike} ${Math.round(data.current.apparentTemperature)}°`;

    const rainProb = Math.round(currentDay?.precipitationProbabilityMax ?? 0);
    const rainSum = currentDay?.precipitationSum ?? 0;
    const rainStr = `${rainProb}% · ${rainSum}mm`;

    const windKmh = Math.round(data.current.windSpeed);
    const windStr = `${windKmh} km/h`;
    const aqiVal = data.airQuality?.europeanAqi != null ? Math.round(data.airQuality.europeanAqi) : -1;
    const aqiStr = aqiVal >= 0 ? `AQI ${aqiVal}` : 'AQI --';
    const uvVal = Math.round(currentDay?.uvIndexMax ?? 0);
    const uvStr = `UV ${uvVal}`;
    const pressureStr = `${Math.round(data.current.surfacePressure)} hPa`;
    const humidityStr = `${Math.round(data.current.relativeHumidity)}%`;

    const updateTime = format(new Date(), 'HH:mm');

    const theme = config?.theme ?? 'glass';
    const showRain = config?.showRain ?? true;
    const showWind = config?.showWind ?? true;
    const showAqi = config?.showAqi ?? true;
    const showUv = config?.showUv ?? true;
    const showPressure = config?.showPressure ?? true;
    const showHumidity = config?.showHumidity ?? true;

    const combinedHourly = [
      ...(data.daily[0]?.hourly || []),
      ...(data.daily[1]?.hourly || []),
    ];
    const currentHourPrefix = data.current.localTimeIso.slice(0, 13);
    const currentIdx = combinedHourly.findIndex((h) =>
      h.time.startsWith(currentHourPrefix)
    );
    const startIdx = currentIdx >= 0 ? currentIdx + 1 : 12;

    const payload: Record<string, string | number | boolean | undefined> = {
      lang,
      lat: String(data.location.latitude),
      lon: String(data.location.longitude),
      model: data.modelUsed,
      isCurrentLocation: Boolean(data.location.isCurrentLocation),
      city: cityName,
      temp: tempStr,
      desc: shortCondition,
      iconEmoji: emoji,
      iconCode: data.current.weatherCode,
      iconIsDay: isDay,
      subtext: minMaxStr,
      updateTime,
      theme,
      showRain,
      rain: rainStr,
      rainProb,
      showWind,
      wind: windStr,
      windKmh,
      showAqi,
      aqi: aqiStr,
      aqiVal,
      showUv,
      uv: uvStr,
      uvVal,
      showPressure,
      pressure: pressureStr,
      showHumidity,
      humidity: humidityStr,
    };

    for (let i = 1; i <= 4; i++) {
      const h = combinedHourly[startIdx + i - 1] || combinedHourly[i - 1];
      const hourNum = h ? parseInt(h.hour.slice(0, 2), 10) : (12 + i) % 24;
      const hIsDay = h?.isDay ?? (hourNum >= 7 && hourNum <= 19);
      const hCode = h?.weatherCode ?? 0;
      payload[`h${i}_time`] = h ? h.hour : `${String((12 + i) % 24).padStart(2, '0')}:00`;
      payload[`h${i}_icon`] = getEmojiForWmoCode(hCode, hIsDay);
      payload[`h${i}_code`] = hCode;
      payload[`h${i}_isDay`] = hIsDay;
      payload[`h${i}_temp`] = `${Math.round(h?.temperature ?? 16)}°`;
    }

    for (let i = 1; i <= 5; i++) {
      const d = data.daily[i];
      if (d) {
        const shortDay = d.dateLabel.split(' ').slice(0, 2).join(' ');
        const dEmoji = getEmojiForWmoCode(d.weatherCode, true);
        const dLabel = getWmoInfo(d.weatherCode, true, lang).label;
        payload[`d${i}_day`] = shortDay;
        payload[`d${i}_label`] = dLabel;
        payload[`d${i}_code`] = d.weatherCode;
        payload[`d${i}_desc`] = `${dEmoji} ${dLabel}`;
        payload[`d${i}_rain`] =
          d.precipitationProbabilityMax >= 15 ? `${d.precipitationProbabilityMax}%` : '';
        payload[`d${i}_temp`] = `${Math.round(d.tempMax)}° / ${Math.round(d.tempMin)}°`;
      }
    }

    await NativeWidgetBridge.updateWidgetData(payload);
  } catch (err) {
    console.warn('[WidgetBridge] Failed to update widget:', err);
  }
}

const ALLOWED_EXTERNAL_HOSTS = new Set([
  'github.com',
  'objects.githubusercontent.com',
  'release-assets.githubusercontent.com',
]);

function isAllowedExternalUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return (
      parsed.protocol === 'https:' &&
      ALLOWED_EXTERNAL_HOSTS.has(parsed.hostname.toLowerCase())
    );
  } catch {
    return false;
  }
}

export async function openExternalUrl(url: string): Promise<void> {
  if (!isAllowedExternalUrl(url)) {
    console.warn('[WidgetBridge] Blocked disallowed external URL:', url);
    return;
  }

  if (Capacitor.isNativePlatform()) {
    try {
      if (NativeWidgetBridge.openUrl) {
        await NativeWidgetBridge.openUrl({ url });
        return;
      }
    } catch (e) {
      console.warn('[WidgetBridge] openUrl failed, fallback to window.open:', e);
    }
  }
  window.open(url, '_blank', 'noopener,noreferrer');
}
