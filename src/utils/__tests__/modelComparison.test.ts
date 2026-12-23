import { describe, it, expect } from 'vitest';
import {
  buildMetricComparison,
  buildRainComparison,
  getLeadTimeInfo,
  calculateDayModelComparison,
  calculateHourlyModelComparison,
} from '../modelComparison';

describe('modelComparison', () => {
  it('returns null when fewer than 2 valid models exist', () => {
    expect(buildMetricComparison([{ modelName: 'A', modelId: 'a', value: 12 }])).toBeNull();
    expect(buildRainComparison([{ modelName: 'A', modelId: 'a', value: 0 }])).toBeNull();
  });

  it('calculates metric spread, average and agreement', () => {
    const high = buildMetricComparison([
      { modelName: 'A', modelId: 'a', value: 20 },
      { modelName: 'B', modelId: 'b', value: 20.5 },
      { modelName: 'C', modelId: 'c', value: 21 },
    ]);
    expect(high?.spread).toBe(1);
    expect(high?.average).toBe(20.5);
    expect(high?.agreement).toBe('Alta');

    const low = buildMetricComparison([
      { modelName: 'A', modelId: 'a', value: 10 },
      { modelName: 'B', modelId: 'b', value: 15 },
    ]);
    expect(low?.agreement).toBe('Bassa');
  });

  it('treats < 0.5 mm rain across all models as unanimous dry', () => {
    const res = buildRainComparison([
      { modelName: 'A', modelId: 'a', value: 0.1 },
      { modelName: 'B', modelId: 'b', value: 0.3 },
      { modelName: 'C', modelId: 'c', value: 0.0 },
    ]);
    expect(res?.wetModelsCount).toBe(0);
    expect(res?.concordancePct).toBe(100);
  });

  it('decays leadTimeFactor across 7 forecast days', () => {
    const factors = [0, 1, 2, 3, 4, 5, 6].map((d) => getLeadTimeInfo(d).factor);
    for (let i = 1; i < factors.length; i++) {
      expect(factors[i]).toBeLessThan(factors[i - 1]);
    }
  });

  it('scores day and hourly comparisons lower when models disagree', () => {
    const day0 = calculateDayModelComparison(
      [
        { modelName: 'A', modelId: 'a', value: 20 },
        { modelName: 'B', modelId: 'b', value: 20 },
      ],
      [
        { modelName: 'A', modelId: 'a', value: 10 },
        { modelName: 'B', modelId: 'b', value: 10 },
      ],
      [
        { modelName: 'A', modelId: 'a', value: 0 },
        { modelName: 'B', modelId: 'b', value: 0 },
      ],
      0
    );
    const day6 = calculateDayModelComparison(
      [
        { modelName: 'A', modelId: 'a', value: 20 },
        { modelName: 'B', modelId: 'b', value: 25 },
      ],
      [
        { modelName: 'A', modelId: 'a', value: 10 },
        { modelName: 'B', modelId: 'b', value: 14 },
      ],
      [
        { modelName: 'A', modelId: 'a', value: 5 },
        { modelName: 'B', modelId: 'b', value: 0 },
      ],
      6
    );
    expect(day0?.overallReliability).toBe('Alta');
    expect(day6?.overallReliability).toBe('Bassa');
    expect((day0?.overallScore ?? 0)).toBeGreaterThan(day6?.overallScore ?? 100);

    const hourly = calculateHourlyModelComparison(
      [
        { modelName: 'A', modelId: 'a', value: 15 },
        { modelName: 'B', modelId: 'b', value: 19 },
      ],
      [
        { modelName: 'A', modelId: 'a', value: 2 },
        { modelName: 'B', modelId: 'b', value: 0 },
      ]
    );
    expect(hourly?.overallReliability).toBe('Bassa');
  });
});
