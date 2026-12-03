/* Contact / error report form + Options page */
(function () {
    'use strict';
    const SMEC = window.SMEC, $ = SMEC.$;

    function setErr(id, msg) {
        const el = document.getElementById(id);
        document.getElementById(id + '-err').textContent = msg;
        el.closest('.field').classList.toggle('err', !!msg);
        el.setAttribute('aria-invalid', msg ? 'true' : 'false');
        return !msg;
    }

    /* BACKEND NOTE: POST to a PHP endpoint (e.g. contact.php) → error_reports table. */
    function initReport() {
        const f = $('#report-form'), desc = $('#r-desc');
        desc.addEventListener('input', function () { $('#r-count').textContent = desc.value.length; });
        f.addEventListener('reset', function () { ['r-email', 'r-page', 'r-desc'].forEach(function (i) { setErr(i, ''); }); setTimeout(function () { $('#r-count').textContent = '0'; }); });
        if (SMEC.isLoggedIn()) { const u = SMEC.currentUser(); $('#r-name').value = (u.firstName + ' ' + u.lastName).trim(); $('#r-email').value = u.email; }
        const checks = {
            'r-email': function () { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test($('#r-email').value.trim()) ? '' : 'Enter a valid email address.'; },
            'r-page': function () { return $('#r-page').value ? '' : 'Please choose a page.'; },
            'r-desc': function () { return desc.value.trim().length >= 20 ? '' : 'Please write at least 20 characters.'; }
        };
        Object.keys(checks).forEach(function (id) {
            const el = document.getElementById(id);
            el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', function () { if (el.getAttribute('aria-invalid') === 'true' && !checks[id]()) setErr(id, ''); });
        });
        f.addEventListener('submit', function (e) {
            e.preventDefault();
            let first = null;
            Object.keys(checks).forEach(function (id) { if (!setErr(id, checks[id]()) && !first) first = document.getElementById(id); });
            if (first) { first.focus(); return; }
            const ref = 'SC-' + Date.now().toString(36).toUpperCase().slice(-6);
            let all = []; try { all = JSON.parse(SMEC.safeGet('smec.reports') || '[]'); } catch (err) { all = []; }
            all.push({ ref: ref, at: new Date().toISOString(), name: $('#r-name').value.trim(), email: $('#r-email').value.trim(), type: $('#r-type').value, page: $('#r-page').value, msg: desc.value.trim() });
            SMEC.safeSet('smec.reports', JSON.stringify(all));
            f.hidden = true;
            const done = $('#report-done');
            done.hidden = false;
            done.innerHTML = '<div class="alert alert-green" tabindex="-1"><p><strong>Thank you! Your message has been received.</strong><br>Reference: <strong>' + ref + '</strong></p></div>' +
                '<p class="small muted">Prototype: messages are saved in this browser until the backend is connected.</p><div class="row"><button type="button" class="btn btn-light btn-sm" id="again">Send another</button><a class="btn btn-sm" href="dashboard.html">Back to dashboard</a></div>';
            $('#again').addEventListener('click', function () { f.reset(); f.hidden = false; done.hidden = true; });
            $('.alert', done).focus();
        });
    }

    function initOptions() {
        if (!SMEC.isLoggedIn()) return;
        function status() { const on = SMEC.store.hasDemo(); $('#demo-status').textContent = on ? 'Sample data is loaded.' : 'No sample data loaded.'; $('#clear-demo').disabled = !on; }
        status();
        $('#load-demo').addEventListener('click', function () { SMEC.store.seedDemo(); status(); SMEC.toast('Sample data loaded.', 'good'); });
        $('#clear-demo').addEventListener('click', function () {
            SMEC.confirm({ title: 'Clear sample data?', message: 'Your own data is kept.', confirmText: 'Clear', danger: true }).then(function (ok) { if (ok) { SMEC.store.clearDemo(); status(); SMEC.toast('Sample data cleared.', 'good'); } });
        });
        $('#reset-all').addEventListener('click', function () {
            SMEC.confirm({ title: 'Reset all your data?', message: 'This permanently deletes your profile, assessments and tasks from this browser.', confirmText: 'Reset everything', danger: true })
                .then(function (ok) { if (ok) { SMEC.store.resetAll(); status(); SMEC.toast('All data reset.', 'good'); } });
        });
    }

    SMEC.page = function () { if ($('#report-form')) initReport(); if ($('#reset-all')) initOptions(); };
})();
