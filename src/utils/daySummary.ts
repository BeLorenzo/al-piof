import { formatTemplate, getTranslations } from '../i18n';
import type { AppLanguage } from '../types/weather.types';

/**
 * Dynamic smart text summary for the day (localized)
 */
export function generateDaySummaryText(
  hourly: {
    hour: string;
    precipitation: number;
    windGusts: number;
    cloudCover: number;
    weatherCode: number;
  }[],
  precipitationSum: number,
  lang: AppLanguage = 'it'
): string {
  const dict = getTranslations(lang).daySummary;
  if (!hourly || hourly.length === 0) return dict.fallback;

  const rainyHours = hourly.filter((h) => h.precipitation >= 0.2);
  const maxGust = Math.max(...hourly.map((h) => h.windGusts || 0));

  if (precipitationSum > 0 && rainyHours.length > 0) {
    const firstRainHour = rainyHours[0].hour;
    const isHeavy = precipitationSum >= 10;
    const base = formatTemplate(isHeavy ? dict.heavyRain : dict.rain, {
      hour: firstRainHour,
      sum: precipitationSum,
    });
    const gust =
      maxGust > 40 ? formatTemplate(dict.gustClause, { gust: maxGust }) : '';
    return `${base}${gust}`.trim();
  }

  const avgClouds =
    hourly.reduce((acc, h) => acc + h.cloudCover, 0) / hourly.length;

  if (maxGust >= 45) {
    return formatTemplate(dict.strongWind, { gust: maxGust });
  }

  if (avgClouds < 20) {
    return dict.clearDay;
  }

  if (avgClouds < 50) {
    return dict.mostlySunny;
  }

  const hasMorningFog = hourly.slice(4, 9).some((h) => h.weatherCode === 45 || h.weatherCode === 48);
  if (hasMorningFog) {
    return dict.morningFog;
  }

  return dict.mostlyCloudy;
}
