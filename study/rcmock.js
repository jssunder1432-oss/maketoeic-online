/* RC 모의고사 해설강의 (기출 Season 1·2·3, 2026-12-10)
   - 풀패키지 등록생(관리자 카테고리 rcmock)과 RC 모의고사 강의만 등록한 학생(rcmockonly)만 보인다 — pay.js hasRcm()
   - RC 학습실 첫 화면 'A급 과제' 아래 '🎬 RC 모의고사 해설강의' → #/rcm (회차 목록) → #/rcm/회 (문제 골라 재생)
   - 목록 = rcmock-data.js (window.MKST_RCM[Season][회] = [{n:문제번호, d:길이초, u:R2 경로}]) */
(function () {
function T(f) { var s = f.toString(); return s.slice(s.indexOf("/*") + 2, s.lastIndexOf("*/")); }
var FN = T(function () {/*// RC 모의고사 해설강의 — study/rcmock.js
function rcmRounds(ser) { return (window.MKST_RCM || {})[ser] || {}; }
function rcmRow(ser) {
  var ok = typeof hasRcm === "function" && hasRcm();
  var R = rcmRounds(ser), n = Object.keys(R).length;
  return roomRow("#/rcm", ok ? "모의" : "🔒", "🎬 풀패키지 RC 모의고사 해설강의", ok ? "RC 기출모의고사 시즌" + ser + (n ? " · " + n + "회 · 문제를 골라 그 문제 강의만 보기" : " · 영상 올리는 중 — 곧 열려요") : "풀패키지 등록 학생 전용 · 누르면 안내", "linear-gradient(125deg,#14233E,#233C5C)");
}
function rcmLocked() {
  var ser = curSer(), R = rcmRounds(ser), ks = Object.keys(R).map(Number).sort(function (a, b) { return a - b; });
  render(topbar("RC 모의고사 해설강의") + '<div class="card hero"><span class="kicker">MAKE TOEIC · RC 기출모의고사 시즌' + ser + '</span><h1>🔒 풀패키지 RC 모의고사 해설강의</h1><p>기출 RC 모의고사 ' + (ks.length || 10) + '회 · 101~200번 문제별 해설강의예요. 풀패키지 또는 RC 모의고사 강의를 등록한 학생만 볼 수 있어요. 등록은 카카오톡 고객 문의로 알려 주세요.</p></div>' +
    ks.map(function (k) { return '<button class="row" data-rcmlk="1" style="opacity:.75"><span class="pill" style="background:#14233E;color:#fff">🔒</span><span class="t"><b>RC 기출모의고사 시즌' + ser + ' · ' + k + '회</b><small>' + R[k].length + '개 해설강의 · 풀패키지 전용</small></span>🔒</button>'; }).join("") +
    '<button class="btn ghost" data-go="#/">학습실 홈으로</button>');
  bindCommon();
  app.querySelectorAll("[data-rcmlk]").forEach(function (b) { b.onclick = function () { alert("풀패키지 또는 RC 모의고사 강의를 등록한 학생만 볼 수 있어요. 등록은 카카오톡 고객 문의로 알려 주세요."); }; });
}
function viewRcm(r) {
  var ser = curSer();
  if (typeof hasRcm !== "function" || !hasRcm()) return rcmLocked();
  if (allowedSeries().indexOf(ser) < 0) { render(topbar("RC 모의고사 해설강의") + '<div class="empty">이 Season은 수강 기간에 포함되지 않았어요.</div>'); bindCommon(); return; }
  var R = rcmRounds(ser);
  if (!r) {
    var ks = Object.keys(R).map(Number).sort(function (a, b) { return a - b; });
    render(topbar("RC 모의고사 해설강의") + `<div class="card hero"><span class="kicker">RC 기출모의고사 시즌${ser}</span><h1>🎬 RC 모의고사 해설강의</h1><p>회차를 고른 뒤 문제를 누르면 그 문제 강의만 바로 볼 수 있어요.</p></div>` +
      `<button class="row" data-rcmeb="1" style="background:linear-gradient(125deg,#E95721,#FF8A3D);color:#fff;border:0"><span class="pill" style="background:#fff;color:#E95721">전자책</span><span class="t"><b style="color:#fff">📖 모의고사 전자책으로 풀기</b><small style="color:#fff">교재 위 해설 영상 폴더 · 단어 뜻 · 정답 매기기</small></span>›</button>` +
      (typeof ebRmPdf === "function" ? (ebStyle(), ebRmPdf(ser)) : "") +
      (ks.length ? ks.map(function (k) { return `<button class="row" data-go="#/rcm/${k}"><span class="pill n">${k}회</span><span class="t"><b>RC 기출모의고사 시즌${ser} · ${k}회</b><small>${R[k].length}문제 해설강의</small></span>›</button>`; }).join("") : '<div class="empty">영상을 올리는 중이에요 — 곧 열려요.</div>'));
    bindCommon(); app.querySelectorAll("[data-rcmeb]").forEach(function (b) { b.onclick = function () { ls("ebtab", "2"); go("#/eb/all/" + ser); }; }); return;
  }
  var L = (R[r] || []).slice().sort(function (a, b) { return a.n - b.n; }), B = window.MKST_RCM_BASE || "", cur = -1;
  if (!L.length) { render(topbar("RC 모의고사 " + r + "회") + '<div class="empty">이 회차 강의는 준비 중이에요.</div>'); bindCommon(); return; }
  function pt(n) { return n <= 130 ? 5 : n <= 146 ? 6 : 7; }
  render(topbar("RC 모의고사 " + r + "회") +
    `<div style="position:sticky;top:0;z-index:5;border-radius:14px;overflow:hidden;background:#000;margin-bottom:8px"><video id="rcm-v" controls playsinline preload="none" style="display:block;width:100%;aspect-ratio:16/9;background:#000"></video></div>` +
    `<p id="rcm-now" style="margin:0 2px 10px;color:#33404F;font-size:14px">아래에서 문제를 고르면 바로 재생돼요.</p>` +
    [5, 6, 7].map(function (p) {
      var I = []; L.forEach(function (l, i) { if (pt(l.n) === p) I.push(i); }); if (!I.length) return "";
      return `<div class="grp">PART ${p}</div><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(88px,1fr));gap:6px;margin-bottom:8px">` + I.map(function (i) { var l = L[i]; return `<button class="row" data-rcm="${i}" style="margin:0;justify-content:center;padding:12px 6px"><b>${esc(l.t || l.n + "번")}</b></button>`; }).join("") + `</div>`;
    }).join(""));
  bindCommon();
  var v = app.querySelector("#rcm-v"), now = app.querySelector("#rcm-now");
  function mark() { app.querySelectorAll("[data-rcm]").forEach(function (b) { var on = +b.dataset.rcm === cur; b.style.borderColor = on ? "#F26B1D" : ""; b.style.background = on ? "#FFF4EC" : ""; }); }
  function pick(i, play) { cur = i; mark(); var l = L[i]; now.innerHTML = `${play ? "▶" : "◻"} <b>${r}회 ${esc(l.t || l.n + "번")}</b> ${play ? "재생 중" : "— ▶를 누르면 재생돼요"}`; v.src = B + l.u; if (play) { var pr = v.play(); if (pr && pr.catch) pr.catch(function () { }); } }
  v.addEventListener("ended", function () { if (cur >= 0 && cur + 1 < L.length) pick(cur + 1, true); });
  v.addEventListener("error", function () { if (cur >= 0) now.innerHTML = "영상을 불러오지 못했어요. 잠시 뒤 다시 눌러 주세요."; });
  app.querySelectorAll("[data-rcm]").forEach(function (b) { b.onclick = function () { pick(+b.dataset.rcm, true); window.scrollTo({ top: 0, behavior: "smooth" }); }; });
  pick(0, false);
}
function viewLectures(id) {
*/});
window.MKST_PATCHES = (window.MKST_PATCHES || []).concat([
["function viewLectures(id) {\n", FN + "\n"],
["      roomRow(\"#/a\", \"A급\", \"A급 과제\", \"1~15회 · PART 5·6·7 과제 · 해설 · 해설강의\", \"\"));", "      roomRow(\"#/a\", \"A급\", \"A급 과제\", \"1~15회 · PART 5·6·7 과제 · 해설 · 해설강의\", \"\") + rcmRow(ser));"],
["  if (h[0] === \"pick\") return viewPick();\n", "  if (h[0] === \"pick\") return viewPick();\n  if (h[0] === \"rcm\") return viewRcm(+(h[1] || 0));\n"]
]);
})();
