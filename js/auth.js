/* Sign In / Sign Up
   BACKEND NOTE: accounts live in localStorage for the prototype only.
   In production POST to PHP, use password_hash()/password_verify() and
   PHP sessions. Never keep passwords in the browser. */
(function () {
    'use strict';
    const SMEC = window.SMEC, $ = SMEC.$;

    async function hash(t) {
        try {
            const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('smec:' + t));
            return 'sha256:' + Array.from(new Uint8Array(b)).map(function (x) { return x.toString(16).padStart(2, '0'); }).join('');
        } catch (e) { return 'plain:' + t; }
    }
    function saveUsers(u) { SMEC.safeSet('smec.users', JSON.stringify(u)); }
    function setErr(id, msg) {
        const el = document.getElementById(id), box = document.getElementById(id + '-err');
        if (box) box.textContent = msg || '';
        if (el) { el.closest('.field').classList.toggle('err', !!msg); el.setAttribute('aria-invalid', msg ? 'true' : 'false'); }
        return !msg;
    }
    function alertBox(html, type) { $('#form-alert').innerHTML = html ? '<div class="alert alert-' + (type || 'red') + '"><p>' + html + '</p></div>' : ''; }
    function next() { const n = SMEC.param('next'); return n && /^[\w\-.]+\.html(\?[\w=&%\-.]*)?$/.test(n) ? n : 'dashboard.html'; }
    function signIn(id, to) { SMEC.safeSet('isLoggedIn', 'true'); SMEC.safeSet('currentUser', id); location.href = to; }
    const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    function liveClear(id, test) {
        const el = document.getElementById(id);
        el.addEventListener('input', function () { if (el.getAttribute('aria-invalid') === 'true' && !test()) setErr(id, ''); });
    }

    function initLogin() {
        if (SMEC.isLoggedIn()) alertBox('You are already signed in. <a href="dashboard.html">Go to your dashboard</a>.', 'info');
        else if (SMEC.param('next')) alertBox('Please sign in to view that page.', 'info');
        const remembered = SMEC.safeGet('smec.remember'); if (remembered) { $('#email').value = remembered; $('#remember').checked = true; }
        liveClear('email', function () { return EMAIL.test($('#email').value.trim()) ? '' : 'x'; });
        liveClear('password', function () { return $('#password').value ? '' : 'x'; });

        $('#login-form').addEventListener('submit', async function (e) {
            e.preventDefault();
            const email = $('#email').value.trim().toLowerCase(), pw = $('#password').value;
            let ok = setErr('email', EMAIL.test(email) ? '' : 'Please enter a valid email address.');
            ok = setErr('password', pw ? '' : 'Please enter your password.') && ok;
            if (!ok) { (EMAIL.test(email) ? $('#password') : $('#email')).focus(); return; }
            const u = SMEC.users()[email];
            if (!u) { alertBox('No account found for this email. <a href="signUp.html">Create an account</a>.'); return; }
            if (u.pass !== await hash(pw)) { setErr('password', 'Incorrect password. Please try again.'); $('#password').select(); return; }
            if ($('#remember').checked) SMEC.safeSet('smec.remember', email); else SMEC.safeRemove('smec.remember');
            SMEC.flash('Welcome back, ' + u.firstName + '!');
            signIn(email, next());
        });

        $('#demo-login').addEventListener('click', async function () {
            const all = SMEC.users(), id = 'demo@smecompass.example';
            if (!all[id]) { all[id] = { firstName: 'Aina', lastName: '(Sample)', email: id, pass: await hash('sample-account!'), demo: true }; saveUsers(all); }
            SMEC.safeSet('currentUser', id);
            if (!SMEC.store.load().seeded) SMEC.store.seedDemo();
            SMEC.flash('Signed in to the sample account – all data shown is example data.');
            signIn(id, next());
        });
    }

    function initSignup() {
        const pw = $('#password');
        const rules = { len: function (v) { return v.length >= 8; }, special: function (v) { return /[^A-Za-z0-9\s]/.test(v); } };
        pw.addEventListener('input', function () { SMEC.$$('#pw-rules li').forEach(function (li) { li.classList.toggle('ok', rules[li.dataset.rule](pw.value)); }); });
        const v = {
            firstname: function () { return $('#firstname').value.trim() ? '' : 'Please enter your first name.'; },
            lastname: function () { return $('#lastname').value.trim() ? '' : 'Please enter your last name.'; },
            email: function () {
                const e = $('#email').value.trim().toLowerCase();
                if (!EMAIL.test(e)) return 'Please enter a valid email address.';
                return SMEC.users()[e] ? 'An account with this email already exists. Sign in instead.' : '';
            },
            password: function () { return rules.len(pw.value) && rules.special(pw.value) ? '' : 'Use at least 8 characters including 1 special character.'; },
            confirm: function () { return $('#confirm').value && $('#confirm').value === pw.value ? '' : 'Passwords do not match.'; },
            terms: function () { return $('#terms').checked ? '' : 'Please agree to the Terms and Conditions.'; }
        };
        Object.keys(v).forEach(function (id) {
            liveClear(id, v[id]);
            if (id !== 'terms') document.getElementById(id).addEventListener('blur', function () { if (this.value) setErr(id, v[id]()); });
        });
        $('#terms').addEventListener('change', function () { if (this.checked) setErr('terms', ''); });

        $('#signup-form').addEventListener('submit', async function (e) {
            e.preventDefault();
            let first = null;
            Object.keys(v).forEach(function (id) { const m = v[id](); setErr(id, m); if (m && !first) first = document.getElementById(id); });
            if (first) { first.focus(); alertBox('Please fix the highlighted fields.'); return; }
            const email = $('#email').value.trim().toLowerCase(), all = SMEC.users();
            all[email] = { firstName: $('#firstname').value.trim(), lastName: $('#lastname').value.trim(), email: email, pass: await hash(pw.value), created: SMEC.today() };
            saveUsers(all);
            SMEC.flash('Account created! Start by setting up your business profile.');
            signIn(email, 'profile.html?setup=1');
        });
    }

    SMEC.page = function () {
        SMEC.$$('[data-toggle]').forEach(function (b) {
            b.addEventListener('click', function () {
                const i = document.getElementById(b.dataset.toggle), show = i.type === 'password';
                i.type = show ? 'text' : 'password'; b.textContent = show ? 'Hide' : 'Show'; b.setAttribute('aria-pressed', String(show));
            });
        });
        if ($('#login-form')) initLogin();
        if ($('#signup-form')) initSignup();
    };
})();
