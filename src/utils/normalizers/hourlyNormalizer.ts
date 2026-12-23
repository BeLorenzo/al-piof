import { format, parseISO } from 'date-fns';
import type { RawModelComparisonsResponse } from '../../api/weatherApi';
import { resolveHourlyCode } from '../weatherConsensus';
import {
  calculateDewPoint,
  calculatePhysiologicalApparentTemp,
  getUvInfo,
} from '../thermodynamics';
import { calculateHourlyModelComparison } from '../modelComparison';
import { isSlotDaytime, type DaySunTimes } from './locationClock';
import type {
  AppLanguage,
  HourlyModelComparison,
  HourlyRowData,
  OpenMeteoAirQualityResponse,
  OpenMeteoForecastResponse,
} from '../../types/weather.types';

export function normalizeHourlyData(
  forecast: OpenMeteoForecastResponse,
  airQuality: OpenMeteoAirQualityResponse,
  applyEnsemble: boolean,
  daySunMap: Map<string, DaySunTimes>,
  comparisons?: RawModelComparisonsResponse | null,
  lang: AppLanguage = 'it'
): HourlyRowData[] {
  const aqiMap = new Map<string, { aqi: number | null; pm10: number | null; pm25: number | null }>();
  if (airQuality.hourly?.time) {
    for (let i = 0; i < airQuality.hourly.time.length; i++) {
      aqiMap.set(airQuality.hourly.time[i], {
        aqi: airQuality.hourly.european_aqi?.[i] ?? null,
        pm10: airQuality.hourly.pm10?.[i] ?? null,
        pm25: airQuality.hourly.pm2_5?.[i] ?? null,
      });
    }
  }

  const allHourly: HourlyRowData[] = [];
  const hourlyCount = forecast.hourly.time.length;

  for (let i = 0; i < hourlyCount; i++) {
    const timeIso = forecast.hourly.time[i];
    const parsedDate = parseISO(timeIso);
    const aqiData = aqiMap.get(timeIso);

    const temperature = Math.round(forecast.hourly.temperature_2m[i] * 10) / 10;
    const precipitation = Math.round((forecast.hourly.precipitation[i] ?? 0) * 10) / 10;
    const precipitationProbability = forecast.hourly.precipitation_probability[i] ?? 0;
    const windSpeed = Math.round(forecast.hourly.wind_speed_10m[i]);
    const windGustsVal = Math.round(forecast.hourly.wind_gusts_10m[i]);
    const windDirection = forecast.hourly.wind_direction_10m[i];
    const relativeHumidity = forecast.hourly.relative_humidity_2m?.[i] ?? 60;
    const rawUv = forecast.hourly.uv_index[i] ?? 0;
    const uvInfo = getUvInfo(rawUv, lang);
    const surfacePressure =
      forecast.hourly.surface_pressure?.[i] ??
      forecast.current?.surface_pressure ??
      1013;

    let hourlyComparison: HourlyModelComparison | undefined;
    if (comparisons?.hourly) {
      const c = comparisons.hourly;
      hourlyComparison = calculateHourlyModelComparison(
        [
          {
            modelName: 'MeteoSwiss',
            modelId: 'meteoswiss_icon_ch2',
            value: c.temperature_2m_meteoswiss_icon_ch2?.[i],
          },
          {
            modelName: 'ECMWF',
            modelId: 'ecmwf_ifs025',
            value: c.temperature_2m_ecmwf_ifs025?.[i] ?? c.temperature_2m?.[i],
          },
          {
            modelName: 'ICON',
            modelId: 'icon_seamless',
            value: c.temperature_2m_icon_seamless?.[i] ?? c.temperature_2m_icon_d2?.[i],
          },
        ],
        [
          {
            modelName: 'MeteoSwiss',
            modelId: 'meteoswiss_icon_ch2',
            value: c.precipitation_meteoswiss_icon_ch2?.[i],
          },
          {
            modelName: 'ECMWF',
            modelId: 'ecmwf_ifs025',
            value: c.precipitation_ecmwf_ifs025?.[i] ?? c.precipitation?.[i],
          },
          {
            modelName: 'ICON',
            modelId: 'icon_seamless',
            value: c.precipitation_icon_seamless?.[i] ?? c.precipitation_icon_d2?.[i],
          },
        ],
        lang
      );
    }

    const effectiveTemp =
      applyEnsemble && hourlyComparison?.temperature.average != null
        ? hourlyComparison.temperature.average
        : temperature;
    const cloudCoverVal = forecast.hourly.cloud_cover[i] ?? 0;
    const isDayHour = isSlotDaytime(timeIso, daySunMap, parsedDate.getHours());
    const effectiveApparentTemp = calculatePhysiologicalApparentTemp(
      effectiveTemp,
      relativeHumidity,
      windSpeed,
      cloudCoverVal,
      isDayHour
    );
    const effectiveDewPoint = calculateDewPoint(effectiveTemp, relativeHumidity);

    const modelCodes = comparisons?.hourly
      ? [
          comparisons.hourly.weather_code_meteoswiss_icon_ch2?.[i],
          comparisons.hourly.weather_code_ecmwf_ifs025?.[i],
          comparisons.hourly.weather_code_icon_seamless?.[i],
        ]
      : undefined;

    const reconciledHourlyCode = resolveHourlyCode({
      baseCode: forecast.hourly.weather_code[i],
      precipitation,
      cloudCover: cloudCoverVal,
      temperature: effectiveTemp,
      modelCodes,
    });

    allHourly.push({
      time: timeIso,
      hour: format(parsedDate, 'HH:mm'),
      timestamp: parsedDate.getTime(),
      temperature: effectiveTemp,
      apparentTemperature: effectiveApparentTemp,
      dewPoint: effectiveDewPoint,
      weatherCode: reconciledHourlyCode,
      isDay: isDayHour,
      precipitationProbability,
      precipitation,
      windSpeed,
      windDirection,
      windGusts: windGustsVal,
      uvIndex: Math.round(rawUv * 10) / 10,
      uvIndexLabel: uvInfo.label,
      freezingLevel: Math.round(forecast.hourly.freezing_level_height[i] ?? 0),
      relativeHumidity,
      visibility: forecast.hourly.visibility[i] ?? 10000,
      cloudCover: cloudCoverVal,
      surfacePressure: Math.round(surfacePressure),
      europeanAqi: aqiData?.aqi ?? null,
      pm10: aqiData?.pm10 ?? null,
      pm25: aqiData?.pm25 ?? null,
      comparison: hourlyComparison,
    });
  }

  return allHourly;
}
