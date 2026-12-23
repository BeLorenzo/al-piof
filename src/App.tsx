import { useLayoutEffect, useState, useEffect } from 'react';
import { useAppStore } from './store/useAppStore';
import { useWeatherData } from './hooks/useWeatherData';
import { useGeolocation } from './hooks/useGeolocation';
import { useForegroundSync } from './hooks/useForegroundSync';
import { TopBar } from './components/layout/TopBar';
import { UpdateNotificationBanner } from './components/layout/UpdateNotificationBanner';
import { SearchModal } from './components/search/SearchModal';
import { DaySelector } from './components/forecast/DaySelector';
import { HeroSummary } from './components/hero/HeroSummary';
import { HeroBentoGrid } from './components/hero/HeroBentoGrid';
import { MinutelyCastAlert } from './components/hero/MinutelyCastAlert';
import { AirQualityModal } from './components/hero/AirQualityModal';
import { HourScrubber } from './components/forecast/HourScrubber';
import { HourlyVerticalList } from './components/forecast/HourlyVerticalList';
import { HourlyChart } from './components/forecast/HourlyChart';
import { RadarSection } from './components/radar/RadarSection';
import { HistoricalComparisonCard } from './components/forecast/HistoricalComparisonCard';
import { SettingsDrawer } from './components/settings/SettingsDrawer';
import { BottomNavDock } from './components/layout/BottomNavDock';
import { applyThemeToDocument } from './utils/themeUtils';
import { syncWidgetWithData } from './utils/widgetBridge';
import { VIEW_SECTION_ID, scrollToViewSection } from './utils/scrollUtils';
import { formatTemplate, useTranslation } from './i18n';
import { Loader2, AlertTriangle } from 'lucide-react';

export default function App() {
  const {
    selectedLocation,
    selectedModel,
    selectedDayIndex,
    viewMode,
    setViewMode,
    preferences,
  } = useAppStore();

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAirQualityOpen, setIsAirQualityOpen] = useState(false);
  const [onlyFromNowOverride, setOnlyFromNowOverride] = useState<{
    dayIndex: number;
    prefValue: boolean;
    value: boolean;
  } | null>(null);

  const onlyFromNow =
    selectedDayIndex === 0
      ? onlyFromNowOverride &&
        onlyFromNowOverride.dayIndex === selectedDayIndex &&
        onlyFromNowOverride.prefValue === preferences.defaultFilterFromNow
        ? onlyFromNowOverride.value
        : preferences.defaultFilterFromNow
      : false;

  const { getCurrentLocation } = useGeolocation();

  const { data, isLoading, isFetching, isError, error, refetch } = useWeatherData(
    selectedLocation,
    selectedModel
  );

  useForegroundSync(getCurrentLocation, refetch);

  const currentDay = data?.daily[selectedDayIndex] || data?.daily[0];
  const currentLocalHour = data?.current.localHour ?? new Date().getHours();

  const dynamicCode = data?.current.weatherCode;
  const dynamicIsDay = data?.current.isDay;
  useLayoutEffect(() => {
    applyThemeToDocument(preferences, data);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preferences, dynamicCode, dynamicIsDay]);

  const { t, lang } = useTranslation();

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    if (data) {
      syncWidgetWithData(data, preferences.widgetConfig, lang);
    }
  }, [data, preferences.widgetConfig, lang]);

  return (
    <div
      className={`min-h-screen min-h-[100dvh] app-theme-root font-${preferences.font} surface-${preferences.surfaceStyle} flex justify-center transition-colors duration-300`}
    >
      <div className="w-full max-w-lg bg-transparent flex flex-col min-h-screen min-h-[100dvh] relative">
        <TopBar
          onOpenSearch={() => setIsSearchOpen(true)}
          updatedAt={data?.updatedAt}
          isFetching={isFetching}
          onRefresh={() => {
            refetch();
            window.dispatchEvent(new CustomEvent('alpiof:check-update'));
          }}
        />

        <UpdateNotificationBanner />

        <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
        <AirQualityModal
          isOpen={isAirQualityOpen}
          onClose={() => setIsAirQualityOpen(false)}
          airQuality={data?.airQuality || null}
        />
        <SettingsDrawer weatherData={data} />

        {isLoading && (
          <div className="flex-1 flex flex-col items-center justify-center py-24 gap-3 text-slate-400">
            <Loader2 className="w-7 h-7 animate-spin text-sky-400" />
            <span className="text-xs">
              {formatTemplate(t.common.loadingModels, { model: selectedModel })}
            </span>
          </div>
        )}

        {isError && (
          <div className="p-6 m-4 bg-red-950/40 border border-red-900/60 rounded-2xl text-center space-y-3">
            <AlertTriangle className="w-8 h-8 text-red-400 mx-auto" />
            <div className="text-sm font-semibold text-red-200">
              {t.common.weatherLoadError}
            </div>
            <div className="text-xs text-red-300">
              {(error as Error)?.message || t.common.connectionError}
            </div>
            <button
              onClick={() => refetch()}
              className="px-4 py-2 bg-red-900/60 hover:bg-red-800 text-xs font-semibold text-white rounded-xl transition-colors"
              type="button"
            >
              {t.common.retry}
            </button>
          </div>
        )}

        {/* New editorial hierarchy: Hero -> 7 Days -> Active View -> Hairline Details -> Almanac -> Radar Preview */}
        {data && currentDay && (
          <main className="flex-1 pb-28">
            <MinutelyCastAlert slots={data.minutely15} />

            <HeroSummary data={data} selectedDayIndex={selectedDayIndex} />

            <DaySelector days={data.daily} />

            <section id={VIEW_SECTION_ID}>
              {viewMode === 'hourly' && (
                <>
                  {preferences.showHourScrubber && (
                    <HourScrubber
                      hourly={currentDay.hourly}
                      minHour={selectedDayIndex === 0 && onlyFromNow ? currentLocalHour : 0}
                      defaultHour={selectedDayIndex === 0 ? currentLocalHour : 12}
                    />
                  )}
                  <HourlyVerticalList
                    hourly={currentDay.hourly}
                    isToday={selectedDayIndex === 0}
                    currentHourNum={currentLocalHour}
                    onlyFromNow={onlyFromNow}
                    onToggleOnlyFromNow={() =>
                      setOnlyFromNowOverride({
                        dayIndex: selectedDayIndex,
                        prefValue: preferences.defaultFilterFromNow,
                        value: !onlyFromNow,
                      })
                    }
                  />
                </>
              )}

              {viewMode === 'chart' && (
                <HourlyChart
                  hourly={currentDay.hourly}
                  isToday={selectedDayIndex === 0}
                  currentHourNum={currentLocalHour}
                />
              )}

              {viewMode === 'radar' && (
                <div className="py-2 animate-fade-in">
                  <RadarSection location={selectedLocation} isPreview={false} />
                </div>
              )}
            </section>

            {/* Unified hairline metrics grid below forecast */}
            <div className="px-4 mt-5">
              <HeroBentoGrid
                data={data}
                selectedDayIndex={selectedDayIndex}
                onOpenAirQuality={() => setIsAirQualityOpen(true)}
              />
            </div>

            {preferences.showHistoricalAlmanac && (
              <HistoricalComparisonCard
                latitude={selectedLocation.latitude}
                longitude={selectedLocation.longitude}
                selectedDate={currentDay.date}
                currentTempMax={currentDay.tempMax}
              />
            )}

            {preferences.showBottomRadarPreview && viewMode !== 'radar' && (
              <div className="mt-5 border-t border-slate-800/60 pt-2">
                <RadarSection
                  location={selectedLocation}
                  isPreview={true}
                  onExpand={() => {
                    setViewMode('radar');
                    scrollToViewSection();
                  }}
                />
              </div>
            )}
          </main>
        )}

        <BottomNavDock />
      </div>
    </div>
  );
}
