package app.mybuilder;

import android.app.job.JobParameters;
import android.app.job.JobService;

import java.util.concurrent.atomic.AtomicBoolean;

/**
 * 주기적으로 GitHub Pages version.json을 확인해 새 웹 버전이 있으면 로컬 알림을 띄우는 JobService.
 */
public class UpdateCheckJobService extends JobService {
    private final AtomicBoolean cancelled = new AtomicBoolean(false);
    private volatile Thread worker;

    @Override
    public boolean onStartJob(final JobParameters params) {
        cancelled.set(false);
        if (!UpdateCheckHelper.canPostNotifications(this)) {
            jobFinished(params, false);
            return false;
        }
        Thread t = new Thread(() -> {
            try {
                UpdateCheckHelper.VersionInfo info = UpdateCheckHelper.fetchVersionInfo(BuildConfig.APP_URL);
                if (!cancelled.get() && info != null && UpdateCheckHelper.shouldNotify(this, info.web)) {
                    UpdateCheckHelper.showUpdateNotification(this, info);
                    UpdateCheckHelper.markNotified(this, info.web);
                }
            } finally {
                if (!cancelled.get()) {
                    jobFinished(params, false);
                }
            }
        }, "mybuilder-bg-update-check");
        worker = t;
        t.start();
        return true;
    }

    @Override
    public boolean onStopJob(JobParameters params) {
        cancelled.set(true);
        Thread t = worker;
        if (t != null) t.interrupt();
        worker = null;
        return true;
    }
}
