package fr.mistdrop.app;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.util.Base64;
import android.webkit.CookieManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import androidx.core.content.FileProvider;

import java.io.File;
import java.io.FileOutputStream;

/**
 * Affiche le site MistDrop en plein écran. Aucune autre donnée n'est lue ou envoyée :
 * l'app charge seulement SITE_URL et sait ouvrir le partage Android (image de story).
 */
public class MainActivity extends Activity {
    private static final String BG = "#0C0C0F";
    private WebView web;
    private String siteHost;

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        siteHost = Uri.parse(BuildConfig.SITE_URL).getHost();

        web = new WebView(this);
        web.setBackgroundColor(Color.parseColor(BG));
        setContentView(web);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setUserAgentString(s.getUserAgentString() + " MistDropApp/1");

        CookieManager cookies = CookieManager.getInstance();
        cookies.setAcceptCookie(true);
        cookies.setAcceptThirdPartyCookies(web, true); // nécessaire au CAPTCHA Cloudflare

        web.addJavascriptInterface(new Bridge(), "MistDropApp");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri u = request.getUrl();
                String host = u.getHost();
                boolean inApp = host != null && (host.equals(siteHost) || host.endsWith(".cloudflare.com"));
                if (inApp && "https".equals(u.getScheme())) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (ActivityNotFoundException ignored) { }
                return true;
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (!request.isForMainFrame()) return;
                String html = "<body style='background:#0c0c0f;color:#f4f3f8;font-family:sans-serif;display:grid;place-items:center;height:100vh;margin:0;text-align:center'>"
                        + "<div><h2>Pas de connexion</h2><p style='color:#8d8b99'>Vérifie ton réseau puis réessaie.</p>"
                        + "<a href='" + BuildConfig.SITE_URL + "' style='display:inline-block;margin-top:12px;padding:14px 28px;border-radius:99px;background:#c2adff;color:#1a1030;text-decoration:none;font-weight:600'>Réessayer</a></div></body>";
                view.loadData(html, "text/html; charset=utf-8", "utf-8");
            }
        });

        if (state == null) web.loadUrl(BuildConfig.SITE_URL); else web.restoreState(state);
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    @Override
    public void onBackPressed() {
        if (web.canGoBack()) web.goBack(); else super.onBackPressed();
    }

    @Override
    protected void onDestroy() {
        web.destroy();
        super.onDestroy();
    }

    /** Ouvre le partage Android avec l'image de la carte ; pkg = réseau visé (ex. Snapchat), vide = choix libre. */
    private void launch(Intent send, String pkg) {
        if (pkg != null && !pkg.isEmpty()) {
            Intent direct = new Intent(send).setPackage(pkg);
            try { startActivity(direct); return; } catch (ActivityNotFoundException ignored) { /* pas installé : choix libre */ }
        }
        startActivity(Intent.createChooser(send, "Partager"));
    }

    private class Bridge {
        @JavascriptInterface
        public void shareImage(String base64, String pkg) {
            try {
                byte[] data = Base64.decode(base64, Base64.DEFAULT);
                File dir = new File(getCacheDir(), "shared");
                //noinspection ResultOfMethodCallIgnored
                dir.mkdirs();
                File file = new File(dir, "mistdrop-story.png");
                try (FileOutputStream out = new FileOutputStream(file)) { out.write(data); }
                Uri uri = FileProvider.getUriForFile(MainActivity.this, getPackageName() + ".files", file);
                Intent send = new Intent(Intent.ACTION_SEND)
                        .setType("image/png")
                        .putExtra(Intent.EXTRA_STREAM, uri)
                        .setClipData(ClipData.newRawUri("", uri))
                        .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                runOnUiThread(() -> launch(send, pkg));
            } catch (Exception ignored) { /* image invalide : rien à partager */ }
        }

        @JavascriptInterface
        public void shareText(String title, String text) {
            Intent send = new Intent(Intent.ACTION_SEND)
                    .setType("text/plain")
                    .putExtra(Intent.EXTRA_SUBJECT, title)
                    .putExtra(Intent.EXTRA_TEXT, text);
            runOnUiThread(() -> startActivity(Intent.createChooser(send, "Enregistrer / partager")));
        }
    }
}
