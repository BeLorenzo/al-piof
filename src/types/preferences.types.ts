export type AppLanguage = 'it' | 'en' | 'fr' | 'es' | 'de' | 'ru' | 'ja';

export type AppTheme =
  | 'obsidian'
  | 'dynamic'
  | 'oled'
  | 'light'
  | 'warm_paper'
  | 'rose_milk'
  | 'cyberpink'
  | 'forest'
  | 'ocean'
  | 'slate'
  | 'swiss'
  | 'custom';

export type AccentColor =
  | 'sky'
  | 'pink'
  | 'emerald'
  | 'amber'
  | 'violet'
  | 'rose'
  | 'custom';

export type AppFont = 'technical' | 'mono' | 'serif' | 'rounded' | 'editorial' | 'system';
export type WindUnit = 'kmh' | 'ms' | 'knots';
export type SurfaceStyle = 'glass' | 'flat' | 'contrast';

export type BentoCardId =
  | 'visibility'
  | 'cloudSun'
  | 'airQuality'
  | 'pressureDew'
  | 'wind'
  | 'humidity'
  | 'uv'
  | 'sunMoon'
  | 'freezingLevel';

export type WidgetTheme = 'obsidian' | 'glass' | 'slate_dark' | 'oled' | 'light' | 'rose_milk';

export interface WidgetConfig {
  theme: WidgetTheme;
  showRain: boolean;
  showWind: boolean;
  showAqi: boolean;
  showUv: boolean;
  showPressure?: boolean;
  showHumidity?: boolean;
}

export interface UserPreferences {
  language: AppLanguage;
  theme: AppTheme;
  customBgColor: string;
  accentColor: AccentColor;
  customAccentColor: string;
  font: AppFont;
  surfaceStyle: SurfaceStyle;
  useEnsembleAverageInBlend: boolean;
  roundTemperatures: boolean;
  windUnit: WindUnit;
  defaultFilterFromNow: boolean;
  compactHourlyRows: boolean;
  showTextSummary: boolean;
  showModelComparison: boolean;
  showHistoricalAlmanac: boolean;
  showBottomRadarPreview: boolean;
  showHourScrubber?: boolean;
  visibleBentoCards: BentoCardId[];
  widgetConfig?: WidgetConfig;
}

export type ViewMode = 'hourly' | 'chart' | 'radar';
