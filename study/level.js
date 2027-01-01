/* 초급 · 중급 나누기 (2027-01-01)
   - OT PART 5 결과로 나눈다: stBasic()(basic.js)이 참이면 초급(OT를 안 본 학생 포함), 아니면 중급. 학생 화면에는 기준 점수를 적지 않는다
   - 초급: 문제를 제출하고 받는 PART 5 '유형별 강화 추가문제'를 기초 RC 입문 수준으로 새로 쓴 문제(gb5-1~25, 유형마다 10문제)에서 내고,
           섞지 않고 유형별로 묶어서 낸다
   - 중급: 지금까지와 똑같이 정기토익 기출(gx5)에서 낸다. PART 6·7은 둘 다 기존 기초 변형(gb6·gb7)
   - 나의 맞춤 문제(#/my)와 A급 과제 추가문제도 같은 기준. OT 결과 화면에는 추가문제를 두지 않는다
   - weakpick.js · mypick.js 뒤에 불러와야 한다 */
(function () {
function T(f) { var s = f.toString(); return s.slice(s.indexOf("/*") + 2, s.lastIndexOf("*/")); }
var FN = T(function () {/*// 초급 · 중급 — study/level.js
var LV_B5 = null;
function lvTag() { return stBasic() ? "초급" : "중급"; }
function lvPill() { var b = stBasic(); return `<span class="lv-pill" style="display:inline-block;background:${b ? "#1E8E5A" : "#1F4E8C"};color:#fff;border-radius:99px;padding:2px 10px;font-size:13px;font-weight:800;margin-left:6px;vertical-align:middle">${lvTag()} 과정</span>`; }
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
// 문제 화면 위: 지금 푸는 유형과 그 유형에서 몇 번째인지
function lvHead(x) {
  if (!x || !x.q || !x.q.lv) return "";
  var L = Q.pages.map(function (p) { return p[0].q; }), me = L.filter(function (q) { return q.sub === x.q.sub; });
  return `<b style="color:#1E8E5A">유형 · ${esc(x.q.sub)}</b> ${me.indexOf(x.q) + 1}/${me.length}`;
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
 ["<div class=\"qhead\"><span>${esc(Q.sec.title)}</span><span>${Q.i + 1} / ${Q.pages.length}</span></div><div style=\"display:flex;justify-content:flex-end", "<div class=\"qhead\"><span>${lvHead(pg[0]) || esc(Q.sec.title)}</span><span>${Q.i + 1} / ${Q.pages.length}</span></div><div style=\"display:flex;justify-content:flex-end"],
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
 // A급 과제: 과정 표시 + 추가문제 버튼
 ["🎯 PART ' + p + ' 유형별 강화 추가문제<br>", "🎯 PART ' + p + ' 유형별 강화 추가문제' + (+p === 5 && stBasic() ? ' · 입문 수준' : '') + '<br>"],
 ["<b style=\"font-size:16px\">📄 오답노트 · 🎯 유형별 강화 추가문제</b><p", "<b style=\"font-size:16px\">📄 오답노트 · 🎯 유형별 강화 추가문제</b>' + lvPill() + '<p"],
 // 교재 전자책: 과정 표시 + 제출 뒤 추가문제 버튼
 ["${rmk ? \"\" : \" 교재\"}</span><h1>📖 ${esc(bk.nm)} 전자책</h1>", "${rmk ? \"\" : \" 교재\"}</span><h1>📖 ${esc(bk.nm)} 전자책${/^b\\d/.test(bk.id) ? lvPill() : \"\"}</h1>"],
 ["    try { window.mkBookFolder(app,bk,last,go); } catch(e) { console.error(\"전자책 폴더\", e); }\n", "    try { window.mkBookFolder(app,bk,last,go); } catch(e) { console.error(\"전자책 폴더\", e); }\n    if (/^b\\d/.test(bk.id) && !app.querySelector(\".lv-pill\")) { var lvh = app.querySelector(\"h1\") || app.querySelector(\"h2\"); if (lvh) lvh.insertAdjacentHTML(\"beforeend\", lvPill()); }\n"],
 ["<b style=\"font-size:16px\">📊 오답 분석</b>\n", "<b style=\"font-size:16px\">📊 오답 분석</b>${/^#\\/eb\\/b\\d\\//.test(location.hash) ? lvPill() : \"\"}\n"],
 ["🎯 PART ${pt} 유형별 강화 추가문제 ${N}문제<br>", "🎯 PART ${pt} 유형별 강화 추가문제 ${+pt === 5 && stBasic() ? \"· 입문 수준\" : N + \"문제\"}<br>"]
]);
})();
