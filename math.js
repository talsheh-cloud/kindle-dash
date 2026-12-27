/* Math games for Kindle (Mesquite / old WebKit): ES5 only. Three players: Gaya (grade 1), Alon (3), Eitan (5). */
var Game = (function () {
    var LS = "math-best2";
    var PLAYERS = [
        { id: "gaya", name: "גאיה", grade: 1, gl: "כיתה א׳" },
        { id: "alon", name: "אלון", grade: 3, gl: "כיתה ג׳" },
        { id: "eitan", name: "איתן", grade: 5, gl: "כיתה ה׳" }
    ];
    var best = {};
    var player = null;
    var st = null;
    var timer = null;

    function $(id) { return document.getElementById(id); }
    function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
    function shuffle(a) {
        var i, j, t;
        for (i = a.length - 1; i > 0; i--) { j = rnd(0, i); t = a[i]; a[i] = a[j]; a[j] = t; }
        return a;
    }
    function fit() {
        var w = window.innerWidth || document.documentElement.clientWidth || 600;
        document.body.style.fontSize = Math.round(w / 22) + "px";
    }
    function loadBest() { try { best = JSON.parse(window.localStorage.getItem(LS) || "{}"); } catch (e) { best = {}; } }
    function saveBest() { try { window.localStorage.setItem(LS, JSON.stringify(best)); } catch (e) { /* ignore */ } }
    function bkey(mode) { return player.id + "_" + mode; }

    /* ---------- question generators ---------- */
    function around(v, steps) {
        var r = [], i;
        for (i = 0; i < steps.length; i++) { r.push(v + steps[i]); r.push(v - steps[i]); }
        return r;
    }
    function qMul(t, max) {
        var a = t > 0 ? t : rnd(2, max), b = rnd(1, max), p = a * b;
        var q = Math.random() < 0.5 ? a + " × " + b : b + " × " + a;
        return { q: q + " = ?", a: p, near: [a * (b + 1), a * (b - 1), (a + 1) * b, (a - 1) * b, p + 10, p - 10] };
    }
    function qDiv(t, max) {
        var a = t > 0 ? t : rnd(2, max), b = rnd(1, max);
        return { q: (a * b) + " ÷ " + a + " = ?", a: b, near: around(b, [1, 2, 3]) };
    }
    function qMul2() {
        var a = rnd(11, 99), b = rnd(2, 9), p = a * b;
        return { q: a + " × " + b + " = ?", a: p, near: [p + 10, p - 10, p + b, p - b, p + 100, p - 100] };
    }
    function qDiv2() {
        var b = rnd(2, 9), a = rnd(11, 99), p = a * b;
        return { q: p + " ÷ " + b + " = ?", a: a, near: around(a, [1, 10, 2]) };
    }
    function qAdd(max) {
        var a = rnd(Math.floor(max / 10), max - 2), b = rnd(1, max - a), s = a + b;
        return { q: a + " + " + b + " = ?", a: s, near: around(s, max <= 20 ? [1, 2, 3] : [1, 10, 100].slice(0, max <= 100 ? 2 : 3)) };
    }
    function qSub(max) {
        var a = rnd(Math.floor(max / 4) + 2, max), b = rnd(1, a - 1), d = a - b;
        return { q: a + " − " + b + " = ?", a: d, near: around(d, max <= 20 ? [1, 2, 3] : [1, 10, 100].slice(0, max <= 100 ? 2 : 3)) };
    }
    function qAddSub(max) { return Math.random() < 0.5 ? qAdd(max) : qSub(max); }
    function qMiss10() {
        var s = rnd(5, 20), a = rnd(1, s - 1), b = s - a;
        return Math.random() < 0.5 ?
            { q: a + " + ? = " + s, a: b, near: around(b, [1, 2, 3]) } :
            { q: "? + " + a + " = " + s, a: b, near: around(b, [1, 2, 3]) };
    }
    function qMiss(max) {
        var a = rnd(2, max), b = rnd(2, max), p = a * b, k = rnd(0, 2);
        if (k === 0) { return { q: a + " × ? = " + p, a: b, near: around(b, [1, 2]) }; }
        if (k === 1) { return { q: "? × " + b + " = " + p, a: a, near: around(a, [1, 2]) }; }
        return { q: p + " ÷ ? = " + a, a: b, near: around(b, [1, 2]) };
    }
    function qSpeed() {
        var g = player.grade, r = rnd(0, 3);
        if (g === 1) { return r === 0 ? qAdd(20) : (r === 1 ? qSub(20) : (r === 2 ? qMiss10() : qAddSub(100))); }
        if (g === 3) { return r === 0 ? qMul(0, 10) : (r === 1 ? qDiv(0, 10) : (r === 2 ? qAddSub(1000) : qMiss(10))); }
        return r === 0 ? qMul(0, 12) : (r === 1 ? qMul2() : (r === 2 ? qDiv2() : qAddSub(10000)));
    }

    function makeQuestion() {
        var m = st.mode, q, t = st.table;
        if (m === "mul") { q = qMul(t, player.grade >= 5 ? 12 : 10); }
        else if (m === "div") { q = qDiv(t, player.grade >= 5 ? 12 : 10); }
        else if (m === "mul2") { q = qMul2(); }
        else if (m === "div2") { q = qDiv2(); }
        else if (m === "add20") { q = qAdd(20); }
        else if (m === "sub20") { q = qSub(20); }
        else if (m === "as100") { q = qAddSub(100); }
        else if (m === "as1000") { q = qAddSub(1000); }
        else if (m === "as10000") { q = qAddSub(10000); }
        else if (m === "miss10") { q = qMiss10(); }
        else if (m === "miss") { q = qMiss(player.grade >= 5 ? 12 : 10); }
        else { q = qSpeed(); }
        var set = {}, opts = [q.a], i, v, near = shuffle(q.near.slice(0));
        set[q.a] = true;
        for (i = 0; i < near.length && opts.length < 4; i++) {
            v = near[i];
            if (v >= 0 && !set[v]) { set[v] = true; opts.push(v); }
        }
        v = 1;
        while (opts.length < 4) { if (!set[q.a + v]) { set[q.a + v] = true; opts.push(q.a + v); } v++; }
        q.opts = shuffle(opts);
        return q;
    }

    /* ---------- menus per grade: [label, subtitle, mode, needsTable] ---------- */
    function gamesFor(g) {
        if (g === 1) {
            return [
                ["＋ חיבור עד 20", "תרגילי חיבור קטנים", "add20", 0],
                ["－ חיסור עד 20", "תרגילי חיסור קטנים", "sub20", 0],
                ["＋－ עד 100", "חיבור וחיסור עד 100", "as100", 0],
                ["? מה חסר?", "השלם את המספר החסר", "miss10", 0],
                ["⏱ סבב מהיר", "60 שניות, כמה שיותר נכונות", "speed", 0]
            ];
        }
        if (g === 3) {
            return [
                ["✕ לוח הכפל", "בחר לוח ותתאמן", "mul", 1],
                ["÷ חילוק", "תרגילי חילוק מלוח הכפל", "div", 1],
                ["＋－ עד 1000", "חיבור וחיסור עד 1000", "as1000", 0],
                ["? מה חסר?", "השלם את המספר החסר", "miss", 0],
                ["⏱ סבב מהיר", "60 שניות, כמה שיותר נכונות", "speed", 0]
            ];
        }
        return [
            ["✕ לוח הכפל עד 12", "בחר לוח ותתאמן", "mul", 1],
            ["✕ כפל מספרים גדולים", "מספר דו־ספרתי × חד־ספרתי", "mul2", 0],
            ["÷ חילוק", "חילוק מספרים גדולים", "div2", 0],
            ["＋－ עד 10,000", "חיבור וחיסור עד 10,000", "as10000", 0],
            ["? מה חסר?", "השלם את המספר החסר", "miss", 0],
            ["⏱ סבב מהיר", "60 שניות, כמה שיותר נכונות", "speed", 0]
        ];
    }

    /* ---------- screens ---------- */
    function shell(title, backFn, backLabel, body) {
        $("app").innerHTML =
            '<table class="hd"><tr><td class="hl">' +
            (backFn ? '<div class="btn sm" onclick="' + backFn + '">' + backLabel + "</div>" : "") +
            '</td><td class="ht">' + title + "</td></tr></table>" + body;
    }

    function who() {
        stopTimer();
        st = null;
        player = null;
        var i, h = "";
        for (i = 0; i < PLAYERS.length; i++) {
            h += '<div class="btn big" onclick="Game.choose(' + i + ')"><b>' + PLAYERS[i].name + '</b><br><span class="sub">' +
                PLAYERS[i].gl + "</span></div>";
        }
        shell("מי משחק?", null, "", h);
    }

    function choose(i) { player = PLAYERS[i]; menu(); }

    function menu() {
        stopTimer();
        st = null;
        var games = gamesFor(player.grade), i, g, b, h = "";
        for (i = 0; i < games.length; i++) {
            g = games[i];
            b = best[bkey(g[2])];
            h += '<div class="btn big" onclick="' + (g[3] ? "Game.pickTable('" + g[2] + "')" : "Game.start('" + g[2] + "',0)") +
                '"><b>' + g[0] + '</b><br><span class="sub">' + g[1] + (b !== undefined ? " · שיא: " + b : "") + "</span></div>";
        }
        shell(player.name + " - " + player.gl, "Game.who()", "‹ החלפה", h);
    }

    function pickTable(mode) {
        var h = "", i, max = player.grade >= 5 ? 12 : 10;
        for (i = 2; i <= max; i++) {
            h += '<div class="tb" onclick="Game.start(\'' + mode + "'," + i + ')">' + i + "</div>";
        }
        h += '<div class="tb wide" onclick="Game.start(\'' + mode + '\',0)">הכל</div>';
        shell(mode === "mul" ? "איזה לוח כפל?" : "חילוק - איזה לוח?", "Game.menu()", "‹ תפריט", '<div class="grid">' + h + "</div>");
    }

    function start(mode, table) {
        st = { mode: mode, table: table, n: 0, score: 0, total: mode === "speed" ? 9999 : 10, q: null, locked: false, left: 60 };
        if (mode === "speed") { startTimer(); }
        next();
    }

    function startTimer() {
        stopTimer();
        timer = window.setInterval(function () {
            if (!st || st.mode !== "speed") { stopTimer(); return; }
            st.left--;
            var el = $("clock");
            if (el) { el.innerHTML = st.left; }
            if (st.left <= 0) { stopTimer(); finish(); }
        }, 1000);
    }
    function stopTimer() { if (timer) { window.clearInterval(timer); timer = null; } }

    function next() {
        if (st.mode !== "speed" && st.n >= st.total) { finish(); return; }
        st.n++;
        st.q = makeQuestion();
        st.locked = false;
        var i, o = "";
        for (i = 0; i < 4; i++) {
            o += '<div class="ans" id="a' + i + '" onclick="Game.answer(' + i + ')">' + st.q.opts[i] + "</div>";
        }
        var info = st.mode === "speed" ?
            'זמן: <span id="clock">' + st.left + '</span> &nbsp; נכונות: <span id="sc">' + st.score + "</span>" :
            "שאלה " + st.n + " מתוך " + st.total + " &nbsp; נקודות: " + st.score;
        shell(info, "Game.menu()", "‹ תפריט",
            '<div class="q" dir="ltr">' + st.q.q + '</div><div id="fb" class="fb">&nbsp;</div><div class="ansgrid">' + o + "</div>");
    }

    function answer(i) {
        if (!st || st.locked) { return; }
        st.locked = true;
        var ok = st.q.opts[i] === st.q.a, j, el = $("a" + i);
        if (ok) { st.score++; }
        if (el) { el.className = "ans " + (ok ? "good" : "bad"); }
        if (!ok) {
            for (j = 0; j < 4; j++) { if (st.q.opts[j] === st.q.a) { $("a" + j).className = "ans good"; } }
        }
        $("fb").innerHTML = ok ? "✓ נכון!" : "✗ התשובה: " + st.q.a;
        if (st.mode === "speed" && $("sc")) { $("sc").innerHTML = st.score; }
        window.setTimeout(function () { if (st) { next(); } }, ok ? 600 : 1500);
    }

    function finish() {
        stopTimer();
        var key = bkey(st.mode), newBest = false, score = st.score, mode = st.mode, table = st.table, tot = st.total;
        if (best[key] === undefined || score > best[key]) { best[key] = score; newBest = true; saveBest(); }
        var ratio = mode === "speed" ? (score >= 15 ? 1 : (score >= 8 ? 0.8 : 0.4)) : score / tot;
        var msg = ratio >= 0.9 ? "מדהים! ★★★" : (ratio >= 0.7 ? "כל הכבוד! ★★" : "יופי, ממשיכים להתאמן ★");
        var of = mode === "speed" ? " תשובות נכונות ב-60 שניות" : " מתוך " + tot;
        st = null;
        shell(player.name, "Game.menu()", "‹ תפריט",
            '<div class="q">' + msg + '</div><div class="fb">ציון: <b>' + score + "</b>" + of + "</div>" +
            (newBest ? '<div class="fb">שיא חדש!</div>' : "") +
            '<div class="btn big" onclick="Game.start(\'' + mode + "'," + table + ')">שחק שוב</div>' +
            '<div class="btn big" onclick="Game.menu()">חזרה לתפריט</div>');
    }

    function init() {
        loadBest();
        document.body.innerHTML = '<div id="app"></div>';
        fit();
        window.onresize = fit;
        who();
    }

    return { init: init, who: who, choose: choose, menu: menu, pickTable: pickTable, start: start, answer: answer };
})();
