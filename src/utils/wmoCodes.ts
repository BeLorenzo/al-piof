import {
  Sun,
  Moon,
  CloudSun,
  CloudMoon,
  Cloud,
  CloudFog,
  CloudDrizzle,
  CloudRain,
  CloudSnow,
  CloudLightning,
  CloudHail,
  Snowflake,
  type LucideIcon,
} from 'lucide-react';
import { getTranslations } from '../i18n';
import type { AppLanguage } from '../types/weather.types';

export interface WmoInfo {
  code: number;
  label: string;
  shortLabel: string;
  icon: LucideIcon;
  colorClass: string;
  isRain: boolean;
  isSnow: boolean;
  isThunder: boolean;
}

interface WmoVisualMeta {
  icon: LucideIcon;
  colorClass: string;
  isRain: boolean;
  isSnow: boolean;
  isThunder: boolean;
}

function getWmoVisual(code: number, isDay: boolean): WmoVisualMeta {
  switch (code) {
    case 0:
      return { icon: isDay ? Sun : Moon, colorClass: isDay ? 'text-amber-400' : 'text-indigo-300', isRain: false, isSnow: false, isThunder: false };
    case 1:
      return { icon: isDay ? CloudSun : CloudMoon, colorClass: isDay ? 'text-amber-300' : 'text-indigo-300', isRain: false, isSnow: false, isThunder: false };
    case 2:
      return { icon: isDay ? CloudSun : CloudMoon, colorClass: 'text-sky-300', isRain: false, isSnow: false, isThunder: false };
    case 3:
      return { icon: Cloud, colorClass: 'text-slate-400', isRain: false, isSnow: false, isThunder: false };
    case 45:
      return { icon: CloudFog, colorClass: 'text-slate-400', isRain: false, isSnow: false, isThunder: false };
    case 48:
      return { icon: CloudFog, colorClass: 'text-slate-300', isRain: false, isSnow: false, isThunder: false };
    case 51:
    case 53:
      return { icon: CloudDrizzle, colorClass: 'text-cyan-400', isRain: true, isSnow: false, isThunder: false };
    case 55:
      return { icon: CloudDrizzle, colorClass: 'text-cyan-500', isRain: true, isSnow: false, isThunder: false };
    case 56:
    case 57:
      return { icon: CloudHail, colorClass: 'text-teal-300', isRain: true, isSnow: false, isThunder: false };
    case 61:
      return { icon: CloudRain, colorClass: 'text-blue-400', isRain: true, isSnow: false, isThunder: false };
    case 63:
      return { icon: CloudRain, colorClass: 'text-blue-500', isRain: true, isSnow: false, isThunder: false };
    case 65:
      return { icon: CloudRain, colorClass: 'text-blue-600', isRain: true, isSnow: false, isThunder: false };
    case 66:
    case 67:
      return { icon: Snowflake, colorClass: 'text-teal-400', isRain: true, isSnow: false, isThunder: false };
    case 71:
    case 85:
      return { icon: CloudSnow, colorClass: 'text-sky-200', isSnow: true, isRain: false, isThunder: false };
    case 73:
      return { icon: CloudSnow, colorClass: 'text-sky-100', isSnow: true, isRain: false, isThunder: false };
    case 75:
    case 86:
      return { icon: CloudSnow, colorClass: 'text-white', isSnow: true, isRain: false, isThunder: false };
    case 77:
      return { icon: Snowflake, colorClass: 'text-slate-200', isSnow: true, isRain: false, isThunder: false };
    case 80:
      return { icon: CloudRain, colorClass: 'text-blue-400', isRain: true, isSnow: false, isThunder: false };
    case 81:
      return { icon: CloudRain, colorClass: 'text-blue-500', isRain: true, isSnow: false, isThunder: false };
    case 82:
      return { icon: CloudRain, colorClass: 'text-indigo-400', isRain: true, isSnow: false, isThunder: false };
    case 95:
      return { icon: CloudLightning, colorClass: 'text-amber-400', isThunder: true, isRain: true, isSnow: false };
    case 96:
    case 99:
      return { icon: CloudHail, colorClass: 'text-amber-500', isThunder: true, isRain: true, isSnow: false };
    default:
      return { icon: Cloud, colorClass: 'text-slate-300', isRain: false, isSnow: false, isThunder: false };
  }
}

export function getWmoInfo(
  code: number,
  isDay = true,
  lang: AppLanguage = 'it'
): WmoInfo {
  const dict = getTranslations(lang).wmo;
  const entry = dict[code] ?? dict.fallback;
  const visual = getWmoVisual(code, isDay);
  return {
    code,
    label: entry.label,
    shortLabel: entry.shortLabel,
    ...visual,
  };
}
