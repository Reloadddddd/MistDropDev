package fr.mistdrop.app;

import android.app.Notification;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.app.Service;
import android.os.Build;
import android.os.IBinder;

import androidx.core.app.NotificationCompat;

import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;

/** Service au premier plan : vérifie la boîte toutes les 8 s et prévient dès qu'un message arrive. */
public class LiveService extends Service {
    private ScheduledExecutorService loop;

    static void start(Context c) {
        if (!PollJob.prefs(c).getBoolean("alerts", true)) return;
        try {
            Intent i = new Intent(c, LiveService.class);
            if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(i); else c.startService(i);
        } catch (Exception ignored) { }   // PollJob reste en secours
    }

    static void stop(Context c) { c.stopService(new Intent(c, LiveService.class)); }

    @Override public void onCreate() {
        super.onCreate();
        PollJob.channels(this);
        Notification n = new NotificationCompat.Builder(this, PollJob.CHANNEL_LIVE)
            .setSmallIcon(R.drawable.ic_stat).setContentTitle("MistDrop est à l'écoute").setOngoing(true)
            .setContentIntent(PendingIntent.getActivity(this, 1, new Intent(this, MainActivity.class), PendingIntent.FLAG_IMMUTABLE))
            .build();
        if (Build.VERSION.SDK_INT >= 34) startForeground(43, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE);
        else startForeground(43, n);
        loop = Executors.newSingleThreadScheduledExecutor();
        loop.scheduleWithFixedDelay(() -> { try { PollJob.check(this); } catch (Exception ignored) { } }, 2, 8, TimeUnit.SECONDS);
    }

    @Override public int onStartCommand(Intent i, int flags, int id) { return START_STICKY; }
    @Override public void onDestroy() { if (loop != null) loop.shutdownNow(); super.onDestroy(); }
    @Override public IBinder onBind(Intent i) { return null; }

    /** Relance après redémarrage du téléphone ou mise à jour de l'app. */
    public static class Boot extends BroadcastReceiver {
        @Override public void onReceive(Context c, Intent i) { LiveService.start(c); }
    }
}
