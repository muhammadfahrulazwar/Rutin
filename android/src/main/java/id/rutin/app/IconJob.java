package id.rutin.app;

import android.app.job.*;
import android.content.*;
import android.content.pm.PackageManager;
import java.time.LocalDate;

public class IconJob extends JobService {
    static int mode(Context context) {
        return context.getSharedPreferences("launcher", MODE_PRIVATE).getInt("mode", 0);
    }

    static synchronized boolean choose(Context c, int mode) {
        if (mode < 0 || mode > 3) return false;
        SharedPreferences prefs = c.getSharedPreferences("launcher", MODE_PRIVATE);
        long day = LocalDate.now().toEpochDay();
        int previous = prefs.getInt("shown", 0);
        int selected = mode - 1;
        if (mode == 0) {
            selected = mode(c) == 0 && prefs.getLong("day", -1) == day ? previous :
                (previous + java.util.concurrent.ThreadLocalRandom.current().nextInt(1, 3)) % 3;
        }
        try {
            apply(c, selected);
            prefs.edit().putInt("mode", mode).putInt("shown", selected).putLong("day", day).apply();
            return true;
        } catch (IllegalArgumentException | SecurityException error) {
            return false;
        }
    }

    static synchronized void refresh(Context c) {
        choose(c, mode(c));
    }

    private static void apply(Context context, int selected) {
        PackageManager pm = context.getPackageManager();
        // Enable the new launcher before disabling the previous one.
        for (int offset = 0; offset < 3; offset++) {
            int index = (selected + offset) % 3;
            ComponentName alias = new ComponentName(context, context.getPackageName() + ".Icon" + index);
            int state = pm.getComponentEnabledSetting(alias);
            boolean enabled = state == PackageManager.COMPONENT_ENABLED_STATE_DEFAULT
                ? index == 0 : state == PackageManager.COMPONENT_ENABLED_STATE_ENABLED;
            if (enabled != (offset == 0)) {
                pm.setComponentEnabledSetting(alias, offset == 0
                    ? PackageManager.COMPONENT_ENABLED_STATE_ENABLED
                    : PackageManager.COMPONENT_ENABLED_STATE_DISABLED, PackageManager.DONT_KILL_APP);
            }
        }
    }

    static void schedule(Context context) {
        JobScheduler jobs = context.getSystemService(JobScheduler.class);
        if (jobs.getPendingJob(1) == null) {
            jobs.schedule(new JobInfo.Builder(1, new ComponentName(context, IconJob.class))
                .setPeriodic(3600000L).build());
        }
    }

    public boolean onStartJob(JobParameters p) { refresh(this); return false; }
    public boolean onStopJob(JobParameters p) { return false; }
}
