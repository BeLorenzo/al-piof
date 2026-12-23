import type { OpenMeteoForecastResponse } from '../../types/weather.types';

export interface LocationClock {
  isoMinute: string;
  dateStr: string;
  hourPrefix: string;
  hour: number;
  minute: number;
  cutoff15mIso: string;
}

export interface DaySunTimes {
  sunrise: string;
  sunset: string;
}

export function getLocationClock(
  utcOffsetSeconds?: number,
  nowMs: number = Date.now()
): LocationClock {
  const offsetSec =
    typeof utcOffsetSeconds === 'number' && Number.isFinite(utcOffsetSeconds)
      ? utcOffsetSeconds
      : -new Date(nowMs).getTimezoneOffset() * 60;
  const localMs = nowMs + offsetSec * 1000;
  const d = new Date(localMs);
  const iso = d.toISOString();
  const cutoffIso = new Date(localMs - 15 * 60 * 1000).toISOString();
  return {
    isoMinute: iso.slice(0, 16),
    dateStr: iso.slice(0, 10),
    hourPrefix: iso.slice(0, 13),
    hour: d.getUTCHours(),
    minute: d.getUTCMinutes(),
    cutoff15mIso: cutoffIso.slice(0, 16),
  };
}

export function buildDaySunMap(
  forecast: OpenMeteoForecastResponse
): Map<string, DaySunTimes> {
  const map = new Map<string, DaySunTimes>();
  if (forecast.daily?.time) {
    for (let d = 0; d < forecast.daily.time.length; d++) {
      const dateKey = forecast.daily.time[d].slice(0, 10);
      const sunrise = forecast.daily.sunrise?.[d];
      const sunset = forecast.daily.sunset?.[d];
      if (sunrise && sunset) {
        map.set(dateKey, {
          sunrise: sunrise.slice(0, 16),
          sunset: sunset.slice(0, 16),
        });
      }
    }
  }
  return map;
}

export function isSlotDaytime(
  timeIso: string,
  daySunMap: Map<string, DaySunTimes>,
  fallbackHour: number
): boolean {
  const sun = daySunMap.get(timeIso.slice(0, 10));
  if (sun) {
    const slotMidIso = `${timeIso.slice(0, 13)}:30`;
    return slotMidIso >= sun.sunrise && slotMidIso <= sun.sunset;
  }
  return fallbackHour >= 7 && fallbackHour <= 19;
}
