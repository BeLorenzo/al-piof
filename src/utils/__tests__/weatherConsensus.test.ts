import { describe, it, expect } from 'vitest';
import {
  WET_HOURLY_MM,
  WET_DAILY_MM,
  cloudCoverToCode,
  median,
  resolveHourlyCode,
  resolveDailyCode,
  resolveCurrentCode,
} from '../weatherConsensus';

describe('weatherConsensus', () => {
  it('computes median correctly for odd, even, null and empty inputs', () => {
    expect(median([1, 5, 2])).toBe(2);
    expect(median([1, 2, 3, 4])).toBe(2.5);
    expect(median([null, 3, undefined, 7])).toBe(5);
    expect(median([null, NaN])).toBeNull();
  });

  it('maps cloud cover percentages to WMO dry sky codes', () => {
    expect(cloudCoverToCode(5)).toBe(0);
    expect(cloudCoverToCode(25)).toBe(1);
    expect(cloudCoverToCode(60)).toBe(2);
    expect(cloudCoverToCode(90)).toBe(3);
  });

  it('suppresses rain icon when hourly precipitation is below threshold', () => {
    expect(
      resolveHourlyCode({
        baseCode: 63,
        precipitation: WET_HOURLY_MM - 0.1,
        cloudCover: 65,
        temperature: 14,
      })
    ).toBe(2);
  });

  it('requires majority agreement among models for thunderstorm code', () => {
    // 1 thunder out of 3 -> downgraded to showers/rain
    expect(
      resolveHourlyCode({
        baseCode: 95,
        precipitation: 3.0,
        cloudCover: 90,
        temperature: 18,
        modelCodes: [95, 80, 80],
      })
    ).toBe(81);

    // 2 thunder out of 3 -> keeps thunder
    expect(
      resolveHourlyCode({
        baseCode: 95,
        precipitation: 3.0,
        cloudCover: 90,
        temperature: 18,
        modelCodes: [95, 95, 80],
      })
    ).toBe(95);
  });

  it('uses daytime cloud cover for daily code when sum is below 1 mm', () => {
    const hours = Array.from({ length: 24 }, (_, h) => ({
      hour: `${String(h).padStart(2, '0')}:00`,
      weatherCode: h === 3 ? 61 : 0,
      cloudCover: h >= 8 && h <= 18 ? 10 : 95,
    }));
    expect(resolveDailyCode(hours, WET_DAILY_MM - 0.2, 61)).toBe(0);
  });

  it('scales 15-min current precipitation by 4 to match hourly rate', () => {
    // 0.1 mm in 15m = 0.4 mm/h >= WET_HOURLY_MM -> keeps rain
    expect(resolveCurrentCode(61, 0.1, 80, 12)).toBe(61);
    // 0.02 mm in 15m = 0.08 mm/h < WET_HOURLY_MM -> dry sky
    expect(resolveCurrentCode(61, 0.02, 85, 12)).toBe(3);
  });
});
