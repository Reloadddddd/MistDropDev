package fr.mistdrop.app;

import android.Manifest;
import android.app.Activity;
import android.app.NotificationManager;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.PowerManager;
import android.provider.Settings;
import android.util.Base64;
import android.view.ViewGroup;
import android.webkit.CookieManager;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;

import androidx.core.content.FileProvider;

import org.json.JSONException;
import org.json.JSONObject;

import java.io.File;
import java.io.FileOutputStream;
import java.util.ArrayList;
import java.util.List;

public class MainActivity extends Activity {
    private static final int REQ_PERMS = 100, REQ_WEB = 101, REQ_FILE = 102;
    /** Les accès gérés par la page Réglages → Application → Autorisations. */
    private static final String[] NAMES = {"notifications", "camera", "media", "storage", "clipboard", "background"};

    private WebView web;
    private final String site = BuildConfig.SITE_URL;
    private final String host = Uri.parse(BuildConfig.SITE_URL).getHost();

    /** Vrai uniquement quand la page affichée est celle de MistDrop : seule elle peut utiliser le pont JavaScript. */
    private volatile boolean trusted;

    private PermissionRequest webReq;                 // demande caméra venant de la page
    private String[] webRes;
    private ValueCallback<Uri[]> filePicker;          // sélecteur de photos / fichiers
    private int chain;                                // 0 rien, 1 après la 1re demande, 2 après « Tout autoriser »
    private int cacheStage, cacheSkip;                // repli sur le cache quand il n'y a pas de réseau

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        web = new WebView(this);
        web.setBackgroundColor(Color.parseColor("#0d0c12"));
        setContentView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setUserAgentString(s.getUserAgentString() + " MistDropApp/1.2");

        CookieManager cm = CookieManager.getInstance();
        cm.setAcceptCookie(true);
        cm.setAcceptThirdPartyCookies(web, true);   // nécessaire pour le CAPTCHA Cloudflare

        web.addJavascriptInterface(new Bridge(), "MistDropApp");
        web.setWebChromeClient(new WebChromeClient() {
            /** Appareil photo demandé par la page (getUserMedia). */
            @Override public void onPermissionRequest(PermissionRequest r) {
                runOnUiThread(() -> {
                    List<String> res = new ArrayList<>();
                    for (String x : r.getResources()) if (PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(x)) res.add(x);
                    if (!trusted || res.isEmpty()) { r.deny(); return; }
                    if (checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) { r.grant(res.toArray(new String[0])); return; }
                    if (webReq != null) webReq.deny();
                    webReq = r; webRes = res.toArray(new String[0]);
                    PollJob.prefs(MainActivity.this).edit().putBoolean("asked_" + Manifest.permission.CAMERA, true).apply();
                    requestPermissions(new String[]{Manifest.permission.CAMERA}, REQ_WEB);
                });
            }
            @Override public void onPermissionRequestCanceled(PermissionRequest r) { if (webReq == r) webReq = null; }

            /** Photos et fichiers : <input type="file"> */
            @Override public boolean onShowFileChooser(WebView w, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (filePicker != null) filePicker.onReceiveValue(null);
                filePicker = cb;
                try { startActivityForResult(p.createIntent(), REQ_FILE); }
                catch (Exception e) { filePicker = null; cb.onReceiveValue(null); }
                return true;
            }
        });
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                String h = u.getHost() == null ? "" : u.getHost();
                boolean http = "https".equals(u.getScheme()) || "http".equals(u.getScheme());
                if (http && (h.equals(host) || h.endsWith("cloudflare.com"))) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (ActivityNotFoundException ignored) { }
                return true;
            }
            @Override public void onPageStarted(WebView v, String url, Bitmap icon) {
                trusted = url != null && host != null && host.equals(Uri.parse(url).getHost());
            }
            @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
                if (!r.isForMainFrame()) return;
                // « Stockage hors connexion » autorisé : on tente d'abord d'afficher la page depuis le cache.
                if (cacheStage == 0 && PollJob.prefs(MainActivity.this).getBoolean("offline", false)) {
                    cacheStage = 1; cacheSkip = 1;
                    v.getSettings().setCacheMode(WebSettings.LOAD_CACHE_ELSE_NETWORK);
                    v.loadUrl(r.getUrl().toString());
                    return;
                }
                cacheStage = 0;
                v.getSettings().setCacheMode(WebSettings.LOAD_DEFAULT);
                showError(v);
            }
            @Override public void onPageFinished(WebView v, String url) {
                CookieManager.getInstance().flush();
                if (cacheSkip > 0) { cacheSkip--; return; }
                if (cacheStage == 1) { cacheStage = 0; v.getSettings().setCacheMode(WebSettings.LOAD_DEFAULT); }
            }
        });

        PollJob.channels(this);
        PollJob.schedule(this);
        LiveService.start(this);

        if (b != null) web.restoreState(b); else web.loadUrl(target(getIntent()));
        web.post(this::firstRun);
    }

    private void showError(WebView v) {
        v.loadDataWithBaseURL(site, "<body style='margin:0;height:100vh;display:grid;place-items:center;background:#0d0c12;color:#fff;font-family:sans-serif;text-align:center'>"
            + "<div><div style='font-size:56px'>👻</div><h2>Pas de connexion</h2><p style='opacity:.7'>Vérifie ton réseau puis réessaie.</p>"
            + "<button onclick=\"location.href='" + site + "'\" style='background:#fff;color:#0d0c12;border:0;border-radius:99px;padding:14px 28px;font-size:16px;font-weight:600'>Réessayer</button></div></body>", "text/html", "utf-8", null);
    }

    private String target(Intent i) {
        Uri d = i == null ? null : i.getData();
        if (d != null && "https".equals(d.getScheme()) && host.equals(d.getHost())) return d.toString();
        String p = i == null ? null : i.getStringExtra("path");
        return site + (p == null ? "/" : p);
    }

    @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); setIntent(i); web.loadUrl(target(i)); }
    @Override protected void onSaveInstanceState(Bundle o) { super.onSaveInstanceState(o); web.saveState(o); }
    @Override protected void onPause() { super.onPause(); CookieManager.getInstance().flush(); }
    @Override protected void onResume() { super.onResume(); push(); }   // au retour des réglages Android, la page se met à jour
    @Override public void onBackPressed() { if (web.canGoBack()) web.goBack(); else super.onBackPressed(); }

    // ───────────────────────── Autorisations ─────────────────────────

    /** Premier lancement (ou première mise à jour avec ce correctif) : on demande les notifications, PUIS la batterie. */
    private void firstRun() {
        SharedPreferences p = PollJob.prefs(this);
        if (p.getBoolean("intro2", false)) return;
        p.edit().putBoolean("intro2", true).apply();
        chain = 1;
        if (!askRuntime(runtime("notifications"))) { chain = 0; finishChain(1); }
    }

    private List<String> runtime(String name) {
        List<String> l = new ArrayList<>();
        switch (name) {
            case "notifications": if (Build.VERSION.SDK_INT >= 33) l.add(Manifest.permission.POST_NOTIFICATIONS); break;
            case "camera": l.add(Manifest.permission.CAMERA); break;
            case "media": l.add(Build.VERSION.SDK_INT >= 33 ? Manifest.permission.READ_MEDIA_IMAGES : Manifest.permission.READ_EXTERNAL_STORAGE); break;
            default: break;
        }
        return l;
    }

    /** granted / prompt (on peut encore demander) / blocked (il faut passer par les réglages Android). */
    private String rt(String p) {
        if (checkSelfPermission(p) == PackageManager.PERMISSION_GRANTED) return "granted";
        boolean asked = PollJob.prefs(this).getBoolean("asked_" + p, false);
        return asked && !shouldShowRequestPermissionRationale(p) ? "blocked" : "prompt";
    }

    private String state(String n) {
        SharedPreferences p = PollJob.prefs(this);
        switch (n) {
            case "notifications":
                if (PollJob.canNotify(this)) return "granted";
                if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED)
                    return rt(Manifest.permission.POST_NOTIFICATIONS);
                return "blocked";
            case "camera":
            case "media":
                return rt(runtime(n).get(0));
            case "storage": return p.getBoolean("offline", false) ? "granted" : "prompt";
            case "clipboard": return p.getBoolean("clipboard", false) ? "granted" : "prompt";
            case "background": return getSystemService(PowerManager.class).isIgnoringBatteryOptimizations(getPackageName()) ? "granted" : "prompt";
            default: return "prompt";
        }
    }

    private String states() {
        JSONObject o = new JSONObject();
        try {
            for (String n : NAMES) o.put(n, state(n));
            o.put("sdk", Build.VERSION.SDK_INT);
        } catch (JSONException ignored) { }
        return o.toString();
    }

    /** Envoie l'état des autorisations à la page : window.onMistDropPermissions({...}) */
    private void push() {
        runOnUiThread(() -> {
            if (web == null || !trusted) return;
            web.evaluateJavascript("window.onMistDropPermissions&&window.onMistDropPermissions(" + states() + ")", null);
        });
    }

    /** Affiche la fenêtre Android pour les autorisations pas encore accordées. Vrai si une fenêtre a été ouverte. */
    private boolean askRuntime(List<String> want) {
        List<String> need = new ArrayList<>();
        for (String p : want) if (!"granted".equals(rt(p)) && !"blocked".equals(rt(p))) need.add(p);
        if (need.isEmpty()) return false;
        SharedPreferences.Editor e = PollJob.prefs(this).edit();
        for (String p : need) e.putBoolean("asked_" + p, true);
        e.apply();
        requestPermissions(need.toArray(new String[0]), REQ_PERMS);
        return true;
    }

    private void ask(String n) {
        switch (n) {
            case "storage": PollJob.prefs(this).edit().putBoolean("offline", true).apply(); push(); return;
            case "clipboard": PollJob.prefs(this).edit().putBoolean("clipboard", true).apply(); push(); return;
            case "background": battery(); return;
            default: break;
        }
        String st = state(n);
        if ("granted".equals(st)) { push(); return; }
        if ("blocked".equals(st)) { settingsFor(n); return; }
        if (!askRuntime(runtime(n))) push();
    }

    private void askAll() {
        PollJob.prefs(this).edit().putBoolean("offline", true).putBoolean("clipboard", true).apply();
        List<String> want = new ArrayList<>();
        for (String n : new String[]{"notifications", "camera", "media"}) want.addAll(runtime(n));
        chain = 2;
        if (!askRuntime(want)) { chain = 0; finishChain(2); }
    }

    /** Après les fenêtres d'autorisation : batterie, puis (si « Tout autoriser ») réglages Android pour ce qui reste bloqué. */
    private void finishChain(int mode) {
        push();
        if (mode == 0) return;
        if (!getSystemService(PowerManager.class).isIgnoringBatteryOptimizations(getPackageName())) { battery(); return; }
        if (mode == 2) for (String n : NAMES) if ("blocked".equals(state(n))) { settingsFor(n); return; }
    }

    private void battery() {
        if (getSystemService(PowerManager.class).isIgnoringBatteryOptimizations(getPackageName())) { push(); return; }
        try { startActivity(new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, Uri.parse("package:" + getPackageName()))); }
        catch (ActivityNotFoundException e) { settingsFor("background"); }
    }

    private void settingsFor(String n) {
        Intent i;
        if ("notifications".equals(n) && Build.VERSION.SDK_INT >= 26)
            i = new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName());
        else if ("background".equals(n))
            i = new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS);
        else
            i = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName()));
        try { startActivity(i); }
        catch (ActivityNotFoundException e) {
            try { startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName()))); } catch (ActivityNotFoundException ignored) { }
        }
    }

    @Override public void onRequestPermissionsResult(int code, String[] perms, int[] res) {
        super.onRequestPermissionsResult(code, perms, res);
        if (code == REQ_WEB) {
            if (webReq != null) {
                if (res.length > 0 && res[0] == PackageManager.PERMISSION_GRANTED) webReq.grant(webRes); else webReq.deny();
                webReq = null;
            }
            push();
            return;
        }
        if (code == REQ_PERMS) { int mode = chain; chain = 0; finishChain(mode); }
    }

    @Override protected void onActivityResult(int req, int res, Intent data) {
        if (req == REQ_FILE) {
            if (filePicker != null) { filePicker.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(res, data)); filePicker = null; }
            return;
        }
        super.onActivityResult(req, res, data);
    }

    // ───────────────────────── Pont JavaScript : window.MistDropApp ─────────────────────────

    private class Bridge {
        @JavascriptInterface public void shareImage(String b64, String pkg) {
            if (!trusted) return;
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
            } catch (Exception e) { runOnUiThread(() -> Toast.makeText(MainActivity.this, "Partage impossible", Toast.LENGTH_SHORT).show()); }
        }

        @JavascriptInterface public void shareText(String title, String text) {
            if (!trusted) return;
            Intent i = new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, text);
            runOnUiThread(() -> startActivity(Intent.createChooser(i, title)));
        }

        /** Interrupteur « alertes » de l'app. Si les notifications ne sont pas autorisées, on les demande. */
        @JavascriptInterface public void setAlerts(boolean on) {
            if (!trusted) return;
            PollJob.prefs(MainActivity.this).edit().putBoolean("alerts", on).apply();
            runOnUiThread(() -> {
                if (!on) {
                    LiveService.stop(MainActivity.this);
                    ((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).cancel(PollJob.NOTIF_ID);
                    return;
                }
                LiveService.start(MainActivity.this);
                if (!PollJob.canNotify(MainActivity.this)) ask("notifications");
            });
        }

        /** État de chaque accès : {"notifications":"granted|prompt|blocked", "camera":…, "media":…, "storage":…, "clipboard":…, "background":…} */
        @JavascriptInterface public String getPermissions() { return trusted ? states() : "{}"; }

        /** name = notifications | camera | media | storage | clipboard | background */
        @JavascriptInterface public void request(String name) { if (trusted) runOnUiThread(() -> ask(name)); }

        /** Bouton « Tout autoriser » */
        @JavascriptInterface public void requestAll() { if (trusted) runOnUiThread(MainActivity.this::askAll); }

        /** Ouvre les réglages Android de l'accès demandé. */
        @JavascriptInterface public void openSettings(String name) { if (trusted) runOnUiThread(() -> settingsFor(name)); }

        /** Retire « stockage hors connexion » ou « presse-papiers » ; pour les autres, ouvre les réglages Android. */
        @JavascriptInterface public void revoke(String name) {
            if (!trusted) return;
            runOnUiThread(() -> {
                SharedPreferences.Editor e = PollJob.prefs(MainActivity.this).edit();
                if ("storage".equals(name)) { e.putBoolean("offline", false).apply(); web.clearCache(true); push(); }
                else if ("clipboard".equals(name)) { e.putBoolean("clipboard", false).apply(); push(); }
                else settingsFor(name);
            });
        }

        @JavascriptInterface public void copyText(String text) {
            if (!trusted || text == null) return;
            ((ClipboardManager) getSystemService(CLIPBOARD_SERVICE)).setPrimaryClip(ClipData.newPlainText("MistDrop", text));
        }

        /** Lecture du presse-papiers : seulement si l'accès est autorisé dans les Autorisations. */
        @JavascriptInterface public String readText() {
            if (!trusted || !PollJob.prefs(MainActivity.this).getBoolean("clipboard", false)) return "";
            ClipData d = ((ClipboardManager) getSystemService(CLIPBOARD_SERVICE)).getPrimaryClip();
            if (d == null || d.getItemCount() == 0) return "";
            CharSequence t = d.getItemAt(0).coerceToText(MainActivity.this);
            return t == null ? "" : t.toString();
        }
    }
}
