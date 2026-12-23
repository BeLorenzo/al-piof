package it.alpiof.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.view.View;
import android.widget.RemoteViews;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class WeatherWidgetProvider extends AppWidgetProvider {

    public static final String PREFS_NAME = "alpiof_widget_prefs";
    public static final String ACTION_REFRESH_WIDGET = "it.alpiof.app.ACTION_REFRESH_WIDGET";
    private static final long MIN_MANUAL_REFRESH_INTERVAL_MS = 5000L;
    private static final long MIN_AUTO_REFRESH_INTERVAL_MS = 3000L;
    private static final ExecutorService WIDGET_EXECUTOR = Executors.newSingleThreadExecutor();
    private static volatile long lastManualRefreshMs = 0L;
    private static volatile long lastAutoRefreshMs = 0L;

    private static final int[] HOURLY_TIME_IDS = { R.id.tv_h1_time, R.id.tv_h2_time, R.id.tv_h3_time, R.id.tv_h4_time };
    private static final int[] HOURLY_ICON_IDS = { R.id.iv_h1_icon, R.id.iv_h2_icon, R.id.iv_h3_icon, R.id.iv_h4_icon };
    private static final int[] HOURLY_TEMP_IDS = { R.id.tv_h1_temp, R.id.tv_h2_temp, R.id.tv_h3_temp, R.id.tv_h4_temp };
    private static final String[] HOURLY_DEFAULT_TIMES = { "13:00", "14:00", "15:00", "16:00" };

    private static final int[] DAILY_ROW_IDS = { R.id.row_day_1, R.id.row_day_2, R.id.row_day_3, R.id.row_day_4, R.id.row_day_5 };
    private static final int[] DAILY_DAY_IDS = { R.id.tv_d1_day, R.id.tv_d2_day, R.id.tv_d3_day, R.id.tv_d4_day, R.id.tv_d5_day };
    private static final int[] DAILY_ICON_IDS = { R.id.iv_d1_icon, R.id.iv_d2_icon, R.id.iv_d3_icon, R.id.iv_d4_icon, R.id.iv_d5_icon };
    private static final int[] DAILY_DESC_IDS = { R.id.tv_d1_desc, R.id.tv_d2_desc, R.id.tv_d3_desc, R.id.tv_d4_desc, R.id.tv_d5_desc };
    private static final int[] DAILY_RAIN_IDS = { R.id.tv_d1_rain, R.id.tv_d2_rain, R.id.tv_d3_rain, R.id.tv_d4_rain, R.id.tv_d5_rain };
    private static final int[] DAILY_TEMP_IDS = { R.id.tv_d1_temp, R.id.tv_d2_temp, R.id.tv_d3_temp, R.id.tv_d4_temp, R.id.tv_d5_temp };
    private static final String[] DAILY_DEFAULT_NAMES = { "Dom", "Lun", "Mar", "Mer", "Gio" };

    private static final String[] CHIP_SHOW_KEYS = { "showRain", "showWind", "showAqi", "showUv", "showPressure", "showHumidity" };
    private static final String[] CHIP_VALUE_KEYS = { "rain", "wind", "aqi", "uv", "pressure", "humidity" };
    private static final String[] CHIP_FALLBACKS = { "0% · 0mm", "-- km/h", "AQI --", "UV --", "-- hPa", "--%" };

    private static final int[] CHIP_SLOT_IDS = {
        R.id.chip_slot_1, R.id.chip_slot_2, R.id.chip_slot_3, R.id.chip_slot_4, R.id.chip_slot_5, R.id.chip_slot_6
    };
    private static final int[] CHIP_SLOT_TEXT_IDS = {
        R.id.tv_chip_1, R.id.tv_chip_2, R.id.tv_chip_3, R.id.tv_chip_4, R.id.tv_chip_5, R.id.tv_chip_6
    };

    private static final class ChipItem {
        final String text;
        final int color;
        ChipItem(String text, int color) {
            this.text = text;
            this.color = color;
        }
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        if (intent != null && ACTION_REFRESH_WIDGET.equals(intent.getAction())) {
            long now = System.currentTimeMillis();
            if (now - lastManualRefreshMs < MIN_MANUAL_REFRESH_INTERVAL_MS) {
                return;
            }
            lastManualRefreshMs = now;

            final Context appContext = context.getApplicationContext();
            final SharedPreferences prefs = appContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
            final String previousTime = prefs.getString("updateTime", "--:--");
            prefs.edit().putString("updateTime", "↻ ...").apply();
            updateAllWidgets(appContext);

            final PendingResult result = goAsync();
            WIDGET_EXECUTOR.execute(() -> {
                try {
                    boolean ok = WeatherWidgetUpdater.fetchAndUpdateSync(appContext);
                    if (!ok) {
                        String fallbackTime = "↻ ...".equals(previousTime) ? "--:--" : previousTime;
                        prefs.edit().putString("updateTime", fallbackTime).apply();
                        updateAllWidgets(appContext);
                    }
                } finally {
                    result.finish();
                }
            });
            return;
        }
        super.onReceive(context, intent);
    }

    private void triggerAutoRefresh(Context context) {
        long now = System.currentTimeMillis();
        if (now - lastAutoRefreshMs < MIN_AUTO_REFRESH_INTERVAL_MS) {
            return;
        }
        lastAutoRefreshMs = now;
        final Context appContext = context.getApplicationContext();
        final PendingResult result = goAsync();
        WIDGET_EXECUTOR.execute(() -> {
            try {
                WeatherWidgetUpdater.fetchAndUpdateSync(appContext);
            } finally {
                result.finish();
            }
        });
    }

    @Override
    public void onEnabled(Context context) {
        super.onEnabled(context);
        WeatherWidgetWorker.enqueuePeriodicWork(context);
        triggerAutoRefresh(context);
    }

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        WeatherWidgetWorker.enqueuePeriodicWork(context);
        for (int appWidgetId : appWidgetIds) {
            updateAppWidget(context, appWidgetManager, appWidgetId);
        }
        triggerAutoRefresh(context);
    }

    @Override
    public void onAppWidgetOptionsChanged(Context context, AppWidgetManager appWidgetManager, int appWidgetId, Bundle newOptions) {
        super.onAppWidgetOptionsChanged(context, appWidgetManager, appWidgetId, newOptions);
        updateAppWidget(context, appWidgetManager, appWidgetId);
    }

    public static void updateAllWidgets(Context context) {
        AppWidgetManager appWidgetManager = AppWidgetManager.getInstance(context);
        int[] appWidgetIds = appWidgetManager.getAppWidgetIds(
            new ComponentName(context, WeatherWidgetProvider.class)
        );
        if (appWidgetIds != null) {
            for (int id : appWidgetIds) {
                updateAppWidget(context, appWidgetManager, id);
            }
        }
    }

    private static String stripLeadingEmoji(String raw) {
        if (raw == null) return "";
        String trimmed = raw.trim();
        int spaceIdx = trimmed.indexOf(' ');
        if (spaceIdx > 0 && spaceIdx <= 4 && !Character.isLetterOrDigit(trimmed.codePointAt(0))) {
            return trimmed.substring(spaceIdx + 1).trim();
        }
        return trimmed;
    }

    public static void updateAppWidget(Context context, AppWidgetManager appWidgetManager, int appWidgetId) {
        SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        Bundle options = appWidgetManager.getAppWidgetOptions(appWidgetId);
        int minHeight = options != null ? options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 0) : 0;
        boolean isExpanded = minHeight >= 115;

        int layoutRes = isExpanded ? R.layout.widget_weather : R.layout.widget_weather_compact;
        RemoteViews views = new RemoteViews(context.getPackageName(), layoutRes);

        PendingIntent openAppIntent = PendingIntent.getActivity(
            context, 0, new Intent(context, MainActivity.class),
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
        views.setOnClickPendingIntent(R.id.widget_root, openAppIntent);

        Intent refreshIntent = new Intent(context, WeatherWidgetProvider.class);
        refreshIntent.setAction(ACTION_REFRESH_WIDGET);
        refreshIntent.putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, appWidgetId);
        PendingIntent refreshPendingIntent = PendingIntent.getBroadcast(
            context, appWidgetId, refreshIntent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
        views.setOnClickPendingIntent(R.id.tv_widget_temp, refreshPendingIntent);
        views.setOnClickPendingIntent(R.id.tv_widget_time, refreshPendingIntent);

        String theme = prefs.getString("theme", "glass");
        boolean isLight = "light".equals(theme);
        boolean isRose = "rose_milk".equals(theme);

        // 1. Header
        String desc = prefs.getString("desc", "Meteo");
        String subtext = prefs.getString("subtext", "").replace(" • ", " · ");
        views.setTextViewText(R.id.tv_widget_city, prefs.getString("city", "Milano"));
        views.setTextViewText(R.id.tv_widget_time, prefs.getString("updateTime", "--:--"));
        views.setTextViewText(R.id.tv_widget_temp, prefs.getString("temp", "--°"));
        views.setTextViewText(R.id.tv_widget_desc, desc + (subtext.isEmpty() ? "" : " · " + subtext));

        int mainIconRes = prefs.contains("iconCode")
            ? WmoMapper.getIconResForWmoCode(prefs.getInt("iconCode", 0), prefs.getBoolean("iconIsDay", true))
            : WmoMapper.getIconResFromEmoji(prefs.getString("iconEmoji", "☀️"));
        views.setImageViewResource(R.id.iv_widget_icon, mainIconRes);

        // 2. Dynamic Chip Slots (4 in 1 row for 4x1 compact; up to 6 in 2 rows for 4x2+)
        int defaultChipText = isLight ? 0xFF475569 : (isRose ? 0xFF9F1239 : 0xFF94A3B8);
        int chipBgRes = isLight ? R.drawable.widget_chip_light : (isRose ? R.drawable.widget_chip_rose : R.drawable.widget_chip_dark);
        int rainSignalColor = isLight ? 0xFF0284C7 : 0xFF38BDF8;
        int warnSignalColor = isLight ? 0xFFD97706 : 0xFFFBBF24;
        int orangeSignalColor = isLight ? 0xFFEA580C : 0xFFFB923C;
        int dangerSignalColor = isLight ? 0xFFDC2626 : 0xFFF87171;

        int rainProb = prefs.getInt("rainProb", 0);
        int windKmh = prefs.getInt("windKmh", 0);
        int aqiVal = prefs.getInt("aqiVal", -1);
        int uvVal = prefs.getInt("uvVal", 0);

        List<ChipItem> activeChips = new ArrayList<>();
        for (int i = 0; i < CHIP_SHOW_KEYS.length; i++) {
            boolean show = prefs.getBoolean(CHIP_SHOW_KEYS[i], true);
            String val = prefs.getString(CHIP_VALUE_KEYS[i], CHIP_FALLBACKS[i]);
            if (show && val != null && !val.isEmpty()) {
                String cleanVal = val.replace(" • ", " · ");
                int chipColor = defaultChipText;
                if (i == 0 && (rainProb >= 20 || (!cleanVal.startsWith("0% · 0") && !cleanVal.startsWith("0%")))) {
                    chipColor = rainSignalColor;
                } else if (i == 1 && windKmh >= 35) {
                    chipColor = warnSignalColor;
                } else if (i == 2 && aqiVal >= 40) {
                    chipColor = aqiVal >= 80 ? dangerSignalColor : (aqiVal >= 60 ? orangeSignalColor : warnSignalColor);
                } else if (i == 3 && uvVal >= 6) {
                    chipColor = uvVal >= 8 ? dangerSignalColor : warnSignalColor;
                }
                activeChips.add(new ChipItem(cleanVal, chipColor));
            }
        }

        int maxSlots = isExpanded ? 6 : 4;
        for (int s = 0; s < maxSlots; s++) {
            if (s < activeChips.size()) {
                ChipItem item = activeChips.get(s);
                views.setViewVisibility(CHIP_SLOT_IDS[s], View.VISIBLE);
                views.setInt(CHIP_SLOT_IDS[s], "setBackgroundResource", chipBgRes);
                views.setTextViewText(CHIP_SLOT_TEXT_IDS[s], item.text);
                views.setTextColor(CHIP_SLOT_TEXT_IDS[s], item.color);
            } else {
                views.setViewVisibility(CHIP_SLOT_IDS[s], View.GONE);
            }
        }

        boolean hasAnyChip = !activeChips.isEmpty();
        views.setViewVisibility(R.id.ll_widget_chips, hasAnyChip ? View.VISIBLE : View.GONE);
        views.setViewVisibility(R.id.ll_widget_chips_row1, hasAnyChip ? View.VISIBLE : View.GONE);
        if (isExpanded) {
            views.setViewVisibility(R.id.ll_widget_chips_row2, activeChips.size() > 4 ? View.VISIBLE : View.GONE);
        }

        // 3. 4-Hour Strip
        views.setViewVisibility(R.id.layout_hourly_strip, View.VISIBLE);
        for (int i = 0; i < 4; i++) {
            String keyPrefix = "h" + (i + 1) + "_";
            views.setTextViewText(HOURLY_TIME_IDS[i], prefs.getString(keyPrefix + "time", HOURLY_DEFAULT_TIMES[i]));
            views.setTextViewText(HOURLY_TEMP_IDS[i], prefs.getString(keyPrefix + "temp", "--°"));
            int hIconRes = prefs.contains(keyPrefix + "code")
                ? WmoMapper.getIconResForWmoCode(prefs.getInt(keyPrefix + "code", 0), prefs.getBoolean(keyPrefix + "isDay", true))
                : WmoMapper.getIconResFromEmoji(prefs.getString(keyPrefix + "icon", "☀️"));
            views.setImageViewResource(HOURLY_ICON_IDS[i], hIconRes);
        }

        // 4. Expanded 5-Day Section (only present in widget_weather.xml)
        if (isExpanded) {
            views.setViewVisibility(R.id.layout_daily_section, View.VISIBLE);
            for (int i = 0; i < 5; i++) {
                String keyPrefix = "d" + (i + 1) + "_";
                views.setViewVisibility(DAILY_ROW_IDS[i], View.VISIBLE);
                views.setTextViewText(DAILY_DAY_IDS[i], prefs.getString(keyPrefix + "day", DAILY_DEFAULT_NAMES[i]));

                String rawLabel = prefs.getString(keyPrefix + "label", null);
                String legacyDesc = prefs.getString(keyPrefix + "desc", "");
                String cleanLabel = (rawLabel != null && !rawLabel.isEmpty()) ? rawLabel : stripLeadingEmoji(legacyDesc);
                views.setTextViewText(DAILY_DESC_IDS[i], cleanLabel);

                int dIconRes = prefs.contains(keyPrefix + "code")
                    ? WmoMapper.getIconResForWmoCode(prefs.getInt(keyPrefix + "code", 0), true)
                    : WmoMapper.getIconResFromEmoji(legacyDesc);
                views.setImageViewResource(DAILY_ICON_IDS[i], dIconRes);

                String rawRain = prefs.getString(keyPrefix + "rain", "").replace("💧", "").trim();
                views.setTextViewText(DAILY_RAIN_IDS[i], rawRain);
                views.setTextColor(DAILY_RAIN_IDS[i], rainSignalColor);
                views.setTextViewText(DAILY_TEMP_IDS[i], prefs.getString(keyPrefix + "temp", "--° / --°"));
            }
        }

        // 5. Theme
        applyWidgetTheme(views, theme, isExpanded);
        appWidgetManager.updateAppWidget(appWidgetId, views);
    }

    private static void applyWidgetTheme(RemoteViews views, String theme, boolean isExpanded) {
        int bgDrawableRes = R.drawable.widget_bg_glass;
        int textColor = 0xFFF4F6FA;
        int subTextColor = 0xFF8B95A5;
        int dividerColor = 0x18FFFFFF;

        if ("obsidian".equals(theme)) {
            bgDrawableRes = R.drawable.widget_bg_obsidian;
            textColor = 0xFFF4F6FA;
            subTextColor = 0xFF8B95A5;
            dividerColor = 0x1AFFFFFF;
        } else if ("slate_dark".equals(theme)) {
            bgDrawableRes = R.drawable.widget_bg_dark;
            textColor = 0xFFF1F5F9;
            subTextColor = 0xFF94A3B8;
            dividerColor = 0x1AFFFFFF;
        } else if ("oled".equals(theme)) {
            bgDrawableRes = R.drawable.widget_bg_oled;
            textColor = 0xFFFFFFFF;
            subTextColor = 0xFFA1A1AA;
            dividerColor = 0x22FFFFFF;
        } else if ("rose_milk".equals(theme)) {
            bgDrawableRes = R.drawable.widget_bg_rose;
            textColor = 0xFF881337;
            subTextColor = 0xFF9F1239;
            dividerColor = 0x22E11D48;
        } else if ("light".equals(theme)) {
            bgDrawableRes = R.drawable.widget_bg_light;
            textColor = 0xFF0F172A;
            subTextColor = 0xFF64748B;
            dividerColor = 0x140F172A;
        } else {
            bgDrawableRes = R.drawable.widget_bg_glass;
            textColor = 0xFFF8FAFC;
            subTextColor = 0xFF94A3B8;
            dividerColor = 0x1CFFFFFF;
        }

        views.setInt(R.id.widget_root, "setBackgroundResource", bgDrawableRes);
        views.setTextColor(R.id.tv_widget_city, textColor);
        views.setTextColor(R.id.tv_widget_temp, textColor);
        views.setTextColor(R.id.tv_widget_desc, subTextColor);
        views.setTextColor(R.id.tv_widget_time, subTextColor);
        views.setInt(R.id.v_divider_hourly, "setBackgroundColor", dividerColor);

        for (int i = 0; i < 4; i++) {
            views.setTextColor(HOURLY_TIME_IDS[i], subTextColor);
            views.setTextColor(HOURLY_TEMP_IDS[i], textColor);
        }

        if (isExpanded) {
            views.setInt(R.id.v_divider_daily, "setBackgroundColor", dividerColor);
            for (int i = 0; i < 5; i++) {
                views.setTextColor(DAILY_DAY_IDS[i], textColor);
                views.setTextColor(DAILY_DESC_IDS[i], subTextColor);
                views.setTextColor(DAILY_TEMP_IDS[i], textColor);
            }
        }
    }
}
