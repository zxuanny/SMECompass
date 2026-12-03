/* =====================================================================
   SMECompass – shared behaviour: auth guard, sidebar, toasts, dialogs
   ===================================================================== */
(function () {
    'use strict';
    const SMEC = (window.SMEC = window.SMEC || {});

    SMEC.$ = function (s, r) { return (r || document).querySelector(s); };
    SMEC.$$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
    SMEC.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
    SMEC.param = function (n) { return new URLSearchParams(location.search).get(n); };
    SMEC.uid = function (p) { return (p || 'id') + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); };
    SMEC.today = function () { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
    SMEC.fmtDate = function (iso, style) {
        if (!iso) return '—';
        const d = new Date(iso.length === 10 ? iso + 'T00:00:00' : iso);
        if (isNaN(d)) return iso;
        if (style === 'short') return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + String(d.getFullYear()).slice(2);
        if (style === 'stamp') return d.getDate() + ' ' + d.toLocaleString('en-GB', { month: 'short' }).toUpperCase();
        return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    };

    /* ---------- Auth (prototype – browser only) ---------- */
    SMEC.users = function () { try { return JSON.parse(SMEC.safeGet('smec.users') || '{}'); } catch (e) { return {}; } };
    SMEC.isLoggedIn = function () { return SMEC.safeGet('isLoggedIn') === 'true' && !!SMEC.safeGet('currentUser'); };
    SMEC.currentUser = function () {
        const id = SMEC.safeGet('currentUser'); if (!id) return null;
        const u = SMEC.users()[id] || {};
        return { id: id, firstName: u.firstName || id.split('@')[0], lastName: u.lastName || '', email: u.email || id };
    };
    SMEC.logout = function () { SMEC.safeRemove('isLoggedIn'); SMEC.safeRemove('currentUser'); location.href = 'login.html?loggedout=1'; };

    /* ---------- Toasts ---------- */
    SMEC.toast = function (msg, type) {
        let r = SMEC.$('.toast-region');
        if (!r) { r = document.createElement('div'); r.className = 'toast-region'; r.setAttribute('aria-live', 'polite'); document.body.appendChild(r); }
        const t = document.createElement('div');
        t.className = 'toast ' + (type || '');
        t.setAttribute('role', type === 'bad' ? 'alert' : 'status');
        t.textContent = msg;
        r.appendChild(t);
        setTimeout(function () { t.remove(); }, 3800);
    };
    SMEC.flash = function (msg, type) { SMEC.safeSet('smec.flash', JSON.stringify({ m: msg, t: type || 'good' })); };

    /* ---------- Dialogs ---------- */
    SMEC.confirm = function (o) {
        o = o || {};
        return new Promise(function (resolve) {
            const d = document.createElement('dialog');
            d.className = 'modal';
            d.setAttribute('aria-labelledby', 'cf-title');
            d.innerHTML = '<div class="modal-body"><h2 id="cf-title">' + SMEC.esc(o.title || 'Are you sure?') + '</h2><p class="muted">' + SMEC.esc(o.message || '') + '</p></div>' +
                '<div class="modal-actions"><button type="button" class="btn btn-light" value="no">' + SMEC.esc(o.cancelText || 'Cancel') + '</button>' +
                '<button type="button" class="btn ' + (o.danger ? 'btn-danger' : '') + '" value="ok">' + SMEC.esc(o.confirmText || 'Confirm') + '</button></div>';
            document.body.appendChild(d);
            function done(v) { d.close(); d.remove(); resolve(v); }
            d.addEventListener('cancel', function (e) { e.preventDefault(); done(false); });
            SMEC.$$('button', d).forEach(function (b) { b.addEventListener('click', function () { done(b.value === 'ok'); }); });
            d.showModal(); SMEC.$('button[value=ok]', d).focus();
        });
    };
    /** Modal with custom HTML; returns the dialog. onSubmit(form) → return false to keep open. */
    SMEC.modal = function (title, html, opts) {
        opts = opts || {};
        const d = document.createElement('dialog');
        d.className = 'modal' + (opts.wide ? ' wide' : '');
        d.setAttribute('aria-labelledby', 'md-title');
        d.innerHTML = '<form method="dialog" novalidate><div class="modal-body"><div class="row between"><h2 id="md-title" style="margin:0">' + SMEC.esc(title) + '</h2>' +
            '<button type="button" class="icon-btn" data-x aria-label="Close">✕</button></div><div style="margin-top:16px">' + html + '</div></div>' +
            (opts.submitText ? '<div class="modal-actions"><button type="button" class="btn btn-light" data-x>Cancel</button><button type="submit" class="btn">' + SMEC.esc(opts.submitText) + '</button></div>' : '<div style="height:14px"></div>') +
            '</form>';
        document.body.appendChild(d);
        function close() { d.close(); d.remove(); }
        SMEC.$$('[data-x]', d).forEach(function (b) { b.addEventListener('click', close); });
        d.addEventListener('cancel', function (e) { e.preventDefault(); close(); });
        SMEC.$('form', d).addEventListener('submit', function (e) {
            e.preventDefault();
            if (opts.onSubmit && opts.onSubmit(SMEC.$('form', d)) === false) return;
            close();
        });
        d.showModal();
        const first = SMEC.$('input,select,textarea', d); if (first) first.focus();
        return d;
    };

    /* ---------- Visual helpers ---------- */
    SMEC.levelChip = function (score) { const l = SMEC.levelFor(score); return '<span class="chip ' + l.chip + '">' + l.name + '</span>'; };
    SMEC.demoChip = function (on) { return on ? ' <span class="chip chip-demo" title="Example data, not from the database">Sample data</span>' : ''; };
    SMEC.ring = function (score, size) {
        size = size || 140;
        const sw = 12, r = (size - sw) / 2, c = 2 * Math.PI * r, off = c * (1 - score / 100);
        const col = { green: 'var(--green)', blue: 'var(--blue)', amber: 'var(--amber)', red: 'var(--red)' }[SMEC.levelFor(score).bar];
        return '<div class="ring" role="img" aria-label="Score ' + score + ' out of 100"><svg width="' + size + '" height="' + size + '">' +
            '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="#ecebea" stroke-width="' + sw + '"/>' +
            '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="' + col + '" stroke-width="' + sw + '" stroke-linecap="round" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/></svg>' +
            '<div class="lbl"><strong>' + score + '</strong><span>out of 100</span></div></div>';
    };
    SMEC.catBars = function (scores) {
        return SMEC.CATEGORIES.map(function (c) {
            const s = scores[c.id] || 0;
            return '<div class="cat-row"><span>' + c.name + '</span><div class="bar bar-lg ' + SMEC.levelFor(s).bar + '" role="progressbar" aria-label="' + c.name + '" aria-valuenow="' + s + '" aria-valuemin="0" aria-valuemax="100"><span style="width:' + s + '%"></span></div><span class="v">' + s + '</span></div>';
        }).join('');
    };
    /** Bar chart like Figma "Digital Readiness by Area" */
    SMEC.barChart = function (items, opts) {
        opts = opts || {};
        const W = 640, H = 230, pl = 32, pb = 28, pt = 8, iw = W - pl - 8, ih = H - pb - pt;
        const bw = Math.min(46, iw / items.length * 0.5);
        let g = '';
        [0, 20, 40, 60, 80, 100].forEach(function (v) {
            const y = pt + ih - v / 100 * ih;
            g += '<line class="gridline" x1="' + pl + '" x2="' + W + '" y1="' + y + '" y2="' + y + '"/><text x="' + (pl - 8) + '" y="' + (y + 4) + '" text-anchor="end">' + v + '</text>';
        });
        items.forEach(function (it, i) {
            const cx = pl + iw / items.length * (i + .5), h = it.value / 100 * ih;
            g += '<rect x="' + (cx - bw / 2) + '" y="' + (pt + ih - h) + '" width="' + bw + '" height="' + h + '" fill="' + (opts.color || 'var(--green)') + '"><title>' + SMEC.esc(it.label) + ': ' + it.value + '</title></rect>' +
                '<text x="' + cx + '" y="' + (H - 8) + '" text-anchor="middle">' + SMEC.esc(it.label) + '</text>';
        });
        return '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + SMEC.esc(opts.label || 'Bar chart') + ': ' +
            items.map(function (i) { return i.label + ' ' + i.value; }).join(', ') + '">' + g + '</svg>';
    };
    SMEC.donut = function (parts, centerNum, centerLbl) {
        const size = 190, sw = 26, r = (size - sw) / 2, c = 2 * Math.PI * r, total = parts.reduce(function (a, p) { return a + p.value; }, 0) || 1;
        let acc = 0, arcs = '';
        parts.forEach(function (p) {
            const len = p.value / total * c;
            if (len > 0) arcs += '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="' + p.color + '" stroke-width="' + sw + '" stroke-dasharray="' + Math.max(len - 3, 0.1).toFixed(1) + ' ' + c.toFixed(1) + '" stroke-dashoffset="' + (-acc).toFixed(1) + '"><title>' + p.label + ': ' + p.value + '</title></circle>';
            acc += len;
        });
        return '<div class="donut-wrap"><svg width="' + size + '" height="' + size + '" style="transform:rotate(-90deg)" role="img" aria-label="' +
            parts.map(function (p) { return p.label + ' ' + p.value; }).join(', ') + '">' +
            (total ? '' : '') + '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="#f0efed" stroke-width="' + sw + '"/>' + arcs + '</svg>' +
            '<div class="donut-center"><strong>' + centerNum + '</strong><span>' + centerLbl + '</span></div></div>';
    };

    SMEC.demoBanner = function (target) {
        if (!target || !SMEC.store.hasDemo()) return;
        const el = document.createElement('div');
        el.className = 'alert alert-info no-print';
        el.innerHTML = '<p><strong>Sample data.</strong> Items labelled "Sample data" are examples (Bruh Kitchen MITC), not real results.</p><button type="button" class="btn btn-light btn-sm">Clear sample data</button>';
        SMEC.$('button', el).addEventListener('click', function () {
            SMEC.confirm({ title: 'Clear sample data?', message: 'The sample profile, assessments and tasks will be removed. Your own data is kept.', confirmText: 'Clear sample data', danger: true })
                .then(function (ok) { if (ok) { SMEC.store.clearDemo(); SMEC.flash('Sample data cleared.'); location.reload(); } });
        });
        target.prepend(el);
    };

    /* ---------- Shell ---------- */
    function shell() {
        const body = document.body;
        if (body.dataset.auth === 'required' && !SMEC.isLoggedIn()) {
            location.replace('login.html?next=' + encodeURIComponent((location.pathname.split('/').pop() || 'dashboard.html') + location.search));
            return false;
        }
        /* sidebar user block */
        const slot = SMEC.$('[data-user]');
        if (slot && SMEC.isLoggedIn()) {
            const u = SMEC.currentUser();
            slot.innerHTML = '<div class="who"><span class="avatar" aria-hidden="true">' + SMEC.esc(u.firstName.charAt(0).toUpperCase()) + '</span><div><strong style="font-weight:500">' +
                SMEC.esc(u.firstName + ' ' + u.lastName) + '</strong><div class="muted small">' + SMEC.esc(u.email) + '</div></div></div>' +
                '<button type="button" class="btn btn-light btn-sm btn-block" data-logout>Log out</button>';
            SMEC.$('[data-logout]', slot).addEventListener('click', function () {
                SMEC.confirm({ title: 'Log out?', message: 'Your progress stays saved in this browser.', confirmText: 'Log out' }).then(function (ok) { if (ok) SMEC.logout(); });
            });
        }
        /* mobile nav */
        const tg = SMEC.$('.nav-toggle');
        if (tg) {
            const set = function (open) { body.classList.toggle('nav-open', open); tg.setAttribute('aria-expanded', String(open)); };
            tg.addEventListener('click', function () { set(!body.classList.contains('nav-open')); });
            const ov = SMEC.$('.sidebar-overlay'); if (ov) ov.addEventListener('click', function () { set(false); });
            document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && body.classList.contains('nav-open')) { set(false); tg.focus(); } });
        }
        /* flash message from previous page */
        const f = SMEC.safeGet('smec.flash');
        if (f) { SMEC.safeRemove('smec.flash'); try { const o = JSON.parse(f); SMEC.toast(o.m, o.t); } catch (e) { /* ignore */ } }
        if (SMEC.param('loggedout')) SMEC.toast('You have been logged out.', 'good');
        SMEC.$$('[data-when]').forEach(function (el) { el.hidden = (el.dataset.when === 'in') !== SMEC.isLoggedIn(); });
        return true;
    }

    document.addEventListener('DOMContentLoaded', function () {
        if (!shell()) return;
        if (typeof SMEC.page === 'function') SMEC.page();
    });
})();
