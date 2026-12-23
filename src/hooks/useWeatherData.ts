import { useState, useEffect, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchForecast, fetchModelComparisons } from '../api/weatherApi';
import { fetchAirQuality } from '../api/airQualityApi';
import { useAppStore } from '../store/useAppStore';
import { normalizeWeatherData } from '../utils/normalizers/weatherNormalizer';
import type { Location, WeatherModel } from '../types/weather.types';

export function useWeatherData(location: Location, model: WeatherModel) {
  const useEnsembleAverageInBlend = useAppStore(
    (state) => state.preferences.useEnsembleAverageInBlend
  );
  const language = useAppStore((state) => state.preferences.language);
  // Ticker a 30 secondi per aggiornare l'interpolazione del minuto senza chiamate di rete
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => {
      setNowMs(Date.now());
    }, 30000);
    return () => clearInterval(timer);
  }, []);

  const query = useQuery({
    queryKey: ['weather-raw', location.latitude, location.longitude, model],
    queryFn: async () => {
      const [forecast, airQuality, comparisons] = await Promise.all([
        fetchForecast(location.latitude, location.longitude, model),
        fetchAirQuality(location.latitude, location.longitude),
        fetchModelComparisons(location.latitude, location.longitude),
      ]);
      return { forecast, airQuality, comparisons };
    },
    staleTime: 600000,
    gcTime: 3600000,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  });

  const normalizedData = useMemo(() => {
    if (!query.data) return undefined;
    return normalizeWeatherData(
      location,
      query.data.forecast,
      query.data.airQuality,
      model,
      useEnsembleAverageInBlend,
      query.data.comparisons,
      nowMs,
      language
    );
  }, [query.data, location, model, useEnsembleAverageInBlend, language, nowMs]);

  return {
    ...query,
    data: normalizedData,
  };
}
