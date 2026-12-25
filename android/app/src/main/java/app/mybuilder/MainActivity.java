package app.mybuilder;

import android.Manifest;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.media.MediaScannerConnection;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.content.res.Configuration;
import android.graphics.Bitmap;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.HapticFeedbackConstants;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.CookieManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;
import android.window.OnBackInvokedCallback;
import android.window.OnBackInvokedDispatcher;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;
import java.util.regex.Matcher;

/**
 * NAI Builder — 얇은 WebView 껍데기.
 * 내용(HTML)은 GitHub Pages(BuildConfig.APP_URL)에서 불러온다.
 *  - 앱을 열 때마다 HTML을 네트워크에서 새로 받아(캐시 우회) 보여 주고, 받은 사본을 앱 안에 저장한다.
 *  - 인터넷이 없으면 마지막으로 받은 사본으로 연다.
 *  - localStorage / IndexedDB(작가 목록, 기록·갤러리, API 키)는 앱 저장공간에 남아 앱을 업데이트해도 유지된다.
 */
public class MainActivity extends Activity {
    private static final String APP_URL = BuildConfig.APP_URL;
    private static final int FIRST_FILE_REQUEST = 0x2000;
    private static final int LAST_FILE_REQUEST = 0x7fff;
    private static final String FILE_REQUEST_STATE = "mybuilder.fileRequestNext";
    private static final int REQ_PERM = 1002;
    private static final int REQ_NOTIF_PERM = 1003;
    private static final String FOLDER = "NAIBuilder";

    private FrameLayout root;
    private WebView web;
    private ValueCallback<Uri[]> fileCb;
    private int nextFileRequest = FIRST_FILE_REQUEST;
    private int activeFileRequest = -1;
    private Object backInvokedCallback;
    private File offlineHtml;
    private long lastHapticAt;
    private String lastHapticKind = "";
    private static final long EXIT_WINDOW_MS = 2000L;
    private static final long BACK_TIMEOUT_MS = 1500L;
    private static final int MAX_HTML_BYTES = 16 * 1024 * 1024;
    private final Handler mainHandler = new Handler(Looper.getMainLooper());
    private long lastExitBackAt;
    private boolean backPending;
    private long backGeneration;
    private boolean resumed;
    private boolean pageReady;
    private boolean interacted;
    private boolean checkingUpdate;
    private boolean pendingForceRefresh;
    private static final int MAX_SHARED_IMAGE_BYTES = 25 * 1024 * 1024;
    private static final int MAX_CLIPBOARD_IMAGE_BYTES = 30 * 1024 * 1024;
    private volatile String pendingSharedJs;
    private int launchCount;
    private boolean lastImeVisible;
    private volatile boolean isTrueFullscreen;
    private View customView;
    private WebChromeClient.CustomViewCallback customViewCallback;
    private FrameLayout customViewContainer;
    private volatile String stagedVersion;
    private volatile byte[] pendingHtml;
    private static final Pattern HTML_VERSION = Pattern.compile("<meta\\s+name=\"rd-version\"\\s+content=\"([0-9]+\\.[0-9]+\\.[0-9]+)\"", Pattern.CASE_INSENSITIVE);

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        if (state != null) nextFileRequest = state.getInt(FILE_REQUEST_STATE, FIRST_FILE_REQUEST);
        offlineHtml = new File(getFilesDir(), "offline/index.html");

        if (Build.VERSION.SDK_INT < 35) {
            applyLegacySystemBarColors();
        }

        root = new FrameLayout(this);
        root.setBackgroundColor(Color.parseColor("#101113"));
        setContentView(root);

        // 안드로이드 11~15+ Edge-to-Edge 일관화 + Zeroing 패턴(고스트 패딩 방지)
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            WindowInsetsController ic = getWindow().getInsetsController();
            if (ic != null) {
                ic.setSystemBarsAppearance(0,
                        WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS
                                | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS);
            }
            final int insetMask = WindowInsets.Type.systemBars()
                    | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime();
            root.setOnApplyWindowInsetsListener((v, insets) -> {
                if (isTrueFullscreen) {
                    v.setPadding(0, 0, 0, 0);
                } else {
                    android.graphics.Insets i = insets.getInsets(insetMask);
                    v.setPadding(i.left, i.top, i.right, i.bottom);
                }
                boolean imeVis = insets.isVisible(WindowInsets.Type.ime());
                if (imeVis != lastImeVisible) {
                    lastImeVisible = imeVis;
                    final WebView wv = web;
                    if (wv != null) {
                        wv.evaluateJavascript(
                                "window.__rdAndroidIme=" + imeVis + ";window.__rdSyncKeyboard&&window.__rdSyncKeyboard();",
                                null);
                    }
                }
                return new WindowInsets.Builder(insets)
                        .setInsets(insetMask, android.graphics.Insets.NONE)
                        .build();
            });
        }

        initWebView();

        if (Build.VERSION.SDK_INT >= 33) {
            OnBackInvokedCallback cb = this::handleBack;
            backInvokedCallback = cb;
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    OnBackInvokedDispatcher.PRIORITY_DEFAULT, cb);
        }

        root.requestApplyInsets();
        launchCount = UpdateCheckHelper.incrementLaunchCount(this);
        if (consumeForceRefresh(getIntent())) pendingForceRefresh = true;
        handleShareIntent(getIntent());
        UpdateCheckHelper.schedulePeriodicCheck(this);
        if (state != null) web.restoreState(state);
        if (web.getUrl() == null) web.loadUrl(APP_URL);
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        if (consumeForceRefresh(intent)) {
            pendingForceRefresh = true;
            if (web != null && !isFinishing() && !isDestroyed()) {
                applyForceRefresh();
            }
        }
        handleShareIntent(intent);
    }

    private void handleShareIntent(Intent intent) {
        if (intent == null || !Intent.ACTION_SEND.equals(intent.getAction())) return;
        final String intentType = intent.getType();
        if (intentType == null || !intentType.startsWith("image/")) return;
        Uri streamUri = Build.VERSION.SDK_INT >= 33
                ? intent.getParcelableExtra(Intent.EXTRA_STREAM, Uri.class)
                : intent.getParcelableExtra(Intent.EXTRA_STREAM);
        if (streamUri == null && intent.getClipData() != null && intent.getClipData().getItemCount() > 0) {
            streamUri = intent.getClipData().getItemAt(0).getUri();
        }
        final Uri uri = streamUri;
        if (uri == null || !"content".equalsIgnoreCase(uri.getScheme())) return;
        intent.setAction(null);
        new Thread(() -> {
            try {
                String resolved = intentType;
                if ("image/*".equals(intentType)) {
                    String detected = getContentResolver().getType(uri);
                    resolved = (detected != null && detected.startsWith("image/")) ? detected : "image/png";
                }
                final String mime = resolved;
                byte[] raw;
                try (InputStream in = getContentResolver().openInputStream(uri)) {
                    if (in == null) {
                        toast("공유받은 이미지를 읽지 못했어요");
                        return;
                    }
                    ByteArrayOutputStream bo = new ByteArrayOutputStream(65536);
                    byte[] buf = new byte[32768];
                    int n;
                    while ((n = in.read(buf)) != -1) {
                        if (bo.size() + n > MAX_SHARED_IMAGE_BYTES) {
                            toast("25MB 이하 이미지만 분석할 수 있어요");
                            return;
                        }
                        bo.write(buf, 0, n);
                    }
                    if (bo.size() == 0) {
                        toast("공유받은 이미지가 비어 있어요");
                        return;
                    }
                    raw = bo.toByteArray();
                }
                String b64 = Base64.encodeToString(raw, Base64.NO_WRAP);
                raw = null;
                String name = "shared_image." + (mime.contains("webp") ? "webp" : (mime.contains("jpeg") || mime.contains("jpg") ? "jpg" : "png"));
                String js = "window.rdInspectSharedImage&&window.rdInspectSharedImage("
                        + org.json.JSONObject.quote(b64) + ","
                        + org.json.JSONObject.quote(mime) + ","
                        + org.json.JSONObject.quote(name) + ");";
                pendingSharedJs = js;
                runOnUiThread(this::deliverPendingSharedImage);
            } catch (Throwable ignored) {
                toast("공유받은 이미지를 읽지 못했어요");
            }
        }, "naibuilder-share-read").start();
    }

    private void deliverPendingSharedImage() {
        if (!pageReady || web == null || isFinishing() || isDestroyed()) return;
        final String js = pendingSharedJs;
        if (js == null) return;
        pendingSharedJs = null;
        try {
            web.evaluateJavascript(js, null);
        } catch (Throwable ignored) {
            toast("공유받은 이미지를 열지 못했어요");
        }
    }

    private boolean consumeForceRefresh(Intent intent) {
        if (intent == null || !intent.getBooleanExtra(UpdateCheckHelper.EXTRA_FORCE_REFRESH, false)) {
            return false;
        }
        intent.removeExtra(UpdateCheckHelper.EXTRA_FORCE_REFRESH);
        return true;
    }

    private void maybeRequestNotificationPermission() {
        if (Build.VERSION.SDK_INT < 33 || !resumed || isFinishing() || isDestroyed()) return;
        if (launchCount < 2) return;
        if (checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED) {
            UpdateCheckHelper.ensureChannel(this);
            return;
        }
        if (UpdateCheckHelper.prefs(this).getBoolean(UpdateCheckHelper.KEY_NOTIF_PERM_ASKED, false)) return;
        UpdateCheckHelper.prefs(this).edit().putBoolean(UpdateCheckHelper.KEY_NOTIF_PERM_ASKED, true).apply();
        requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, REQ_NOTIF_PERM);
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == REQ_NOTIF_PERM && grantResults.length > 0
                && grantResults[0] == PackageManager.PERMISSION_GRANTED) {
            UpdateCheckHelper.ensureChannel(this);
            UpdateCheckHelper.schedulePeriodicCheck(this);
        }
    }

    @SuppressWarnings("deprecation")
    private void applyLegacySystemBarColors() {
        getWindow().setStatusBarColor(Color.parseColor("#101113"));
        getWindow().setNavigationBarColor(Color.parseColor("#101113"));
    }

    private void cancelPendingFileCb() {
        ValueCallback<Uri[]> cb = fileCb;
        fileCb = null;
        activeFileRequest = -1;
        if (cb != null) {
            try { cb.onReceiveValue(null); } catch (Throwable ignored) { }
        }
    }

    private void initWebView() {
        web = new WebView(this);
        web.setBackgroundColor(Color.parseColor("#101113"));
        root.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setTextZoom(100);               // 휴대폰 글꼴 크기 설정이 레이아웃을 깨지 않게
        s.setSupportZoom(false);
        s.setMediaPlaybackRequiresUserGesture(true);
        s.setUserAgentString(s.getUserAgentString() + " MyBuilderApp/" + BuildConfig.VERSION_NAME);
        CookieManager.getInstance().setAcceptCookie(true);

        Bridge bridge = new Bridge();
        web.addJavascriptInterface(bridge, "AndroidBridge");
        web.addJavascriptInterface(bridge, "AndroidApp");
        web.setWebViewClient(new Client());
        web.setWebChromeClient(new Chrome());
        web.setDownloadListener((url, ua, cd, mime, len) -> openExternal(Uri.parse(url)));
    }

    // ---------- 뒤로가기: 웹 → WebView 히스토리 → 2초 이내 두 번 누르면 종료 ----------
    private void handleBack() {
        if (customView != null) {
            hideCustomViewInternal();
            return;
        }
        if (isTrueFullscreen) {
            applyFullscreenMode(false);
            if (web != null) {
                try { web.evaluateJavascript("window.rdOnExitNativeFullscreen&&window.rdOnExitNativeFullscreen();", null); } catch (Throwable ignored) {}
            }
            return;
        }
        if (web == null || isFinishing() || isDestroyed() || backPending) return;
        interacted = true;
        backPending = true;
        final long generation = ++backGeneration;
        final WebView backView = web;
        mainHandler.postDelayed(() -> {
            if (generation == backGeneration && backPending) {
                backPending = false;
                ++backGeneration; // Ignore a callback arriving after this Back request expired.
            }
        }, BACK_TIMEOUT_MS);
        backView.evaluateJavascript(
                "(function(){try{return !!(window.rdHandleBack&&window.rdHandleBack());}catch(e){return false;}})()",
                v -> {
                    if (generation != backGeneration || web != backView) return;
                    backPending = false;
                    if (!resumed || isFinishing() || isDestroyed()) return;
                    if ("true".equals(v)) { lastExitBackAt = 0; return; }
                    if (backView.canGoBack()) { lastExitBackAt = 0; backView.goBack(); return; }
                    long now = SystemClock.elapsedRealtime();
                    if (lastExitBackAt != 0 && now - lastExitBackAt <= EXIT_WINDOW_MS) {
                        lastExitBackAt = 0;
                        finish();
                    } else {
                        lastExitBackAt = now;
                        toast("한 번 더 누르면 앱이 종료돼요");
                    }
                });
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        handleBack();
    }

    @Override protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        out.putInt(FILE_REQUEST_STATE, nextFileRequest);
        if (web != null) web.saveState(out);
    }
    @Override protected void onPause() {
        resumed = false;
        backPending = false;
        ++backGeneration;
        lastExitBackAt = 0;
        super.onPause();
        if (web != null) web.onPause();
        CookieManager.getInstance().flush();
    }
    @Override protected void onResume() {
        super.onResume();
        resumed = true;
        if (isTrueFullscreen) {
            applyFullscreenMode(true);
        }
        if (web != null) {
            web.onResume();
            checkForWebUpdate();
        }
    }
    @Override public void onUserInteraction() {
        super.onUserInteraction();
        interacted = true;
    }
    @Override public void onConfigurationChanged(Configuration configuration) {
        super.onConfigurationChanged(configuration);
        // Re-apply insets without reloading or recreating the WebView.
        getWindow().getDecorView().requestApplyInsets();
    }
    @Override protected void onDestroy() {
        resumed = false;
        pendingHtml = null;
        pendingSharedJs = null;
        checkingUpdate = false;
        isTrueFullscreen = false;
        mainHandler.removeCallbacksAndMessages(null);
        cancelPendingFileCb();
        if (Build.VERSION.SDK_INT >= 33 && backInvokedCallback != null) {
            try {
                getOnBackInvokedDispatcher().unregisterOnBackInvokedCallback(
                        (OnBackInvokedCallback) backInvokedCallback);
            } catch (Throwable ignored) { }
            backInvokedCallback = null;
        }
        hideCustomViewInternal();
        if (web != null) {
            if (root != null) root.removeView(web);
            try { web.destroy(); } catch (Throwable ignored) { }
            web = null;
        }
        super.onDestroy();
    }

    // ---------- Foreground web version check; never discard an active draft ----------
    private static String htmlVersion(byte[] body) {
        if (body == null) return null;
        Matcher m = HTML_VERSION.matcher(new String(body, StandardCharsets.UTF_8));
        return m.find() ? m.group(1) : null;
    }

    private void applyForceRefresh() {
        if (checkingUpdate || web == null || isFinishing() || isDestroyed()) return;
        pendingForceRefresh = false;
        checkingUpdate = true;
        UpdateCheckHelper.cancelUpdateNotification(this);
        new Thread(() -> {
            byte[] fresh = fetchFresh();
            String freshVer = htmlVersion(fresh);
            final boolean saved = fresh != null && saveOffline(fresh);
            if (saved && freshVer != null) {
                stagedVersion = freshVer;
                UpdateCheckHelper.saveLastSeenWeb(MainActivity.this, freshVer);
                UpdateCheckHelper.markNotified(MainActivity.this, freshVer);
            }
            runOnUiThread(() -> {
                checkingUpdate = false;
                if (web == null || isFinishing() || isDestroyed()) return;
                if (!saved) {
                    toast("최신 버전을 불러오지 못했어요. 네트워크를 확인해 주세요");
                    return;
                }
                pendingHtml = fresh;
                web.clearCache(true);
                web.reload();
                toast(freshVer != null ? "새 버전(v" + freshVer + ")을 적용했어요" : "최신 버전을 적용했어요");
            });
        }, "mybuilder-force-refresh").start();
    }

    private void checkForWebUpdate() {
        if (!resumed || !pageReady || checkingUpdate || isFinishing() || isDestroyed()
                || !isAppDoc(Uri.parse(web.getUrl() == null ? "" : web.getUrl()))) return;
        checkingUpdate = true;
        // The meta version is the actual rendered HTML, not merely the last remote response.
        web.evaluateJavascript("(function(){var m=document.querySelector('meta[name=rd-version]');return m?m.content:null;})()", value -> {
            if (!resumed || isFinishing() || isDestroyed()) { checkingUpdate = false; return; }
            final String current = value != null && value.matches("\\\"[0-9]+\\.[0-9]+\\.[0-9]+\\\"")
                    ? value.substring(1, value.length() - 1) : null;
            if (current == null) { checkingUpdate = false; return; }
            UpdateCheckHelper.saveLastSeenWeb(MainActivity.this, current);
            new Thread(() -> {
                UpdateCheckHelper.VersionInfo info = UpdateCheckHelper.fetchVersionInfo(APP_URL);
                String remote = info != null ? info.web : null;
                byte[] candidate = UpdateCheckHelper.newerVersion(remote, current) && !remote.equals(stagedVersion) ? fetchFresh() : null;
                // Pages can briefly serve mismatched version.json and HTML; never apply that pair.
                final byte[] verified = remote != null && remote.equals(htmlVersion(candidate)) ? candidate : null;
                // Persist before entering the UI thread; only mark successfully saved versions.
                final boolean saved = verified != null && saveOffline(verified);
                if (saved) {
                    stagedVersion = remote;
                    UpdateCheckHelper.saveLastSeenWeb(MainActivity.this, remote);
                    UpdateCheckHelper.cancelUpdateNotification(MainActivity.this);
                }
                runOnUiThread(() -> {
                    checkingUpdate = false;
                    if (!saved || isFinishing() || isDestroyed()) return;
                    if (!resumed || !pageReady) return;
                    if (interacted) {
                        toast("새 웹 버전이 준비됐어요. 작업을 마치고 앱을 다시 열면 적용돼요");
                        return;
                    }
                    web.evaluateJavascript("(function(){try{return !!(window.rdNai?.isBusy?.()||window.rd210PoseBusy?.()||window.rdV30Current?.()!=='home');}catch(e){return true;}})()", busy -> {
                        if (!resumed || !pageReady || interacted || isFinishing() || isDestroyed()
                                || !"false".equals(busy)) return;
                        pendingHtml = verified;
                        web.clearCache(true);
                        web.reload();
                    });
                });
            }, "mybuilder-version-check").start();
        });
    }

    // ---------- 페이지 로딩 ----------
    private boolean isAppDoc(Uri u) {
        Uri base = Uri.parse(APP_URL);
        if (u == null || !base.getScheme().equals(u.getScheme()) || !base.getHost().equalsIgnoreCase(u.getHost())
                || base.getPort() != u.getPort()) return false;
        String p = u.getPath() == null ? "" : u.getPath();
        String bp = base.getPath();
        return p.equals(bp) || p.equals(bp + "index.html") || p.equals(bp.substring(0, bp.length() - 1));
    }

    private boolean isOwnHost(Uri u) {
        Uri b = Uri.parse(APP_URL);
        if (u == null || b.getHost() == null) return false;
        String scheme = u.getScheme(), path = u.getPath(), bp = b.getPath();
        if (scheme == null || !scheme.equalsIgnoreCase(b.getScheme())) return false;
        if (!b.getHost().equalsIgnoreCase(u.getHost()) || b.getPort() != u.getPort()) return false;
        if (bp != null && !bp.isEmpty()) {
            String trimmed = bp.endsWith("/") ? bp.substring(0, bp.length() - 1) : bp;
            return path != null && (path.equals(trimmed) || path.startsWith(bp));
        }
        return true;
    }

    private class Client extends WebViewClient {
        @Override public void onPageStarted(WebView view, String url, Bitmap favicon) {
            pageReady = false;
            super.onPageStarted(view, url, favicon);
        }

        @Override public void onPageFinished(WebView view, String url) {
            super.onPageFinished(view, url);
            pageReady = isAppDoc(Uri.parse(url));
            if (pageReady && pendingForceRefresh) {
                applyForceRefresh();
                return;
            }
            checkForWebUpdate();
            if (pageReady) {
                deliverPendingSharedImage();
                mainHandler.postDelayed(MainActivity.this::maybeRequestNotificationPermission, 2500L);
            }
        }

        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
            if (!req.isForMainFrame() || !"GET".equals(req.getMethod()) || !isAppDoc(req.getUrl())) return null;
            byte[] body = pendingHtml;
            pendingHtml = null;
            if (body != null) {
                saveOffline(body);
            } else {
                Uri reqUrl = req.getUrl();
                boolean forceNet = reqUrl != null
                        && (reqUrl.getQueryParameter("t") != null || reqUrl.getQueryParameter("_r") != null);
                if (forceNet) {
                    body = fetchFresh();
                    if (body != null) saveOffline(body);
                }
                if (body == null) {
                    body = readOffline();
                    if (body == null) {
                        body = fetchFresh();
                        if (body != null) saveOffline(body);
                    }
                }
            }
            if (body == null) body = offlinePage().getBytes(StandardCharsets.UTF_8);
            Map<String, String> h = new HashMap<>();
            h.put("Cache-Control", "no-store");
            return new WebResourceResponse("text/html", "utf-8", 200, "OK", h, new ByteArrayInputStream(body));
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
            Uri u = req.getUrl();
            if (isOwnHost(u)) return false;
            openExternal(u);
            return true;
        }

        @Override
        public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
            if (view != web) return false;
            pageReady = false;
            backPending = false;
            checkingUpdate = false;
            isTrueFullscreen = false;
            ++backGeneration;
            lastExitBackAt = 0;
            cancelPendingFileCb();
            if (root != null) root.removeView(view);
            try { view.destroy(); } catch (Throwable ignored) {}
            web = null;
            if (!isFinishing() && !isDestroyed()) {
                initWebView();
                web.loadUrl(APP_URL);
            }
            return true;
        }
    }

    /** 캐시를 건너뛰고 최신 HTML 받기. 실패하면 null. */
    private byte[] fetchFresh() {
        HttpURLConnection c = null;
        try {
            URL url = new URL(APP_URL + "index.html?rdv=" + System.currentTimeMillis());
            c = (HttpURLConnection) url.openConnection();
            c.setConnectTimeout(6000);
            c.setReadTimeout(20000);
            c.setUseCaches(false);
            c.setRequestProperty("Cache-Control", "no-cache");
            c.setRequestProperty("Pragma", "no-cache");
            if (c.getResponseCode() != 200) return null;
            try (InputStream in = c.getInputStream()) {
                ByteArrayOutputStream bo = new ByteArrayOutputStream(1 << 20);
                byte[] buf = new byte[65536];
                int n;
                while ((n = in.read(buf)) != -1) {
                    if (bo.size() + n > MAX_HTML_BYTES) return null;
                    bo.write(buf, 0, n);
                }
                byte[] b = bo.toByteArray();
                String head = new String(b, 0, Math.min(b.length, 4096), StandardCharsets.UTF_8).toLowerCase();
                if (b.length < 2000 || !head.contains("<html")) return null;
                return b;
            }
        } catch (Exception e) {
            return null;
        } finally {
            if (c != null) c.disconnect();
        }
    }

    private synchronized boolean saveOffline(byte[] b) {
        android.util.AtomicFile file = new android.util.AtomicFile(offlineHtml);
        FileOutputStream out = null;
        try {
            File dir = offlineHtml.getParentFile();
            if (dir != null && !dir.exists()) dir.mkdirs();
            out = file.startWrite();
            out.write(b);
            file.finishWrite(out);
            return true;
        } catch (Exception ignored) {
            if (out != null) file.failWrite(out);
            return false;
        }
    }

    private synchronized byte[] readOffline() {
        try (InputStream in = new android.util.AtomicFile(offlineHtml).openRead()) {
            ByteArrayOutputStream bo = new ByteArrayOutputStream();
            byte[] buf = new byte[65536];
            int n;
            while ((n = in.read(buf)) != -1) bo.write(buf, 0, n);
            return bo.toByteArray();
        } catch (Exception e) {
            return null;
        }
    }

    private static String offlinePage() {
        return "<!DOCTYPE html><html lang=ko><head><meta charset=utf-8><meta name=viewport content='width=device-width,initial-scale=1'>"
                + "<title>NAI Builder</title><style>body{background:#101113;color:#E1DCD4;font:16px/1.6 sans-serif;display:flex;min-height:90vh;align-items:center;justify-content:center;text-align:center;padding:24px}"
                + "button{margin-top:16px;font-size:16px;padding:12px 22px;border-radius:12px;border:0;background:#F3EDE2;color:#111}</style></head>"
                + "<body><div><p>처음 한 번은 인터넷 연결이 필요해요.<br>연결한 뒤 다시 시도해 주세요.</p>"
                + "<button onclick='location.reload()'>다시 시도</button></div></body></html>";
    }

    private void openExternal(Uri u) {
        try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (ActivityNotFoundException ignored) { }
    }

    // ---------- 파일 선택(백업 불러오기) ----------
    private static Uri[] filterContentUris(Uri[] raw) {
        if (raw == null || raw.length == 0) return null;
        List<Uri> safe = new ArrayList<>(raw.length);
        for (Uri u : raw) {
            if (u != null && "content".equalsIgnoreCase(u.getScheme())) {
                safe.add(u);
            }
        }
        return safe.isEmpty() ? null : safe.toArray(new Uri[0]);
    }

    @SuppressWarnings("deprecation")
    private void applyFullscreenMode(final boolean enabled) {
        isTrueFullscreen = enabled;
        runOnUiThread(() -> {
            if (isFinishing() || isDestroyed()) return;
            View decor = getWindow().getDecorView();
            if (Build.VERSION.SDK_INT >= 30) {
                WindowInsetsController ic = getWindow().getInsetsController();
                if (enabled) {
                    getWindow().setDecorFitsSystemWindows(false);
                    if (ic != null) {
                        ic.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                        ic.hide(WindowInsets.Type.statusBars() | WindowInsets.Type.navigationBars());
                    }
                    if (root != null) root.setPadding(0, 0, 0, 0);
                } else {
                    if (ic != null) {
                        ic.show(WindowInsets.Type.statusBars() | WindowInsets.Type.navigationBars());
                    }
                    if (root != null) root.requestApplyInsets();
                }
            } else {
                if (enabled) {
                    decor.setSystemUiVisibility(
                            View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                                    | View.SYSTEM_UI_FLAG_FULLSCREEN
                                    | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                                    | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                                    | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                                    | View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
                } else {
                    decor.setSystemUiVisibility(View.SYSTEM_UI_FLAG_VISIBLE);
                }
            }
        });
    }

    private void hideCustomViewInternal() {
        runOnUiThread(() -> {
            if (customView == null) return;
            try {
                if (customViewContainer != null) {
                    customViewContainer.removeView(customView);
                    if (root != null) root.removeView(customViewContainer);
                }
            } catch (Throwable ignored) { }
            customView = null;
            customViewContainer = null;
            WebChromeClient.CustomViewCallback cb = customViewCallback;
            customViewCallback = null;
            if (web != null) web.setVisibility(View.VISIBLE);
            applyFullscreenMode(false);
            if (cb != null) {
                try { cb.onCustomViewHidden(); } catch (Throwable ignored) { }
            }
        });
    }

    private class Chrome extends WebChromeClient {
        @Override
        public void onShowCustomView(View view, CustomViewCallback callback) {
            if (customView != null) {
                if (callback != null) {
                    try { callback.onCustomViewHidden(); } catch (Throwable ignored) { }
                }
                return;
            }
            customView = view;
            customViewCallback = callback;
            customViewContainer = new FrameLayout(MainActivity.this);
            customViewContainer.setBackgroundColor(Color.BLACK);
            customViewContainer.addView(view, new FrameLayout.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
            if (root != null) {
                root.addView(customViewContainer, new FrameLayout.LayoutParams(
                        ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
            }
            if (web != null) web.setVisibility(View.GONE);
            applyFullscreenMode(true);
        }

        @Override
        public void onHideCustomView() {
            hideCustomViewInternal();
        }

        @Override
        public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
            cancelPendingFileCb();
            fileCb = cb;
            final int request = nextFileRequest;
            nextFileRequest = request == LAST_FILE_REQUEST ? FIRST_FILE_REQUEST : request + 1;
            activeFileRequest = request;
            try {
                Intent intent = p.createIntent();
                if (p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE) {
                    intent.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
                }
                String[] types = p.getAcceptTypes();
                if (types != null) {
                    boolean wantAll = false;
                    List<String> validMimes = new ArrayList<>();
                    for (String raw : types) {
                        if (raw == null) continue;
                        String t = raw.trim();
                        if (t.isEmpty()) continue;
                        if (t.contains("json") || t.contains(".json")) {
                            wantAll = true;
                            break;
                        }
                        if (t.contains("/")) validMimes.add(t);
                    }
                    if (wantAll) {
                        intent.setType("*/*");
                    } else if (validMimes.size() > 1) {
                        intent.setType("*/*");
                        intent.putExtra(Intent.EXTRA_MIME_TYPES, validMimes.toArray(new String[0]));
                    }
                }
                startActivityForResult(intent, request);
            } catch (Throwable e) {
                fileCb = null;
                activeFileRequest = -1;
                return false;
            }
            return true;
        }
    }

    @Override
    @SuppressWarnings("deprecation")
    protected void onActivityResult(int req, int res, Intent data) {
        if (req >= FIRST_FILE_REQUEST && req <= LAST_FILE_REQUEST) {
            if (req != activeFileRequest || fileCb == null) return;
            ValueCallback<Uri[]> cb = fileCb;
            fileCb = null;
            activeFileRequest = -1;
            Uri[] result = WebChromeClient.FileChooserParams.parseResult(res, data);
            if (result == null && res == RESULT_OK && data != null && data.getClipData() != null) {
                int cnt = data.getClipData().getItemCount();
                result = new Uri[cnt];
                for (int i = 0; i < cnt; i++) result[i] = data.getClipData().getItemAt(i).getUri();
            }
            cb.onReceiveValue(filterContentUris(result));
            return;
        }
        super.onActivityResult(req, res, data);
    }

    // ---------- JS 브리지 ----------
    private void toast(String m) { runOnUiThread(() -> Toast.makeText(this, m, Toast.LENGTH_SHORT).show()); }

    private static String safeName(String n) {
        if (n == null || n.trim().isEmpty()) n = "download";
        n = n.replaceAll("[\\\\/:*?\"<>|\\x00-\\x1f]", "_").trim();
        if (n.length() > 120) n = n.substring(n.length() - 120);
        n = n.replaceAll("^\\.+", "");
        if (n.isEmpty() || ".".equals(n) || "..".equals(n)) n = "download";
        return n;
    }

    private class Bridge {
        /** base64 데이터를 사진첩(이미지) 또는 다운로드 폴더(그 외)에 저장. 성공하면 true. */
        @JavascriptInterface
        public boolean saveBase64(String b64, String filename, String mime) {
            try {
                byte[] data = Base64.decode(b64, Base64.DEFAULT);
                String name = safeName(filename);
                if (mime == null || mime.isEmpty()) mime = "application/octet-stream";
                boolean image = mime.startsWith("image/");
                if (Build.VERSION.SDK_INT >= 29) {
                    ContentResolver r = getContentResolver();
                    ContentValues cv = new ContentValues();
                    cv.put(MediaStore.MediaColumns.DISPLAY_NAME, name);
                    cv.put(MediaStore.MediaColumns.MIME_TYPE, mime);
                    cv.put(MediaStore.MediaColumns.RELATIVE_PATH,
                            (image ? Environment.DIRECTORY_PICTURES : Environment.DIRECTORY_DOWNLOADS) + "/" + FOLDER);
                    cv.put(MediaStore.MediaColumns.IS_PENDING, 1);
                    Uri col = image ? MediaStore.Images.Media.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY)
                            : MediaStore.Downloads.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY);
                    Uri item = r.insert(col, cv);
                    if (item == null) return false;
                    try (OutputStream o = r.openOutputStream(item)) {
                        if (o == null) { r.delete(item, null, null); return false; }
                        o.write(data);
                    } catch (Throwable writeErr) {
                        try { r.delete(item, null, null); } catch (Throwable ignored) {}
                        return false;
                    }
                    cv.clear();
                    cv.put(MediaStore.MediaColumns.IS_PENDING, 0);
                    r.update(item, cv, null, null);
                    return true;
                } else {
                    if (checkSelfPermission(Manifest.permission.WRITE_EXTERNAL_STORAGE) != PackageManager.PERMISSION_GRANTED) {
                        runOnUiThread(() -> requestPermissions(new String[]{Manifest.permission.WRITE_EXTERNAL_STORAGE}, REQ_PERM));
                        toast("저장 권한을 허용한 뒤 다시 눌러 주세요");
                        return false;
                    }
                    File dir = new File(Environment.getExternalStoragePublicDirectory(
                            image ? Environment.DIRECTORY_PICTURES : Environment.DIRECTORY_DOWNLOADS), FOLDER);
                    if (!dir.exists()) dir.mkdirs();
                    File f = new File(dir, name);
                    try (FileOutputStream o = new FileOutputStream(f)) { o.write(data); }
                    MediaScannerConnection.scanFile(MainActivity.this, new String[]{f.getAbsolutePath()}, new String[]{mime}, null);
                    return true;
                }
            } catch (Throwable e) {
                return false;
            }
        }

        @JavascriptInterface
        public void copyText(String t) {
            runOnUiThread(() -> {
                ClipboardManager cm = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
                if (cm != null) cm.setPrimaryClip(ClipData.newPlainText("prompt", t == null ? "" : t));
            });
        }

        // Legacy bridge entry point remains available to saved/older HTML.
        @JavascriptInterface
        public void haptic() {
            hapticKind("tap", "normal");
        }

        @JavascriptInterface
        public void hapticKind(String kind, String strength) {
            if (kind == null) return;
            final int effect;
            switch (kind) {
                case "tap":
                    effect = "weak".equals(strength) ? HapticFeedbackConstants.CLOCK_TICK
                            : "strong".equals(strength) ? HapticFeedbackConstants.CONTEXT_CLICK
                            : HapticFeedbackConstants.KEYBOARD_TAP;
                    break;
                case "step": effect = HapticFeedbackConstants.CLOCK_TICK; break;
                case "heavy": effect = HapticFeedbackConstants.LONG_PRESS; break;
                case "copy": effect = HapticFeedbackConstants.CONTEXT_CLICK; break;
                case "success": effect = Build.VERSION.SDK_INT >= 30
                        ? HapticFeedbackConstants.CONFIRM : HapticFeedbackConstants.CONTEXT_CLICK; break;
                case "warn": effect = Build.VERSION.SDK_INT >= 30
                        ? HapticFeedbackConstants.REJECT : HapticFeedbackConstants.LONG_PRESS; break;
                default: return;
            }
            runOnUiThread(() -> {
                if (web == null || isFinishing() || isDestroyed() || !web.isShown() || !hasWindowFocus()) return;
                long now = android.os.SystemClock.elapsedRealtime();
                if (kind.equals(lastHapticKind) && now - lastHapticAt < 80L) return;
                lastHapticKind = kind;
                lastHapticAt = now;
                // No IGNORE_* flags: respect system and view haptic settings.
                web.performHapticFeedback(effect);
            });
        }

        @JavascriptInterface
        public void shareText(String t) {
            runOnUiThread(() -> {
                Intent i = new Intent(Intent.ACTION_SEND);
                i.setType("text/plain");
                i.putExtra(Intent.EXTRA_TEXT, t == null ? "" : t);
                try { startActivity(Intent.createChooser(i, "공유")); } catch (Exception ignored) { }
            });
        }

        @JavascriptInterface
        public void forceWebRefresh() {
            runOnUiThread(MainActivity.this::applyForceRefresh);
        }

        @JavascriptInterface
        public void setFullscreen(boolean enabled) {
            applyFullscreenMode(enabled);
        }

        private String clipJsonError(String reason) {
            try {
                return new org.json.JSONObject()
                        .put("ok", false)
                        .put("reason", reason == null ? "error" : reason)
                        .toString();
            } catch (Throwable ignored) {
                return "{\"ok\":false,\"reason\":\"error\"}";
            }
        }

        private String detectImageMime(byte[] head, String fallback) {
            if (head != null && head.length >= 12) {
                if ((head[0] & 0xff) == 0x89 && head[1] == 0x50 && head[2] == 0x4E && head[3] == 0x47) {
                    return "image/png";
                }
                if ((head[0] & 0xff) == 0xFF && (head[1] & 0xff) == 0xD8 && (head[2] & 0xff) == 0xFF) {
                    return "image/jpeg";
                }
                if (head[0] == 'R' && head[1] == 'I' && head[2] == 'F' && head[3] == 'F'
                        && head[8] == 'W' && head[9] == 'E' && head[10] == 'B' && head[11] == 'P') {
                    return "image/webp";
                }
                if (head[0] == 'G' && head[1] == 'I' && head[2] == 'F' && head[3] == '8') {
                    return "image/gif";
                }
            }
            if (fallback != null && fallback.startsWith("image/")) return fallback;
            return null;
        }

        /** 클립보드 이미지의 원본 바이트를 재인코딩 없이 base64 JSON으로 반환 (PNG/Stealth 메타데이터 보존). */
        @JavascriptInterface
        public String readClipboardImage() {
            try {
                ClipboardManager cm = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
                if (cm == null) return clipJsonError("error");
                if (!cm.hasPrimaryClip()) return clipJsonError("empty");
                ClipData clip = cm.getPrimaryClip();
                if (clip == null || clip.getItemCount() == 0) return clipJsonError("empty");

                ContentResolver cr = getContentResolver();
                String descMime = null;
                android.content.ClipDescription desc = clip.getDescription();
                if (desc != null) {
                    for (int m = 0; m < desc.getMimeTypeCount(); m++) {
                        String mt = desc.getMimeType(m);
                        if (mt != null && mt.startsWith("image/") && !"image/*".equalsIgnoreCase(mt)) {
                            descMime = mt;
                            break;
                        }
                    }
                }

                boolean sawAnyContent = false;
                for (int i = 0; i < clip.getItemCount(); i++) {
                    ClipData.Item item = clip.getItemAt(i);
                    if (item == null) continue;
                    Uri uri = item.getUri();
                    if (uri != null && "content".equalsIgnoreCase(uri.getScheme())) {
                        sawAnyContent = true;
                        String crMime = null;
                        try { crMime = cr.getType(uri); } catch (Throwable ignored) {}
                        String candidateMime = (crMime != null && crMime.startsWith("image/") && !"image/*".equalsIgnoreCase(crMime)) ? crMime : descMime;
                        byte[] raw;
                        try (InputStream in = cr.openInputStream(uri)) {
                            if (in == null) continue;
                            // Inspect first 12 bytes magic header before buffering full image
                            byte[] head = new byte[12];
                            int hLen = 0, hr;
                            while (hLen < 12 && (hr = in.read(head, hLen, 12 - hLen)) != -1) hLen += hr;
                            if (hLen == 0) continue;
                            byte[] hSlice = (hLen == 12) ? head : java.util.Arrays.copyOf(head, hLen);
                            if (detectImageMime(hSlice, null) == null) continue;
                            ByteArrayOutputStream bo = new ByteArrayOutputStream(65536);
                            bo.write(head, 0, hLen);
                            byte[] buf = new byte[32768];
                            int n;
                            while ((n = in.read(buf)) != -1) {
                                if (bo.size() + n > MAX_CLIPBOARD_IMAGE_BYTES) {
                                    return clipJsonError("too_large");
                                }
                                bo.write(buf, 0, n);
                            }
                            raw = bo.toByteArray();
                            bo = null;
                        } catch (SecurityException se) {
                            return clipJsonError("permission_denied");
                        } catch (OutOfMemoryError oom) {
                            return clipJsonError("too_large");
                        }
                        String mime = detectImageMime(raw, candidateMime);
                        if (mime == null) continue;
                        String ext = mime.contains("webp") ? "webp"
                                : (mime.contains("jpeg") || mime.contains("jpg")) ? "jpg"
                                : mime.contains("gif") ? "gif" : "png";
                        String b64 = Base64.encodeToString(raw, Base64.NO_WRAP);
                        raw = null;
                        return new org.json.JSONObject()
                                .put("ok", true)
                                .put("mime", mime)
                                .put("name", "clipboard." + ext)
                                .put("base64", b64)
                                .toString();
                    } else {
                        try {
                            CharSequence txt = item.coerceToText(MainActivity.this);
                            if (txt != null && txt.length() > 0) sawAnyContent = true;
                        } catch (Throwable ignored) {}
                    }
                }
                return clipJsonError(sawAnyContent ? "no_image" : "empty");
            } catch (SecurityException se) {
                return clipJsonError("permission_denied");
            } catch (OutOfMemoryError oom) {
                return clipJsonError("too_large");
            } catch (Throwable e) {
                return clipJsonError("error");
            }
        }

        @JavascriptInterface
        public String appVersion() { return BuildConfig.VERSION_NAME; }
    }
}
