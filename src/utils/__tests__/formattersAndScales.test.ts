import { describe, it, expect } from 'vitest';
import { formatTemperature, formatWindSpeed } from '../formatters';
import { getEaqiInfo } from '../aqiScale';
import { getWindDirection } from '../windUtils';

describe('formatters, aqiScale, windUtils', () => {
  it('formats temperatures rounded or with fixed one decimal', () => {
    expect(formatTemperature(18.46, false)).toBe('18.5°');
    expect(formatTemperature(5, false)).toBe('5.0°');
    expect(formatTemperature(-0.04, false)).toBe('0.0°');
    expect(formatTemperature(18.46, true)).toBe('18°');
    expect(formatTemperature(-0.2, true)).toBe('0°');
  });

  it('formats wind speed in km/h, m/s and knots', () => {
    expect(formatWindSpeed(36, 'kmh')).toBe('36 km/h');
    expect(formatWindSpeed(36, 'ms')).toBe('10.0 m/s');
    expect(formatWindSpeed(18.52, 'knots')).toBe('10.0 kn');
  });

  it('maps all EAQI brackets including null', () => {
    expect(getEaqiInfo(null).label).toBe('N/D');
    expect(getEaqiInfo(10).level).toBe('buona');
    expect(getEaqiInfo(30).level).toBe('discreta');
    expect(getEaqiInfo(50).level).toBe('moderata');
    expect(getEaqiInfo(70).level).toBe('scarsa');
    expect(getEaqiInfo(90).level).toBe('molto_scarsa');
    expect(getEaqiInfo(120).level).toBe('estrema');
  });

  it('handles negative and >= 360 wind bearings', () => {
    expect(getWindDirection(0)).toBe('N');
    expect(getWindDirection(360)).toBe('N');
    expect(getWindDirection(-90)).toBe('W');
    expect(getWindDirection(450)).toBe('E');
  });
});
