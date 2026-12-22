window.CLINIC_FINANCE_TRIAL = true;
setTimeout(function () {
  if (!window.CLINIC_DASHBOARD_READY) {
    document.getElementById('app').innerHTML = '<section class="login-page"><div class="login-card"><div class="clinic-mark"><i class="fa-solid fa-triangle-exclamation"></i></div><h1>تعذر بدء لوحة الإدارة</h1><p>لم يبدأ ملف اللوحة خلال المهلة. تأكدي من اتصال الإنترنت وتحميل ملفات <b>dashboard</b> و<b>js/config.js</b>، ثم أعيدي المحاولة.</p><button class="primary-btn" type="button" id="dashboardReload">إعادة المحاولة</button></div></section>';
    document.getElementById('dashboardReload').addEventListener('click', function () { location.reload(); });
  }
}, 15000);
