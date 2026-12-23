package it.alpiof.app;

import android.Manifest;
import android.content.Context;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.location.Location;
import android.location.LocationManager;
import android.net.Uri;
import android.util.Log;
import androidx.core.content.ContextCompat;
import org.json.JSONArray;
import org.json.JSONObject;

import java.text.SimpleDateFormat;
import java.util.Arrays;
import java.util.Date;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;

public class WeatherWidgetUpdater {

    private static final String TAG = "WeatherWidgetUpdater";
    private static final double DEFAULT_LAT = 45.4642;
    private static final double DEFAULT_LON = 9.1900;
    private static final String DEFAULT_MODEL = "best_match";
    private static final Set<String> VALID_MODELS = new HashSet<>(Arrays.asList(
        "best_match",
        "meteoswiss_icon_ch2",
        "ecmwf_ifs025",
        "icon_d2"
    ));

    private static double parseValidCoord(String raw, double min, double max, double fallback) {
        if (raw == null) return fallback;
        try {
            double val = Double.parseDouble(raw);
            if (!Double.isNaN(val) && !Double.isInfinite(val) && val >= min && val <= max) {
                return val;
            }
        } catch (NumberFormatException ignored) {}
        return fallback;
    }

    private static String sanitizeModel(String rawModel) {
        return (rawModel != null && VALID_MODELS.contains(rawModel)) ? rawModel : DEFAULT_MODEL;
    }

    public static synchronized boolean fetchAndUpdateSync(Context context) {
        SharedPreferences prefs = context.getSharedPreferences(
            WeatherWidgetProvider.PREFS_NAME,
            Context.MODE_PRIVATE
        );

        double latVal = parseValidCoord(prefs.getString("lat", null), -90.0, 90.0, DEFAULT_LAT);
        double lonVal = parseValidCoord(prefs.getString("lon", null), -180.0, 180.0, DEFAULT_LON);
        String lat = String.format(Locale.US, "%.4f", latVal);
        String lon = String.format(Locale.US, "%.4f", lonVal);
        String model = sanitizeModel(prefs.getString("model", DEFAULT_MODEL));
        String lang = WmoMapper.sanitizeLang(prefs.getString("lang", null));
        Locale appLocale = WmoMapper.getJavaLocale(lang);
        boolean isCurrentLocation = prefs.getBoolean("isCurrentLocation", false);
        String cityName = prefs.getString("city", "Milano");

        // 1. Se modalità GPS attiva, controlla se c'è una fix recente di posizione
        if (isCurrentLocation) {
            Location bestLoc = resolveLastKnownLocation(context);
            if (bestLoc != null) {
                double newLat = bestLoc.getLatitude();
                double newLon = bestLoc.getLongitude();
                float[] dist = new float[1];
                Location.distanceBetween(latVal, lonVal, newLat, newLon, dist);

                if (dist[0] > 500) {
                    lat = String.format(Locale.US, "%.4f", newLat);
                    lon = String.format(Locale.US, "%.4f", newLon);
                    String reverseCity = reverseGeocode(newLat, newLon, lang);
                    if (reverseCity != null && !reverseCity.trim().isEmpty()) {
                        cityName = reverseCity;
                    }
                }
            }
        }

        // 2. Fetch Forecast & AQI da Open-Meteo
        String forecastUrl = Uri.parse("https://api.open-meteo.com/v1/forecast")
            .buildUpon()
            .appendQueryParameter("latitude", lat)
            .appendQueryParameter("longitude", lon)
            .appendQueryParameter("models", model)
            .appendQueryParameter("timezone", "auto")
            .appendQueryParameter("forecast_days", "7")
            .appendQueryParameter("current", "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m")
            .appendQueryParameter("hourly", "temperature_2m,weather_code,precipitation_probability,precipitation,cloud_cover")
            .appendQueryParameter("daily", "weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,sunrise,sunset,precipitation_sum,precipitation_probability_max,uv_index_max")
            .build()
            .toString();

        String aqiUrl = Uri.parse("https://air-quality-api.open-meteo.com/v1/air-quality")
            .buildUpon()
            .appendQueryParameter("latitude", lat)
            .appendQueryParameter("longitude", lon)
            .appendQueryParameter("timezone", "auto")
            .appendQueryParameter("forecast_days", "1")
            .appendQueryParameter("current", "european_aqi")
            .build()
            .toString();

        String forecastJsonStr = WidgetHttpClient.get(forecastUrl, 10000);
        if (forecastJsonStr == null) {
            Log.w(TAG, "Forecast fetch failed, keeping previous widget state");
            return false;
        }

        String aqiJsonStr = WidgetHttpClient.get(aqiUrl, 8000);

        try {
            JSONObject forecastObj = new JSONObject(forecastJsonStr);
            JSONObject current = forecastObj.optJSONObject("current");
            JSONObject daily = forecastObj.optJSONObject("daily");
            JSONObject hourly = forecastObj.optJSONObject("hourly");

            if (current == null || daily == null) {
                return false;
            }

            SharedPreferences.Editor editor = prefs.edit();
            editor.putString("lat", lat);
            editor.putString("lon", lon);
            editor.putString("city", cityName);

            double curTemp = current.optDouble("temperature_2m", 15.0);
            double curCloudCover = current.optDouble("cloud_cover", 0.0);
            double curPrecip = current.optDouble("precipitation", 0.0);
            double curHumidity = current.optDouble("relative_humidity_2m", 60.0);
            double curWindSpeed = current.optDouble("wind_speed_10m", 0.0);
            boolean isDay = current.optInt("is_day", 1) == 1;
            int weatherCode = WmoMapper.reconcileHourlyOrCurrentCode(
                current.optInt("weather_code", 0),
                curPrecip * 4.0,
                curCloudCover
            );
            double apparentTemp = WmoMapper.calculatePhysiologicalApparentTemp(
                curTemp, curHumidity, curWindSpeed, curCloudCover, isDay
            );

            JSONArray tMaxArr = daily.optJSONArray("temperature_2m_max");
            JSONArray tMinArr = daily.optJSONArray("temperature_2m_min");
            long maxTemp = tMaxArr != null && tMaxArr.length() > 0 ? Math.round(tMaxArr.optDouble(0, curTemp)) : Math.round(curTemp);
            long minTemp = tMinArr != null && tMinArr.length() > 0 ? Math.round(tMinArr.optDouble(0, curTemp)) : Math.round(curTemp);

            JSONArray rainProbArr = daily.optJSONArray("precipitation_probability_max");
            JSONArray rainSumArr = daily.optJSONArray("precipitation_sum");
            int rainProb = rainProbArr != null && rainProbArr.length() > 0 ? rainProbArr.optInt(0, 0) : 0;
            double rainSum = rainSumArr != null && rainSumArr.length() > 0 ? rainSumArr.optDouble(0, 0.0) : 0.0;
            JSONArray uvArr = daily.optJSONArray("uv_index_max");
            long uv = uvArr != null && uvArr.length() > 0 ? Math.round(uvArr.optDouble(0, 0.0)) : 0;

            String updateTime = new SimpleDateFormat("HH:mm", appLocale).format(new Date());
            double roundedTemp = Math.round(curTemp * 10.0) / 10.0;
            int aqiNumeric = parseAqiValue(aqiJsonStr);
            editor.putString("temp", String.format(Locale.US, "%.1f°", roundedTemp));
            editor.putString("desc", WmoMapper.getLabelForWmoCode(weatherCode, isDay, lang));
            editor.putString("iconEmoji", WmoMapper.getEmojiForWmoCode(weatherCode, isDay));
            editor.putInt("iconCode", weatherCode);
            editor.putBoolean("iconIsDay", isDay);
            editor.putString(
                "subtext",
                WmoMapper.getMaxLabel(lang) + " " + maxTemp + "° "
                    + WmoMapper.getMinLabel(lang) + " " + minTemp + "° · "
                    + WmoMapper.getFeelsLikeLabel(lang) + " " + Math.round(apparentTemp) + "°"
            );
            editor.putString("updateTime", updateTime);
            editor.putString("rain", rainProb + "% · " + (Math.round(rainSum * 10.0) / 10.0) + "mm");
            editor.putInt("rainProb", rainProb);
            editor.putString("wind", Math.round(curWindSpeed) + " km/h");
            editor.putInt("windKmh", (int) Math.round(curWindSpeed));
            editor.putString("aqi", aqiNumeric >= 0 ? "AQI " + aqiNumeric : "AQI --");
            editor.putInt("aqiVal", aqiNumeric);
            editor.putString("uv", "UV " + uv);
            editor.putInt("uvVal", (int) uv);
            editor.putString("pressure", Math.round(current.optDouble("surface_pressure", 1013.0)) + " hPa");
            editor.putString("humidity", Math.round(curHumidity) + "%");

            writeHourlyStrip(editor, current, hourly, daily);
            writeDailyRows(editor, daily, lang, appLocale);
            editor.apply();

            WeatherWidgetProvider.updateAllWidgets(context);
            Log.d(TAG, "Widget data refreshed successfully for " + cityName + " at " + updateTime);
            return true;
        } catch (Exception e) {
            Log.e(TAG, "Failed to parse weather JSON", e);
            return false;
        }
    }

    private static Location resolveLastKnownLocation(Context context) {
        boolean hasFine = ContextCompat.checkSelfPermission(context, Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED;
        boolean hasCoarse = ContextCompat.checkSelfPermission(context, Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED;
        if (!hasFine && !hasCoarse) return null;

        LocationManager lm = (LocationManager) context.getSystemService(Context.LOCATION_SERVICE);
        if (lm == null) return null;

        Location bestLoc = null;
        List<String> providers = lm.getProviders(true);
        for (String provider : providers) {
            try {
                Location loc = lm.getLastKnownLocation(provider);
                if (loc != null && (bestLoc == null || loc.getTime() > bestLoc.getTime())) {
                    bestLoc = loc;
                }
            } catch (SecurityException ignored) {}
        }
        return bestLoc;
    }

    private static int parseAqiValue(String aqiJsonStr) {
        if (aqiJsonStr == null) return -1;
        try {
            JSONObject aqiCurrent = new JSONObject(aqiJsonStr).optJSONObject("current");
            if (aqiCurrent != null && aqiCurrent.has("european_aqi")) {
                return aqiCurrent.optInt("european_aqi", -1);
            }
        } catch (Exception ignored) {}
        return -1;
    }

    private static void writeHourlyStrip(
        SharedPreferences.Editor editor,
        JSONObject current,
        JSONObject hourly,
        JSONObject daily
    ) {
        if (hourly == null) return;
        JSONArray hourlyTimes = hourly.optJSONArray("time");
        JSONArray hourlyTemps = hourly.optJSONArray("temperature_2m");
        JSONArray hourlyCodes = hourly.optJSONArray("weather_code");
        if (hourlyTimes == null || hourlyTemps == null || hourlyCodes == null) return;

        JSONArray hourlyPrecips = hourly.optJSONArray("precipitation");
        JSONArray hourlyClouds = hourly.optJSONArray("cloud_cover");
        JSONArray dailyTimes = daily.optJSONArray("time");
        JSONArray dailySunrises = daily.optJSONArray("sunrise");
        JSONArray dailySunsets = daily.optJSONArray("sunset");

        String currentTimeIso = current.optString("time", "");
        String nowHourPrefix = currentTimeIso.length() >= 13
            ? currentTimeIso.substring(0, 13)
            : new SimpleDateFormat("yyyy-MM-dd'T'HH:00", Locale.US).format(new Date()).substring(0, 13);

        int curHourIdx = -1;
        for (int i = 0; i < hourlyTimes.length(); i++) {
            if (hourlyTimes.optString(i, "").startsWith(nowHourPrefix)) {
                curHourIdx = i;
                break;
            }
        }

        int startIdx = curHourIdx >= 0 ? curHourIdx + 1 : 12;
        for (int i = 1; i <= 4; i++) {
            int idx = startIdx + i - 1;
            if (idx < hourlyTimes.length()) {
                String timeIso = hourlyTimes.optString(idx, "");
                double hTemp = hourlyTemps.optDouble(idx, 16.0);
                double hPrecip = hourlyPrecips != null ? hourlyPrecips.optDouble(idx, 0.0) : 0.0;
                double hCloud = hourlyClouds != null ? hourlyClouds.optDouble(idx, 0.0) : 0.0;
                int hCode = WmoMapper.reconcileHourlyOrCurrentCode(hourlyCodes.optInt(idx, 0), hPrecip, hCloud);

                String hTimeFormatted = timeIso.length() >= 16
                    ? timeIso.substring(11, 16)
                    : String.format(Locale.US, "%02d:00", (12 + i) % 24);
                int hHourNum = 12;
                try {
                    hHourNum = Integer.parseInt(hTimeFormatted.substring(0, 2));
                } catch (Exception ignored) {}

                boolean hIsDay = WmoMapper.isIsoDaytime(timeIso, dailySunrises, dailySunsets, dailyTimes, hHourNum);
                editor.putString("h" + i + "_time", hTimeFormatted);
                editor.putString("h" + i + "_icon", WmoMapper.getEmojiForWmoCode(hCode, hIsDay));
                editor.putInt("h" + i + "_code", hCode);
                editor.putBoolean("h" + i + "_isDay", hIsDay);
                editor.putString("h" + i + "_temp", Math.round(hTemp) + "°");
            }
        }
    }

    private static void writeDailyRows(SharedPreferences.Editor editor, JSONObject daily, String lang, Locale appLocale) {
        JSONArray dailyTimes = daily.optJSONArray("time");
        JSONArray dailyCodes = daily.optJSONArray("weather_code");
        JSONArray dailyRainProb = daily.optJSONArray("precipitation_probability_max");
        JSONArray dailyRainSum = daily.optJSONArray("precipitation_sum");
        JSONArray dailyTMax = daily.optJSONArray("temperature_2m_max");
        JSONArray dailyTMin = daily.optJSONArray("temperature_2m_min");
        if (dailyTimes == null || dailyCodes == null || dailyTMax == null || dailyTMin == null) return;

        SimpleDateFormat parseDateFmt = new SimpleDateFormat("yyyy-MM-dd", Locale.US);
        SimpleDateFormat outDateFmt = new SimpleDateFormat("EEE d", appLocale);

        for (int i = 1; i <= 5; i++) {
            if (i < dailyTimes.length()) {
                String dateIso = dailyTimes.optString(i, "");
                String dayLabel = WmoMapper.getDayFallbackLabel(lang, i);
                try {
                    Date parsed = parseDateFmt.parse(dateIso);
                    if (parsed != null) {
                        String formatted = outDateFmt.format(parsed);
                        dayLabel = formatted.substring(0, 1).toUpperCase(appLocale) + formatted.substring(1);
                    }
                } catch (Exception ignored) {}

                int rawDCode = dailyCodes.optInt(i, 0);
                double dPrecipSum = dailyRainSum != null && i < dailyRainSum.length() ? dailyRainSum.optDouble(i, 0.0) : 0.0;
                int dCode = (WmoMapper.isPrecipCode(rawDCode) && dPrecipSum < 1.0) ? 2 : rawDCode;
                int dRainProb = dailyRainProb != null && i < dailyRainProb.length() ? dailyRainProb.optInt(i, 0) : 0;

                String dLabel = WmoMapper.getLabelForWmoCode(dCode, true, lang);
                editor.putString("d" + i + "_day", dayLabel);
                editor.putString("d" + i + "_label", dLabel);
                editor.putInt("d" + i + "_code", dCode);
                editor.putString("d" + i + "_desc", WmoMapper.getEmojiForWmoCode(dCode, true) + " " + dLabel);
                editor.putString("d" + i + "_rain", dRainProb >= 15 ? dRainProb + "%" : "");
                editor.putString("d" + i + "_temp", Math.round(dailyTMax.optDouble(i, 15.0)) + "° / " + Math.round(dailyTMin.optDouble(i, 10.0)) + "°");
            }
        }
    }

    private static String reverseGeocode(double lat, double lon, String lang) {
        try {
            String urlStr = Uri.parse("https://api.bigdatacloud.net/data/reverse-geocode-client")
                .buildUpon()
                .appendQueryParameter("latitude", String.format(Locale.US, "%.4f", lat))
                .appendQueryParameter("longitude", String.format(Locale.US, "%.4f", lon))
                .appendQueryParameter("localityLanguage", WmoMapper.sanitizeLang(lang))
                .build()
                .toString();
            String jsonStr = WidgetHttpClient.get(urlStr, 5000);
            if (jsonStr != null) {
                JSONObject obj = new JSONObject(jsonStr);
                String locality = obj.optString("locality", "");
                if (locality.isEmpty()) locality = obj.optString("city", "");
                if (locality.isEmpty()) locality = obj.optString("principalSubdivision", "");
                if (!locality.isEmpty()) {
                    if (locality.contains("(")) {
                        locality = locality.split("\\(")[0].trim();
                    }
                    if (locality.length() > 22) {
                        locality = locality.substring(0, 21) + "…";
                    }
                    return locality;
                }
            }
        } catch (Exception e) {
            Log.w(TAG, "Reverse geocode failed: " + e.getMessage());
        }
        return null;
    }
}
