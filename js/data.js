/* =====================================================================
   SMECompass – reference data, scoring rules and browser storage
   BACKEND NOTE: replace SMEC.store.load/save with fetch() calls to PHP
   endpoints once the MySQL backend is ready. Sample items carry demo:true.
   ===================================================================== */
(function () {
    'use strict';
    const SMEC = (window.SMEC = window.SMEC || {});

    /* Six assessment areas (as in the Figma "Digital Readiness by Area" chart) */
    SMEC.CATEGORIES = [
        { id: 'marketing',  name: 'Marketing',  desc: 'Online presence, social media and digital promotion.' },
        { id: 'ordering',   name: 'Ordering',   desc: 'How customers find, order and pay for your products.' },
        { id: 'financial',  name: 'Financial',  desc: 'Bookkeeping, invoicing, payments and financial records.' },
        { id: 'inventory',  name: 'Inventory',  desc: 'Stock tracking, purchasing and supplier management.' },
        { id: 'customer',   name: 'Customer',   desc: 'Customer data, feedback, loyalty and communication.' },
        { id: 'operations', name: 'Operations', desc: 'Daily processes, staff tools, security and backups.' }
    ];

    /* Answer scale used in the Figma assessment screen */
    SMEC.SCALE = ['Never', 'Rarely', 'Sometimes', 'Often', 'Always'];

    SMEC.QUESTIONS = [
        { id: 'mk1', cat: 'marketing', text: 'How often does your business use social media to promote products or services?' },
        { id: 'mk2', cat: 'marketing', text: 'How often do you update your business information online (Google, website, marketplace)?' },
        { id: 'mk3', cat: 'marketing', text: 'How often do you run digital promotions or paid ads?' },
        { id: 'mk4', cat: 'marketing', text: 'How often do you check which posts or ads bring in customers?' },

        { id: 'or1', cat: 'ordering', text: 'How often do customers order through a digital channel (QR menu, app, website, delivery platform)?' },
        { id: 'or2', cat: 'ordering', text: 'How often do customers pay using cashless methods (DuitNow QR, e-wallet, card)?' },
        { id: 'or3', cat: 'ordering', text: 'How often are orders recorded automatically instead of on paper?' },
        { id: 'or4', cat: 'ordering', text: 'How often do you use online delivery platforms such as GrabFood or ShopeeFood?' },

        { id: 'fi1', cat: 'financial', text: 'How often is your bookkeeping done with accounting software?' },
        { id: 'fi2', cat: 'financial', text: 'How often do you issue digital invoices or receipts?' },
        { id: 'fi3', cat: 'financial', text: 'How often do you review digital sales and expense reports?' },
        { id: 'fi4', cat: 'financial', text: 'How often are payments reconciled against your bank records digitally?' },

        { id: 'in1', cat: 'inventory', text: 'How often is stock tracked in a digital system?' },
        { id: 'in2', cat: 'inventory', text: 'How often do you get alerts or reports when stock is running low?' },
        { id: 'in3', cat: 'inventory', text: 'How often do you order from suppliers through digital channels?' },
        { id: 'in4', cat: 'inventory', text: 'How often do you use data to decide how much stock to buy?' },

        { id: 'cu1', cat: 'customer', text: 'How often do you record customer details in a digital database?' },
        { id: 'cu2', cat: 'customer', text: 'How often do you collect customer feedback or reviews online?' },
        { id: 'cu3', cat: 'customer', text: 'How often do you contact customers digitally (WhatsApp Business, email, SMS)?' },
        { id: 'cu4', cat: 'customer', text: 'How often do you reward returning customers through a membership or loyalty system?' },

        { id: 'op1', cat: 'operations', text: 'How often do staff use digital tools for daily tasks (scheduling, checklists, messaging)?' },
        { id: 'op2', cat: 'operations', text: 'How often is important business data backed up?' },
        { id: 'op3', cat: 'operations', text: 'How often are business accounts protected with strong passwords and two-factor authentication?' },
        { id: 'op4', cat: 'operations', text: 'How often do staff receive training on the digital tools you use?' }
    ];

    /* Readiness levels (as used in the Figma Archive table) */
    SMEC.LEVELS = [
        { min: 70, name: 'Advanced',     chip: 'chip-green', bar: 'green', summary: 'Digital tools are well embedded. Focus on optimising and scaling.' },
        { min: 60, name: 'Intermediate', chip: 'chip-blue',  bar: 'blue',  summary: 'Solid foundations are in place. Close the remaining gaps.' },
        { min: 40, name: 'Developing',   chip: 'chip-amber', bar: 'amber', summary: 'Some tools are in use, but adoption is uneven.' },
        { min: 0,  name: 'Beginner',     chip: 'chip-red',   bar: 'red',   summary: 'Early stage. Quick wins will make a visible difference.' }
    ];
    SMEC.levelFor = function (s) { return SMEC.LEVELS.find(function (l) { return s >= l.min; }); };
    SMEC.catName = function (id) { const c = SMEC.CATEGORIES.find(function (x) { return x.id === id; }); return c ? c.name : id; };

    SMEC.scoreAnswers = function (answers) {
        const out = {};
        SMEC.CATEGORIES.forEach(function (c) {
            const qs = SMEC.QUESTIONS.filter(function (q) { return q.cat === c.id; });
            const sum = qs.reduce(function (t, q) { return t + (answers[q.id] || 0); }, 0);
            out[c.id] = Math.round((sum / (qs.length * 4)) * 100);
        });
        return out;
    };
    SMEC.overall = function (scores) {
        return Math.round(SMEC.CATEGORIES.reduce(function (t, c) { return t + (scores[c.id] || 0); }, 0) / SMEC.CATEGORIES.length);
    };

    /* Recommendation library – budgets are indicative (RM) */
    SMEC.REC_LIBRARY = [
        { id: 'r-mk-presence', cat: 'marketing', title: 'Improve Online Presence', desc: 'Claim your Google Business Profile, keep opening hours and menu up to date, and post on social media weekly.', cost: [50, 300], per: 'month', impact: 'High', time: '2–4 weeks', steps: ['Claim and verify Google Business Profile', 'Add photos, hours and menu', 'Post 2–3 times a week on one main platform', 'Reply to reviews within 48 hours'] },
        { id: 'r-mk-ads', cat: 'marketing', title: 'Run Targeted Social Media Ads', desc: 'Promote best-selling items to nearby customers with a small, measurable monthly ad budget.', cost: [100, 500], per: 'month', impact: 'Medium', time: '1–2 weeks', steps: ['Pick one product to promote', 'Set a small daily budget', 'Track enquiries and orders from ads'] },
        { id: 'r-mk-track', cat: 'marketing', title: 'Track Marketing Results', desc: 'Record which posts and promotions lead to orders so you spend only on what works.', cost: [0, 0], per: 'once', impact: 'Medium', time: '1 week', steps: ['Use platform insights weekly', 'Note orders linked to each promotion', 'Stop promotions with no results'] },

        { id: 'r-or-pay', cat: 'ordering', title: 'Improve Digital Payment Options', desc: 'Accept DuitNow QR and e-wallets at the counter and on delivery to speed up checkout.', cost: [30, 200], per: 'month', impact: 'High', time: '1–2 weeks', steps: ['Apply for a merchant DuitNow QR', 'Display QR at counter and on receipts', 'Reconcile payments weekly'] },
        { id: 'r-or-qr', cat: 'ordering', title: 'Set Up QR-based Ordering', desc: 'Let dine-in customers order and pay from their phone to reduce waiting time and order errors.', cost: [50, 250], per: 'month', impact: 'High', time: '2–3 weeks', steps: ['Compare 2–3 QR ordering providers', 'Upload menu with photos and prices', 'Train staff and place QR codes on tables'] },
        { id: 'r-or-delivery', cat: 'ordering', title: 'Join a Delivery Platform', desc: 'List on GrabFood or ShopeeFood to reach customers beyond walk-in traffic.', cost: [0, 0], per: 'once', impact: 'Medium', time: '2–4 weeks', steps: ['Prepare SSM and menu photos', 'Register as a merchant', 'Set delivery-friendly menu and prices'] },

        { id: 'r-fi-records', cat: 'financial', title: 'Improve Sales Record-Keeping', desc: 'Move daily sales and expenses from paper into cloud accounting so reports are always ready.', cost: [50, 300], per: 'month', impact: 'High', time: '1 month', steps: ['Choose a local cloud accounting tool', 'Connect POS or bank feed', 'Record expenses with receipt photos', 'Review a monthly profit & loss report'] },
        { id: 'r-fi-einvoice', cat: 'financial', title: 'Prepare for e-Invoicing', desc: 'Issue digital invoices and receipts so records are consistent and ready for compliance.', cost: [0, 150], per: 'month', impact: 'Medium', time: '1–2 months', steps: ['Check if your accounting tool supports e-invoicing', 'Update customer and product records', 'Issue invoices from the system'] },
        { id: 'r-fi-grant', cat: 'financial', title: 'Check Digitalisation Grant Eligibility', desc: 'Government programmes may co-fund approved digital solutions. Check current intakes on official agency websites.', cost: [0, 0], per: 'once', impact: 'High', time: '1 week', steps: ['Prepare SSM and financial statements', 'Check current programmes on official websites', 'Shortlist approved vendors'] },

        { id: 'r-in-system', cat: 'inventory', title: 'Implement Digital Inventory System', desc: 'Track stock in a POS or inventory app to cut waste, avoid stock-outs and see what sells.', cost: [100, 500], per: 'month', impact: 'High', time: '1–2 months', steps: ['Count and label current stock', 'Enter items with reorder levels', 'Record stock-in and stock-out daily'] },
        { id: 'r-in-alerts', cat: 'inventory', title: 'Set Low-Stock Alerts', desc: 'Get notified before key ingredients or products run out.', cost: [0, 0], per: 'once', impact: 'Medium', time: '1 week', steps: ['Mark your top 20 items', 'Set minimum stock levels', 'Assign who reorders when alerted'] },
        { id: 'r-in-supplier', cat: 'inventory', title: 'Order from Suppliers Digitally', desc: 'Use supplier portals or WhatsApp Business catalogues to keep a record of every order.', cost: [0, 100], per: 'month', impact: 'Low', time: '2 weeks', steps: ['List main suppliers', 'Agree on a digital ordering channel', 'Keep order history in one place'] },

        { id: 'r-cu-central', cat: 'customer', title: 'Centralise Customer Information', desc: 'Keep customer contacts, order history and preferences in one database instead of scattered chats.', cost: [50, 300], per: 'month', impact: 'High', time: '2–4 weeks', steps: ['Choose a simple CRM or POS customer module', 'Import existing contacts with consent', 'Record every order against a customer'] },
        { id: 'r-cu-loyalty', cat: 'customer', title: 'Launch a Membership System', desc: 'Reward returning customers with points or stamps to grow repeat sales.', cost: [50, 200], per: 'month', impact: 'Medium', time: '3–4 weeks', steps: ['Decide the reward rule', 'Use your POS loyalty feature or an app', 'Promote it at the counter'] },
        { id: 'r-cu-feedback', cat: 'customer', title: 'Collect Feedback Online', desc: 'Ask customers 3 quick questions after a visit and review answers monthly.', cost: [0, 0], per: 'once', impact: 'Low', time: '1 week', steps: ['Create a short online form', 'Share it via QR on receipts', 'Review monthly and act on trends'] },

        { id: 'r-op-security', cat: 'operations', title: 'Secure Business Accounts', desc: 'Turn on two-factor authentication for email, banking, delivery and social media accounts.', cost: [0, 0], per: 'once', impact: 'High', time: '1 day', steps: ['List all business accounts', 'Enable two-factor authentication', 'Use a password manager for shared logins'] },
        { id: 'r-op-backup', cat: 'operations', title: 'Set Up Automatic Backups', desc: 'Back up records and photos to the cloud automatically so nothing is lost with a device.', cost: [10, 50], per: 'month', impact: 'Medium', time: '1 week', steps: ['Choose a cloud storage plan', 'Turn on automatic backup', 'Test a restore every quarter'] },
        { id: 'r-op-staff', cat: 'operations', title: 'Digitise Staff Scheduling', desc: 'Use a shared app for shifts, checklists and announcements.', cost: [0, 100], per: 'month', impact: 'Low', time: '2 weeks', steps: ['Pick a free or low-cost scheduling app', 'Move the weekly roster into it', 'Add opening/closing checklists'] }
    ];

    SMEC.priorityFor = function (s, impact) {
        if (s < 40) return impact === 'Low' ? 'Medium' : 'High';
        if (s < 60) return impact === 'High' ? 'High' : 'Medium';
        if (s < 70) return impact === 'High' ? 'Medium' : 'Low';
        return 'Low';
    };
    SMEC.P_ORDER = { High: 0, Medium: 1, Low: 2 };
    SMEC.buildRecommendations = function (scores) {
        return SMEC.REC_LIBRARY.map(function (r) {
            const s = scores[r.cat] || 0;
            return Object.assign({}, r, { catScore: s, priority: SMEC.priorityFor(s, r.impact) });
        }).sort(function (a, b) { return (SMEC.P_ORDER[a.priority] - SMEC.P_ORDER[b.priority]) || (a.catScore - b.catScore); });
    };
    SMEC.formatCost = function (cost, per) {
        if (!cost || (cost[0] === 0 && cost[1] === 0)) return 'Free';
        return 'RM' + cost[0] + '–RM' + cost[1] + (per === 'month' ? ' /month' : '');
    };

    /* Business profile fields & digital tools (from the Figma Business Profile) */
    SMEC.PROFILE_FIELDS = [
        { id: 'businessName', label: 'Business name', required: true },
        { id: 'ownerRole', label: 'Your role', required: false },
        { id: 'businessType', label: 'Business type', required: true },
        { id: 'businessSize', label: 'Business size', required: true },
        { id: 'yearsOperation', label: 'Years of operation', required: true },
        { id: 'employees', label: 'Number of employees', required: true },
        { id: 'since', label: 'Since (year)', required: false },
        { id: 'hours', label: 'Operating hours', required: false },
        { id: 'location', label: 'Location', required: false },
        { id: 'summary', label: 'Business summary', required: false }
    ];
    SMEC.TOOLS = ['QR-based Ordering', 'GrabFood', 'ShopeeFood', 'Business Website', 'POS System', 'Digital Inventory Management', 'Customer Database', 'Social Media Marketing', 'Membership System'];
    SMEC.SOCIALS = ['facebook', 'whatsapp', 'instagram', 'threads', 'tiktok'];

    SMEC.profileCompletion = function (p) {
        p = p || {};
        const filled = SMEC.PROFILE_FIELDS.filter(function (f) { return p[f.id] && String(p[f.id]).trim(); });
        const hasTools = Array.isArray(p.tools);
        const total = SMEC.PROFILE_FIELDS.length + 1;
        return {
            pct: Math.round(((filled.length + (hasTools ? 1 : 0)) / total) * 100),
            missing: SMEC.PROFILE_FIELDS.filter(function (f) { return !(p[f.id] && String(p[f.id]).trim()); }).map(function (f) { return f.label; })
                .concat(hasTools ? [] : ['Current digital tools'])
        };
    };
    SMEC.profileReady = function (p) {
        return SMEC.PROFILE_FIELDS.filter(function (f) { return f.required; }).every(function (f) { return p && p[f.id]; });
    };

    /* Tasks: progress 0 = Planned, 1–99 = In Progress, 100 = Completed */
    SMEC.taskStatus = function (t) { return t.progress >= 100 ? 'Completed' : t.progress > 0 ? 'In Progress' : 'Planned'; };
    SMEC.taskStats = function (tasks) {
        const c = { total: tasks.length, completed: 0, inProgress: 0, planned: 0 };
        tasks.forEach(function (t) { const s = SMEC.taskStatus(t); if (s === 'Completed') c.completed++; else if (s === 'In Progress') c.inProgress++; else c.planned++; });
        c.avg = tasks.length ? Math.round(tasks.reduce(function (a, t) { return a + t.progress; }, 0) / tasks.length) : 0;
        return c;
    };

    /* ---------- Sample data (taken from the Figma screens) ---------- */
    function demo() {
        const mk = function (id, date, s) { return { id: id, date: date, scores: s, overall: SMEC.overall(s), demo: true }; };
        return {
            profile: {
                businessName: 'Bruh Kitchen MITC', ownerRole: 'SME Owner / Manager', businessType: 'Food & Beverage',
                businessSize: 'Small', yearsOperation: '8', employees: '20', since: '2018', hours: '12.00pm–11.00pm', location: 'Melaka',
                summary: 'Bruh Kitchen MITC is a food and beverage establishment in Melaka offering a variety of local and Western dishes, including brisket, lamb, chicken, pasta, grilled dishes, and a selection of refreshing drinks.',
                tools: ['QR-based Ordering', 'GrabFood', 'ShopeeFood', 'Business Website', 'POS System'],
                socials: { facebook: '#', whatsapp: '#', instagram: '#', threads: '#', tiktok: '#' },
                demo: true
            },
            assessments: [
                mk('a-d1', '2026-01-10', { marketing: 35, ordering: 40, financial: 25, inventory: 15, customer: 25, operations: 40 }),
                mk('a-d2', '2026-02-10', { marketing: 50, ordering: 55, financial: 40, inventory: 25, customer: 40, operations: 60 }),
                mk('a-d3', '2026-03-13', { marketing: 60, ordering: 70, financial: 55, inventory: 35, customer: 55, operations: 70 }),
                mk('a-d4', '2026-04-05', { marketing: 65, ordering: 80, financial: 60, inventory: 45, customer: 60, operations: 80 }),
                mk('a-d5', '2026-05-03', { marketing: 65, ordering: 80, financial: 60, inventory: 70, customer: 60, operations: 79 }),
                mk('a-d6', '2026-06-13', { marketing: 70, ordering: 85, financial: 70, inventory: 55, customer: 65, operations: 95 })
            ],
            tasks: [
                { id: 't-d1', title: 'Improve Online Presence', cat: 'marketing', cost: [50, 300], per: 'month', priority: 'High', progress: 50, recId: 'r-mk-presence' },
                { id: 't-d2', title: 'Implement Digital Inventory System', cat: 'inventory', cost: [100, 500], per: 'month', priority: 'High', progress: 10, recId: 'r-in-system' },
                { id: 't-d3', title: 'Improve Digital Payment Options', cat: 'ordering', cost: [30, 200], per: 'month', priority: 'Medium', progress: 50, recId: 'r-or-pay' },
                { id: 't-d4', title: 'Centralise Customer Information', cat: 'customer', cost: [50, 300], per: 'month', priority: 'Medium', progress: 50, recId: 'r-cu-central' },
                { id: 't-d5', title: 'Improve Sales Record-Keeping', cat: 'financial', cost: [50, 300], per: 'month', priority: 'High', progress: 50, recId: 'r-fi-records' },
                { id: 't-d6', title: 'Set Up QR-based Ordering', cat: 'ordering', cost: [50, 250], per: 'month', priority: 'High', progress: 100, done: '2026-11-18', recId: 'r-or-qr' },
                { id: 't-d7', title: 'Join a Delivery Platform', cat: 'ordering', cost: [0, 0], per: 'once', priority: 'Medium', progress: 100, done: '2026-11-20', recId: 'r-or-delivery' },
                { id: 't-d8', title: 'Secure Business Accounts', cat: 'operations', cost: [0, 0], per: 'once', priority: 'High', progress: 100, done: '2026-11-21', recId: 'r-op-security' },
                { id: 't-d9', title: 'Set Up Automatic Backups', cat: 'operations', cost: [10, 50], per: 'month', priority: 'Medium', progress: 100, done: '2026-11-22', recId: 'r-op-backup' },
                { id: 't-d10', title: 'Launch a Membership System', cat: 'customer', cost: [50, 200], per: 'month', priority: 'Low', progress: 0, recId: 'r-cu-loyalty' },
                { id: 't-d11', title: 'Set Low-Stock Alerts', cat: 'inventory', cost: [0, 0], per: 'once', priority: 'Medium', progress: 0, recId: 'r-in-alerts' }
            ].map(function (t) { t.demo = true; return t; })
        };
    }

    /* ---------- Storage ---------- */
    function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
    function set(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
    function del(k) { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } }
    SMEC.safeGet = get; SMEC.safeSet = set; SMEC.safeRemove = del;

    function key() { return 'smec.v2.' + (get('currentUser') || 'guest'); }
    function blank() { return { profile: {}, assessments: [], tasks: [], draft: null, seeded: false }; }

    SMEC.store = {
        load: function () { let d = null; try { d = JSON.parse(get(key()) || 'null'); } catch (e) { d = null; } return Object.assign(blank(), d || {}); },
        save: function (d) { if (!set(key(), JSON.stringify(d)) && SMEC.toast) SMEC.toast('Could not save – browser storage is unavailable.', 'bad'); },
        update: function (fn) { const d = SMEC.store.load(); fn(d); SMEC.store.save(d); return d; },
        seedDemo: function () {
            return SMEC.store.update(function (d) {
                const s = demo();
                if (!d.profile || !d.profile.businessName) d.profile = s.profile;
                d.assessments = s.assessments.concat(d.assessments.filter(function (a) { return !a.demo; }));
                d.tasks = s.tasks.concat(d.tasks.filter(function (t) { return !t.demo; }));
                d.seeded = true;
            });
        },
        clearDemo: function () {
            return SMEC.store.update(function (d) {
                if (d.profile && d.profile.demo) d.profile = {};
                d.assessments = d.assessments.filter(function (a) { return !a.demo; });
                d.tasks = d.tasks.filter(function (t) { return !t.demo; });
                d.seeded = true;
            });
        },
        resetAll: function () { del(key()); },
        hasDemo: function (d) {
            d = d || SMEC.store.load();
            return !!((d.profile && d.profile.demo) || d.assessments.some(function (a) { return a.demo; }) || d.tasks.some(function (t) { return t.demo; }));
        },
        sorted: function (d) { d = d || SMEC.store.load(); return d.assessments.slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; }); },
        latest: function (d) { const s = SMEC.store.sorted(d); return s[s.length - 1] || null; }
    };
})();
