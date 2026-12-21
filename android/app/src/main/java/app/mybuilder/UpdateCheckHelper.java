package app.mybuilder;

import android.Manifest;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.job.JobInfo;
import android.app.job.JobScheduler;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.os.Build;

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;

/**
 * 로컬 웹 버전 업데이트 확인 및 알림 표시 헬퍼 (외부 라이브러리 미사용).
 */
final class UpdateCheckHelper {
    static final String PREFS_NAME = "mybuilder_update_prefs";
    static final String KEY_LAST_SEEN_WEB = "last_seen_web";
    static final String KEY_LAST_NOTIFIED_WEB = "last_notified_web";
    static final String KEY_LAUNCH_COUNT = "launch_count";
    static final String KEY_NOTIF_PERM_ASKED = "notif_perm_asked";

    static final String CHANNEL_ID = "web_updates";
    static final int NOTIFICATION_ID = 5101;
    static final int JOB_ID = 5102;
    static final long CHECK_INTERVAL_MS = 6L * 60L * 60L * 1000L; // 6시간 주기
    static final String EXTRA_FORCE_REFRESH = "mybuilder.force_web_refresh";

    private static final String FALLBACK_NOTE = "새 업데이트가 준비됐어요. 눌러서 바로 적용하세요.";
    private static final int MAX_VERSION_JSON_BYTES = 16384;
    private static final int MAX_NOTE_LENGTH = 160;

    static final class VersionInfo {
        final String web;
        final String note;

        VersionInfo(String web, String note) {
            this.web = web;
            this.note = note;
        }
    }

    private UpdateCheckHelper() {}

    static SharedPreferences prefs(Context ctx) {
        return ctx.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
    }

    static boolean isValidSemver(String v) {
        return v != null && v.matches("[0-9]+\\.[0-9]+\\.[0-9]+");
    }

    static boolean newerVersion(String remote, String current) {
        if (!isValidSemver(remote) || !isValidSemver(current)) return false;
        String[] a = remote.split("\\."), b = current.split("\\.");
        try {
            for (int i = 0; i < 3; i++) {
                int c = Integer.compare(Integer.parseInt(a[i]), Integer.parseInt(b[i]));
                if (c != 0) return c > 0;
            }
        } catch (NumberFormatException ignored) { }
        return false;
    }

    static VersionInfo fetchVersionInfo(String appUrl) {
        HttpURLConnection c = null;
        try {
            c = (HttpURLConnection) new URL(appUrl + "version.json?t=" + System.currentTimeMillis()).openConnection();
            c.setConnectTimeout(4000);
            c.setReadTimeout(4000);
            c.setUseCaches(false);
            c.setRequestProperty("Cache-Control", "no-cache");
            c.setRequestProperty("Pragma", "no-cache");
            if (c.getResponseCode() != 200) return null;
            try (InputStream in = c.getInputStream()) {
                ByteArrayOutputStream out = new ByteArrayOutputStream();
                byte[] buf = new byte[1024];
                int n;
                while ((n = in.read(buf)) != -1) {
                    if (out.size() + n > MAX_VERSION_JSON_BYTES) return null;
                    out.write(buf, 0, n);
                }
                JSONObject json = new JSONObject(new String(out.toByteArray(), StandardCharsets.UTF_8));
                String web = json.optString("web", null);
                if (!isValidSemver(web)) return null;
                String note = json.optString("note", "").trim();
                return new VersionInfo(web, note);
            }
        } catch (Exception ignored) {
            return null;
        } finally {
            if (c != null) c.disconnect();
        }
    }

    static void saveLastSeenWeb(Context ctx, String version) {
        if (!isValidSemver(version)) return;
        SharedPreferences p = prefs(ctx);
        String current = p.getString(KEY_LAST_SEEN_WEB, null);
        if (current == null || newerVersion(version, current)) {
            p.edit().putString(KEY_LAST_SEEN_WEB, version).apply();
        }
    }

    static int incrementLaunchCount(Context ctx) {
        SharedPreferences p = prefs(ctx);
        int next = p.getInt(KEY_LAUNCH_COUNT, 0) + 1;
        p.edit().putInt(KEY_LAUNCH_COUNT, next).apply();
        return next;
    }

    static boolean shouldNotify(Context ctx, String remoteVersion) {
        if (!isValidSemver(remoteVersion)) return false;
        SharedPreferences p = prefs(ctx);
        String lastSeen = p.getString(KEY_LAST_SEEN_WEB, null);
        if (lastSeen == null || !newerVersion(remoteVersion, lastSeen)) return false;
        String lastNotified = p.getString(KEY_LAST_NOTIFIED_WEB, null);
        return !remoteVersion.equals(lastNotified);
    }

    static void markNotified(Context ctx, String version) {
        if (!isValidSemver(version)) return;
        prefs(ctx).edit().putString(KEY_LAST_NOTIFIED_WEB, version).apply();
    }

    static boolean canPostNotifications(Context ctx) {
        if (Build.VERSION.SDK_INT >= 33
                && ctx.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)
                != PackageManager.PERMISSION_GRANTED) {
            return false;
        }
        NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
        return nm != null && nm.areNotificationsEnabled();
    }

    static void ensureChannel(Context ctx) {
        NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        if (nm.getNotificationChannel(CHANNEL_ID) != null) return;
        NotificationChannel ch = new NotificationChannel(
                CHANNEL_ID,
                "앱 업데이트 알림",
                NotificationManager.IMPORTANCE_DEFAULT
        );
        ch.setDescription("새 NAI Builder 웹 버전이 공개되면 알림을 표시합니다.");
        nm.createNotificationChannel(ch);
    }

    static void cancelUpdateNotification(Context ctx) {
        NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm != null) nm.cancel(NOTIFICATION_ID);
    }

    private static String conciseNote(String raw) {
        if (raw == null) return FALLBACK_NOTE;
        String clean = raw.replaceAll("\\s+", " ").trim();
        if (clean.isEmpty()) return FALLBACK_NOTE;
        if (clean.length() > MAX_NOTE_LENGTH) {
            return clean.substring(0, MAX_NOTE_LENGTH - 1) + "…";
        }
        return clean;
    }

    static void showUpdateNotification(Context ctx, VersionInfo info) {
        if (info == null || !isValidSemver(info.web) || !canPostNotifications(ctx)) return;
        ensureChannel(ctx);
        NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;

        Intent openIntent = new Intent(ctx, MainActivity.class);
        openIntent.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        openIntent.putExtra(EXTRA_FORCE_REFRESH, true);
        PendingIntent pi = PendingIntent.getActivity(
                ctx,
                NOTIFICATION_ID,
                openIntent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        String title = "NAI Builder 새 버전 (v" + info.web + ")";
        String body = conciseNote(info.note);

        Notification n = new Notification.Builder(ctx, CHANNEL_ID)
                .setSmallIcon(R.drawable.ic_stat_update)
                .setContentTitle(title)
                .setContentText(body)
                .setStyle(new Notification.BigTextStyle().bigText(body))
                .setContentIntent(pi)
                .setAutoCancel(true)
                .setOnlyAlertOnce(true)
                .setCategory(Notification.CATEGORY_RECOMMENDATION)
                .build();
        try {
            nm.notify(NOTIFICATION_ID, n);
        } catch (SecurityException ignored) { }
    }

    static void schedulePeriodicCheck(Context ctx) {
        JobScheduler js = (JobScheduler) ctx.getSystemService(Context.JOB_SCHEDULER_SERVICE);
        if (js == null) return;
        if (js.getPendingJob(JOB_ID) != null) return;

        JobInfo job = new JobInfo.Builder(JOB_ID, new ComponentName(ctx, UpdateCheckJobService.class))
                .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY)
                .setPeriodic(CHECK_INTERVAL_MS)
                .setPersisted(true)
                .build();
        try {
            js.schedule(job);
        } catch (Exception ignored) { }
    }
}
