package id.rutin.app;

import android.app.Activity;
import android.os.Bundle;
import android.content.Intent;
import android.net.Uri;
import android.webkit.*;
import android.widget.Toast;
import android.view.*;
import java.io.*;

public class MainActivity extends Activity {
    private WebView web;

    private static final String HOST = "appassets.androidplatform.net";

    @Override public void onCreate(Bundle saved) {
        super.onCreate(saved);
        web = new WebView(this);
        setContentView(web);
        web.setOnApplyWindowInsetsListener((view, insets) -> {
            view.setPadding(insets.getSystemWindowInsetLeft(), insets.getSystemWindowInsetTop(),
                insets.getSystemWindowInsetRight(), insets.getSystemWindowInsetBottom());
            return insets.consumeSystemWindowInsets();
        });
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        web.setWebViewClient(new WebViewClient() {
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return true; }
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                Uri uri = r.getUrl();
                String path = uri.getPath();
                if (!HOST.equals(uri.getHost()) || !"https".equals(uri.getScheme())
                    || path == null || path.contains("..")) return null;
                String file = path.equals("/") ? "index.html" : path.substring(1);
                String ext = MimeTypeMap.getFileExtensionFromUrl(file);
                String mime = MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext);
                if (file.endsWith(".ogg")) mime = "audio/ogg";
                if (file.endsWith(".js")) mime = "application/javascript";
                if (file.endsWith(".svg")) mime = "image/svg+xml";
                if (file.endsWith(".css")) mime = "text/css";
                try {
                    return new WebResourceResponse(mime, null, getAssets().open(file));
                } catch (IOException e) { return null; }
            }

        });
        web.addJavascriptInterface(new Object() {
            @JavascriptInterface public int iconMode() {
                return IconJob.mode(MainActivity.this);
            }
            @JavascriptInterface public boolean chooseIcon(int mode) {
                return IconJob.choose(MainActivity.this, mode);
            }
            private final ProgressStore progress = new ProgressStore(getFilesDir());
            @JavascriptInterface public String readProgress() { return progress.read(); }
            @JavascriptInterface public boolean saveProgress(String json) { return progress.save(json); }
            @JavascriptInterface public void widgets(String json) {
                getSharedPreferences("widgets", 0).edit().putString("data", json).apply();
                Widgets.refresh(MainActivity.this);
            }
            @JavascriptInterface public void pin(boolean streak) {
                runOnUiThread(() -> Widgets.pin(MainActivity.this, streak));
            }
            @JavascriptInterface public String times() {
                return Reminder.allowed(MainActivity.this) ? Reminder.times(MainActivity.this) : "";
            }
            @JavascriptInterface public void reminders(String times) {
                if (!times.isEmpty() && !times.matches("([01][0-9]|2[0-3]):[0-5][0-9](,([01][0-9]|2[0-3]):[0-5][0-9])?")) return;
                runOnUiThread(() -> changeReminder(times));
            }
            @JavascriptInterface public boolean shareRecap(String data) {
                try {
                    Uri uri = RecapProvider.write(MainActivity.this, data);
                    runOnUiThread(() -> {
                        Intent send = new Intent(Intent.ACTION_SEND).setType("image/png")
                            .putExtra(Intent.EXTRA_STREAM, uri);
                        send.setClipData(android.content.ClipData.newRawUri("Rekap", uri));
                        send.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                        try {
                            startActivity(Intent.createChooser(send, "Bagikan Rekap"));
                        } catch (android.content.ActivityNotFoundException e) {
                            Toast.makeText(MainActivity.this, "Menu berbagi tidak tersedia", Toast.LENGTH_LONG).show();
                        }
                    });
                    return true;
                } catch (IOException | IllegalArgumentException e) {
                    return false;
                }
            }
        }, "Rutin");
        web.loadUrl("https://" + HOST + "/");
        if (android.os.Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::handleBack);
        }
        IconJob.schedule(this);
    }

    private String requestedTimes;

    private void changeReminder(String times) {
        if (!times.isEmpty() && !Reminder.allowed(this)) {
            if (android.os.Build.VERSION.SDK_INT >= 33 && checkSelfPermission("android.permission.POST_NOTIFICATIONS") != 0) {
                requestedTimes = times;
                requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 9);
            } else showSettings();
            return;
        }
        getSharedPreferences("daily", 0).edit().putString("times", times).apply();
        Reminder.schedule(this);
        web.evaluateJavascript("window.dispatchEvent(new Event('reminder-change'))", null);
        Toast.makeText(this, times.isEmpty() ? "Pengingat dinonaktifkan" : "Pengingat disimpan", Toast.LENGTH_SHORT).show();
    }

    private void showSettings() {
        new android.app.AlertDialog.Builder(this).setMessage("Izinkan notifikasi rutin. di Pengaturan, lalu simpan lagi jam pengingat.")
            .setNegativeButton("Batal", null)
            .setPositiveButton("Pengaturan", (d, w) -> startActivity(new Intent("android.settings.APP_NOTIFICATION_SETTINGS")
                .putExtra("android.provider.extra.APP_PACKAGE", getPackageName()))).show();
    }

    @Override public void onRequestPermissionsResult(int code, String[] names, int[] results) {
        super.onRequestPermissionsResult(code, names, results);
        if (code == 9 && requestedTimes != null) {
            if (results.length > 0 && results[0] == 0) changeReminder(requestedTimes);
            else showSettings();
            requestedTimes = null;
        }
    }

    private long exitDeadline;
    private Toast exitHint;

    @Override public void onBackPressed() {
        handleBack();
    }

    private void handleBack() {
        web.evaluateJavascript("window.dispatchEvent(new Event('rutin-back',{cancelable:true}))", result -> {
            if (isFinishing() || isDestroyed()) return;
            if (exitHint != null) exitHint.cancel();
            if (!"true".equals(result)) {
                exitDeadline = 0;
                return;
            }
            long now = android.os.SystemClock.elapsedRealtime();
            if (now < exitDeadline) {
                finish();
                return;
            }
            exitDeadline = now + 2000;
            exitHint = Toast.makeText(this, "Tekan sekali lagi untuk keluar", Toast.LENGTH_SHORT);
            exitHint.show();
        });
    }

    @Override protected void onResume() {
        super.onResume();
        exitDeadline = 0;
        IconJob.refresh(this);
        web.evaluateJavascript("window.dispatchEvent(new Event('reminder-change'))", null);
    }

}
