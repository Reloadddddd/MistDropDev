package fr.mistdrop.app;

import android.Manifest;
import android.app.Activity;
import android.app.NotificationManager;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.util.Base64;
import android.view.ViewGroup;
import android.webkit.CookieManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

import androidx.core.content.FileProvider;

import java.io.File;
import java.io.FileOutputStream;

public class MainActivity extends Activity {
    private WebView web;
    private final String site = BuildConfig.SITE_URL;
    private final String host = Uri.parse(BuildConfig.SITE_URL).getHost();

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        web = new WebView(this);
        web.setBackgroundColor(Color.parseColor("#0d0c12"));
        setContentView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setUserAgentString(s.getUserAgentString() + " MistDropApp/1.0");

        CookieManager cm = CookieManager.getInstance();
        cm.setAcceptCookie(true);
        cm.setAcceptThirdPartyCookies(web, true);   // nécessaire pour le CAPTCHA Cloudflare

        web.addJavascriptInterface(new Bridge(), "MistDropApp");
        web.setWebChromeClient(new WebChromeClient());
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                String h = u.getHost() == null ? "" : u.getHost();
                boolean web = "https".equals(u.getScheme()) || "http".equals(u.getScheme());
                if (web && (h.equals(host) || h.endsWith("cloudflare.com"))) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (ActivityNotFoundException ignored) { }
                return true;
            }
            @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
                if (!r.isForMainFrame()) return;
                v.loadDataWithBaseURL(site, "<body style='margin:0;height:100vh;display:grid;place-items:center;background:#0d0c12;color:#fff;font-family:sans-serif;text-align:center'>"
                    + "<div><div style='font-size:56px'>👻</div><h2>Pas de connexion</h2><p style='opacity:.7'>Vérifie ton réseau puis réessaie.</p>"
                    + "<button onclick=\"location.href='" + site + "'\" style='background:#8b5cf6;color:#fff;border:0;border-radius:99px;padding:14px 28px;font-size:16px'>Réessayer</button></div></body>", "text/html", "utf-8", null);
            }
            @Override public void onPageFinished(WebView v, String url) { CookieManager.getInstance().flush(); }
        });

        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED)
            requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 1);
        PollJob.schedule(this);
        LiveService.start(this);
        android.os.PowerManager pm = (android.os.PowerManager) getSystemService(POWER_SERVICE);
        if (!pm.isIgnoringBatteryOptimizations(getPackageName()) && !PollJob.prefs(this).getBoolean("battery", false)) {
            PollJob.prefs(this).edit().putBoolean("battery", true).apply();
            try { startActivity(new Intent(android.provider.Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, Uri.parse("package:" + getPackageName()))); } catch (ActivityNotFoundException ignored) { }
        }

        if (b != null) web.restoreState(b); else web.loadUrl(target(getIntent()));
    }

    private String target(Intent i) {
        Uri d = i == null ? null : i.getData();
        if (d != null && host.equals(d.getHost())) return d.toString();
        String p = i == null ? null : i.getStringExtra("path");
        return site + (p == null ? "/" : p);
    }

    @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); setIntent(i); web.loadUrl(target(i)); }
    @Override protected void onSaveInstanceState(Bundle o) { super.onSaveInstanceState(o); web.saveState(o); }
    @Override protected void onPause() { super.onPause(); CookieManager.getInstance().flush(); }
    @Override public void onBackPressed() { if (web.canGoBack()) web.goBack(); else super.onBackPressed(); }

    /** Pont JavaScript : window.MistDropApp */
    private class Bridge {
        @JavascriptInterface public void shareImage(String b64, String pkg) {
            try {
                if (b64.contains(",")) b64 = b64.substring(b64.indexOf(',') + 1);
                File dir = new File(getCacheDir(), "shared"); dir.mkdirs();
                File f = new File(dir, "mistdrop-story.png");
                try (FileOutputStream o = new FileOutputStream(f)) { o.write(Base64.decode(b64, Base64.DEFAULT)); }
                Uri uri = FileProvider.getUriForFile(MainActivity.this, getPackageName() + ".files", f);
                Intent i = new Intent(Intent.ACTION_SEND).setType("image/png")
                    .putExtra(Intent.EXTRA_STREAM, uri).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                boolean direct = pkg != null && !pkg.isEmpty() && getPackageManager().getLaunchIntentForPackage(pkg) != null;
                runOnUiThread(() -> {
                    if (direct) startActivity(i.setPackage(pkg));          // ouvre directement Snapchat / Instagram…
                    else startActivity(Intent.createChooser(i, "Partager"));
                });
            } catch (Exception e) { runOnUiThread(() -> android.widget.Toast.makeText(MainActivity.this, "Partage impossible", android.widget.Toast.LENGTH_SHORT).show()); }
        }
        @JavascriptInterface public void setAlerts(boolean on) {
            PollJob.prefs(MainActivity.this).edit().putBoolean("alerts", on).apply();
            runOnUiThread(() -> {
                if (!on) { stopService(new Intent(MainActivity.this, LiveService.class)); ((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).cancel(PollJob.NOTIF_ID); return; }
                LiveService.start(MainActivity.this);
                if (!((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).areNotificationsEnabled())
                    startActivity(new Intent(android.provider.Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName())));
            });
        }
        @JavascriptInterface public void shareText(String title, String text) {
            Intent i = new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, text);
            runOnUiThread(() -> startActivity(Intent.createChooser(i, title)));
        }
    }
}
