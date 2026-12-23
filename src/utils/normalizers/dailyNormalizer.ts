import { format, parseISO } from 'date-fns';
import { getDateFnsLocale } from '../../i18n';
import type { RawModelComparisonsResponse } from '../../api/weatherApi';
import { getEaqiInfo } from '../aqiScale';
import { resolveDailyCode } from '../weatherConsensus';
import { averageWindDirection, getUvInfo } from '../thermodynamics';
import { getMoonDetails } from '../astronomy';
import { generateDaySummaryText } from '../daySummary';
import { calculateDayModelComparison } from '../modelComparison';
import type { LocationClock } from './locationClock';
import type {
  AppLanguage,
  DailyForecastData,
  DayModelComparison,
  HourlyRowData,
  Location,
  OpenMeteoAirQualityResponse,
  OpenMeteoForecastResponse,
} from '../../types/weather.types';

export function normalizeDailyData(
  location: Location,
  forecast: OpenMeteoForecastResponse,
  airQuality: OpenMeteoAirQualityResponse,
  allHourly: HourlyRowData[],
  applyEnsemble: boolean,
  clock: LocationClock,
  comparisons?: RawModelComparisonsResponse | null,
  lang: AppLanguage = 'it'
): DailyForecastData[] {
  const daily: DailyForecastData[] = [];
  const daysCount = forecast.daily.time.length;
  const dateLocale = getDateFnsLocale(lang);

  for (let d = 0; d < daysCount; d++) {
    const dateStr = forecast.daily.time[d];
    const dateObj = parseISO(dateStr);
    const dayPrefix = dateStr.slice(0, 10);
    const dayHourly = allHourly.filter((h) => h.time.startsWith(dayPrefix));

    const dayName = format(dateObj, 'EEEE', { locale: dateLocale });
    const capitalizedDayName = dayName.charAt(0).toUpperCase() + dayName.slice(1);
    const dateLabel = format(dateObj, 'EEE d MMM', { locale: dateLocale });

    const tempMax = Math.round(forecast.daily.temperature_2m_max[d]);
    const tempMin = Math.round(forecast.daily.temperature_2m_min[d]);
    const precipitationSum = Math.round((forecast.daily.precipitation_sum[d] ?? 0) * 10) / 10;

    const dewPoints = dayHourly.map((h) => h.dewPoint);
    const dewPointMax = dewPoints.length ? Math.max(...dewPoints) : 10;
    const dewPointMin = dewPoints.length ? Math.min(...dewPoints) : 5;

    const humidities = dayHourly.map((h) => h.relativeHumidity);
    const humidityAvg = humidities.length
      ? Math.round(humidities.reduce((a, b) => a + b, 0) / humidities.length)
      : 60;

    const visibilities = dayHourly.map((h) => h.visibility);
    const visibilityMin = visibilities.length
      ? Math.round(Math.min(...visibilities) / 100) / 10
      : 10;

    const cloudCovers = dayHourly.map((h) => h.cloudCover);
    const cloudCoverAvg = cloudCovers.length
      ? Math.round(cloudCovers.reduce((a, b) => a + b, 0) / cloudCovers.length)
      : 50;

    const freezingLevels = dayHourly.map((h) => h.freezingLevel);
    const freezingLevelMax = freezingLevels.length ? Math.max(...freezingLevels) : 0;
    const freezingLevelMin = freezingLevels.length ? Math.min(...freezingLevels) : 0;

    const windDirectionDominant = averageWindDirection(dayHourly.map((h) => h.windDirection));

    const dayAqis = dayHourly
      .map((h) => h.europeanAqi)
      .filter((v): v is number => v !== null && !isNaN(v));
    const dayMaxAqi = dayAqis.length
      ? Math.max(...dayAqis)
      : d === 0 && airQuality.current?.european_aqi != null
      ? airQuality.current.european_aqi
      : null;
    const dayAqiInfo = dayMaxAqi !== null ? getEaqiInfo(dayMaxAqi, lang) : null;

    const rawUvMax = forecast.daily.uv_index_max[d] ?? 0;
    const uvMaxInfo = getUvInfo(rawUvMax, lang);

    const pressures = dayHourly.map((h) => h.surfacePressure);
    const pressureAvg = pressures.length
      ? Math.round(pressures.reduce((a, b) => a + b, 0) / pressures.length)
      : 1013;
    const pStart = pressures[2] ?? 1013;
    const pEnd = pressures[pressures.length - 1] ?? 1013;
    const pressureDiff = pEnd - pStart;
    const pressureTrend: 'rising' | 'falling' | 'steady' =
      pressureDiff > 1.2 ? 'rising' : pressureDiff < -1.2 ? 'falling' : 'steady';

    const moon = getMoonDetails(dateObj, location.latitude, location.longitude, lang);
    const summaryText = generateDaySummaryText(dayHourly, precipitationSum, lang);

    let dayComparison: DayModelComparison | undefined;
    if (comparisons?.daily) {
      const c = comparisons.daily;
      dayComparison = calculateDayModelComparison(
        [
          {
            modelName: 'MeteoSwiss',
            modelId: 'meteoswiss_icon_ch2',
            value: c.temperature_2m_max_meteoswiss_icon_ch2?.[d],
          },
          {
            modelName: 'ECMWF',
            modelId: 'ecmwf_ifs025',
            value: c.temperature_2m_max_ecmwf_ifs025?.[d] ?? c.temperature_2m_max?.[d],
          },
          {
            modelName: 'ICON',
            modelId: 'icon_seamless',
            value: c.temperature_2m_max_icon_seamless?.[d] ?? c.temperature_2m_max_icon_d2?.[d],
          },
        ],
        [
          {
            modelName: 'MeteoSwiss',
            modelId: 'meteoswiss_icon_ch2',
            value: c.temperature_2m_min_meteoswiss_icon_ch2?.[d],
          },
          {
            modelName: 'ECMWF',
            modelId: 'ecmwf_ifs025',
            value: c.temperature_2m_min_ecmwf_ifs025?.[d] ?? c.temperature_2m_min?.[d],
          },
          {
            modelName: 'ICON',
            modelId: 'icon_seamless',
            value: c.temperature_2m_min_icon_seamless?.[d] ?? c.temperature_2m_min_icon_d2?.[d],
          },
        ],
        [
          {
            modelName: 'MeteoSwiss',
            modelId: 'meteoswiss_icon_ch2',
            value: c.precipitation_sum_meteoswiss_icon_ch2?.[d],
          },
          {
            modelName: 'ECMWF',
            modelId: 'ecmwf_ifs025',
            value: c.precipitation_sum_ecmwf_ifs025?.[d] ?? c.precipitation_sum?.[d],
          },
          {
            modelName: 'ICON',
            modelId: 'icon_seamless',
            value: c.precipitation_sum_icon_seamless?.[d] ?? c.precipitation_sum_icon_d2?.[d],
          },
        ],
        d,
        lang
      );
    }

    const effectiveTempMax =
      applyEnsemble && dayComparison?.tempMax.average != null
        ? Math.round(dayComparison.tempMax.average)
        : tempMax;
    const effectiveTempMin =
      applyEnsemble && dayComparison?.tempMin.average != null
        ? Math.round(dayComparison.tempMin.average)
        : tempMin;

    const dailyReconciledCode = resolveDailyCode(
      dayHourly.map((h) => ({
        hour: h.hour,
        weatherCode: h.weatherCode,
        cloudCover: h.cloudCover,
      })),
      precipitationSum,
      forecast.daily.weather_code[d]
    );

    const apparentTemps = dayHourly.map((h) => h.apparentTemperature);
    const dayApparentMax = apparentTemps.length
      ? Math.round(Math.max(...apparentTemps))
      : effectiveTempMax;
    const dayApparentMin = apparentTemps.length
      ? Math.round(Math.min(...apparentTemps))
      : effectiveTempMin;

    daily.push({
      date: dateStr,
      dateLabel,
      dayName: capitalizedDayName,
      isToday: dayPrefix === clock.dateStr,
      weatherCode: dailyReconciledCode,
      tempMax: effectiveTempMax,
      tempMin: effectiveTempMin,
      apparentTempMax: dayApparentMax,
      apparentTempMin: dayApparentMin,
      dewPointMax,
      dewPointMin,
      humidityAvg,
      visibilityMin,
      cloudCoverAvg,
      freezingLevelMax,
      freezingLevelMin,
      airQualityEaqi: dayMaxAqi,
      airQualityLabel: dayAqiInfo?.label ?? null,
      airQualityColor: dayAqiInfo?.colorClass ?? null,
      windDirectionDominant,
      sunrise: forecast.daily.sunrise[d]
        ? format(parseISO(forecast.daily.sunrise[d]), 'HH:mm')
        : '--:--',
      sunset: forecast.daily.sunset[d]
        ? format(parseISO(forecast.daily.sunset[d]), 'HH:mm')
        : '--:--',
      moon,
      uvIndexMax: Math.round(rawUvMax * 10) / 10,
      uvIndexLabel: uvMaxInfo.label,
      precipitationSum,
      precipitationProbabilityMax: forecast.daily.precipitation_probability_max[d] ?? 0,
      windSpeedMax: Math.round(forecast.daily.wind_speed_10m_max[d]),
      windGustsMax: Math.round(forecast.daily.wind_gusts_10m_max[d]),
      pressureAvg,
      pressureTrend,
      comparison: dayComparison,
      summaryText,
      hourly: dayHourly,
    });
  }

  return daily;
}
