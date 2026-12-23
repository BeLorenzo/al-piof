import { format, parseISO } from 'date-fns';
import { getEaqiInfo } from '../aqiScale';
import { resolveCurrentCode } from '../weatherConsensus';
import { calculateDewPoint, getDewPointComfort } from '../thermodynamics';
import type { LocationClock } from './locationClock';
import type {
  AirQualityData,
  AppLanguage,
  CurrentWeatherData,
  HourlyRowData,
  Minutely15Slot,
  OpenMeteoAirQualityResponse,
  OpenMeteoForecastResponse,
} from '../../types/weather.types';

export function normalizeMinutely15(
  forecast: OpenMeteoForecastResponse,
  clock: LocationClock
): Minutely15Slot[] {
  const minutely15: Minutely15Slot[] = [];
  if (forecast.minutely_15?.time) {
    for (let m = 0; m < forecast.minutely_15.time.length; m++) {
      const timeIso = forecast.minutely_15.time[m];
      if (timeIso.slice(0, 16) >= clock.cutoff15mIso && minutely15.length < 8) {
        const parsedTime = parseISO(timeIso);
        minutely15.push({
          time: timeIso,
          timeLabel: format(parsedTime, 'HH:mm'),
          precipitation: Math.round((forecast.minutely_15.precipitation[m] ?? 0) * 10) / 10,
        });
      }
    }
  }
  return minutely15;
}

export function normalizeCurrentData(
  forecast: OpenMeteoForecastResponse,
  allHourly: HourlyRowData[],
  clock: LocationClock,
  lang: AppLanguage = 'it'
): CurrentWeatherData {
  const minuteProgress = Math.min(Math.max(clock.minute / 60, 0), 1);

  const fallbackHourPrefix = forecast.current?.time ? forecast.current.time.slice(0, 13) : '';
  let currentSlotIdx = allHourly.findIndex((h) => h.time.startsWith(clock.hourPrefix));
  if (currentSlotIdx < 0 && fallbackHourPrefix) {
    currentSlotIdx = allHourly.findIndex((h) => h.time.startsWith(fallbackHourPrefix));
  }
  currentSlotIdx = Math.max(0, currentSlotIdx);
  const currentSlot = allHourly[currentSlotIdx] ?? allHourly[0];
  const nextSlot = allHourly[currentSlotIdx + 1] ?? currentSlot;
  const cur = forecast.current;

  const baseTemp =
    currentSlot?.temperature ??
    (cur?.temperature_2m != null ? Math.round(cur.temperature_2m * 10) / 10 : 15);
  const nextTemp = nextSlot?.temperature ?? baseTemp;
  const currentTemp = Math.round((baseTemp + (nextTemp - baseTemp) * minuteProgress) * 10) / 10;

  const baseApparentTemp =
    currentSlot?.apparentTemperature ??
    (cur?.apparent_temperature != null ? Math.round(cur.apparent_temperature * 10) / 10 : baseTemp);
  const nextApparentTemp = nextSlot?.apparentTemperature ?? baseApparentTemp;
  const currentApparentTemp =
    Math.round((baseApparentTemp + (nextApparentTemp - baseApparentTemp) * minuteProgress) * 10) / 10;

  const baseHumidity = cur?.relative_humidity_2m ?? currentSlot?.relativeHumidity ?? 60;
  const nextHumidity = nextSlot?.relativeHumidity ?? baseHumidity;
  const currentHumidity = Math.round(baseHumidity + (nextHumidity - baseHumidity) * minuteProgress);

  const currentDewPoint = calculateDewPoint(currentTemp, currentHumidity);
  const dewPointComfort = getDewPointComfort(currentDewPoint, lang).label;

  const baseWindSpeed = Math.round(cur?.wind_speed_10m ?? currentSlot?.windSpeed ?? 10);
  const nextWindSpeed = nextSlot?.windSpeed ?? baseWindSpeed;
  const currentWindSpeed = Math.round(baseWindSpeed + (nextWindSpeed - baseWindSpeed) * minuteProgress);

  const baseWindGusts = Math.round(cur?.wind_gusts_10m ?? currentSlot?.windGusts ?? 15);
  const nextWindGusts = nextSlot?.windGusts ?? baseWindGusts;
  const currentWindGusts = Math.round(baseWindGusts + (nextWindGusts - baseWindGusts) * minuteProgress);

  const pNow = cur?.surface_pressure ?? 1013;
  const pPastIdx = Math.max(0, currentSlotIdx - 3);
  const pPast = allHourly[pPastIdx]?.surfacePressure ?? pNow;
  const pDelta = pNow - pPast;
  const currentPressureTrend: 'rising' | 'falling' | 'steady' =
    pDelta > 0.8 ? 'rising' : pDelta < -0.8 ? 'falling' : 'steady';

  const curPrecip = Math.round((cur?.precipitation ?? 0) * 10) / 10;
  const curCloud = cur?.cloud_cover ?? currentSlot?.cloudCover ?? 0;
  const rawCurCode = cur?.weather_code ?? currentSlot?.weatherCode ?? 0;
  const currentReconciledCode = resolveCurrentCode(rawCurCode, curPrecip, curCloud, currentTemp);

  return {
    time: cur?.time ?? new Date().toISOString(),
    localHour: clock.hour,
    localTimeIso: clock.isoMinute,
    temperature: currentTemp,
    apparentTemperature: currentApparentTemp,
    dewPoint: currentDewPoint,
    dewPointComfort,
    weatherCode: currentReconciledCode,
    isDay: cur?.is_day === 1,
    precipitation: curPrecip,
    cloudCover: curCloud,
    visibility: currentSlot?.visibility ? Math.round(currentSlot.visibility / 100) / 10 : 10,
    surfacePressure: Math.round(pNow),
    pressureTrend: currentPressureTrend,
    windSpeed: currentWindSpeed,
    windDirection: cur?.wind_direction_10m ?? 0,
    windGusts: currentWindGusts,
    relativeHumidity: currentHumidity,
    freezingLevel: currentSlot?.freezingLevel ?? 0,
    comparison: currentSlot?.comparison ?? allHourly[0]?.comparison,
  };
}

export function normalizeAirQuality(
  airQuality: OpenMeteoAirQualityResponse,
  lang: AppLanguage = 'it'
): AirQualityData | null {
  if (!airQuality.current) return null;
  const aqi = airQuality.current.european_aqi ?? 0;
  const info = getEaqiInfo(aqi, lang);
  return {
    europeanAqi: aqi,
    level: info.level,
    label: info.label,
    colorClass: info.colorClass,
    hexColor: info.hexColor,
    pm10: Math.round(airQuality.current.pm10 ?? 0),
    pm25: Math.round(airQuality.current.pm2_5 ?? 0),
    nitrogenDioxide: Math.round(airQuality.current.nitrogen_dioxide ?? 0),
    ozone: Math.round(airQuality.current.ozone ?? 0),
    pollen: {
      alder: Math.round((airQuality.current.alder_pollen ?? 0) * 10) / 10,
      birch: Math.round((airQuality.current.birch_pollen ?? 0) * 10) / 10,
      grass: Math.round((airQuality.current.grass_pollen ?? 0) * 10) / 10,
      mugwort: Math.round((airQuality.current.mugwort_pollen ?? 0) * 10) / 10,
      olive: Math.round((airQuality.current.olive_pollen ?? 0) * 10) / 10,
      ragweed: Math.round((airQuality.current.ragweed_pollen ?? 0) * 10) / 10,
    },
  };
}
