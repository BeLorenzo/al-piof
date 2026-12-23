import type { RawModelComparisonsResponse } from '../../api/weatherApi';
import { buildDaySunMap, getLocationClock } from './locationClock';
import { normalizeHourlyData } from './hourlyNormalizer';
import { normalizeDailyData } from './dailyNormalizer';
import {
  normalizeAirQuality,
  normalizeCurrentData,
  normalizeMinutely15,
} from './currentNormalizer';
import type {
  AppLanguage,
  Location,
  NormalizedWeatherData,
  OpenMeteoAirQualityResponse,
  OpenMeteoForecastResponse,
  WeatherModel,
} from '../../types/weather.types';

export function normalizeWeatherData(
  location: Location,
  forecast: OpenMeteoForecastResponse,
  airQuality: OpenMeteoAirQualityResponse,
  model: WeatherModel,
  useEnsembleAverageInBlend: boolean,
  comparisons?: RawModelComparisonsResponse | null,
  nowMs: number = Date.now(),
  lang: AppLanguage = 'it'
): NormalizedWeatherData {
  const applyEnsemble = model === 'best_match' && useEnsembleAverageInBlend;
  const clock = getLocationClock(forecast.utc_offset_seconds, nowMs);
  const daySunMap = buildDaySunMap(forecast);

  const allHourly = normalizeHourlyData(
    forecast,
    airQuality,
    applyEnsemble,
    daySunMap,
    comparisons,
    lang
  );
  const daily = normalizeDailyData(
    location,
    forecast,
    airQuality,
    allHourly,
    applyEnsemble,
    clock,
    comparisons,
    lang
  );
  const minutely15 = normalizeMinutely15(forecast, clock);
  const current = normalizeCurrentData(forecast, allHourly, clock, lang);
  const airQualityData = normalizeAirQuality(airQuality, lang);

  return {
    location,
    current,
    airQuality: airQualityData,
    minutely15,
    daily,
    modelUsed: model,
    updatedAt: new Date(nowMs).toISOString(),
  };
}
