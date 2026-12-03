/* Assessment – one question at a time, autosaved draft, review & submit */
(function () {
    'use strict';
    const SMEC = window.SMEC, $ = SMEC.$, esc = SMEC.esc, Q = SMEC.QUESTIONS;
    let draft = null, view = 'intro', profile = {};

    const TICK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M4 12l5 5L20 6"/></svg>';
    const CROSS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>';

    function persist() { SMEC.store.update(function (d) { d.draft = draft; }); }
    function answered() { return draft ? Object.keys(draft.answers).length : 0; }
    function catDone(id) { const qs = Q.filter(function (q) { return q.cat === id; }); return draft ? qs.filter(function (q) { return draft.answers[q.id] !== undefined; }).length : 0; }
    function show(v) { view = v; ['intro', 'quiz', 'review'].forEach(function (s) { $('#' + s).hidden = s !== v; }); renderSide(); }

    function renderSide() {
        const curCat = view === 'quiz' ? Q[draft.index].cat : null;
        const ready = SMEC.profileReady(profile);
        let html = '<li class="' + (ready ? 'done' : 'todo') + '"><a href="profile.html" style="display:flex;gap:10px;align-items:center;text-decoration:none">' + (ready ? TICK : CROSS) + 'Business Profile</a></li>';
        html += SMEC.CATEGORIES.map(function (c) {
            const n = catDone(c.id), full = n === 4;
            return '<li class="' + (full ? 'done' : 'todo') + (c.id === curCat ? ' current' : '') + '"><button type="button" data-cat="' + c.id + '"' + (draft ? '' : ' disabled') + (c.id === curCat ? ' aria-current="step"' : '') + '>' +
                (full ? TICK : CROSS) + '<span>' + c.name + '</span><span class="muted small" style="margin-left:auto">' + n + '/4</span></button></li>';
        }).join('');
        $('#steps').innerHTML = html;
        const cta = $('#side-cta');
        if (!draft) cta.textContent = SMEC.store.load().draft ? 'Continue' : 'Get Started';
        else if (answered() === Q.length) cta.textContent = 'Review & Submit';
        else cta.textContent = view === 'review' ? 'Continue answering' : 'Review answers';
    }

    function renderIntro() {
        const saved = SMEC.store.load().draft;
        $('#intro-alert').innerHTML = SMEC.profileReady(profile) ? '' :
            '<div class="alert alert-amber"><p>Tip: <a href="profile.html">complete your business profile</a> first so recommendations match your business.</p></div>';
        if (saved && Object.keys(saved.answers).length) {
            const n = Object.keys(saved.answers).length;
            $('#intro-actions').innerHTML = '<button type="button" class="btn" id="resume">Continue (' + n + '/' + Q.length + ' answered)</button><button type="button" class="btn btn-light" id="restart">Start over</button>';
            $('#resume').addEventListener('click', function () { draft = saved; startQuiz(); });
            $('#restart').addEventListener('click', function () {
                SMEC.confirm({ title: 'Start over?', message: 'Your ' + n + ' saved answers will be cleared.', confirmText: 'Start over', danger: true })
                    .then(function (ok) { if (ok) { draft = { answers: {}, index: 0, started: SMEC.today() }; persist(); startQuiz(); } });
            });
        } else {
            $('#intro-actions').innerHTML = '<button type="button" class="btn" id="begin">Get Started</button>';
            $('#begin').addEventListener('click', begin);
        }
        show('intro');
    }
    function begin() { draft = { answers: {}, index: 0, started: SMEC.today() }; persist(); startQuiz(); }
    function startQuiz() { show('quiz'); renderQ(); }

    function renderQ() {
        const q = Q[draft.index];
        $('#q-cat').textContent = SMEC.catName(q.cat);
        $('#q-counter').textContent = 'Question ' + (draft.index + 1) + ' of ' + Q.length;
        $('#segments').innerHTML = Q.map(function (x, i) { return '<span class="' + (i === draft.index ? 'cur' : draft.answers[x.id] !== undefined ? 'done' : '') + '"></span>'; }).join('');
        $('#segments').setAttribute('aria-valuenow', answered());
        $('#q-text').textContent = q.text;
        $('#q-error').textContent = '';
        SMEC.$$('.answer', $('#answers')).forEach(function (a) { a.remove(); });
        SMEC.SCALE.forEach(function (label, v) {
            const l = document.createElement('label');
            l.className = 'answer';
            l.innerHTML = '<input type="radio" name="ans" value="' + v + '" id="a' + v + '"' + (draft.answers[q.id] === v ? ' checked' : '') + '><span>' + label + '</span>';
            $('#answers').appendChild(l);
        });
        $('#prev').disabled = draft.index === 0;
        $('#next').textContent = draft.index === Q.length - 1 ? 'Review answers ›' : 'Next ›';
        renderSide();
    }

    function record() { const c = $('#answers input:checked'); if (!c) return false; draft.answers[Q[draft.index].id] = +c.value; return true; }

    function renderReview() {
        show('review');
        const n = answered(), missing = Q.length - n;
        $('#review-sub').textContent = n + ' of ' + Q.length + ' answered';
        $('#review-body').innerHTML = SMEC.CATEGORIES.map(function (c) {
            const k = catDone(c.id);
            return '<tr><td>' + c.name + '</td><td><span class="chip ' + (k === 4 ? 'chip-green' : 'chip-amber') + '">' + k + '/4 ' + (k === 4 ? 'complete' : 'answered') + '</span></td>' +
                '<td class="num"><button type="button" class="btn btn-text btn-sm" data-cat="' + c.id + '">' + (k === 4 ? 'Edit' : 'Answer') + '</button></td></tr>';
        }).join('');
        $('#submit').disabled = missing > 0;
        $('#review-alert').innerHTML = missing ? '<div class="alert alert-amber" style="margin-top:14px"><p>' + missing + ' question(s) still need an answer.</p></div>'
            : '<div class="alert alert-green" style="margin-top:14px"><p>All questions answered. Submit to see your readiness score.</p></div>';
        $('#review-title').focus();
    }

    function jumpTo(cat) {
        const i = Q.findIndex(function (q) { return q.cat === cat && draft.answers[q.id] === undefined; });
        draft.index = i >= 0 ? i : Q.findIndex(function (q) { return q.cat === cat; });
        persist(); startQuiz();
    }

    SMEC.page = function () {
        profile = SMEC.store.load().profile || {};
        $('#answers').addEventListener('change', function () { record(); persist(); $('#q-error').textContent = ''; renderQ(); $('#answers input:checked').focus(); });
        $('#q-form').addEventListener('submit', function (e) {
            e.preventDefault();
            if (!record()) { $('#q-error').textContent = 'Please choose an answer to continue.'; $('#answers input').focus(); return; }
            persist();
            if (draft.index < Q.length - 1) { draft.index++; persist(); renderQ(); $('#answers input').focus(); }
            else renderReview();
        });
        $('#prev').addEventListener('click', function () { record(); if (draft.index > 0) { draft.index--; persist(); renderQ(); } });
        $('#save-exit').addEventListener('click', function () { record(); persist(); SMEC.flash('Assessment saved. Continue any time from the dashboard.'); location.href = 'dashboard.html'; });
        $('#steps').addEventListener('click', function (e) { const b = e.target.closest('button[data-cat]'); if (b && draft) jumpTo(b.dataset.cat); });
        $('#review-body').addEventListener('click', function (e) { const b = e.target.closest('[data-cat]'); if (b) jumpTo(b.dataset.cat); });
        $('#back-q').addEventListener('click', startQuiz);
        $('#side-cta').addEventListener('click', function () {
            if (!draft) { const saved = SMEC.store.load().draft; if (saved) { draft = saved; startQuiz(); } else begin(); return; }
            if (view === 'review') startQuiz(); else { record(); persist(); renderReview(); }
        });
        $('#submit').addEventListener('click', function () {
            SMEC.confirm({ title: 'Submit assessment?', message: 'Your readiness score will be calculated and saved to your Archive.', confirmText: 'Submit' }).then(function (ok) {
                if (!ok) return;
                const scores = SMEC.scoreAnswers(draft.answers);
                const a = { id: SMEC.uid('a'), date: SMEC.today(), scores: scores, overall: SMEC.overall(scores), answers: draft.answers };
                SMEC.store.update(function (d) { d.assessments.push(a); d.draft = null; });
                SMEC.flash('Assessment submitted – here are your results.');
                location.href = 'results.html?id=' + encodeURIComponent(a.id);
            });
        });
        document.addEventListener('keydown', function (e) {
            if (view !== 'quiz' || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'radio') return;
            const n = parseInt(e.key, 10);
            if (n >= 1 && n <= 5) { const i = document.getElementById('a' + (n - 1)); i.checked = true; i.dispatchEvent(new Event('change', { bubbles: true })); }
        });

        const saved = SMEC.store.load().draft;
        if (SMEC.param('resume') && saved) { draft = saved; startQuiz(); }
        else { draft = null; renderIntro(); }
    };
})();
