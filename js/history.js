/* Archive – assessment history with search, filters, sorting, details */
(function () {
    'use strict';
    const SMEC = window.SMEC, $ = SMEC.$, esc = SMEC.esc;
    let rows = [], key = 'date', dir = -1;

    function build(d) {
        const s = SMEC.store.sorted(d);
        return s.map(function (a, i) {
            const lvl = SMEC.levelFor(a.overall).name;
            return Object.assign({}, a, {
                level: lvl, change: i ? a.overall - s[i - 1].overall : null, prev: i ? s[i - 1] : null,
                hay: (SMEC.fmtDate(a.date) + ' ' + SMEC.fmtDate(a.date, 'short') + ' ' + new Date(a.date).toLocaleString('en-GB', { month: 'long' }) + ' ' + lvl).toLowerCase()
            });
        });
    }
    function list() {
        const q = $('#h-search').value.trim().toLowerCase(), lv = $('#h-level').value, f = $('#h-from').value, t = $('#h-to').value;
        return rows.filter(function (r) { return (!q || r.hay.indexOf(q) !== -1) && (!lv || r.level === lv) && (!f || r.date >= f) && (!t || r.date <= t); })
            .sort(function (a, b) { return (a[key] < b[key] ? -1 : a[key] > b[key] ? 1 : 0) * dir; });
    }
    function render() {
        const l = list();
        $('#h-count').textContent = 'Showing ' + l.length + ' of ' + rows.length + ' assessment' + (rows.length === 1 ? '' : 's');
        $('#h-body').innerHTML = l.length ? l.map(function (r) {
            return '<tr><td><strong style="font-weight:500">Digital Readiness Assessment</strong>' + SMEC.demoChip(r.demo) + '</td>' +
                '<td data-label="Score"><strong>' + r.overall + '%</strong></td><td>' + SMEC.levelChip(r.overall) + '</td>' +
                '<td data-label="Change">' + (r.change === null ? '<span class="muted">Baseline</span>' : '<span style="color:' + (r.change >= 0 ? 'var(--green-ink)' : 'var(--red-ink)') + ';font-weight:500">' + (r.change >= 0 ? '▲ +' : '▼ ') + r.change + '</span>') + '</td>' +
                '<td data-label="Completed">' + SMEC.fmtDate(r.date, 'short') + '</td>' +
                '<td><div class="row" style="gap:6px;flex-wrap:nowrap"><a class="btn btn-light btn-sm" href="results.html?id=' + encodeURIComponent(r.id) + '">View</a>' +
                '<button type="button" class="btn btn-text btn-sm" data-quick="' + esc(r.id) + '">Details</button>' +
                '<button type="button" class="btn btn-text btn-sm" data-del="' + esc(r.id) + '" aria-label="Delete assessment from ' + SMEC.fmtDate(r.date) + '">Delete</button></div></td></tr>';
        }).join('') : '<tr><td colspan="6"><div class="empty" style="margin:10px 0">' + (rows.length
            ? '<h3>No assessments match</h3><button type="button" class="btn btn-light btn-sm" data-clear>Clear filters</button>'
            : '<h3>No assessments yet</h3><p>Completed assessments will appear here.</p><a class="btn btn-sm" href="assessment.html">Start assessment</a>') + '</div></td></tr>';
        SMEC.$$('th[aria-sort]').forEach(function (th) {
            const b = $('button', th), on = b.dataset.sort === key;
            th.setAttribute('aria-sort', on ? (dir > 0 ? 'ascending' : 'descending') : 'none');
            $('span', b).textContent = on ? (dir > 0 ? '▲' : '▼') : '';
        });
    }
    function clear() { ['#h-search', '#h-level', '#h-from', '#h-to'].forEach(function (s) { $(s).value = ''; }); render(); }

    SMEC.page = function () {
        let d = SMEC.store.load();
        SMEC.demoBanner($('#demo-slot'));
        rows = build(d);
        $('#h-level').insertAdjacentHTML('beforeend', SMEC.LEVELS.slice().reverse().map(function (l) { return '<option>' + l.name + '</option>'; }).join(''));
        let t; $('#h-search').addEventListener('input', function () { clearTimeout(t); t = setTimeout(render, 150); });
        ['#h-level', '#h-from', '#h-to'].forEach(function (s) { $(s).addEventListener('change', render); });
        $('#h-clear').addEventListener('click', clear);
        SMEC.$$('th button[data-sort]').forEach(function (b) {
            b.addEventListener('click', function () { if (key === b.dataset.sort) dir = -dir; else { key = b.dataset.sort; dir = -1; } render(); });
        });
        $('#h-body').addEventListener('click', function (e) {
            if (e.target.closest('[data-clear]')) clear();
            const q = e.target.closest('[data-quick]');
            if (q) {
                const r = rows.find(function (x) { return x.id === q.dataset.quick; });
                SMEC.modal('Assessment – ' + SMEC.fmtDate(r.date), '<div class="row" style="gap:20px;margin-bottom:10px">' + SMEC.ring(r.overall, 110) +
                    '<div>' + SMEC.levelChip(r.overall) + SMEC.demoChip(r.demo) + '<p class="small muted" style="margin:8px 0 0">' + esc(SMEC.levelFor(r.overall).summary) + '</p></div></div>' + SMEC.catBars(r.scores) +
                    '<div class="row" style="margin-top:16px"><a class="btn btn-sm" href="results.html?id=' + encodeURIComponent(r.id) + '">Open full results</a><a class="btn btn-light btn-sm" href="recommendations.html?id=' + encodeURIComponent(r.id) + '">Recommendations</a></div>');
            }
            const del = e.target.closest('[data-del]');
            if (del) {
                const r = rows.find(function (x) { return x.id === del.dataset.del; });
                SMEC.confirm({ title: 'Delete this assessment?', message: 'The assessment from ' + SMEC.fmtDate(r.date) + ' (' + r.overall + '%) will be permanently removed.', confirmText: 'Delete', danger: true }).then(function (ok) {
                    if (!ok) return;
                    d = SMEC.store.update(function (x) { x.assessments = x.assessments.filter(function (a) { return a.id !== r.id; }); });
                    rows = build(d); render(); SMEC.toast('Assessment deleted.');
                });
            }
        });
        $('#export').addEventListener('click', function () {
            const l = list(); if (!l.length) { SMEC.toast('Nothing to export.', 'bad'); return; }
            const head = ['Date', 'Overall', 'Level'].concat(SMEC.CATEGORIES.map(function (c) { return c.name; })).concat(['Source']);
            const csv = [head].concat(l.map(function (r) { return [r.date, r.overall, r.level].concat(SMEC.CATEGORIES.map(function (c) { return r.scores[c.id]; })).concat([r.demo ? 'Sample' : 'User']); }))
                .map(function (row) { return row.map(function (v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(','); }).join('\n');
            const a = document.createElement('a');
            a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
            a.download = 'smecompass-archive-' + SMEC.today() + '.csv';
            document.body.appendChild(a); a.click(); a.remove();
            SMEC.toast('Exported ' + l.length + ' assessment(s).', 'good');
        });
        render();
    };
})();
