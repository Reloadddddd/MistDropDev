package fr.mistdrop.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.app.job.JobService;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.BitmapFactory;
import android.os.Build;
import android.webkit.CookieManager;

import androidx.core.app.NotificationCompat;

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;

/** Vérifie toutes les ~15 min s'il y a de nouveaux messages et affiche une notification (avec pastille sur l'icône). */
public class PollJob extends JobService {
    static final int NOTIF_ID = 42, JOB_ID = 7;
    static final String CHANNEL = "messages", CHANNEL_LIVE = "live";
    static final int ACCENT = 0xFF0D0C12;

    static void schedule(Context c) {
        JobScheduler js = (JobScheduler) c.getSystemService(Context.JOB_SCHEDULER_SERVICE);
        if (js.getPendingJob(JOB_ID) != null) return;
        js.schedule(new JobInfo.Builder(JOB_ID, new ComponentName(c, PollJob.class))
            .setPeriodic(15 * 60 * 1000L).setPersisted(true)
            .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY).build());
    }
    static void reset(Context c) { prefs(c).edit().putInt("last", 0).apply(); }
    static SharedPreferences prefs(Context c) { return c.getSharedPreferences("md", MODE_PRIVATE); }

    /** Crée les canaux dès le lancement : ils apparaissent ainsi dans les réglages Android de l'app. */
    static void channels(Context c) {
        if (Build.VERSION.SDK_INT < 26) return;
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        NotificationChannel ch = new NotificationChannel(CHANNEL, "Nouveaux messages", NotificationManager.IMPORTANCE_HIGH);
        ch.setDescription("Quand quelqu'un t'écrit en anonyme");
        ch.setShowBadge(true); ch.enableLights(true); ch.setLightColor(0xFFFFFFFF); ch.enableVibration(true);
        nm.createNotificationChannel(ch);
        NotificationChannel live = new NotificationChannel(CHANNEL_LIVE, "Réception en direct", NotificationManager.IMPORTANCE_MIN);
        live.setShowBadge(false);
        nm.createNotificationChannel(live);
    }

    /** Vrai si l'app a le droit d'afficher des notifications (permission Android 13+ ET notifications activées). */
    static boolean canNotify(Context c) {
        if (Build.VERSION.SDK_INT >= 33 && c.checkSelfPermission("android.permission.POST_NOTIFICATIONS") != PackageManager.PERMISSION_GRANTED) return false;
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        return nm.areNotificationsEnabled();
    }

    @Override public boolean onStartJob(JobParameters p) {
        new Thread(() -> { try { check(this); } catch (Exception ignored) { } jobFinished(p, false); }).start();
        return true;
    }
    @Override public boolean onStopJob(JobParameters p) { return true; }

    static synchronized void check(Context c) throws Exception {
        String cookies = CookieManager.getInstance().getCookie(BuildConfig.SITE_URL);
        if (cookies == null || !cookies.contains("s=")) return;            // pas connecté
        HttpURLConnection h = (HttpURLConnection) new URL(BuildConfig.SITE_URL + "/api/config").openConnection();
        h.setRequestProperty("Cookie", cookies); h.setConnectTimeout(10000); h.setReadTimeout(10000);
        if (h.getResponseCode() != 200) return;
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        try (InputStream in = h.getInputStream()) { byte[] buf = new byte[4096]; int n; while ((n = in.read(buf)) > 0) out.write(buf, 0, n); }
        JSONObject user = new JSONObject(out.toString("utf-8")).optJSONObject("user");
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        int unread = user == null ? 0 : user.optInt("unread", 0), last = prefs(c).getInt("last", 0);
        if (unread == 0) { nm.cancel(NOTIF_ID); prefs(c).edit().putInt("last", 0).apply(); return; }
        if (unread == last || !prefs(c).getBoolean("alerts", true)) return;
        // Sans autorisation on ne mémorise rien : la notification partira dès que l'autorisation sera donnée.
        if (!canNotify(c)) return;
        prefs(c).edit().putInt("last", unread).apply();
        show(c, nm, unread, unread > last);
    }

    static void show(Context c, NotificationManager nm, int n, boolean alert) {
        channels(c);

        Intent open = new Intent(c, MainActivity.class).putExtra("path", "/boite").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent pi = PendingIntent.getActivity(c, 0, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        String title = n == 1 ? "Nouveau message anonyme 👻" : n + " nouveaux messages anonymes 👻";

        Notification pub = new NotificationCompat.Builder(c, CHANNEL)
            .setSmallIcon(R.drawable.ic_stat).setContentTitle("MistDrop").setContentText("Nouveau message").build();

        Notification nt = new NotificationCompat.Builder(c, CHANNEL)
            .setSmallIcon(R.drawable.ic_stat)
            .setLargeIcon(BitmapFactory.decodeResource(c.getResources(), R.drawable.ic_large))
            .setColor(ACCENT)
            .setContentTitle(title)
            .setContentText("Ouvre ta boîte pour les lire")
            .setStyle(new NotificationCompat.BigTextStyle().bigText("Quelqu'un t'a écrit en anonyme. Ouvre ta boîte pour le lire 🤫"))
            .setNumber(n)                                           // chiffre / pastille sur l'icône de l'app
            .setBadgeIconType(NotificationCompat.BADGE_ICON_LARGE)
            .setCategory(NotificationCompat.CATEGORY_MESSAGE)
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setVisibility(NotificationCompat.VISIBILITY_PRIVATE).setPublicVersion(pub)   // écran verrouillé : pas de détail
            .setOnlyAlertOnce(!alert)
            .setAutoCancel(true)
            .setContentIntent(pi)
            .addAction(0, "Ouvrir la boîte", pi)
            .build();
        nm.notify(NOTIF_ID, nt);
    }
}
