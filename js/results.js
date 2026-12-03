/* Assessment results */
(function () {
    'use strict';
    const SMEC = window.SMEC, $ = SMEC.$, esc = SMEC.esc;

    function insight(s) {
        if (s >= 70) return 'Strong – keep optimising.';
        if (s >= 60) return 'Good base – a few gaps remain.';
        if (s >= 40) return 'Partly in place – room to grow.';
        return 'Early stage – a priority area.';
    }

    function render(a, prev) {
        const l = SMEC.levelFor(a.overall), recs = SMEC.buildRecommendations(a.scores);
        const cats = SMEC.CATEGORIES.map(function (c) { return { c: c, s: a.scores[c.id] || 0 }; });
        const sorted = cats.slice().sort(function (x, y) { return y.s - x.s; });
        const delta = prev ? a.overall - prev.overall : null;
        $('#res-sub').innerHTML = 'Completed ' + SMEC.fmtDate(a.date) + SMEC.demoChip(a.demo);
        $('#res').innerHTML =
            '<div class="grid g-chart" style="margin-bottom:18px">' +
            '<section class="card" style="text-align:center"><h3>Overall Score</h3><div style="display:grid;place-items:center;margin:10px 0">' + SMEC.ring(a.overall, 160) + '</div>' +
            SMEC.levelChip(a.overall) + '<p style="margin:12px 0 6px;color:var(--text-2)">' + esc(l.summary) + '</p>' +
            (delta === null ? '<p class="small muted">First assessment – this is your baseline.</p>' : '<p class="small" style="color:' + (delta >= 0 ? 'var(--green-ink)' : 'var(--red-ink)') + '">' + (delta >= 0 ? '▲ +' : '▼ ') + delta + ' pts vs ' + SMEC.fmtDate(prev.date) + '</p>') +
            '<details class="small" style="text-align:left;margin-top:8px"><summary>How levels work</summary><p class="muted" style="margin:6px 0 0">Beginner 0–39 · Developing 40–59 · Intermediate 60–69 · Advanced 70–100</p></details></section>' +
            '<section class="card"><div class="card-head"><div><h3 style="margin:0">Digital Readiness by Area</h3><p class="card-sub">Six assessment areas, 0–100</p></div><div class="legend"><span><i style="background:var(--green)"></i>This assessment</span>' + (prev ? '<span><i style="background:#cfcdca"></i>Previous</span>' : '') + '</div></div>' +
            SMEC.barChart(cats.map(function (x) { return { label: x.c.name, value: x.s }; }), { label: 'Scores by area' }) +
            (prev ? '<p class="small muted" style="margin:8px 0 0">Change vs previous: ' + cats.map(function (x) { const dd = x.s - (prev.scores[x.c.id] || 0); return x.c.name + ' <strong style="color:' + (dd >= 0 ? 'var(--green-ink)' : 'var(--red-ink)') + '">' + (dd >= 0 ? '+' : '') + dd + '</strong>'; }).join(' · ') + '</p>' : '') +
            '</section></div>' +

            '<h2 style="font-size:17px;margin:6px 0 12px">Scores by area</h2><div class="grid g-3" style="margin-bottom:18px">' + cats.map(function (x) {
                const lv = SMEC.levelFor(x.s);
                return '<article class="card"><div class="row between"><h3 style="margin:0;font-size:14px">' + x.c.name + '</h3>' + SMEC.levelChip(x.s) + '</div>' +
                    '<div style="font:700 28px var(--font-head);margin:8px 0">' + x.s + '<span class="small muted" style="font-weight:400"> /100</span></div>' +
                    '<div class="bar bar-lg ' + lv.bar + '"><span style="width:' + x.s + '%"></span></div><p class="small muted" style="margin:10px 0 0">' + insight(x.s) + '</p></article>';
            }).join('') + '</div>' +

            '<div class="grid g-2" style="margin-bottom:18px">' +
            '<section class="card"><h3>Strengths</h3>' + sorted.slice(0, 2).map(function (x) {
                return '<div class="row between" style="padding:10px 0;border-bottom:1px solid var(--border)"><div><strong style="font-weight:500">' + x.c.name + '</strong><div class="small muted">' + esc(x.c.desc) + '</div></div><span class="chip chip-green">' + x.s + '</span></div>';
            }).join('') + '</section>' +
            '<section class="card"><h3>Areas for Improvement</h3>' + sorted.slice(-2).reverse().map(function (x) {
                const r = recs.find(function (y) { return y.cat === x.c.id; });
                return '<div class="row between" style="padding:10px 0;border-bottom:1px solid var(--border)"><div><strong style="font-weight:500">' + x.c.name + '</strong><div class="small muted">Start with: ' + esc(r.title) + '</div></div><span class="chip chip-red">' + x.s + '</span></div>';
            }).join('') + '</section></div>' +

            '<section class="hero no-print" style="min-height:0;margin:0"><div><h2 style="color:#fff;font-size:20px">' + recs.filter(function (r) { return r.priority === 'High'; }).length + ' high-priority recommendations</h2>' +
            '<p style="margin-bottom:0">Ranked using these scores, with estimated costs and expected impact.</p></div>' +
            '<div class="row"><a class="btn btn-onhero" href="recommendations.html?id=' + encodeURIComponent(a.id) + '">View recommendations</a><a class="btn btn-ghost-dark" href="assessment.html">Retake assessment</a></div></section>';
    }

    SMEC.page = function () {
        const d = SMEC.store.load();
        SMEC.demoBanner($('#demo-slot'));
        const s = SMEC.store.sorted(d);
        if (!s.length) {
            $('#res-actions').hidden = true;
            $('#res').innerHTML = '<div class="empty"><h3>No results yet</h3><p>Complete an assessment to see your score, area breakdown, strengths and areas for improvement.</p><a class="btn" href="assessment.html">Start assessment</a></div>';
            return;
        }
        const want = SMEC.param('id');
        let i = s.findIndex(function (a) { return a.id === want; });
        if (want && i < 0) SMEC.toast('Assessment not found – showing your latest result.', 'bad');
        if (i < 0) i = s.length - 1;
        const sel = $('#res-select');
        sel.innerHTML = s.slice().reverse().map(function (a) { return '<option value="' + esc(a.id) + '">' + SMEC.fmtDate(a.date) + ' – ' + a.overall + '%' + (a.demo ? ' (sample)' : '') + '</option>'; }).join('');
        sel.value = s[i].id;
        sel.addEventListener('change', function () {
            const k = s.findIndex(function (a) { return a.id === sel.value; });
            history.replaceState(null, '', 'results.html?id=' + encodeURIComponent(sel.value));
            render(s[k], s[k - 1]);
        });
        $('#print').addEventListener('click', function () { window.print(); });
        render(s[i], s[i - 1]);
    };
})();
