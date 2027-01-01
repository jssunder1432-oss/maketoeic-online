/* 초급 · 중급 나누기 (2027-01-01)
   - OT PART 5 결과로 나눈다: stBasic()(basic.js)이 참이면 초급(OT를 안 본 학생 포함), 아니면 중급. 학생 화면에는 기준 점수를 적지 않는다
   - 초급: 문제를 제출하고 받는 PART 5 '유형별 강화 추가문제'를 기초 RC 입문 수준으로 새로 쓴 문제(gb5-1~25, 유형마다 50문제)에서 내고,
           섞지 않고 유형별로 묶어서 낸다
   - 중급: 지금까지와 똑같이 정기토익 기출(gx5)에서 낸다. PART 6·7은 둘 다 기존 기초 변형(gb6·gb7)
   - 나의 맞춤 문제(#/my)와 A급 과제 추가문제도 같은 기준. OT 결과 화면에는 추가문제를 두지 않는다
   - weakpick.js · mypick.js 뒤에 불러와야 한다 */
(function () {
function T(f) { var s = f.toString(); return s.slice(s.indexOf("/*") + 2, s.lastIndexOf("*/")); }
var FN = T(function () {/*// 초급 · 중급 — study/level.js
var LV_B5 = null;
function lvTag() { return stBasic() ? "초급" : "중급"; }
// [초급 | 중급] 선택 버튼 — 처음에는 OT 결과대로 켜져 있고, 누구나 바꿀 수 있다
function lvPill() {
  var b = stBasic(), st = "border:0;border-radius:99px;padding:6px 14px;font-size:14px;font-weight:800;line-height:1.3;cursor:pointer;";
  return `<span class="lv-pill lv-sw" role="group" aria-label="과정 선택" style="display:inline-flex;gap:2px;background:#fff;border:1.5px solid #1F4E8C;border-radius:99px;padding:2px;margin-left:6px;vertical-align:middle">` + [["low", "초급", b, "#1E8E5A"], ["mid", "중급", !b, "#1F4E8C"]].map(function (x) { return `<button type="button" data-lvpick="${x[0]}" aria-pressed="${x[2]}" style="${st}background:${x[2] ? x[3] : "#fff"};color:${x[2] ? "#fff" : "#222"}">${x[1]}</button>`; }).join("") + `</span>`;
}
document.addEventListener("click", function (e) {
  var b = e.target && e.target.closest && e.target.closest("[data-lvpick]"); if (!b) return;
  e.preventDefault(); e.stopPropagation();
  if (b.getAttribute("aria-pressed") === "true") return;
  ls(lvKey(), (b.dataset.lvpick === "low") === stBasic0() ? null : b.dataset.lvpick); var y = window.scrollY;
  if (document.getElementById("wp-go") && window.LV_RE) { window.LV_RE(); window.scrollTo(0, y); return; } // 추가문제 고르는 화면에서는 그 자리에서 다시 그린다
  Promise.resolve(route()).then(function () { [60, 400, 1000].forEach(function (t) { setTimeout(function () { if (Math.abs(window.scrollY - y) > 40) window.scrollTo(0, y); }, t); }); });
}, true);
// 문제은행 목록: 초급이면 PART 5를 입문 수준 문제로 바꾼다
function lvIdx() {
  if (!stBasic()) return wpIdx();
  if (LV_B5) return Promise.resolve(LV_B5);
  return Promise.all([wpIdx(), fetch("/study/gb/idx5.json?v=" + (window.MKST_BUILD || ""), { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; })]).then(function (z) {
    var by = {}; Object.keys(z[0] || {}).forEach(function (s) { if (/^PART \d/.test(s)) by[s] = z[0][s]; });
    z[1].forEach(function (r) { (by[r[1]] = by[r[1]] || []).push(r[0]); });
    if (z[1].length) LV_B5 = by; return by;
  });
}
// 유형별로 묶기: 많이 틀린 유형부터
function lvGroup(out, ord) {
  return ord.reduce(function (a, s) { return a.concat(out.filter(function (x) { return x.q.sub === s; })); }, []);
}
// 추가문제·맞춤문제의 PART 5는 초급·중급 모두 한 화면에 모두 펼친다 (매일 과제·LC는 그대로): 문항마다 나뉜 쪽을 한 쪽으로 합침 (PART 6·7 지문은 지금처럼 지문마다 한 화면)
function lvPages(pages, title, area) {
  if (area !== "RC" || !/추가문제|나의 맞춤/.test(title)) return pages;
  var one = [], rest = [];
  pages.forEach(function (p) { if (p.length === 1 && !p[0].set && !p[0].q.audio && (p[0].q.options || []).length) one.push(p[0]); else rest.push(p); });
  return one.length > 1 ? [one].concat(rest) : pages;
}
function lvSheetCss() {
  if (document.getElementById("lvsheet-css")) return; var c = document.createElement("style"); c.id = "lvsheet-css";
  c.textContent = ".lv-sheet .qb{margin-top:0;padding-top:16px;padding-bottom:16px;border-bottom:1px solid #D9E1EC}.lv-sheet .qb .qno{top:16px!important}.lv-sheet .opts.lv-1{grid-template-columns:1fr!important}.mkst .lv-sheet .opts:not(.lv-1),.lv-sheet .opts:not(.lv-1){display:grid;grid-template-columns:1fr 1fr!important;gap:8px}.lv-sheet .opt{min-width:0;border:1.5px solid #C9D3E0!important;border-radius:10px!important;padding:9px 10px!important;min-height:0!important;align-items:center}.lv-sheet .opt.sel{background:#DCE9FB!important;border-color:#1F4E8C!important}.lv-sheet .opt>span:last-child{min-width:0;overflow-wrap:anywhere}" +
    ".lv-type{display:flex;justify-content:space-between;align-items:center;background:#1E8E5A;color:#fff;font-weight:800;border-radius:10px;padding:8px 14px;margin-top:20px;scroll-margin-top:80px}.lv-type:first-child{margin-top:0}" +
    ".lv-sheet details.lv-ex{margin-top:10px}.lv-sheet details.lv-ex>summary{cursor:pointer;font-weight:800;color:#1F4E8C;padding:6px 0}";
  document.head.appendChild(c);
}
// 펼쳐 보기 화면: 유형 제목 아래 문제를 쭉 늘어놓고 맨 아래에서 한 번에 제출
function lvSheet(pg) {
  lvSheetCss();
  var st = { sel: pg.sel || (pg.sel = {}), done: !!pg.done }, N = pg.length, RO = realOn() && !st.done;
  function cnt() { return pg.filter(function (x, j) { return st.sel[j] != null; }).length; }
  function ok(x, j) { return st.sel[j] === x.q.answer; }
  var last = null, right = pg.filter(ok).length;
  var qs = pg.map(function (x, j) {
    var q = x.q, head = "", same;
    if (q.lv && q.sub !== last) { last = q.sub; same = pg.filter(function (y) { return y.q.sub === q.sub; }); head = `<div class="lv-type"><span>유형 · ${esc(q.sub)}</span><span>${st.done ? same.filter(function (y) { return ok(y, pg.indexOf(y)); }).length + " / " + same.length : same.length + "문제"}</span></div>`; }
    return head + `<div class="qb" data-lvq="${j}">${bmBtn(x.key)}<span class="qno">${esc(q.no)}.</span> ${st.done ? `<span class="pill ${ok(x, j) ? "n" : "o"}">${ok(x, j) ? "○ 정답" : "✕ 오답"}</span> ` : ""}<span class="sent">${blankG(q)}</span>${q.pron && (st.done || S.level === "기초") ? `<div class="pron">${esc(q.pron)}</div>` : ""}${sayBtn(q, st.done)}
      ${st.done || RO ? "" : q.lv ? stPt(q) : hintHtml(q, null)}
      <div class="opts${q.options.some(function (o) { return o.length > 9; }) ? " lv-1" : ""}">${q.options.map(function (o, k) {
        var c = st.done ? (k === q.answer ? "right" : st.sel[j] === k ? "wrong" : "") : st.sel[j] === k ? "sel" : "";
        return `<button class="opt ${c}" data-j="${j}" data-k="${k}"><span class="k">${L[k]}</span><span>${st.done ? fxText(o) : esc(o)}</span></button>`;
      }).join("")}</div>
      ${st.done ? `<details class="lv-ex" ${ok(x, j) ? "" : "open"}><summary>해설 보기</summary><div class="ex">${q.translation ? `<p><b class="lb2">해석</b> ${esc(q.translation)}</p>` : ""}${window.MKLEC ? MKLEC(q) : ""}${fmtExplain(window.MKEX ? MKEX(q) : q.explain)}${q.vocab ? vocHtml(q.vocab) : ""}</div>${ok(x, j) ? "" : wpFixHtml(q, null)}</details>` : ""}</div>`;
  }).join("");
  render(`${topbar(Q.title)}
    <div class="qhead"><span>${esc(Q.sec.title)}</span><span id="lv-n">${st.done ? right + " / " + N + " 정답" : cnt() + " / " + N}</span></div><div style="display:flex;justify-content:flex-end;margin:-2px 0 8px"><button type="button" id="mk-real" class="btn sm ${realOn() ? "navy" : "ghost"}" style="width:auto;padding:8px 14px">${realOn() ? "🎯 실전처럼 풀기 ON · 해석·풀이 포인트 숨김" : "🎯 실전처럼 풀기 OFF"}</button></div>
    <div class="bar"><i id="lv-bar" style="width:${pct(st.done ? N : cnt(), N)}%"></i></div>
    <div class="twocol"><div></div><div class="card lv-sheet">${qs}</div></div>
    <div class="sticky" style="z-index:5">${st.done ? `<button class="btn navy" id="mkst-next">${Q.i + 1 < Q.pages.length ? "다음" : "결과 보기"}</button>` : `<button class="btn" id="mkst-check">제출하고 채점하기 (${cnt()}/${N})</button>`}</div>`);
  bindCommon();
  app.querySelectorAll(".lv-sheet .opt").forEach(function (b) { b.onclick = function () {
    if (st.done) return; st.sel[b.dataset.j] = +b.dataset.k;
    b.parentNode.querySelectorAll(".opt").forEach(function (o) { o.classList.toggle("sel", o === b); });
    document.getElementById("lv-n").textContent = cnt() + " / " + N; document.getElementById("lv-bar").style.width = pct(cnt(), N) + "%";
    document.getElementById("mkst-check").textContent = "제출하고 채점하기 (" + cnt() + "/" + N + ")";
  }; });
  var ck = document.getElementById("mkst-check");
  if (ck) ck.onclick = function () {
    var left = N - cnt();
    if (left && !confirm("아직 안 푼 문제가 " + left + "개 있어요. 그대로 제출할까요? (안 푼 문제는 오답 처리)")) {
      for (var j = 0; j < N; j++) if (st.sel[j] == null) { var e = app.querySelector('[data-lvq="' + j + '"]'); if (e) e.scrollIntoView({ block: "center" }); break; }
      return;
    }
    pg.done = true;
    pg.forEach(function (x, j) {
      var c = st.sel[j] != null ? st.sel[j] : -1, g = ok(x, j), prev = S.prog[x.key]; Q.n++; if (g) Q.ok++;
      S.prog[x.key] = [c, g, prev ? prev[2] + 1 : 1];
      api("save_progress", { p_token: S.token, p_item: x.key, p_chosen: c, p_correct: g }).catch(function () { });
    });
    lvSheet(pg); scrollTop();
  };
  var rb = document.getElementById("mk-real"); if (rb) rb.onclick = function () { ls("real", realOn() ? "0" : "1"); lvSheet(pg); };
  var nx = document.getElementById("mkst-next"); if (nx) nx.onclick = function () { stopPlay(); Q.i++; Q.i < Q.pages.length ? page() : result(); scrollTop(); };
  bindSay(); bindBm(); bindReaders(); try { stfxPage(pg, st); } catch (e) { }
}
function wpFromBank(part, subs, n) {
*/});
window.MKST_PATCHES = (window.MKST_PATCHES || []).concat([
 ["function wpFromBank(part, subs, n) {\n", FN],
 ["  return wpIdx().then(function (by) {\n    var q = {}, keys = [];", "  return lvIdx().then(function (by) {\n    var q = {}, keys = [];"],
 ["return part === 5 ? mpFill5(subs, w, Math.min(n, keys.length), out) : out; }).then(function (out) { out = shuffle(out);", "return part === 5 && !stBasic() ? mpFill5(subs, w, Math.min(n, keys.length), out) : out; }).then(function (out) { if (part === 5 && stBasic()) return lvGroup(out, ord); out = shuffle(out);"],
 ["  if (bank) wpIdx().then(function (r) { by = r || {};", "  if (bank) lvIdx().then(function (r) { by = r || {};"],
 // 초급 PART 5도 PART 6·7처럼 고른 유형의 문제은행에서 바로 낸다 (기출로 대신 채우지 않음)
 ["  if (part !== 5) {\n    var A7 = wpAnalyze(part, wrongTypes); if (!A7.subs.length) return onPickNew0(part, wrongTypes);", "  if (part !== 5 || stBasic()) {\n    var A7 = wpAnalyze(part, wrongTypes); if (!A7.subs.length) return part === 5 ? Promise.resolve(null) : onPickNew0(part, wrongTypes);"],
 ["      if (!out || !out.length) return onPickNew0(part, wrongTypes);\n      if (ON_CTX)", "      if (!out || !out.length) return part === 5 ? null : onPickNew0(part, wrongTypes);\n      if (ON_CTX)"],
 ["function onSetKey(part) { return (part === 5 ? \"onset3:\"", "function onSetKey(part) { return (part === 5 ? (stBasic() ? \"onset5b:\" : \"onset3:\")"],
 ["/^sec:gb[67]-\\d+$/", "/^sec:gb[567]-\\d+$/"],
 // 안내 글
 ["nmB = part === 5 ? \"기출 \" : \"기초 \";", "nmB = part === 5 ? (stBasic() ? \"입문 \" : \"기출 \") : \"기초 \";"],
 ["${part === 5 ? \" 문제는 모두 2022~2026 정기토익 기출에서 뽑아요.\"", "${part === 5 && stBasic() ? \" 기초 RC 입문 수준의 쉬운 문장이고, 유형별로 묶어서 나와요.\" : part === 5 ? \" 문제는 모두 2022~2026 정기토익 기출에서 뽑아요.\""],
 // PART 5 추가문제·맞춤문제는 한 화면에 펼쳐서 (lvSheet)
 ["pages: list.map(function (x) { return [x]; }), i: 0, title: title, ok: 0, n: 0, back: back };\n  page();", "pages: lvPages(list.map(function (x) { return [x]; }), title, area), i: 0, title: title, ok: 0, n: 0, back: back };\n  page();"],
 ["  Q = { sec: mixSec(title, area, list), pages: pages, i: 0,", "  pages = lvPages(pages, title, area);\n  Q = { sec: mixSec(title, area, list), pages: pages, i: 0,"],
 ["  var pg = Q.pages[Q.i], st = { sel: {}, done: false, show: false };", "  if (Q.pages[Q.i].length > 1 && !Q.pages[Q.i][0].set) { lvSheet(Q.pages[Q.i]); scrollTop(); return; }\n  var pg = Q.pages[Q.i], st = { sel: {}, done: false, show: false };"],
 // 해설: '출처' 줄 숨기기 + 어휘는 낱말마다 한 줄씩 [품사] 뜻 (vpos.js)
 ["  return String(t || \"\").split(/\\n+/).map(function (ln) {\n    ln = esc(ln.trim()); if (!ln) return \"\";", "  return MKVP.clean(t).split(/\\n+/).map(function (ln) {\n    var vh = /^\\s*어휘\\s/.test(ln) && MKVP.html(ln); if (vh) return vh;\n    ln = esc(ln.trim()); if (!ln) return \"\";"],
 ["function fmtExplain(t) {\n", "function vocHtml(v) { return MKVP.html(v) || `<p><b class=\"lb2\">어휘</b> ${esc(v)}</p>`; }\nfunction fmtExplain(t) {\n"],
 ["${q.vocab ? `<p><b class=\"lb2\">어휘</b> ${esc(q.vocab)}</p>` : \"\"}</div>${Q.sec.area", "${q.vocab ? vocHtml(q.vocab) : \"\"}</div>${Q.sec.area"],
 ["${q.vocab ? `<p><b class=\"lb2\">어휘</b> ${esc(q.vocab)}</p>` : \"\"}</div>\n", "${q.vocab ? vocHtml(q.vocab) : \"\"}</div>\n"],
 // 나의 맞춤 문제(mypick.js): 초급 PART 5는 입문 수준에서, 약한 유형부터 유형별로 묶어서 (교재 문제로 채우지 않음)
 ["Promise.all([mpIdx(), area === \"RC\" ? wpIdx() : null])", "Promise.all([mpIdx(), area === \"RC\" ? lvIdx() : null])"],
 ["  return wpIdx().then(function (by) {\n    var keys = mpDraw(", "  return lvIdx().then(function (by) {\n    var keys = mpDraw("],
 ["  if (out.length >= n) return Promise.resolve(out);\n  return mpIdx()", "  if (out.length >= n || stBasic()) return Promise.resolve(out);\n  return mpIdx()"],
 ["return shuffle(r[0]).concat(", "return (stBasic() ? lvGroup(r[0], t5.slice().sort(function (a, b) { return (w[b] || 1) - (w[a] || 1); })) : shuffle(r[0])).concat("],
 ["\"PART 5는 정기토익 기출, PART 6·7은 기출 유형을 쉽게 바꾼 기초 문제예요. 안 푼 문제가 먼저 나와요.\"", "(stBasic() ? \"PART 5는 기초 RC 입문 수준 문제를 유형별로 묶어서 내고\" : \"PART 5는 정기토익 기출\") + \", PART 6·7은 기출 유형을 쉽게 바꾼 기초 문제예요. 안 푼 문제가 먼저 나와요.\""],
 ["var labels = /^(정답|오답 분석", "var labels = /^(정답 근거|정답|오답 분석"],
 // 중급 기출 PART 5: 해설 위에 수업 설명 (lec5.js)
 ["${st.done ? `<div class=\"ex\">${q.translation ? `<p><b class=\"lb2\">해석</b> ${esc(q.translation)}</p>` : \"\"}${fmtExplain(q.explain)}", "${st.done ? `<div class=\"ex\">${q.translation ? `<p><b class=\"lb2\">해석</b> ${esc(q.translation)}</p>` : \"\"}${!set && window.MKLEC ? MKLEC(q) : \"\"}${fmtExplain(!set && window.MKEX ? MKEX(q) : q.explain)}"],
 // 문제 수: 10 · 20 · 30 · 40 · 50 (추가문제 · 맞춤문제)
 ["var WP_NS = [10, 20, 30, 50]", "var WP_NS = [10, 20, 30, 40, 50]"],
 ["ns = WP_NS.filter(function (n) { return n < m; }); if (m > 0 && ns.length < 4) ns.push(m); ns = ns.slice(0, 4);", "ns = WP_NS.filter(function (n) { return n < m; }); if (m > 0 && ns.length < 5) ns.push(m); ns = ns.slice(0, 5);"],
 ["ns = [10, 20, 30, 50].filter(function (n) { return n < m; });\n    if (m && ns.length < 4) ns.push(m);", "ns = [10, 20, 30, 40, 50].filter(function (n) { return n < m; });\n    if (m && ns.length < 5) ns.push(m);"],
 ["aria-label=\"맞춤 문제 수\" style=\"display:grid;grid-template-columns:repeat(4,1fr);gap:8px\"></div></div>` +\n    `<button class=\"btn\" id=\"wp-go\"", "aria-label=\"맞춤 문제 수\" style=\"display:grid;grid-template-columns:repeat(3,1fr);gap:8px\"></div></div>` +\n    `<button class=\"btn\" id=\"wp-go\""],
 ["<div id=\"mp-n\" role=\"group\" aria-label=\"맞춤 문제 수\" style=\"display:grid;grid-template-columns:repeat(4,1fr)", "<div id=\"mp-n\" role=\"group\" aria-label=\"맞춤 문제 수\" style=\"display:grid;grid-template-columns:repeat(3,1fr)"],
 // A급 과제: 과정 표시 + 추가문제 버튼
 ["🎯 PART ' + p + ' 유형별 강화 추가문제<br>", "🎯 PART ' + p + ' 유형별 강화 추가문제' + (+p === 5 && stBasic() ? ' · 입문 수준' : '') + '<br>"],
 ["  mkHere(function () { wpIntro(part, pick, back, start); });", "  mkHere(function () { wpIntro(part, pick, back, start); }); window.LV_RE = function () { wpIntro(part, pick, back, start); };"],
 [" · 내 기록 분석</span>", " · 내 기록 분석</span>${lvPill()}"],
 [" · 취약 유형 분석</span><h1>", " · 취약 유형 분석</span>${part === 5 ? lvPill() : \"\"}<h1>"],
 ["<b style=\"font-size:16px\">📄 오답노트 · 🎯 유형별 강화 추가문제</b><p", "<b style=\"font-size:16px\">📄 오답노트 · 🎯 유형별 강화 추가문제</b>' + lvPill() + '<p"],
 // 교재 전자책: 과정 표시 + 제출 뒤 추가문제 버튼
 ["${rmk ? \"\" : \" 교재\"}</span><h1>📖 ${esc(bk.nm)} 전자책</h1>", "${rmk ? \"\" : \" 교재\"}</span><h1>📖 ${esc(bk.nm)} 전자책${/^b\\d/.test(bk.id) ? lvPill() : \"\"}</h1>"],
 ["    try { window.mkBookFolder(app,bk,last,go); } catch(e) { console.error(\"전자책 폴더\", e); }\n", "    try { window.mkBookFolder(app,bk,last,go); } catch(e) { console.error(\"전자책 폴더\", e); }\n    if (/^b\\d/.test(bk.id) && !app.querySelector(\".lv-pill\")) { var lvh = app.querySelector(\"h1\") || app.querySelector(\"h2\"); if (lvh) lvh.insertAdjacentHTML(\"beforeend\", lvPill()); }\n"],
 ["<b style=\"font-size:16px\">📊 오답 분석</b>\n", "<b style=\"font-size:16px\">📊 오답 분석</b>${/^#\\/eb\\/b\\d\\//.test(location.hash) ? lvPill() : \"\"}\n"],
 ["🎯 PART ${pt} 유형별 강화 추가문제 ${N}문제<br>", "🎯 PART ${pt} 유형별 강화 추가문제 ${+pt === 5 && stBasic() ? \"· 입문 수준\" : N + \"문제\"}<br>"]
]);
})();
