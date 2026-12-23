import { describe, it, expect } from 'vitest';
import {
  SUPPORTED_LANGUAGES,
  detectSystemLanguage,
  getDateFnsLocale,
  getTranslations,
} from '../../i18n';
import { getWmoInfo } from '../wmoCodes';
import { getEaqiInfo } from '../aqiScale';
import { getDewPointComfort, getUvInfo } from '../thermodynamics';
import { getMoonDetails } from '../astronomy';
import { generateDaySummaryText } from '../daySummary';
import { calculateDayModelComparison } from '../modelComparison';

const WMO_CODES = [
  0, 1, 2, 3, 45, 48, 51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 71, 73, 75, 77,
  80, 81, 82, 85, 86, 95, 96, 99,
];

describe('i18n (7 languages)', () => {
  it('supports exactly it, en, fr, es, de, ru, ja', () => {
    expect(SUPPORTED_LANGUAGES.map((l) => l.code)).toEqual([
      'it',
      'en',
      'fr',
      'es',
      'de',
      'ru',
      'ja',
    ]);
  });

  it('detects system language prefixes with English fallback', () => {
    expect(detectSystemLanguage('it-IT')).toBe('it');
    expect(detectSystemLanguage('fr_FR')).toBe('fr');
    expect(detectSystemLanguage('de-CH')).toBe('de');
    expect(detectSystemLanguage('es-ES')).toBe('es');
    expect(detectSystemLanguage('ru-RU')).toBe('ru');
    expect(detectSystemLanguage('ja-JP')).toBe('ja');
    expect(detectSystemLanguage('en-GB')).toBe('en');
    expect(detectSystemLanguage('zh-CN')).toBe('en');
  });

  it('resolves translations, date locales, and all 28 WMO codes in every language', () => {
    for (const { code } of SUPPORTED_LANGUAGES) {
      const t = getTranslations(code);
      expect(t.common.today.length).toBeGreaterThan(0);
      expect(getDateFnsLocale(code)).toBeDefined();

      for (const wmoCode of WMO_CODES) {
        const info = getWmoInfo(wmoCode, true, code);
        expect(info.label.length).toBeGreaterThan(0);
        expect(info.shortLabel.length).toBeGreaterThan(0);
      }
    }
  });

  it('localizes AQI, UV, dew comfort, moon, summary and model comparison', () => {
    const itEaqi = getEaqiInfo(15, 'it').label;
    const enEaqi = getEaqiInfo(15, 'en').label;
    const jaEaqi = getEaqiInfo(15, 'ja').label;
    expect(itEaqi).toBe('Buona');
    expect(enEaqi).toBe('Good');
    expect(jaEaqi).not.toBe(enEaqi);

    expect(getUvInfo(8, 'en').label).toBe('Very high');
    expect(getUvInfo(8, 'de').label).toBe('Sehr hoch');

    expect(getDewPointComfort(5, 'fr').label).toBe('Sec / Frais');
    expect(getDewPointComfort(5, 'es').label).toBe('Seco / Fresco');

    const moonEn = getMoonDetails(new Date('2026-12-23T12:00:00Z'), 45.46, 9.19, 'en');
    const moonRu = getMoonDetails(new Date('2026-12-23T12:00:00Z'), 45.46, 9.19, 'ru');
    expect(moonEn.phaseName).not.toBe(moonRu.phaseName);

    const summaryEn = generateDaySummaryText(
      [{ hour: '14:00', precipitation: 1.5, windGusts: 15, cloudCover: 90, weatherCode: 61 }],
      5,
      'en'
    );
    expect(summaryEn).toContain('14:00');
    expect(summaryEn.toLowerCase()).toContain('rain');

    const cmp = calculateDayModelComparison(
      [
        { modelName: 'A', modelId: 'a', value: 12 },
        { modelName: 'B', modelId: 'b', value: 12.4 },
      ],
      [
        { modelName: 'A', modelId: 'a', value: 5 },
        { modelName: 'B', modelId: 'b', value: 5.2 },
      ],
      [
        { modelName: 'A', modelId: 'a', value: 0 },
        { modelName: 'B', modelId: 'b', value: 0 },
      ],
      1,
      'en'
    );
    expect(cmp?.rain.concordanceLabel).toBe('All models agree: dry');
    expect(cmp?.leadTimeHorizon).toContain('24-48h');
  });
});
