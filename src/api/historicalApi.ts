import type {
  HistoricalAlmanacData,
  HistoricalYearRecord,
} from '../types/weather.types';
import { fetchWithTimeout } from './httpClient';

const ARCHIVE_API_URL = 'https://archive-api.open-meteo.com/v1/archive';

interface CachedHistoricalBase {
  referenceDate: string;
  avgTempMax: number;
  avgTempMin: number;
  records: HistoricalYearRecord[];
}

const MAX_CACHE_ENTRIES = 30;
// In-memory LRU-bounded cache per coordinate e data (senza currentTempMax/anomalia)
const almanacCache = new Map<string, CachedHistoricalBase>();

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function buildResultWithForecast(
  base: CachedHistoricalBase,
  currentForecastMax: number
): HistoricalAlmanacData {
  const tempMaxAnomaly =
    Math.round((currentForecastMax - base.avgTempMax) * 10) / 10;
  return {
    ...base,
    currentTempMax: currentForecastMax,
    tempMaxAnomaly,
  };
}

export async function fetchHistoricalAlmanac(
  latitude: number,
  longitude: number,
  selectedDateStr: string, // "YYYY-MM-DD"
  currentForecastMax: number
): Promise<HistoricalAlmanacData | null> {
  const cacheKey = `${latitude.toFixed(2)}_${longitude.toFixed(2)}_${selectedDateStr}`;
  const cached = almanacCache.get(cacheKey);
  if (cached) {
    return buildResultWithForecast(cached, currentForecastMax);
  }

  const parts = selectedDateStr.split('-');
  const currentYear = parseInt(parts[0], 10);
  const monthDay = `${parts[1]}-${parts[2]}`;

  // Ultimi 5 anni
  const targetYears = [1, 2, 3, 4, 5].map((offset) => currentYear - offset);

  const fetchYear = async (
    year: number,
    yearsAgo: number
  ): Promise<HistoricalYearRecord | null> => {
    const safeMonthDay =
      monthDay === '02-29' && !isLeapYear(year) ? '02-28' : monthDay;
    const targetDate = `${year}-${safeMonthDay}`;
    const params = new URLSearchParams({
      latitude: latitude.toString(),
      longitude: longitude.toString(),
      start_date: targetDate,
      end_date: targetDate,
      daily:
        'temperature_2m_max,temperature_2m_min,precipitation_sum,weather_code',
      timezone: 'auto',
    });

    try {
      const res = await fetchWithTimeout(`${ARCHIVE_API_URL}?${params.toString()}`, {
        timeoutMs: 10000,
      });
      if (!res.ok) return null;
      const data = await res.json();
      if (!data.daily || !data.daily.time || data.daily.time.length === 0) {
        return null;
      }

      return {
        year,
        yearsAgo,
        date: targetDate,
        tempMax: Math.round(data.daily.temperature_2m_max[0] * 10) / 10,
        tempMin: Math.round(data.daily.temperature_2m_min[0] * 10) / 10,
        precipitation: Math.round((data.daily.precipitation_sum[0] || 0) * 10) / 10,
        weatherCode: data.daily.weather_code[0] ?? 0,
      };
    } catch {
      return null;
    }
  };

  try {
    const results = await Promise.all(
      targetYears.map((yr, idx) => fetchYear(yr, idx + 1))
    );

    const validRecords = results.filter((r): r is HistoricalYearRecord => r !== null);
    if (validRecords.length === 0) {
      return null;
    }

    const avgTempMax =
      Math.round(
        (validRecords.reduce((acc, r) => acc + r.tempMax, 0) /
          validRecords.length) *
          10
      ) / 10;

    const avgTempMin =
      Math.round(
        (validRecords.reduce((acc, r) => acc + r.tempMin, 0) /
          validRecords.length) *
          10
      ) / 10;

    const base: CachedHistoricalBase = {
      referenceDate: selectedDateStr,
      avgTempMax,
      avgTempMin,
      records: validRecords,
    };

    if (almanacCache.size >= MAX_CACHE_ENTRIES) {
      const oldestKey = almanacCache.keys().next().value;
      if (oldestKey !== undefined) {
        almanacCache.delete(oldestKey);
      }
    }
    almanacCache.set(cacheKey, base);
    return buildResultWithForecast(base, currentForecastMax);
  } catch {
    return null;
  }
}
