import { describe, it, expect } from 'vitest';
import {
  buildDaySunMap,
  getLocationClock,
  isSlotDaytime,
} from '../normalizers/locationClock';
import { normalizeWeatherData } from '../normalizers/weatherNormalizer';
import type {
  Location,
  OpenMeteoAirQualityResponse,
  OpenMeteoForecastResponse,
} from '../../types/weather.types';

const TEST_LOCATION: Location = {
  id: '45.4642_9.1900_Milano',
  name: 'Milano',
  latitude: 45.4642,
  longitude: 9.19,
};

function makeForecast(utcOffsetSeconds: number): OpenMeteoForecastResponse {
  const times = Array.from({ length: 24 }, (_, h) => `2026-12-23T${String(h).padStart(2, '0')}:00`);
  return {
    latitude: 45.4642,
    longitude: 9.19,
    elevation: 120,
    utc_offset_seconds: utcOffsetSeconds,
    timezone: 'auto',
    timezone_abbreviation: 'LOC',
    current: {
      time: '2026-12-23T14:00',
      temperature_2m: 10,
      relative_humidity_2m: 50,
      apparent_temperature: 9,
      is_day: 1,
      precipitation: 0,
      weather_code: 0,
      cloud_cover: 10,
      surface_pressure: 1015,
      wind_speed_10m: 5,
      wind_direction_10m: 180,
      wind_gusts_10m: 10,
    },
    minutely_15: {
      time: [
        '2026-12-23T13:00',
        '2026-12-23T14:00',
        '2026-12-23T14:15',
        '2026-12-23T14:30',
      ],
      precipitation: [0.5, 0.2, 0.4, 0.0],
    },
    hourly: {
      time: times,
      temperature_2m: times.map(() => 10),
      apparent_temperature: times.map(() => 9),
      precipitation_probability: times.map(() => 0),
      precipitation: times.map(() => 0),
      weather_code: times.map(() => 0),
      cloud_cover: times.map(() => 10),
      wind_speed_10m: times.map(() => 5),
      wind_direction_10m: times.map(() => 180),
      wind_gusts_10m: times.map(() => 10),
      uv_index: times.map(() => 1),
      freezing_level_height: times.map(() => 1500),
      relative_humidity_2m: times.map(() => 50),
      visibility: times.map(() => 10000),
      surface_pressure: times.map(() => 1015),
    },
    daily: {
      time: ['2026-12-23'],
      weather_code: [0],
      temperature_2m_max: [12],
      temperature_2m_min: [4],
      apparent_temperature_max: [11],
      apparent_temperature_min: [3],
      sunrise: ['2026-12-23T08:00'],
      sunset: ['2026-12-23T16:45'],
      uv_index_max: [2],
      precipitation_sum: [0],
      precipitation_probability_max: [0],
      wind_speed_10m_max: [10],
      wind_gusts_10m_max: [15],
    },
  };
}

const TEST_AQI: OpenMeteoAirQualityResponse = {
  latitude: 45.4642,
  longitude: 9.19,
  current: {
    time: '2026-12-23T14:00',
    european_aqi: 25,
    pm10: 15,
    pm2_5: 9,
    nitrogen_dioxide: 20,
    ozone: 30,
    alder_pollen: 0,
    birch_pollen: 0,
    grass_pollen: 0,
    mugwort_pollen: 0,
    olive_pollen: 0,
    ragweed_pollen: 0,
  },
};

describe('weatherNormalizer & locationClock', () => {
  it('computes accurate local clock across timezones (Milano vs Tokyo)', () => {
    const nowMs = Date.parse('2026-12-23T13:00:00Z');
    const milano = getLocationClock(3600, nowMs);
    const tokyo = getLocationClock(9 * 3600, nowMs);

    expect(milano.hour).toBe(14);
    expect(milano.dateStr).toBe('2026-12-23');
    expect(tokyo.hour).toBe(22);
    expect(tokyo.dateStr).toBe('2026-12-23');
  });

  it('determines daytime from actual sunrise and sunset', () => {
    const sunMap = buildDaySunMap(makeForecast(3600));
    expect(isSlotDaytime('2026-12-23T07:00', sunMap, 7)).toBe(false);
    expect(isSlotDaytime('2026-12-23T10:00', sunMap, 10)).toBe(true);
    expect(isSlotDaytime('2026-12-23T17:00', sunMap, 17)).toBe(false);
  });

  it('filters minutely15 relative to location local time and toggles ensemble average', () => {
    const nowMs = Date.parse('2026-12-23T13:10:00Z'); // 14:10 Milano
    const forecast = makeForecast(3600);
    const comparisons = {
      hourly: {
        time: forecast.hourly.time,
        temperature_2m_meteoswiss_icon_ch2: forecast.hourly.time.map(() => 14),
        temperature_2m_ecmwf_ifs025: forecast.hourly.time.map(() => 16),
        temperature_2m_icon_seamless: forecast.hourly.time.map(() => 18),
        precipitation_meteoswiss_icon_ch2: forecast.hourly.time.map(() => 0),
        precipitation_ecmwf_ifs025: forecast.hourly.time.map(() => 0),
        precipitation_icon_seamless: forecast.hourly.time.map(() => 0),
      },
      daily: {
        time: forecast.daily.time,
        temperature_2m_max_meteoswiss_icon_ch2: [14],
        temperature_2m_max_ecmwf_ifs025: [16],
        temperature_2m_max_icon_seamless: [18],
        temperature_2m_min_meteoswiss_icon_ch2: [4],
        temperature_2m_min_ecmwf_ifs025: [6],
        temperature_2m_min_icon_seamless: [8],
        precipitation_sum_meteoswiss_icon_ch2: [0],
        precipitation_sum_ecmwf_ifs025: [0],
        precipitation_sum_icon_seamless: [0],
      },
    };

    const withEnsemble = normalizeWeatherData(
      TEST_LOCATION,
      forecast,
      TEST_AQI,
      'best_match',
      true,
      comparisons,
      nowMs
    );
    const withoutEnsemble = normalizeWeatherData(
      TEST_LOCATION,
      forecast,
      TEST_AQI,
      'best_match',
      false,
      comparisons,
      nowMs
    );

    expect(withEnsemble.minutely15.map((s) => s.timeLabel)).toEqual([
      '14:00',
      '14:15',
      '14:30',
    ]);
    expect(withEnsemble.daily[0].tempMax).toBe(16);
    expect(withoutEnsemble.daily[0].tempMax).toBe(12);
    expect(withEnsemble.current.localHour).toBe(14);
  });
});
