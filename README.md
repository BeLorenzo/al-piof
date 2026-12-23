<div align="center">

# Al piöf

**Ad-free multi-model weather app for Android and Web (PWA), combining MeteoSwiss ICON-CH2, ECMWF, and DWD ICON with a native vector home screen widget.**

[![Build & Release APK](https://github.com/BeLorenzo/al-piof/actions/workflows/build-apk.yml/badge.svg)](https://github.com/BeLorenzo/al-piof/actions/workflows/build-apk.yml)
[![Latest Release](https://img.shields.io/github/v/release/BeLorenzo/al-piof?color=38BDF8)](https://github.com/BeLorenzo/al-piof/releases/latest)
[![Capacitor](https://img.shields.io/badge/Capacitor-6.2-119EFF?logo=capacitor&logoColor=white)](https://capacitorjs.com)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![License: MIT](https://img.shields.io/github/license/BeLorenzo/al-piof)](LICENSE)

[Web App](https://al-piof.vercel.app) · [Download APK](https://github.com/BeLorenzo/al-piof/releases/latest) · [Screenshots](#screenshots) · [Features](#features) · [Tech Stack](#tech-stack) · [Getting Started](#getting-started)

</div>

---

*Al piöf* ("It's raining" in Lombard) delivers high-resolution forecasts with no ads, no tracking, no accounts, and no paid API keys. It runs natively on Android via Capacitor (with a standalone resizable home screen widget) and as a mobile-first PWA hosted on **[al-piof.vercel.app](https://al-piof.vercel.app)** (installable on iOS via Safari *Add to Home Screen*).

## Download & Web App

- **Android APK:** Grab the latest signed release from **[GitHub Releases](https://github.com/BeLorenzo/al-piof/releases/latest)**.
- **Web / iOS (PWA):** Open **[al-piof.vercel.app](https://al-piof.vercel.app)** and add it to your home screen.

> **Upgrade Note (`v1.0.x` → `v2.0.0`):** Starting with `v2.0.0`, APKs are signed with a dedicated release keystore instead of the debug key. If you installed a `v1.0.x` build, uninstall it once before installing `v2.0.0` — subsequent updates install seamlessly in place.

## Screenshots

<table align="center">
  <tr>
    <td align="center"><img src="docs/images/preview_main.png" width="200" alt="Dashboard" /></td>
    <td align="center"><img src="docs/images/preview_chart.png" width="200" alt="Chart and Details" /></td>
    <td align="center"><img src="docs/images/preview_style.png" width="200" alt="Themes and Style" /></td>
    <td align="center"><img src="docs/images/preview_widget.png" width="200" alt="Android Widget" /></td>
  </tr>
  <tr>
    <td align="center"><b>Dashboard</b></td>
    <td align="center"><b>Chart &amp; Details</b></td>
    <td align="center"><b>Themes &amp; Style</b></td>
    <td align="center"><b>Android Widget</b></td>
  </tr>
</table>

## Features

### Multi-Model Consensus & Forecasting
- **Selectable Weather Models:** Switch between *Blend* (auto), **MeteoSwiss ICON-CH2** (1–2 km alpine resolution), **ECMWF IFS025**, and **DWD ICON-D2**.
- **2-of-3 Consensus Engine:** Reconciles hourly, daily, and current WMO codes against actual precipitation amounts and majority model agreement so trace rainfall (`0.1 mm`) does not mark an entire dry day as rainy.
- **Confidence Scoring & Spread:** Expandable unified confidence pill showing agreement scores, temperature spread (`Δ°C`), precipitation concordance, and lead-time horizon decay across 7 days.
- **Location-Aware Timezones & Astronomy:** Uses Open-Meteo `utc_offset_seconds` and real sunrise/sunset times for day/night icons, current-hour highlighting, and 15-minute nowcast windows anywhere in the world.

### Physiological Feels-Like & Interpolation
- **Minute-Level Interpolation:** Smoothly interpolates current temperature, apparent temperature, humidity, and wind between hourly slots on a 30-second client tick with zero extra network calls.
- **European Apparent Temperature:** Computes Wind Chill (`T ≤ 10°C`), Humidex (`T ≥ 26°C`, `RH ≥ 40%`), and temperate solar/wind comfort adjustments.
- **Dew Point, UV & Moon Phase:** Magnus-Tetens dew point with comfort labels, WHO UV scale (`/11`), barometric pressure trend, and lunar illumination/rise/set via `suncalc`.

### Native Android Widget (`4×1` & `4×2`)
- **Responsive Dual Layouts:** Dedicated compact `4×1` layout (`widget_weather_compact.xml`) shows the current condition, up to 4 dynamic metric chips on a single row, and the next 4 hours with zero vertical clipping; resizing vertically to `4×2+` switches to the expanded layout (`widget_weather.xml`) with up to 6 chips on 2 rows and a 5-day forecast.
- **Native Vector Icons & Quiet Luxury Themes:** 9 Lucide-style `VectorDrawable` XML weather icons (replacing system emojis), 6 themes (*Obsidian*, smoky *Frosted Glass*, *Slate Dark*, *OLED Black*, *Light Minimal*, and *Rose Quartz*), hairline dividers, and signal-only chip coloring (color appears only when rain, wind, AQI, or UV cross meaningful thresholds).
- **Standalone Background Sync:** Refreshes every 30 minutes via `WorkManager` (`WeatherWidgetWorker`), handles GPS drift (`>500 m`), debounces manual tap refreshes, mirrors physiological feels-like and WMO reconciliation in Java (`WmoMapper`), and syncs directly with the selected app language.

### 7-Language Live Localization
- Full runtime translation switcher covering **English**, **Italian**, **French**, **Spanish**, **German**, **Russian**, and **Japanese** — dynamically updates UI copy, WMO weather descriptions, AQI/UV/dew comfort labels, lunar phases, daily summaries, `date-fns` dates, geocoding responses, `document.documentElement.lang`, and the native Android widget.

### Air Quality, Radar & 5-Year Almanac
- **Copernicus CAMS Air Quality:** Real-time and hourly **EAQI**, PM10, PM2.5, NO₂, O₃, and 6 pollen species with seasonal dormancy notes.
- **Interactive Weather Radar:** Sandboxed Windy embed supporting rain forecast, live radar, temperature, wind, and cloud layers with a hairline layer selector and intensity legend.
- **5-Year Historical Almanac:** Hairline strip comparing the selected day against the same date over the previous five years (with weather icons, leap-year fallback, and anomaly delta against the active forecast).

### Quiet Luxury Obsidian UI & PWA
- **Two-Level Personalization:** 5 curated 1-tap collections (*Obsidian*, *Swiss Editorial*, *Atmospheric*, *Pure OLED*, *Rose Quartz*) plus an expandable advanced accordion for custom background/accent color pickers, 5 on-demand fonts, 3 card finishes, and an *Essential / Full* layout density switch.
- **Web App / iOS Support:** Web app manifest, SVG favicon, Apple touch icon, `100dvh` safe-area layout, smooth pill toggles, fixed-height settings sheet, and accessible modals with `Escape` and backdrop dismissal.
- **Android In-App Update Checker:** Native-only semver check against GitHub Releases (with raw `package.json` fallback) presenting release notes and a host-whitelisted APK download link.

## Tech Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 18, TypeScript 5.7 (`strict: true`), Vite 6, Tailwind CSS 3 |
| Data & State | TanStack Query 5, Zustand 5 (`persist`), `date-fns`, `suncalc`, `lucide-react` |
| Mobile Runtime | Ionic Capacitor 6 (`@capacitor/core`, `@capacitor/android`, `@capacitor/geolocation`) |
| Native Android | Java `AppWidgetProvider`, `RemoteViews`, `VectorDrawable`, `WorkManager`, `CapacitorPlugin` bridge |
| Quality & CI | ESLint (flat config), Vitest (30 unit tests), GitHub Actions, Vercel |

## Project Structure

```text
src/
├── api/                         # Timeout HTTP client, Open-Meteo, CAMS, Archive & Geocoding
├── components/
│   ├── forecast/                # Day selector, scrubber, hourly list/accordion, SVG chart, comparisons
│   ├── hero/                    # Hero summary, hairline details grid, air quality modal, 15-min nowcast
│   ├── layout/                  # Top bar, bottom dock, update notification modal
│   ├── radar/                   # Windy embed section
│   ├── search/                  # Debounced cancellable location search modal
│   └── settings/                # Collections/advanced theme, language/data, layout, widget & live preview
├── hooks/                       # useWeatherData, useGeolocation, useForegroundSync, useEscapeKey
├── i18n/                        # Typed dictionaries (it, en, fr, es, de, ru, ja) & useTranslation hook
├── store/                       # Persisted Zustand store with safe defaults & migration
├── types/                       # api.types.ts, preferences.types.ts, weather.types.ts
└── utils/
    ├── normalizers/             # Pure hourly, daily, current, AQI & location clock normalizers
    ├── __tests__/               # Vitest unit tests (i18n, consensus, thermodynamics, normalizer, etc.)
    ├── astronomy.ts             # SunCalc lunar phase details
    ├── aqiScale.ts              # EAQI scale mapping
    ├── daySummary.ts            # Localized smart daily summary generator
    ├── fontLoader.ts            # On-demand optional Google Fonts loader
    ├── formatters.ts            # Fixed-decimal temperature & wind unit formatters
    ├── modelComparison.ts       # Spread, concordance & reliability scoring
    ├── scrollUtils.ts           # Smooth scroll helper across view tabs
    ├── themePalettes.ts         # Palette definitions (incl. Obsidian)
    ├── themeUtils.ts            # Runtime CSS variable theme engine
    ├── thermodynamics.ts        # Dew point, Wind Chill, Humidex, UV, circular wind mean
    ├── updateChecker.ts         # GitHub Releases semver checker
    ├── weatherConsensus.ts      # Multi-model 2-of-3 WMO reconciliation
    ├── widgetBridge.ts          # TypeScript bridge + host-whitelisted external URL opener
    ├── windUtils.ts             # Compass bearing helpers
    └── wmoCodes.ts              # Localized WMO labels, short labels & icons
android/app/src/main/
├── java/it/alpiof/app/
│   ├── MainActivity.java            # Capacitor BridgeActivity + WorkManager init
│   ├── WidgetBridgePlugin.java      # Web-to-Android widget sync & validated external URL opener
│   ├── WeatherWidgetProvider.java   # Responsive 4×1/4×2 RemoteViews, themes & debounced refresh
│   ├── WeatherWidgetUpdater.java    # Background HTTP weather/AQI/GPS updater
│   ├── WeatherWidgetWorker.java     # Periodic 30-min WorkManager scheduler
│   ├── WidgetHttpClient.java        # HttpURLConnection GET helper
│   └── WmoMapper.java               # Localized WMO labels, vector icon mapping & feels-like math
└── res/
    ├── drawable/                    # 9 native VectorDrawable weather icons + theme/chip backgrounds
    ├── layout/                      # widget_weather_compact.xml (4×1) & widget_weather.xml (4×2+)
    └── xml/                         # weather_widget_info.xml
public/                              # PWA manifest, SVG favicon, Apple touch & app icons
```

## Getting Started

### Prerequisites
- **Node.js 20+**
- **Java JDK 21+** & **Android SDK** (only required for native Android builds)

### Local Web Development
```bash
git clone https://github.com/BeLorenzo/al-piof.git
cd al-piof
npm ci
npm run dev
```

### Quality Checks
```bash
npm run lint
npm test
npm run build
```

### Local Android Debug Build
```bash
npm run build
npx cap sync android
cd android
./gradlew assembleDebug
adb install -r app/build/outputs/apk/debug/app-debug.apk
```

## Release Build & CI/CD

### Local Release Signing
No keystores or passwords are committed to this repository. To sign release builds locally, create a gitignored `android/key.properties`:

```properties
storePassword=your-store-password
keyPassword=your-key-password
keyAlias=alpiof
storeFile=upload-keystore.jks
```

Place the keystore at `android/app/upload-keystore.jks` and run `./gradlew assembleRelease` inside `android/`. When `android/key.properties` is absent, Gradle falls back to debug signing so contributors can build locally without secrets.

### GitHub Actions Workflow
[`.github/workflows/build-apk.yml`](.github/workflows/build-apk.yml):
1. Runs `npm run lint`, `npm test`, and `npm run build` as quality gates.
2. Syncs Capacitor (`npx cap sync android`) and configures release signing from repository secrets (`ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`). Tag builds (`v*`) fail fast if signing secrets are missing.
3. Compiles and uploads `app-release.apk` as a workflow artifact.
4. Publishes a **GitHub Release** with a versioned APK (`al-piof-vX.Y.Z.apk`) and extracted Git tag notes on any `v*` tag push.

## Deploy on Vercel (Web / iOS)

Import the repository on [Vercel](https://vercel.com) with the **Vite** preset (`npm run build`, output directory `dist`). [`vercel.json`](vercel.json) configures SPA routing and HTTP security headers (including CSP).

## Data Attribution & License

- Weather, air quality, historical archive, and geocoding data provided by [Open-Meteo](https://open-meteo.com) (CC BY 4.0) and Copernicus CAMS.
- Additional street/neighborhood search via [OpenStreetMap Nominatim](https://nominatim.org) and reverse geocoding via [BigDataCloud](https://www.bigdatacloud.com).
- Radar map embeds provided by [Windy](https://www.windy.com).

Released under the [MIT License](LICENSE).
