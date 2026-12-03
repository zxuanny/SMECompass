/* Recommendations – filter & add to Improvement Tasks */
(function () {
    'use strict';
    const SMEC = window.SMEC, $ = SMEC.$, esc = SMEC.esc;
    let d, recs = [];
    const PCHIP = { High: 'chip-red', Medium: 'chip-amber', Low: '' };

    function added() { return d.tasks.map(function (t) { return t.recId; }); }
    function match(r) {
        const q = $('#f-q').value.trim().toLowerCase(), p = $('#f-p').value, c = $('#f-c').value, b = $('#f-b').value, s = $('#f-s').value;
        const isAdded = added().indexOf(r.id) !== -1;
        return (!q || (r.title + ' ' + r.desc + ' ' + SMEC.catName(r.cat)).toLowerCase().indexOf(q) !== -1) && (!p || r.priority === p) && (!c || r.cat === c) &&
            (b === '' || r.cost[1] <= +b) && (!s || (s === 'added') === isAdded);
    }
    function card(r) {
        const isAdded = added().indexOf(r.id) !== -1;
        return '<article class="rec" aria-labelledby="t-' + r.id + '"><div class="rec-top"><div class="row" style="gap:6px"><span class="chip ' + PCHIP[r.priority] + '">' + r.priority + ' priority</span><span class="chip">' + SMEC.catName(r.cat) + ' · ' + r.catScore + '/100</span></div>' +
            (isAdded ? '<span class="chip chip-green">✓ In Improvement Tasks</span>' : '') + '</div>' +
            '<h3 id="t-' + r.id + '">' + esc(r.title) + '</h3><p>' + esc(r.desc) + '</p>' +
            '<div class="facts"><div class="fact"><small>Estimated cost</small><strong>' + SMEC.formatCost(r.cost, r.per) + '</strong></div><div class="fact"><small>Expected impact</small><strong>' + r.impact + '</strong></div><div class="fact"><small>Timeframe</small><strong>' + esc(r.time) + '</strong></div></div>' +
            '<details><summary>Action steps (' + r.steps.length + ')</summary><ol>' + r.steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol></details>' +
            '<div class="rec-actions">' + (isAdded ? '<a class="btn btn-light btn-sm" href="dashboard.html#tasks">View in tasks</a>' : '<button type="button" class="btn btn-sm" data-add="' + r.id + '">+ Add to Improvement Tasks</button>') + '</div></article>';
    }
    function render() {
        const l = recs.filter(match), cnt = function (p) { return recs.filter(function (r) { return r.priority === p; }).length; };
        const inT = recs.filter(function (r) { return added().indexOf(r.id) !== -1; }).length;
        $('#rec-kpis').innerHTML = [['High priority', cnt('High'), 'var(--red-ink)'], ['Medium priority', cnt('Medium'), 'var(--amber-ink)'], ['Low priority', cnt('Low'), 'var(--text)'], ['In my tasks', inT + '/' + recs.length, 'var(--green-ink)']]
            .map(function (k) { return '<div class="card"><p class="card-sub" style="margin:0">' + k[0] + '</p><div style="font:700 26px var(--font-head);color:' + k[2] + '">' + k[1] + '</div></div>'; }).join('');
        $('#rec-count').textContent = 'Showing ' + l.length + ' of ' + recs.length + ' recommendations';
        $('#rec-list').innerHTML = l.length ? l.map(card).join('') : '<div class="empty"><h3>No matching recommendations</h3><p>Try another search or clear the filters.</p><button type="button" class="btn btn-light btn-sm" data-clear>Clear filters</button></div>';
    }
    function clear() { ['#f-q', '#f-p', '#f-c', '#f-b', '#f-s'].forEach(function (s) { $(s).value = ''; }); render(); }

    SMEC.page = function () {
        d = SMEC.store.load();
        SMEC.demoBanner($('#demo-slot'));
        const all = SMEC.store.sorted(d), want = SMEC.param('id');
        const a = all.find(function (x) { return x.id === want; }) || all[all.length - 1];
        if (!a) {
            $('#rec-kpis').hidden = true; $('#rec-filters').hidden = true;
            $('#rec-list').innerHTML = '<div class="empty"><h3>Recommendations appear after your first assessment</h3><p>We rank actions by priority, estimated cost and expected impact using your six area scores.</p><a class="btn" href="assessment.html">Start assessment</a></div>';
            return;
        }
        $('#rec-sub').innerHTML = 'Based on your assessment on ' + SMEC.fmtDate(a.date) + ' (' + a.overall + '% · ' + SMEC.levelFor(a.overall).name + ')' + SMEC.demoChip(a.demo);
        recs = SMEC.buildRecommendations(a.scores);
        $('#f-c').insertAdjacentHTML('beforeend', SMEC.CATEGORIES.map(function (c) { return '<option value="' + c.id + '">' + c.name + '</option>'; }).join(''));
        ['#f-p', '#f-c', '#f-b', '#f-s'].forEach(function (s) { $(s).addEventListener('change', render); });
        let t; $('#f-q').addEventListener('input', function () { clearTimeout(t); t = setTimeout(render, 150); });
        $('#f-clear').addEventListener('click', clear);
        $('#rec-list').addEventListener('click', function (e) {
            if (e.target.closest('[data-clear]')) clear();
            const b = e.target.closest('[data-add]'); if (!b) return;
            const r = recs.find(function (x) { return x.id === b.dataset.add; });
            d = SMEC.store.update(function (x) { x.tasks.push({ id: SMEC.uid('t'), title: r.title, cat: r.cat, cost: r.cost, per: r.per, priority: r.priority, progress: 0, recId: r.id }); });
            render();
            SMEC.toast('"' + r.title + '" added to Improvement Tasks.', 'good');
        });
        render();
    };
})();
