import type { AppLanguage, BentoCardId, EaqiLevel, WidgetTheme } from '../types/weather.types';

export interface LanguageOption {
  code: AppLanguage;
  nativeName: string;
  shortCode: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'it', nativeName: 'Italiano', shortCode: 'IT' },
  { code: 'en', nativeName: 'English', shortCode: 'EN' },
  { code: 'fr', nativeName: 'Français', shortCode: 'FR' },
  { code: 'es', nativeName: 'Español', shortCode: 'ES' },
  { code: 'de', nativeName: 'Deutsch', shortCode: 'DE' },
  { code: 'ru', nativeName: 'Русский', shortCode: 'RU' },
  { code: 'ja', nativeName: '日本語', shortCode: 'JA' },
];

export interface WmoLabelEntry {
  label: string;
  shortLabel: string;
}

export type PollenKey = 'birch' | 'grass' | 'alder' | 'mugwort' | 'olive' | 'ragweed';
export type ReliabilityKey = 'Alta' | 'Media' | 'Bassa';

export interface TranslationDict {
  common: {
    today: string;
    now: string;
    close: string;
    retry: string;
    loadingModels: string;
    weatherLoadError: string;
    connectionError: string;
    offlineCached: string;
    na: string;
    saveAndClose: string;
    resetDefault: string;
    verify: string;
    preview: string;
  };
  topBar: {
    searchLocationAria: string;
    addFavorite: string;
    removeFavorite: string;
    gpsActive: string;
    useGps: string;
    modelAria: string;
    refreshForecast: string;
    updatedAtAria: string;
  };
  hero: {
    feelsLike: string;
    max: string;
    min: string;
    rain: string;
    singleModelActive: string;
    reliability: string;
  };
  days: {
    reliabilityTooltip: string;
  };
  hourly: {
    title: string;
    hoursCount: string;
    fromNow: string;
    nowBadge: string;
    reliabilityTooltip: string;
    scrubberJumpTo: string;
    freezingLevel: string;
    dewPoint: string;
    humidity: string;
    cloudCover: string;
    maxGust: string;
    uvIndex: string;
    modelComparison: string;
    spread: string;
    blendAverage: string;
    modelRain: string;
    airQualityEaqi: string;
  };
  chart: {
    title: string;
    temp: string;
    rain: string;
    hourPrefix: string;
    minLabel: string;
    maxLabel: string;
    tapHint: string;
  };
  details: {
    title: string;
    airQuality: string;
    pollen: string;
    notAvailable: string;
    wind: string;
    gustShort: string;
    humidity: string;
    dewPoint: string;
    sunMoon: string;
    pressure: string;
    pressureRising: string;
    pressureFalling: string;
    pressureSteady: string;
    uvMax: string;
    visibility: string;
    visExcellent: string;
    visGood: string;
    visHaze: string;
    visDenseFog: string;
    cloudCover: string;
    skyClear: string;
    skyPartlyCloudy: string;
    skyOvercast: string;
    freezingLevel: string;
    minShort: string;
  };
  almanac: {
    title: string;
    loading: string;
    vsAvg: string;
    yearsAgo: string;
    tooltip: string;
  };
  minutely: {
    rainIncoming: string;
    next2Hours: string;
  };
  radar: {
    title: string;
    subtitle: string;
    expandFullscreen: string;
    intensityScale: string;
    intensityLight: string;
    intensityModerate: string;
    intensityHeavy: string;
    intensityStorm: string;
    layers: {
      rain: string;
      radar: string;
      temp: string;
      wind: string;
      clouds: string;
    };
    iframeTitle: string;
  };
  nav: {
    ariaLabel: string;
    hourly: string;
    chart: string;
    radar: string;
    style: string;
    styleTitle: string;
  };
  search: {
    ariaLabel: string;
    placeholder: string;
    clearSearch: string;
    useCurrentGps: string;
    searching: string;
    searchError: string;
    noResults: string;
    savedLocations: string;
    elevationUnit: string;
    inhabitantsShort: string;
    provPrefix: string;
    addFavAria: string;
    removeFavAria: string;
    currentPositionFallback: string;
  };
  airQualityModal: {
    title: string;
    eaqiIndexTitle: string;
    mainPollutants: string;
    pm25: string;
    pm10: string;
    no2: string;
    ozone: string;
    pollenTitle: string;
    pollenUnit: string;
    season: string;
    camsNote: string;
    pollenNames: Record<PollenKey, string>;
    pollenSeasons: Record<PollenKey, string>;
    pollenStatus: {
      absent: string;
      traces: string;
      low: string;
      moderate: string;
      high: string;
    };
  };
  modelCard: {
    header: string;
    maxMean: string;
    minMean: string;
    precipitation: string;
  };
  update: {
    ariaLabel: string;
    badge: string;
    whatsNew: string;
    fallbackNotes: string;
    downloadApk: string;
    continueWithout: string;
  };
  settings: {
    title: string;
    subtitle: string;
    closeAria: string;
    tabs: {
      appearance: string;
      data: string;
      layout: string;
      widget: string;
    };
    appearance: {
      collectionsHeader: string;
      collections: {
        obsidian: { label: string; note: string };
        swiss: { label: string; note: string };
        atmospheric: { label: string; note: string };
        oled: { label: string; note: string };
        rose: { label: string; note: string };
      };
      advancedTitle: string;
      advancedSubtitle: string;
      bgAndTheme: string;
      customColor: string;
      accentColor: string;
      font: string;
      surfaceStyle: string;
      themes: {
        obsidian: string;
        dynamic: string;
        light: string;
        warm_paper: string;
        rose_milk: string;
        cyberpink: string;
        forest: string;
        ocean: string;
        oled: string;
      };
      accents: {
        sky: string;
        pink: string;
        emerald: string;
        amber: string;
        violet: string;
        rose: string;
      };
      fonts: {
        technical: string;
        mono: string;
        serif: string;
        rounded: string;
        editorial: string;
      };
      surfaces: {
        glass: string;
        flat: string;
        contrast: string;
      };
    };
    data: {
      languageTitle: string;
      languageDesc: string;
      ensembleTitle: string;
      ensembleDesc: string;
      roundTempTitle: string;
      roundTempDesc: string;
      windUnitTitle: string;
      windKmh: string;
      windMs: string;
      windKnots: string;
      filterFromNowTitle: string;
      filterFromNowDesc: string;
      compactRowsTitle: string;
      compactRowsDesc: string;
      appVersionTitle: string;
      appVersionDesc: string;
    };
    layout: {
      densityTitle: string;
      densityEssentialDesc: string;
      densityFullDesc: string;
      essential: string;
      complete: string;
      bentoCardsHeader: string;
      mainSectionsHeader: string;
      cards: Record<BentoCardId, string>;
      sections: {
        textSummary: string;
        modelComparison: string;
        historicalAlmanac: string;
        hourScrubber: string;
        bottomRadarPreview: string;
      };
    };
    widget: {
      previewTitle: string;
      size4x1: string;
      size4x2: string;
      resizeHintPrefix: string;
      resizeHintMid: string;
      resizeHintEnd: string;
      styleHeader: string;
      chipsHeader: string;
      howToTitle: string;
      howToStep1: string;
      howToStep2: string;
      howToStep3: string;
      themes: Record<WidgetTheme, string>;
      chips: {
        showRain: string;
        showWind: string;
        showAqi: string;
        showUv: string;
        showPressure: string;
        showHumidity: string;
      };
      waitingData: string;
      humidityPrefix: string;
      dayShortFallback: string;
    };
  };
  wmo: Record<number, WmoLabelEntry> & {
    fallback: WmoLabelEntry;
    clearNight: string;
  };
  aqi: {
    na: string;
    naDesc: string;
    levels: Record<EaqiLevel, { label: string; description: string }>;
  };
  uv: {
    low: string;
    moderate: string;
    high: string;
    veryHigh: string;
    extreme: string;
  };
  dewComfort: {
    dryFresh: string;
    dryFreshDesc: string;
    pleasant: string;
    pleasantDesc: string;
    noticeable: string;
    noticeableDesc: string;
    oppressive: string;
    oppressiveDesc: string;
  };
  moon: {
    newMoon: string;
    waxingCrescent: string;
    firstQuarter: string;
    waxingGibbous: string;
    fullMoon: string;
    waningGibbous: string;
    lastQuarter: string;
    waningCrescent: string;
  };
  comparison: {
    agreement: Record<ReliabilityKey, string>;
    rainUnanimousDry: string;
    rainUnanimousWet: string;
    rainMostWet: string;
    rainMostDry: string;
    horizons: [string, string, string, string, string, string, string];
  };
  daySummary: {
    fallback: string;
    heavyRain: string;
    rain: string;
    gustClause: string;
    strongWind: string;
    clearDay: string;
    mostlySunny: string;
    morningFog: string;
    mostlyCloudy: string;
  };
  geoErrors: {
    permissionDenied: string;
    unsupported: string;
    failed: string;
    reverseFailed: string;
  };
}
