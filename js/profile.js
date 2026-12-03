/* Business Profile */
(function () {
    'use strict';
    const SMEC = window.SMEC, $ = SMEC.$, esc = SMEC.esc;
    let d;

    const ICON = {
        check: '<svg viewBox="0 0 24 24" fill="none" stroke="var(--text)" stroke-width="2" aria-hidden="true"><path d="M4 12l5 5L20 6"/></svg>',
        cross: '<svg viewBox="0 0 24 24" fill="none" stroke="var(--muted)" stroke-width="2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
        edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
        phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="7" y="2" width="10" height="20" rx="2"/></svg>',
        msg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 5h16v11H8l-4 4z"/></svg>',
        gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/></svg>',
        fork: '<svg viewBox="0 0 24 24" width="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M7 2v8a2 2 0 0 0 2 2v10M11 2v8M7 6h4M17 2c-2 0-3 3-3 6s1 4 3 4v10"/></svg>'
    };
    const SOCIAL = {
        facebook: ['#1877f2', 'f'], whatsapp: ['#25d366', 'W'], instagram: ['#e1306c', 'IG'], threads: ['#111', '@'], tiktok: ['#111', '♪']
    };

    function monogram(name) {
        return (name || '?').split(/\s+/).filter(Boolean).slice(0, 2).map(function (w) { return w.charAt(0); }).join('').toUpperCase();
    }

    function render() {
        const p = d.profile || {}, root = $('#profile-root');
        if (!p.businessName) {
            root.innerHTML = '<div class="empty"><h3>Set up your business profile</h3><p>Tell us about your business so your assessment and recommendations fit your industry and size.</p><button type="button" class="btn" data-edit>Set up profile</button></div>';
            return;
        }
        const comp = SMEC.profileCompletion(p), tools = p.tools || [];
        const details = [['Business Name', p.businessName], ['Business Type', p.businessType], ['Business Size', p.businessSize],
            ['Years of Operation', p.yearsOperation ? p.yearsOperation + ' years' : ''], ['Number of Employees', p.employees], ['Location', p.location]];
        root.innerHTML =
            '<section class="banner" aria-label="Business">' +
            '<div class="who"><div class="logo-badge" aria-hidden="true">' + esc(monogram(p.businessName)) + '</div><div><h2>' + esc(p.businessName) + '</h2><p>' + esc(p.ownerRole || 'SME Owner / Manager') + SMEC.demoChip(p.demo) + '</p></div></div>' +
            '<div class="row"><a class="btn btn-ghost-dark btn-sm" href="assessment.html">' + ICON.phone + 'Assessment</a>' +
            '<a class="btn btn-ghost-dark btn-sm" href="errorReport.html">' + ICON.msg + 'Message</a>' +
            '<button type="button" class="btn btn-ghost-dark btn-sm" data-edit>' + ICON.gear + 'Edit Profile</button></div></section>' +

            '<div class="grid g-3">' +
            '<section class="card" aria-labelledby="h-det"><div class="card-head"><h3 id="h-det">Business Details</h3></div>' +
            '<div class="row between small" style="margin-bottom:6px"><span>Profile completion</span><strong>' + comp.pct + '%</strong></div>' +
            '<div class="bar' + (comp.pct === 100 ? ' green' : '') + '" role="progressbar" aria-label="Profile completion" aria-valuenow="' + comp.pct + '" aria-valuemin="0" aria-valuemax="100" style="margin-bottom:' + (comp.missing.length ? '6' : '18') + 'px"><span style="width:' + comp.pct + '%"></span></div>' +
            (comp.missing.length ? '<p class="small muted" style="margin-bottom:16px">Missing: ' + esc(comp.missing.join(', ')) + '</p>' : '') +
            '<dl class="field-list">' + details.map(function (x) { return '<dt>' + x[0] + '</dt>' + (x[1] ? '<dd>' + esc(x[1]) + '</dd>' : '<dd class="empty">Not provided</dd>'); }).join('') + '</dl></section>' +

            '<section class="card" aria-labelledby="h-tools"><div class="card-head"><h3 id="h-tools">Current Digital Tools</h3><button type="button" class="icon-btn" data-tools aria-label="Edit digital tools">' + ICON.edit + '</button></div>' +
            '<ul class="tools">' + SMEC.TOOLS.map(function (t) { const on = tools.indexOf(t) !== -1; return '<li class="' + (on ? '' : 'off') + '">' + (on ? ICON.check : ICON.cross) + '<span>' + esc(t) + '<span class="visually-hidden">' + (on ? ' (in use)' : ' (not in use)') + '</span></span></li>'; }).join('') + '</ul>' +
            '<h3 style="font-size:14px">Social</h3><div class="socials">' + SMEC.SOCIALS.map(function (s) {
                const link = p.socials && p.socials[s];
                return '<a href="' + esc(link || '#') + '" aria-label="' + s + (link ? '' : ' (not linked)') + '" style="background:' + SOCIAL[s][0] + ';color:#fff;font-size:9px;font-weight:700;text-decoration:none;opacity:' + (link ? 1 : .3) + '"' + (link && link !== '#' ? ' target="_blank" rel="noopener"' : '') + '>' + SOCIAL[s][1] + '</a>';
            }).join('') + '</div></section>' +

            '<section class="card" aria-labelledby="h-sum"><div class="card-head"><h3 id="h-sum">Business Summary</h3><button type="button" class="icon-btn" data-edit aria-label="Edit business summary">' + ICON.edit + '</button></div>' +
            '<div class="summary-title">' + ICON.fork + esc(p.businessName) + '</div>' +
            '<p style="color:var(--text-2);font-size:13px">' + (p.summary ? esc(p.summary) : '<em class="muted">Add a short description of your business.</em>') + '</p>' +
            '<div class="tiles">' +
            '<div class="tile dark"><small>Business Type</small><strong>' + esc(p.businessType === 'Food & Beverage' ? 'F&B' : (p.businessType || '—')) + '</strong></div>' +
            '<div class="tile"><small>Operating Hours</small><strong>' + esc(p.hours || '—') + '</strong></div>' +
            '<div class="tile dark"><small>Employees</small><strong>' + esc(p.employees || '—') + '</strong></div>' +
            '<div class="tile"><small>Since</small><strong>' + esc(p.since || '—') + '</strong></div>' +
            '</div></section></div>';
    }

    const TYPES = ['Food & Beverage', 'Retail & Wholesale', 'Manufacturing', 'Professional Services', 'Tourism & Hospitality', 'Agriculture', 'Logistics & Transport', 'Education & Training', 'Health & Wellness', 'Other'];

    function sel(id, label, opts, val, req) {
        return '<div class="field"><label for="' + id + '">' + label + (req ? ' *' : '') + '</label><select id="' + id + '"><option value="">Select</option>' +
            opts.map(function (o) { return '<option' + (o === val ? ' selected' : '') + '>' + o + '</option>'; }).join('') + '</select><div class="err-msg" id="' + id + '-err"></div></div>';
    }
    function inp(id, label, val, attrs, req) {
        return '<div class="field"><label for="' + id + '">' + label + (req ? ' *' : '') + '</label><input id="' + id + '" value="' + esc(val || '') + '" ' + (attrs || '') + '><div class="err-msg" id="' + id + '-err"></div></div>';
    }

    function openEdit() {
        const p = d.profile || {};
        const html = '<p class="small muted mt-0">Fields marked * are required.</p>' + inp('businessName', 'Business name', p.businessName, 'maxlength="60"', true) +
            '<div class="form-2">' + inp('ownerRole', 'Your role', p.ownerRole || 'SME Owner / Manager') + sel('businessType', 'Business type', TYPES, p.businessType, true) + '</div>' +
            '<div class="form-2">' + sel('businessSize', 'Business size', ['Micro', 'Small', 'Medium'], p.businessSize, true) + inp('employees', 'Number of employees', p.employees, 'type="number" min="1" max="1000"', true) + '</div>' +
            '<div class="form-2">' + inp('yearsOperation', 'Years of operation', p.yearsOperation, 'type="number" min="0" max="150"', true) + inp('since', 'Since (year)', p.since, 'type="number" min="1900" max="' + new Date().getFullYear() + '"') + '</div>' +
            '<div class="form-2">' + inp('hours', 'Operating hours', p.hours, 'placeholder="e.g. 9.00am–6.00pm"') + inp('location', 'Location (state)', p.location, 'placeholder="e.g. Melaka"') + '</div>' +
            '<div class="field"><label for="summary">Business summary</label><textarea id="summary" maxlength="400">' + esc(p.summary || '') + '</textarea></div>' +
            '<fieldset class="field" style="border:0;padding:0;margin:0 0 14px"><legend style="font-weight:500;font-size:13px;margin-bottom:6px">Current digital tools</legend><div class="form-2">' +
            SMEC.TOOLS.map(function (t, i) { return '<label class="check" style="margin-bottom:6px"><input type="checkbox" name="tool" value="' + esc(t) + '"' + ((p.tools || []).indexOf(t) !== -1 ? ' checked' : '') + '> ' + esc(t) + '</label>'; }).join('') + '</div></fieldset>' +
            '<fieldset style="border:0;padding:0;margin:0"><legend style="font-weight:500;font-size:13px;margin-bottom:6px">Social links (optional)</legend><div class="form-2">' +
            SMEC.SOCIALS.map(function (s) { return inp('s-' + s, s.charAt(0).toUpperCase() + s.slice(1), p.socials && p.socials[s] !== '#' ? p.socials[s] : '', 'type="url" placeholder="https://"'); }).join('') + '</div></fieldset>';

        const required = { businessName: 'Business name is required.', businessType: 'Choose a business type.', businessSize: 'Choose a business size.', employees: 'Enter the number of employees.', yearsOperation: 'Enter years of operation.' };
        const isNew = !p.businessName;
        SMEC.modal(isNew ? 'Set up business profile' : 'Edit business profile', html, {
            wide: true, submitText: 'Save profile',
            onSubmit: function (f) {
                let first = null;
                Object.keys(required).forEach(function (id) {
                    const el = $('#' + id, f), bad = !el.value.trim();
                    $('#' + id + '-err', f).textContent = bad ? required[id] : '';
                    el.closest('.field').classList.toggle('err', bad);
                    if (bad && !first) first = el;
                });
                SMEC.SOCIALS.forEach(function (s) {
                    const el = $('#s-' + s, f), bad = el.value && !/^https?:\/\/\S+\.\S+/.test(el.value.trim());
                    $('#s-' + s + '-err', f).textContent = bad ? 'Start with https://' : '';
                    if (bad && !first) first = el;
                });
                if (first) { first.focus(); return false; }
                d = SMEC.store.update(function (data) {
                    const np = {};
                    SMEC.PROFILE_FIELDS.forEach(function (fl) { np[fl.id] = $('#' + fl.id, f).value.trim(); });
                    np.tools = SMEC.$$('input[name=tool]:checked', f).map(function (c) { return c.value; });
                    np.socials = {};
                    SMEC.SOCIALS.forEach(function (s) { const v = $('#s-' + s, f).value.trim(); if (v) np.socials[s] = v; });
                    np.updated = SMEC.today();
                    data.profile = np;
                });
                render();
                SMEC.toast('Business profile saved.', 'good');
                if (isNew && !SMEC.store.latest(d)) setTimeout(function () {
                    SMEC.confirm({ title: 'Profile saved', message: 'Ready to take your digital readiness assessment? It takes about 10 minutes.', confirmText: 'Start assessment', cancelText: 'Later' })
                        .then(function (ok) { if (ok) location.href = 'assessment.html'; });
                }, 300);
            }
        });
    }

    function openTools() {
        const p = d.profile;
        SMEC.modal('Current digital tools', '<p class="small muted mt-0">Tick the tools your business uses today.</p>' + SMEC.TOOLS.map(function (t) {
            return '<label class="check" style="margin-bottom:10px"><input type="checkbox" name="tool" value="' + esc(t) + '"' + ((p.tools || []).indexOf(t) !== -1 ? ' checked' : '') + '> ' + esc(t) + '</label>';
        }).join(''), {
            submitText: 'Save tools',
            onSubmit: function (f) {
                d = SMEC.store.update(function (data) { data.profile.tools = SMEC.$$('input[name=tool]:checked', f).map(function (c) { return c.value; }); delete data.profile.demo; });
                render(); SMEC.toast('Digital tools updated.', 'good');
            }
        });
    }

    SMEC.page = function () {
        d = SMEC.store.load();
        SMEC.demoBanner($('#demo-slot'));
        render();
        $('#profile-root').addEventListener('click', function (e) {
            if (e.target.closest('[data-edit]')) openEdit();
            if (e.target.closest('[data-tools]')) openTools();
        });
        if (SMEC.param('setup') && !(d.profile && d.profile.businessName)) openEdit();
    };
})();
