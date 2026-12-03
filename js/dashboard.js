/* Dashboard – stats, improvement tasks (progress tracking), charts */
(function () {
    'use strict';
    const SMEC = window.SMEC, $ = SMEC.$, esc = SMEC.esc;
    const PER_PAGE = 5;
    let d, page = 1;

    /* Decorative illustration in place of the Figma hero image (export the real image from Figma to assets/ if preferred) */
    function heroArt() {
        const skins = ['#8d5524', '#c68642', '#e0ac69', '#f1c27d', '#ffdbac', '#a0662f', '#6b3e1f'];
        const shirts = ['#2f8f4e', '#2f6fd6', '#d24b3e', '#e08a2b', '#7b4bb7', '#d6b13a', '#1d9aa3'];
        let s = '<svg viewBox="0 0 330 170" xmlns="http://www.w3.org/2000/svg">';
        const rows = [{ y: 70, n: 7, r: 19, off: 12 }, { y: 125, n: 6, r: 21, off: 38 }];
        let k = 0;
        rows.forEach(function (row) {
            for (let i = 0; i < row.n; i++) {
                const x = row.off + i * 46, skin = skins[(k * 3) % skins.length], shirt = shirts[(k * 5) % shirts.length], hijab = k % 5 === 2;
                s += '<ellipse cx="' + x + '" cy="' + (row.y + row.r + 22) + '" rx="' + (row.r + 6) + '" ry="' + (row.r + 4) + '" fill="' + shirt + '"/>';
                if (hijab) s += '<circle cx="' + x + '" cy="' + (row.y + 2) + '" r="' + (row.r + 5) + '" fill="' + shirts[(k + 2) % shirts.length] + '"/>';
                s += '<circle cx="' + x + '" cy="' + row.y + '" r="' + row.r + '" fill="' + skin + '"/>';
                if (!hijab) s += '<path d="M' + (x - row.r) + ' ' + (row.y - 4) + 'a' + row.r + ' ' + row.r + ' 0 0 1 ' + row.r * 2 + ' 0q-' + row.r + '-' + (row.r * .55) + '-' + row.r * 2 + ' 0z" fill="#2b1d14" opacity="' + (k % 4 === 1 ? 0 : .85) + '"/>';
                s += '<circle cx="' + (x - row.r * .35) + '" cy="' + (row.y + 2) + '" r="1.8" fill="#1b1410"/><circle cx="' + (x + row.r * .35) + '" cy="' + (row.y + 2) + '" r="1.8" fill="#1b1410"/>' +
                    '<path d="M' + (x - 5) + ' ' + (row.y + 9) + 'q5 4 10 0" stroke="#1b1410" stroke-width="1.5" fill="none" stroke-linecap="round"/>';
                k++;
            }
        });
        return s + '</svg>';
    }

    function miniBars(values, labels, hiIndex, tipFn) {
        const max = Math.max.apply(null, values.concat([1]));
        return '<div class="mini-bars">' + values.map(function (v, i) {
            return '<span' + (i === hiIndex ? ' class="hi"' : '') + ' style="height:' + Math.max(6, v / max * 100) + '%" data-tip="' + esc(tipFn(i)) + '"></span>';
        }).join('') + '</div><div class="mini-labels" aria-hidden="true">' + labels.map(function (l) { return '<span>' + esc(l) + '</span>'; }).join('') + '</div>';
    }

    function renderStats() {
        const sorted = SMEC.store.sorted(d), latest = sorted[sorted.length - 1], st = SMEC.taskStats(d.tasks);
        let html = '';
        /* 1. Digital readiness */
        if (latest) {
            const vals = SMEC.CATEGORIES.map(function (c) { return latest.scores[c.id] || 0; });
            html += '<article class="card stat"><h3>Digital Readiness</h3><p class="card-sub">Readiness Level: ' + SMEC.levelFor(latest.overall).name + ' · ' + latest.overall + '/100</p>' +
                miniBars(vals, SMEC.CATEGORIES.map(function (c) { return c.name.charAt(0); }), vals.indexOf(Math.max.apply(null, vals)), function (i) { return SMEC.CATEGORIES[i].name + ': ' + vals[i]; }) +
                '<p class="stat-foot"><span class="dot"></span>updated ' + SMEC.fmtDate(latest.date) + SMEC.demoChip(latest.demo) + '</p></article>';
        } else {
            html += '<article class="card stat"><h3>Digital Readiness</h3><p class="card-sub">Not assessed yet</p><div class="empty" style="padding:14px">Take the assessment to see your level.</div></article>';
        }
        /* 2. Assessments */
        const recent = sorted.slice(-7);
        html += '<article class="card stat"><h3>Assessment Completed</h3><p class="card-sub">' + sorted.length + ' Assessment' + (sorted.length === 1 ? '' : 's') + '</p>' +
            (recent.length ? miniBars(recent.map(function (a) { return a.overall; }), recent.map(function (a) { return SMEC.fmtDate(a.date).split(' ')[1].charAt(0); }), recent.length - 1, function (i) { return SMEC.fmtDate(recent[i].date) + ': ' + recent[i].overall; })
                : '<div class="empty" style="padding:14px">No assessments yet.</div>') +
            '<p class="stat-foot"><span class="dot"></span>' + (latest ? 'last on ' + SMEC.fmtDate(latest.date) : 'start your first one') + '</p></article>';
        /* 3. Tasks */
        const tv = d.tasks.slice(0, 7);
        html += '<article class="card stat"><h3>Improvement Tasks</h3><p class="card-sub">' + d.tasks.length + ' tasks</p>' +
            (tv.length ? miniBars(tv.map(function (t) { return Math.max(t.progress, 4); }), tv.map(function (t, i) { return 'T' + (i + 1); }), tv.findIndex(function (t) { return t.progress > 0 && t.progress < 100; }), function (i) { return tv[i].title + ': ' + tv[i].progress + '%'; })
                : '<div class="empty" style="padding:14px">No tasks yet.</div>') +
            '<p class="stat-foot"><span class="dot"></span>average progress ' + st.avg + '%</p></article>';
        /* 4. Overview */
        const lastDone = d.tasks.filter(function (t) { return t.progress >= 100 && t.done; }).map(function (t) { return t.done; }).sort().pop();
        const delta = sorted.length > 1 ? latest.overall - sorted[sorted.length - 2].overall : null;
        html += '<article class="card stat"><h3>Digitalisation Overview</h3><p class="card-sub">Current Improvement Progress</p><ul class="overview">' +
            '<li><svg class="ok" viewBox="0 0 24 24" width="18" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M4 12l5 5L20 6"/></svg><div><strong>' + st.completed + ' Tasks Completed</strong><small>' + (lastDone ? 'latest ' + SMEC.fmtDate(lastDone) : 'none yet') + '</small></div></li>' +
            '<li><svg class="wait" viewBox="0 0 24 24" width="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg><div><strong>' + st.inProgress + ' Tasks In Progress</strong><small>' + st.planned + ' planned</small></div></li></ul>' +
            (delta !== null ? '<span class="pill-note"' + (delta < 0 ? ' style="background:var(--red-bg);color:var(--red-ink)"' : '') + '>' + (delta >= 0 ? '+' : '') + delta + ' pts since last assessment</span>' : '<span class="pill-note">Plan ' + st.avg + '% complete</span>') +
            '</article>';
        $('#stats').innerHTML = html;
    }

    function filtered() {
        const fs = $('#f-status').value, fp = $('#f-priority').value;
        return d.tasks.filter(function (t) { return (!fs || SMEC.taskStatus(t) === fs) && (!fp || t.priority === fp); })
            .sort(function (a, b) {
                const sa = a.progress >= 100 ? 1 : 0, sb = b.progress >= 100 ? 1 : 0;
                return sa - sb || SMEC.P_ORDER[a.priority] - SMEC.P_ORDER[b.priority];
            });
    }

    function renderTasks() {
        const list = filtered(), pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
        page = Math.min(page, pages);
        const rows = list.slice((page - 1) * PER_PAGE, page * PER_PAGE);
        const st = SMEC.taskStats(d.tasks);
        $('#tasks-sub').textContent = st.inProgress + ' task' + (st.inProgress === 1 ? '' : 's') + ' in progress';
        $('#task-body').innerHTML = rows.length ? rows.map(function (t) {
            const done = t.progress >= 100, l = t.priority;
            return '<tr data-id="' + esc(t.id) + '">' +
                '<td><label class="task-cell' + (done ? ' done' : '') + '"><input type="checkbox" class="cb" data-done' + (done ? ' checked' : '') + ' aria-label="Mark ' + esc(t.title) + ' as completed"><span>' + esc(t.title) + '</span>' + (t.demo ? '<span class="chip chip-demo">Sample</span>' : '') + '</label></td>' +
                '<td data-label="Cost" class="cost">' + SMEC.formatCost(t.cost, t.per).replace(' /month', '<br>/month') + '</td>' +
                '<td data-label="Priority"><span class="chip' + (l === 'High' ? ' chip-red' : l === 'Medium' ? ' chip-amber' : '') + '">' + l + '</span></td>' +
                '<td><div class="progress"><small>' + t.progress + '%</small><div class="bar' + (done ? ' green' : '') + '" role="progressbar" aria-label="Progress" aria-valuenow="' + t.progress + '" aria-valuemin="0" aria-valuemax="100"><span style="width:' + t.progress + '%"></span></div></div></td>' +
                '<td class="num"><button type="button" class="btn btn-text btn-sm" data-edit>Update</button></td></tr>';
        }).join('') : '<tr><td colspan="5"><div class="empty" style="margin:8px 0">' +
            (d.tasks.length ? '<h3>No tasks match the filters</h3><button type="button" class="btn btn-light btn-sm" data-clear>Clear filters</button>'
                : '<h3>No improvement tasks yet</h3><p>Add recommendations to your plan or create your own task.</p><a class="btn btn-sm" href="recommendations.html">Browse recommendations</a>') + '</div></td></tr>';
        $('#pg-cur').textContent = page; $('#pg-total').textContent = pages;
        $('#pg-prev').disabled = page <= 1; $('#pg-next').disabled = page >= pages;
    }

    function renderCharts() {
        const st = SMEC.taskStats(d.tasks);
        $('#donut').innerHTML = d.tasks.length ? SMEC.donut([
            { label: 'Completed', value: st.completed, color: 'var(--green)' },
            { label: 'In Progress', value: st.inProgress, color: 'var(--blue)' },
            { label: 'Planned', value: st.planned, color: 'var(--ink)' }], st.total ? Math.round(st.completed / st.total * 100) + '%' : '0%', 'completed')
            : '<div class="empty" style="margin-top:14px">No tasks to show.</div>';
        const latest = SMEC.store.latest(d);
        $('#area-chart').innerHTML = latest
            ? SMEC.barChart(SMEC.CATEGORIES.map(function (c) { return { label: c.name, value: latest.scores[c.id] || 0 }; }), { label: 'Digital readiness by area' })
            : '<div class="empty"><h3>No readiness data yet</h3><p>Complete an assessment to see your scores by area.</p><a class="btn btn-sm" href="assessment.html">Start assessment</a></div>';
        if (latest) $('#area-sub').innerHTML = 'Current readiness across six assessment areas · ' + SMEC.fmtDate(latest.date) + SMEC.demoChip(latest.demo);
    }

    function renderAll() { renderStats(); renderTasks(); renderCharts(); }

    function save(fn) { d = SMEC.store.update(fn); renderAll(); }

    function taskForm(t) {
        t = t || { progress: 0, priority: 'Medium', cat: 'marketing', cost: [0, 0] };
        return '<div class="field"><label for="m-title">Task</label><input id="m-title" maxlength="80" value="' + esc(t.title || '') + '" required><div class="err-msg" id="m-title-err"></div></div>' +
            '<div class="form-2"><div class="field"><label for="m-cat">Area</label><select id="m-cat">' + SMEC.CATEGORIES.map(function (c) { return '<option value="' + c.id + '"' + (c.id === t.cat ? ' selected' : '') + '>' + c.name + '</option>'; }).join('') + '</select></div>' +
            '<div class="field"><label for="m-priority">Priority</label><select id="m-priority">' + ['High', 'Medium', 'Low'].map(function (p) { return '<option' + (p === t.priority ? ' selected' : '') + '>' + p + '</option>'; }).join('') + '</select></div></div>' +
            '<div class="form-2"><div class="field"><label for="m-cmin">Cost from (RM/month)</label><input id="m-cmin" type="number" min="0" value="' + (t.cost ? t.cost[0] : 0) + '"></div>' +
            '<div class="field"><label for="m-cmax">Cost to (RM/month)</label><input id="m-cmax" type="number" min="0" value="' + (t.cost ? t.cost[1] : 0) + '"></div></div>' +
            '<div class="field"><label for="m-progress">Progress: <strong id="m-pv">' + t.progress + '%</strong> <span class="muted" id="m-ps">(' + SMEC.taskStatus(t) + ')</span></label>' +
            '<input id="m-progress" type="range" min="0" max="100" step="10" value="' + t.progress + '" style="padding:0;accent-color:var(--ink)"></div>';
    }
    function bindRange(dlg) {
        const r = $('#m-progress', dlg);
        r.addEventListener('input', function () { $('#m-pv', dlg).textContent = r.value + '%'; $('#m-ps', dlg).textContent = '(' + SMEC.taskStatus({ progress: +r.value }) + ')'; });
    }
    function readForm(dlg) {
        const title = $('#m-title', dlg).value.trim();
        $('#m-title-err', dlg).textContent = title ? '' : 'Please enter a task name.';
        if (!title) { $('#m-title', dlg).focus(); return null; }
        const a = Math.max(0, +$('#m-cmin', dlg).value || 0), b = Math.max(a, +$('#m-cmax', dlg).value || 0);
        return { title: title, cat: $('#m-cat', dlg).value, priority: $('#m-priority', dlg).value, cost: [a, b], per: 'month', progress: +$('#m-progress', dlg).value };
    }

    function openEdit(id) {
        const t = d.tasks.find(function (x) { return x.id === id; });
        const dlg = SMEC.modal('Update task', taskForm(t) + '<button type="button" class="btn btn-text btn-sm" data-del style="color:var(--red-ink);padding-left:0">Delete task</button>', {
            submitText: 'Save changes',
            onSubmit: function (form) {
                const v = readForm(form); if (!v) return false;
                save(function (data) {
                    const x = data.tasks.find(function (y) { return y.id === id; });
                    Object.assign(x, v);
                    if (x.progress >= 100 && !x.done) x.done = SMEC.today();
                    if (x.progress < 100) delete x.done;
                });
                SMEC.toast('Task updated – ' + v.progress + '% complete.', 'good');
            }
        });
        bindRange(dlg);
        $('[data-del]', dlg).addEventListener('click', function () {
            dlg.close(); dlg.remove();
            SMEC.confirm({ title: 'Delete this task?', message: '"' + t.title + '" will be removed from your plan.', confirmText: 'Delete', danger: true }).then(function (ok) {
                if (!ok) return;
                save(function (data) { data.tasks = data.tasks.filter(function (x) { return x.id !== id; }); });
                SMEC.toast('Task deleted.');
            });
        });
    }

    SMEC.page = function () {
        d = SMEC.store.load();
        SMEC.demoBanner($('#demo-slot'));
        $('#hero-art').innerHTML = heroArt();
        const u = SMEC.currentUser(), latest = SMEC.store.latest(d);
        if (d.profile && d.profile.businessName) $('#hero-sub').textContent = 'Hi ' + u.firstName + ', here is how ' + d.profile.businessName + ' is progressing on its digital journey.';
        if (d.draft) { $('#hero-cta').textContent = 'Continue Assessment'; $('#hero-cta').href = 'assessment.html?resume=1'; }
        else if (latest) { $('#hero-cta').textContent = 'Retake Assessment'; }
        renderAll();

        /* table interactions */
        $('#task-body').addEventListener('change', function (e) {
            if (!e.target.matches('[data-done]')) return;
            const id = e.target.closest('tr').dataset.id, on = e.target.checked;
            save(function (data) {
                const t = data.tasks.find(function (x) { return x.id === id; });
                if (on) { t.prevProgress = t.progress; t.progress = 100; t.done = SMEC.today(); }
                else { t.progress = t.prevProgress && t.prevProgress < 100 ? t.prevProgress : 50; delete t.done; }
            });
            SMEC.toast(on ? 'Task marked as completed.' : 'Task moved back to in progress.', 'good');
        });
        $('#task-body').addEventListener('click', function (e) {
            if (e.target.closest('[data-edit]')) openEdit(e.target.closest('tr').dataset.id);
            if (e.target.closest('[data-clear]')) { $('#f-status').value = ''; $('#f-priority').value = ''; renderTasks(); }
        });
        $('#pg-prev').addEventListener('click', function () { page--; renderTasks(); });
        $('#pg-next').addEventListener('click', function () { page++; renderTasks(); });

        /* filter menu */
        const fb = $('#filter-btn'), fm = $('#filter-menu');
        fb.addEventListener('click', function () { fm.hidden = !fm.hidden; fb.setAttribute('aria-expanded', String(!fm.hidden)); });
        document.addEventListener('click', function (e) { if (!fm.hidden && !e.target.closest('.rel')) { fm.hidden = true; fb.setAttribute('aria-expanded', 'false'); } });
        ['#f-status', '#f-priority'].forEach(function (s) { $(s).addEventListener('change', function () { page = 1; renderTasks(); }); });
        $('#f-clear').addEventListener('click', function () { $('#f-status').value = ''; $('#f-priority').value = ''; page = 1; renderTasks(); });

        $('#add-task').addEventListener('click', function () {
            const dlg = SMEC.modal('Add improvement task', taskForm(), {
                submitText: 'Add task',
                onSubmit: function (form) {
                    const v = readForm(form); if (!v) return false;
                    v.id = SMEC.uid('t'); if (v.progress >= 100) v.done = SMEC.today();
                    save(function (data) { data.tasks.push(v); });
                    SMEC.toast('Task added.', 'good');
                }
            });
            bindRange(dlg);
        });
    };
})();
