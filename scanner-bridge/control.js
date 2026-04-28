const $ = (id) => document.getElementById(id);

let latestInfo = null;
let latestStatus = null;
let latestError = null;
let latestLog = '';

const formatJson = (value) => JSON.stringify(value, null, 2);

const showToast = (message) => {
    const toast = $('toast');
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2200);
};

const setStatusBadge = (ok, label) => {
    const dot = $('statusDot');
    dot.classList.remove('ok', 'bad');
    dot.classList.add(ok ? 'ok' : 'bad');
    $('statusLabel').textContent = label;
};

const setCode = (id, value) => {
    $(id).textContent = value || '-';
};

const pickLastError = () => {
    const bridgeError = latestError?.result?.data?.lastError;
    const scanError = latestStatus?.status?.data?.lastScanError;
    const runtimeError = latestStatus?.status?.data?.lastBridgeError;
    const electronError = latestInfo?.lastElectronError;

    return bridgeError || scanError || runtimeError || electronError || null;
};

const render = () => {
    const statusOk = Boolean(latestStatus?.success && latestStatus?.status?.ok);
    setStatusBadge(statusOk, statusOk ? 'يعمل' : 'متوقف أو غير متاح');

    setCode('versionText', latestInfo?.version || latestStatus?.status?.data?.version);
    setCode('pidText', latestStatus?.status?.data?.pid || latestInfo?.pid);
    setCode('statusUrlText', latestInfo?.statusUrl);
    setCode('logPathText', latestInfo?.logPath || latestLog?.logPath);

    const lastError = pickLastError();

    if (lastError) {
        $('errorSummary').textContent = lastError.message || lastError.error?.message || lastError.event || 'يوجد خطأ مسجل';
        $('errorOutput').textContent = formatJson(lastError);
    } else {
        $('errorSummary').textContent = 'لا يوجد خطأ مسجل';
        $('errorOutput').textContent = 'No errors recorded.';
    }

    $('logOutput').textContent = latestLog || 'No log entries yet.';
};

const refresh = async () => {
    try {
        const [info, status, error, log] = await Promise.all([
            window.scannerBridge.getInfo(),
            window.scannerBridge.getStatus(),
            window.scannerBridge.getError(),
            window.scannerBridge.getLog(),
        ]);

        latestInfo = info?.success ? info : { error: info?.error || info };
        latestStatus = status;
        latestError = error;
        latestLog = log?.log || '';

        render();
    } catch (error) {
        latestError = {
            result: {
                data: {
                    lastError: {
                        event: 'control_refresh_failed',
                        message: error.message || String(error),
                        stack: error.stack || null,
                    },
                },
            },
        };
        setStatusBadge(false, 'خطأ في واجهة التحكم');
        render();
    }
};

const copyText = async (text, successMessage) => {
    try {
        await window.scannerBridge.copy(text);
        showToast(successMessage);
    } catch (error) {
        showToast(error.message || 'فشل النسخ');
    }
};

$('refreshBtn').addEventListener('click', refresh);
$('openStatusBtn').addEventListener('click', () => window.scannerBridge.openStatus());
$('openLogBtn').addEventListener('click', () => window.scannerBridge.openLogFolder());
$('copyInfoBtn').addEventListener('click', () => {
    copyText(formatJson({
        info: latestInfo,
        status: latestStatus,
    }), 'تم نسخ بيانات التشغيل');
});
$('copyErrorBtn').addEventListener('click', () => {
    copyText(formatJson(pickLastError() || { message: 'No errors recorded.' }), 'تم نسخ آخر خطأ');
});
$('copyLogBtn').addEventListener('click', () => {
    copyText(latestLog || 'No log entries yet.', 'تم نسخ اللوج');
});
$('restartBtn').addEventListener('click', async () => {
    await window.scannerBridge.restart();
});
$('quitBtn').addEventListener('click', async () => {
    await window.scannerBridge.quit();
});

refresh();
setInterval(refresh, 5000);
