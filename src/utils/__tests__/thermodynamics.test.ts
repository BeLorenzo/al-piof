import { describe, it, expect } from 'vitest';
import {
  averageWindDirection,
  calculateDewPoint,
  getDewPointComfort,
  calculatePhysiologicalApparentTemp,
  getUvInfo,
} from '../thermodynamics';

describe('thermodynamics', () => {
  it('computes circular mean for wind direction wrapping around north', () => {
    expect(averageWindDirection([350, 10])).toBe(0);
    expect(averageWindDirection([80, 100])).toBe(90);
    expect(averageWindDirection([])).toBe(0);
  });

  it('calculates dew point and comfort level', () => {
    const dpDry = calculateDewPoint(15, 30);
    expect(dpDry).toBeLessThan(10);
    expect(getDewPointComfort(dpDry).label).toBe('Secco / Fresco');

    const dpHumid = calculateDewPoint(30, 75);
    expect(dpHumid).toBeGreaterThan(20);
    expect(getDewPointComfort(dpHumid).label).toBe('Molto afoso');
  });

  it('applies wind chill at or below 10C with wind > 5 km/h', () => {
    const apparent = calculatePhysiologicalApparentTemp(2, 60, 25, 50, true);
    expect(apparent).toBeLessThan(2);
  });

  it('applies humidex at or above 26C with RH >= 40%', () => {
    const apparent = calculatePhysiologicalApparentTemp(30, 70, 5, 20, true);
    expect(apparent).toBeGreaterThan(30);
  });

  it('applies mild solar bonus during clear daytime in temperate range', () => {
    const daySunny = calculatePhysiologicalApparentTemp(18, 50, 0, 0, true);
    const nightClear = calculatePhysiologicalApparentTemp(18, 50, 0, 0, false);
    expect(daySunny).toBeCloseTo(18.8, 1);
    expect(nightClear).toBeCloseTo(18.0, 1);
  });

  it('classifies WHO UV scale ranges', () => {
    expect(getUvInfo(1).label).toBe('Basso');
    expect(getUvInfo(4).label).toBe('Moderato');
    expect(getUvInfo(6).label).toBe('Alto');
    expect(getUvInfo(9).label).toBe('Molto alto');
    expect(getUvInfo(12).label).toBe('Estremo');
  });
});
