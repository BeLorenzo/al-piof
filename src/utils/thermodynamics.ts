import { getTranslations } from '../i18n';
import type { AppLanguage } from '../types/weather.types';

/**
 * Trigonometric circular mean for wind directions (degrees 0-360)
 */
export function averageWindDirection(angles: number[]): number {
  if (angles.length === 0) return 0;
  let sumX = 0;
  let sumY = 0;
  for (const deg of angles) {
    const rad = (deg * Math.PI) / 180;
    sumX += Math.cos(rad);
    sumY += Math.sin(rad);
  }
  const meanRad = Math.atan2(sumY, sumX);
  let meanDeg = (meanRad * 180) / Math.PI;
  if (meanDeg < 0) meanDeg += 360;
  return Math.round(meanDeg) % 360;
}

/**
 * Dew Point Magnus-Tetens calculation & Comfort Classification
 */
export function calculateDewPoint(temp: number, relativeHumidity: number): number {
  const a = 17.27;
  const b = 237.7;
  const rh = Math.max(0.01, Math.min(100, relativeHumidity));
  const alpha = (a * temp) / (b + temp) + Math.log(rh / 100);
  const dp = (b * alpha) / (a - alpha);
  return Math.round(dp * 10) / 10;
}

export function getDewPointComfort(
  dewPoint: number,
  lang: AppLanguage = 'it'
): {
  label: string;
  description: string;
  colorClass: string;
} {
  const dict = getTranslations(lang).dewComfort;
  if (dewPoint < 10) {
    return {
      label: dict.dryFresh,
      description: dict.dryFreshDesc,
      colorClass: 'text-sky-300',
    };
  }
  if (dewPoint <= 16) {
    return {
      label: dict.pleasant,
      description: dict.pleasantDesc,
      colorClass: 'text-emerald-400',
    };
  }
  if (dewPoint <= 20) {
    return {
      label: dict.noticeable,
      description: dict.noticeableDesc,
      colorClass: 'text-amber-400',
    };
  }
  return {
    label: dict.oppressive,
    description: dict.oppressiveDesc,
    colorClass: 'text-rose-400',
  };
}

/**
 * Calcolo della Temperatura Percepita fisiologica (standard Europeo/WMO).
 * - T <= 10°C e vento > 5 km/h: Wind Chill (NOAA/Environment Canada)
 * - T >= 26°C e umidità >= 40%: Humidex (afa)
 * - 10°C < T < 26°C: Zona di comfort temperata con correzione per sole diretto e brezza
 */
export function calculatePhysiologicalApparentTemp(
  temp: number,
  relativeHumidity: number,
  windSpeedKmh: number,
  cloudCover: number = 0,
  isDay: boolean = true
): number {
  if (temp <= 10 && windSpeedKmh > 5) {
    const v = Math.pow(windSpeedKmh, 0.16);
    const wc = 13.12 + 0.6215 * temp - 11.37 * v + 0.3965 * temp * v;
    return Math.round(wc * 10) / 10;
  }

  if (temp >= 26 && relativeHumidity >= 40) {
    const e =
      6.112 *
      Math.pow(10, (7.5 * temp) / (237.7 + temp)) *
      (relativeHumidity / 100);
    const humidex = temp + (5 / 9) * (e - 10);
    return Math.round(Math.max(temp, humidex) * 10) / 10;
  }

  let solarBonus = 0;
  if (isDay) {
    const clearFactor = Math.max(0, (100 - cloudCover) / 100);
    solarBonus = 0.8 * clearFactor;
  }

  const windCooling = Math.min(1.4, (windSpeedKmh / 20) * 1.0);
  const apparent = temp + solarBonus - windCooling;

  return Math.round(apparent * 10) / 10;
}

/**
 * Official WHO UV scale on /11
 */
export function getUvInfo(
  uv: number,
  lang: AppLanguage = 'it'
): {
  ratioText: string;
  label: string;
  colorClass: string;
  bgClass: string;
  progressPct: number;
} {
  const dict = getTranslations(lang).uv;
  const rounded = Math.round(uv);
  const progressPct = Math.min(100, Math.max(5, (uv / 11) * 100));

  if (rounded <= 2) {
    return {
      ratioText: `${rounded} / 11`,
      label: dict.low,
      colorClass: 'text-emerald-400',
      bgClass: 'bg-emerald-500',
      progressPct,
    };
  }
  if (rounded <= 5) {
    return {
      ratioText: `${rounded} / 11`,
      label: dict.moderate,
      colorClass: 'text-yellow-400',
      bgClass: 'bg-yellow-500',
      progressPct,
    };
  }
  if (rounded <= 7) {
    return {
      ratioText: `${rounded} / 11`,
      label: dict.high,
      colorClass: 'text-orange-400',
      bgClass: 'bg-orange-500',
      progressPct,
    };
  }
  if (rounded <= 10) {
    return {
      ratioText: `${rounded} / 11`,
      label: dict.veryHigh,
      colorClass: 'text-red-400',
      bgClass: 'bg-red-500',
      progressPct,
    };
  }
  return {
    ratioText: `${rounded} / 11`,
    label: dict.extreme,
    colorClass: 'text-purple-400',
    bgClass: 'bg-purple-500',
    progressPct: 100,
  };
}
