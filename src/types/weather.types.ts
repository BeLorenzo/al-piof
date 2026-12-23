export * from './api.types';
export * from './preferences.types';

export type WeatherModel =
  | 'best_match'
  | 'meteoswiss_icon_ch2'
  | 'ecmwf_ifs025'
  | 'icon_d2';

export interface Location {
  id: string;
  name: string;
  country?: string;
  admin1?: string; // Regione
  admin2?: string; // Provincia
  population?: number;
  latitude: number;
  longitude: number;
  elevation?: number;
  isCurrentLocation?: boolean;
}

export interface ModelValueItem {
  modelName: string;
  modelId: string;
  value: number;
}

export interface MetricComparison {
  values: ModelValueItem[];
  min: number;
  max: number;
  spread: number;
  average?: number;
  agreement: 'Alta' | 'Media' | 'Bassa';
}

export interface RainComparison {
  values: ModelValueItem[];
  wetModelsCount: number;
  totalModelsCount: number;
  concordancePct: number;
  concordanceLabel: string;
}

export interface DayModelComparison {
  tempMax: MetricComparison;
  tempMin: MetricComparison;
  rain: RainComparison;
  overallReliability: 'Alta' | 'Media' | 'Bassa';
  overallScore: number;
  colorClass: string;
  leadTimeHorizon: string;
  leadTimeFactor: number;
}

export interface HourlyModelComparison {
  temperature: MetricComparison;
  rain: RainComparison;
  overallReliability: 'Alta' | 'Media' | 'Bassa';
  overallScore: number;
  dotColorClass: string;
}

// --- Normalized Domain Models ---
export interface HourlyRowData {
  time: string; // ISO string
  hour: string; // e.g. "14:00"
  timestamp: number;
  temperature: number;
  apparentTemperature: number;
  dewPoint: number;
  weatherCode: number;
  isDay: boolean;
  precipitationProbability: number;
  precipitation: number;
  windSpeed: number;
  windDirection: number;
  windGusts: number;
  uvIndex: number;
  uvIndexLabel: string; // e.g. "Basso", "Moderato"
  freezingLevel: number;
  relativeHumidity: number;
  visibility: number;
  cloudCover: number;
  surfacePressure: number;
  europeanAqi: number | null;
  pm10: number | null;
  pm25: number | null;
  comparison?: HourlyModelComparison;
}

export interface MoonInfo {
  phaseName: string; // e.g. "Luna Piena"
  phaseIcon: string;
  fraction: number; // 0 - 1
  illuminationPct: number; // 0 - 100%
  moonrise: string; // "21:30" or "--:--"
  moonset: string; // "07:15" or "--:--"
}

export interface DailyForecastData {
  date: string; // "YYYY-MM-DD"
  dateLabel: string; // e.g. "Lun 19 Ott"
  dayName: string; // e.g. "Lunedì"
  isToday: boolean;
  weatherCode: number;
  tempMax: number;
  tempMin: number;
  apparentTempMax: number;
  apparentTempMin: number;
  dewPointMax: number;
  dewPointMin: number;
  humidityAvg: number;
  visibilityMin: number;
  cloudCoverAvg: number;
  freezingLevelMax: number;
  freezingLevelMin: number;
  airQualityEaqi: number | null;
  airQualityLabel: string | null;
  airQualityColor: string | null;
  windDirectionDominant: number;
  sunrise: string;
  sunset: string;
  moon: MoonInfo;
  uvIndexMax: number;
  uvIndexLabel: string;
  precipitationSum: number;
  precipitationProbabilityMax: number;
  windSpeedMax: number;
  windGustsMax: number;
  pressureAvg: number;
  pressureTrend: 'rising' | 'falling' | 'steady';
  comparison?: DayModelComparison;
  summaryText: string;
  hourly: HourlyRowData[]; // 24 hours for this day
}

export interface CurrentWeatherData {
  time: string;
  localHour: number;
  localTimeIso: string;
  temperature: number;
  apparentTemperature: number;
  dewPoint: number;
  dewPointComfort: string; // e.g. "Gradevole", "Secco", "Afoso"
  weatherCode: number;
  isDay: boolean;
  precipitation: number;
  cloudCover: number;
  visibility: number;
  surfacePressure: number;
  pressureTrend: 'rising' | 'falling' | 'steady';
  windSpeed: number;
  windDirection: number;
  windGusts: number;
  relativeHumidity: number;
  freezingLevel: number;
  comparison?: HourlyModelComparison;
}

export type EaqiLevel =
  | 'buona'
  | 'discreta'
  | 'moderata'
  | 'scarsa'
  | 'molto_scarsa'
  | 'estrema';

export interface AirQualityData {
  europeanAqi: number;
  level: EaqiLevel;
  label: string;
  colorClass: string;
  hexColor: string;
  pm10: number;
  pm25: number;
  nitrogenDioxide: number;
  ozone: number;
  pollen: {
    alder: number;
    birch: number;
    grass: number;
    mugwort: number;
    olive: number;
    ragweed: number;
  };
}

export interface Minutely15Slot {
  time: string;
  timeLabel: string; // "14:15"
  precipitation: number;
}

export interface HistoricalYearRecord {
  year: number;
  yearsAgo: number;
  date: string;
  tempMax: number;
  tempMin: number;
  precipitation: number;
  weatherCode: number;
}

export interface HistoricalAlmanacData {
  referenceDate: string;
  avgTempMax: number;
  avgTempMin: number;
  currentTempMax: number;
  tempMaxAnomaly: number; // e.g. +1.8
  records: HistoricalYearRecord[];
}

export interface NormalizedWeatherData {
  location: Location;
  current: CurrentWeatherData;
  airQuality: AirQualityData | null;
  minutely15: Minutely15Slot[];
  daily: DailyForecastData[];
  modelUsed: WeatherModel;
  updatedAt: string;
}
