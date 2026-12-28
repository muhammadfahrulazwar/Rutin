package id.rutin.app;

import android.app.*;
import android.appwidget.*;
import android.content.*;
import android.widget.*;
import java.time.LocalDate;
import org.json.*;

public class Widgets extends AppWidgetProvider {
    public static class Streak extends Widgets {}

    static PendingIntent open(Context c) {
        Intent intent = new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        return PendingIntent.getActivity(c, 0, intent, PendingIntent.FLAG_IMMUTABLE);
    }

    static void pin(Activity a, boolean streak) {
        AppWidgetManager manager = AppWidgetManager.getInstance(a);
        ComponentName name = new ComponentName(a, streak ? Streak.class : Widgets.class);
        if (!manager.isRequestPinAppWidgetSupported() || !manager.requestPinAppWidget(name, null, null))
            Toast.makeText(a, "Tekan lama layar utama → Widget → rutin.", Toast.LENGTH_LONG).show();
    }

    public void onUpdate(Context c, AppWidgetManager manager, int[] ids) { refresh(c); }

    static void refresh(Context c) {
        AppWidgetManager manager = AppWidgetManager.getInstance(c);
        JSONObject day;
        try {
            String json = c.getSharedPreferences("widgets", 0).getString("data", "{}");
            day = new JSONObject(json).optJSONObject(LocalDate.now().toString());
        } catch (JSONException e) { return; }
        for (boolean streak : new boolean[]{true, false}) {
            ComponentName provider = new ComponentName(c, streak ? Streak.class : Widgets.class);
            for (int id : manager.getAppWidgetIds(provider)) {
                android.os.Bundle opts = manager.getAppWidgetOptions(id);
                manager.updateAppWidget(id, sized(c, opts, streak, day));
            }
        }
    }

    @Override public void onAppWidgetOptionsChanged(Context c, AppWidgetManager m, int id, android.os.Bundle options) {
        refresh(c);
    }

    private static RemoteViews sized(Context c, android.os.Bundle opts, boolean streak, JSONObject day) {
        if (android.os.Build.VERSION.SDK_INT >= 31) {
            java.util.List<android.util.SizeF> sizes = opts.getParcelableArrayList(AppWidgetManager.OPTION_APPWIDGET_SIZES);
            if (sizes != null && !sizes.isEmpty() && sizes.size() <= 16) {
                java.util.Map<android.util.SizeF, RemoteViews> views = new java.util.HashMap<>();
                for (android.util.SizeF size : sizes) {
                    views.put(size, render(c, streak, day, (int) size.getWidth(), (int) size.getHeight()));
                }
                return new RemoteViews(views);
            }
        }
        int w = opts.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 150);
        int h = opts.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 130);
        return render(c, streak, day, w, h);
    }

    private static final int[] LINES = {R.id.line0, R.id.line1, R.id.line2, R.id.line3};
    private static final int[] LABELS = {R.id.label0, R.id.label1, R.id.label2, R.id.label3};
    private static final int[] MARKS = {R.id.mark0, R.id.mark1, R.id.mark2, R.id.mark3};

    private static RemoteViews render(Context c, boolean streak, JSONObject day, int w, int h) {
        boolean tiny = h < 75;
        int layout = streak ? (tiny ? R.layout.streak_small : R.layout.streak) : R.layout.today;
        RemoteViews v = new RemoteViews(c.getPackageName(), layout);
        float density = c.getResources().getDisplayMetrics().density;
        int x = Math.round(density * (w < 120 ? 8 : w >= 190 ? 16 : 12));
        int y = Math.round(density * (tiny ? 4 : h < 110 ? 7 : h >= 155 ? 17 : 12));
        v.setViewPadding(R.id.card, x, y, x, y);
        v.setOnClickPendingIntent(R.id.card, open(c));
        if (streak) {
            String number = day == null ? "–" : day.optString("streak");
            v.setTextViewText(R.id.count, tiny ? number + " Hari" : number);
            if (!tiny) {
                v.setViewVisibility(R.id.brand, h >= 110 ? 0 : 8);
                v.setTextViewTextSize(R.id.days, 2, h >= 145 ? 16 : 13);
                if (android.os.Build.VERSION.SDK_INT >= 31 && h >= 145) {
                    v.setViewLayoutHeight(R.id.count, 58, android.util.TypedValue.COMPLEX_UNIT_DIP);
                }
            }
        } else {
            String rows = day == null ? "Buka rutin." : day.optString("rows");
            boolean empty = day == null || rows.isEmpty();
            String[] names = rows.isEmpty() ? new String[]{"Tidak ada jadwal"} : rows.split("\n");
            int capacity = Math.max(1, (h - Math.round(2 * y / density) - 19) / 20);
            int visible = Math.min(4, Math.min(names.length, capacity));
            String title = names.length > visible ? "Hari Ini  +" + (names.length - visible) : "rutin. · Hari Ini";
            android.text.SpannableString heading = new android.text.SpannableString(title);
            if (title.startsWith("rutin.")) heading.setSpan(new android.text.style.ForegroundColorSpan(0xffff5a36), 5, 6, 33);
            v.setTextViewText(R.id.heading, heading);
            v.setTextViewTextSize(R.id.heading, 2, w < 150 || tiny ? 12 : 15);
            for (int i = 0; i < 4; i++) {
                v.setViewVisibility(LINES[i], i < visible ? 0 : 8);
                if (i >= visible) continue;
                boolean done = names[i].startsWith("✓");
                String label = empty ? names[i] : names[i].substring(Math.min(3, names[i].length()));
                v.setTextViewText(LABELS[i], label);
                v.setTextViewTextSize(LABELS[i], 2, w < 155 || tiny ? 12 : h >= 145 ? 15 : 13);
                v.setViewVisibility(MARKS[i], empty ? 8 : 0);
                v.setImageViewResource(MARKS[i], done ? R.drawable.widget_done : R.drawable.widget_empty);
                v.setContentDescription(MARKS[i], done ? "Selesai" : "Belum selesai");
            }
        }
        return v;
    }
}
