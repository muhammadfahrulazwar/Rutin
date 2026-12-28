package id.rutin.app;

import android.app.*;
import android.content.*;
import java.time.*;

public class Reminder extends BroadcastReceiver {
    static final String CHANNEL = "daily";
    static final String FIRE = "id.rutin.app.REMIND";

    static String times(Context c) {
        return c.getSharedPreferences("daily", 0).getString("times", "");
    }

    static boolean allowed(Context c) {
        NotificationManager manager = c.getSystemService(NotificationManager.class);
        NotificationChannel channel = manager.getNotificationChannel(CHANNEL);
        return manager.areNotificationsEnabled() && (channel == null || channel.getImportance() > 0);
    }

    static void schedule(Context c) {
        AlarmManager alarms = c.getSystemService(AlarmManager.class);
        String[] times = times(c).split(",");
        for (int i = 0; i < 2; i++) {
            Intent intent = new Intent(c, Reminder.class).setAction(FIRE).putExtra("slot", i);
            PendingIntent pending = PendingIntent.getBroadcast(c, i, intent, PendingIntent.FLAG_IMMUTABLE);
            alarms.cancel(pending);
            if (i >= times.length || times[i].isEmpty()) continue;
            ZonedDateTime now = ZonedDateTime.now();
            ZonedDateTime next = now.with(LocalTime.parse(times[i]));
            if (!next.isAfter(now)) next = next.plusDays(1);
            alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, next.toInstant().toEpochMilli(), pending);
        }
    }

    @Override public void onReceive(Context c, Intent intent) {
        if (FIRE.equals(intent.getAction()) && !times(c).isEmpty() && allowed(c)) {
            NotificationManager manager = c.getSystemService(NotificationManager.class);
            manager.createNotificationChannel(new NotificationChannel(CHANNEL, "Pengingat Harian", NotificationManager.IMPORTANCE_DEFAULT));
            Notification n = new Notification.Builder(c, CHANNEL)
                .setSmallIcon(R.drawable.notify_rutin).setContentTitle("Waktunya cek rutin.")
                .setContentText("Lihat kebiasaanmu hari ini.").setAutoCancel(true)
                .setContentIntent(Widgets.open(c)).build();
            manager.notify(10 + intent.getIntExtra("slot", 0), n);
        }
        schedule(c);
        Widgets.refresh(c);
    }
}
