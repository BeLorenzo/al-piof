import { formatTemplate, getTranslations } from '../i18n';
import type {
  AppLanguage,
  MetricComparison,
  RainComparison,
  DayModelComparison,
  HourlyModelComparison,
} from '../types/weather.types';

export interface RawModelItem {
  modelName: string;
  modelId: string;
  value: number | null | undefined;
}

export function buildMetricComparison(items: RawModelItem[]): MetricComparison | null {
  const valid = items.filter(
    (i): i is { modelName: string; modelId: string; value: number } =>
      i.value !== null && i.value !== undefined && !isNaN(i.value)
  );

  // Servono almeno 2 modelli validi per poter calcolare uno spread e un accordo
  if (valid.length < 2) return null;

  const valuesOnly = valid.map((i) => i.value);
  const min = Math.min(...valuesOnly);
  const max = Math.max(...valuesOnly);
  const spread = Math.round((max - min) * 10) / 10;
  const average =
    Math.round((valuesOnly.reduce((a, b) => a + b, 0) / valuesOnly.length) * 10) / 10;

  let agreement: 'Alta' | 'Media' | 'Bassa' = 'Alta';
  if (spread > 3.0) {
    agreement = 'Bassa';
  } else if (spread > 1.5) {
    agreement = 'Media';
  }

  return {
    values: valid.map((v) => ({ ...v, value: Math.round(v.value * 10) / 10 })),
    min: Math.round(min * 10) / 10,
    max: Math.round(max * 10) / 10,
    spread,
    average,
    agreement,
  };
}

export function buildRainComparison(
  items: RawModelItem[],
  lang: AppLanguage = 'it'
): RainComparison | null {
  const dict = getTranslations(lang).comparison;
  const valid = items.filter(
    (i): i is { modelName: string; modelId: string; value: number } =>
      i.value !== null && i.value !== undefined && !isNaN(i.value)
  );

  if (valid.length < 2) return null;

  const total = valid.length;
  const maxRain = Math.max(...valid.map((i) => i.value));

  if (maxRain < 0.5) {
    return {
      values: valid.map((v) => ({ ...v, value: Math.round(v.value * 10) / 10 })),
      wetModelsCount: 0,
      totalModelsCount: total,
      concordancePct: 100,
      concordanceLabel: dict.rainUnanimousDry,
    };
  }

  const wetCount = valid.filter((i) => i.value >= 0.5).length;
  const wetRatio = wetCount / total;
  const concordanceRatio = Math.max(wetRatio, 1 - wetRatio);
  const concordancePct = Math.round(concordanceRatio * 100);

  let concordanceLabel: string;
  if (wetCount === total) {
    concordanceLabel = dict.rainUnanimousWet;
  } else if (wetCount === 0) {
    concordanceLabel = dict.rainUnanimousDry;
  } else if (wetCount > total / 2) {
    concordanceLabel = formatTemplate(dict.rainMostWet, { wet: wetCount, total });
  } else {
    concordanceLabel = formatTemplate(dict.rainMostDry, { dry: total - wetCount, total });
  }

  return {
    values: valid.map((v) => ({ ...v, value: Math.round(v.value * 10) / 10 })),
    wetModelsCount: wetCount,
    totalModelsCount: total,
    concordancePct,
    concordanceLabel,
  };
}

export function getLeadTimeInfo(
  dayIndex: number,
  lang: AppLanguage = 'it'
): {
  horizon: string;
  factor: number;
} {
  const horizons = getTranslations(lang).comparison.horizons;
  switch (dayIndex) {
    case 0:
      return { horizon: horizons[0], factor: 1.0 };
    case 1:
      return { horizon: horizons[1], factor: 0.94 };
    case 2:
      return { horizon: horizons[2], factor: 0.86 };
    case 3:
      return { horizon: horizons[3], factor: 0.76 };
    case 4:
      return { horizon: horizons[4], factor: 0.68 };
    case 5:
      return { horizon: horizons[5], factor: 0.58 };
    default:
      return { horizon: horizons[6], factor: 0.5 };
  }
}

export function calculateDayModelComparison(
  tempMaxItems: RawModelItem[],
  tempMinItems: RawModelItem[],
  rainItems: RawModelItem[],
  dayIndex: number = 0,
  lang: AppLanguage = 'it'
): DayModelComparison | undefined {
  const tempMax = buildMetricComparison(tempMaxItems);
  const tempMin = buildMetricComparison(tempMinItems);
  const rain = buildRainComparison(rainItems, lang);

  if (!tempMax || !tempMin || !rain) return undefined;

  const maxPenalty =
    tempMax.spread <= 1.0
      ? tempMax.spread * 3
      : tempMax.spread <= 2.0
      ? 3 + (tempMax.spread - 1.0) * 8
      : 11 + (tempMax.spread - 2.0) * 14;

  const minPenalty =
    tempMin.spread <= 1.0
      ? tempMin.spread * 2
      : tempMin.spread <= 2.0
      ? 2 + (tempMin.spread - 1.0) * 6
      : 8 + (tempMin.spread - 2.0) * 10;

  const maxRain = Math.max(...rain.values.map((v) => v.value));
  const rainPenalty = maxRain < 0.5 ? 0 : (100 - rain.concordancePct) * 0.25;

  const baseScore = Math.max(30, 100 - maxPenalty - minPenalty - rainPenalty);
  const leadTime = getLeadTimeInfo(dayIndex, lang);
  const finalScore = Math.max(25, Math.min(99, Math.round(baseScore * leadTime.factor)));

  let overallReliability: 'Alta' | 'Media' | 'Bassa' = 'Alta';
  let colorClass = 'text-emerald-400';

  if (finalScore < 55) {
    overallReliability = 'Bassa';
    colorClass = 'text-orange-400';
  } else if (finalScore < 78) {
    overallReliability = 'Media';
    colorClass = 'text-yellow-400';
  }

  return {
    tempMax,
    tempMin,
    rain,
    overallReliability,
    overallScore: finalScore,
    colorClass,
    leadTimeHorizon: leadTime.horizon,
    leadTimeFactor: leadTime.factor,
  };
}

export function calculateHourlyModelComparison(
  tempItems: RawModelItem[],
  rainItems: RawModelItem[],
  lang: AppLanguage = 'it'
): HourlyModelComparison | undefined {
  const temperature = buildMetricComparison(tempItems);
  const rain = buildRainComparison(rainItems, lang);

  if (!temperature || !rain) return undefined;

  const tempPenalty =
    temperature.spread <= 1.0
      ? temperature.spread * 3
      : temperature.spread <= 2.0
      ? 3 + (temperature.spread - 1.0) * 8
      : 11 + (temperature.spread - 2.0) * 14;

  const maxRain = Math.max(...rain.values.map((v) => v.value));
  const rainPenalty = maxRain < 0.2 ? 0 : (100 - rain.concordancePct) * 0.25;

  let score = 100 - tempPenalty - rainPenalty;
  score = Math.max(30, Math.min(99, Math.round(score)));

  let overallReliability: 'Alta' | 'Media' | 'Bassa' = 'Alta';
  let dotColorClass = 'bg-emerald-400';

  if (score < 58 || temperature.spread > 2.5) {
    overallReliability = 'Bassa';
    dotColorClass = 'bg-orange-400';
  } else if (score < 78 || temperature.spread > 1.5) {
    overallReliability = 'Media';
    dotColorClass = 'bg-yellow-400';
  }

  return {
    temperature,
    rain,
    overallReliability,
    overallScore: score,
    dotColorClass,
  };
}
