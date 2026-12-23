import { getTranslations } from '../i18n';
import type { AppLanguage, EaqiLevel } from '../types/weather.types';

export interface EaqiInfo {
  level: EaqiLevel;
  label: string;
  colorClass: string;
  badgeBgClass: string;
  hexColor: string;
  description: string;
}

export function getEaqiInfo(
  aqi: number | null | undefined,
  lang: AppLanguage = 'it'
): EaqiInfo {
  const dict = getTranslations(lang).aqi;

  if (aqi === null || aqi === undefined || isNaN(aqi)) {
    return {
      level: 'buona',
      label: dict.na,
      colorClass: 'text-slate-400',
      badgeBgClass: 'bg-slate-800 text-slate-300 border-slate-700',
      hexColor: '#94a3b8',
      description: dict.naDesc,
    };
  }

  if (aqi <= 20) {
    return {
      level: 'buona',
      label: dict.levels.buona.label,
      colorClass: 'text-emerald-400',
      badgeBgClass: 'bg-emerald-950/60 text-emerald-300 border-emerald-800/80',
      hexColor: '#10b981',
      description: dict.levels.buona.description,
    };
  }

  if (aqi <= 40) {
    return {
      level: 'discreta',
      label: dict.levels.discreta.label,
      colorClass: 'text-lime-400',
      badgeBgClass: 'bg-lime-950/60 text-lime-300 border-lime-800/80',
      hexColor: '#84cc16',
      description: dict.levels.discreta.description,
    };
  }

  if (aqi <= 60) {
    return {
      level: 'moderata',
      label: dict.levels.moderata.label,
      colorClass: 'text-yellow-400',
      badgeBgClass: 'bg-yellow-950/60 text-yellow-300 border-yellow-800/80',
      hexColor: '#eab308',
      description: dict.levels.moderata.description,
    };
  }

  if (aqi <= 80) {
    return {
      level: 'scarsa',
      label: dict.levels.scarsa.label,
      colorClass: 'text-orange-400',
      badgeBgClass: 'bg-orange-950/60 text-orange-300 border-orange-800/80',
      hexColor: '#f97316',
      description: dict.levels.scarsa.description,
    };
  }

  if (aqi <= 100) {
    return {
      level: 'molto_scarsa',
      label: dict.levels.molto_scarsa.label,
      colorClass: 'text-red-400',
      badgeBgClass: 'bg-red-950/60 text-red-300 border-red-800/80',
      hexColor: '#ef4444',
      description: dict.levels.molto_scarsa.description,
    };
  }

  return {
    level: 'estrema',
    label: dict.levels.estrema.label,
    colorClass: 'text-purple-400',
    badgeBgClass: 'bg-purple-950/60 text-purple-300 border-purple-800/80',
    hexColor: '#a855f7',
    description: dict.levels.estrema.description,
  };
}
