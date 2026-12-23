import type { WindUnit } from '../types/weather.types';

export function formatTemperature(temp: number, round: boolean = false): string {
  if (round) {
    const r = Math.round(temp);
    return `${Object.is(r, -0) ? 0 : r}°`;
  }
  const rounded = Math.round(temp * 10) / 10;
  const safe = Object.is(rounded, -0) ? 0 : rounded;
  return `${safe.toFixed(1)}°`;
}

export function formatWindSpeed(speedKmh: number, unit: WindUnit = 'kmh'): string {
  switch (unit) {
    case 'ms':
      return `${(speedKmh / 3.6).toFixed(1)} m/s`;
    case 'knots':
      return `${(speedKmh / 1.852).toFixed(1)} kn`;
    case 'kmh':
    default:
      return `${Math.round(speedKmh)} km/h`;
  }
}
