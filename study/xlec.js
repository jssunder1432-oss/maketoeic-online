/* 추가 강의 폴더 (2026-12-26)
   - 첫 화면 '교재 · 학습실' 맨 아래: 📁 나의 살 2키로를 바친 RC 자료 → #/sal (전 시즌 같은 영상, RC 교재를 볼 수 있는 학생)
   - RC 실전 모의고사(#/rcm) PDF 받기 아래: 📁 파트7 패러프레이즈 강의 → #/rcp (그 시즌 영상, 풀패키지)
   - 목록 = xlec-data.js. mkpkg.js · rcmock.js 다음(맨 뒤)에 불러와야 한다. */
(function () {
function T(f) { var s = f.toString(); return s.slice(s.indexOf("/*") + 2, s.lastIndexOf("*/")); }
var FN = T(function () {/*// 추가 강의 폴더 — study/xlec.js
function xlMin(d) { var m = Math.floor(d / 60), h = Math.floor(m / 60), s = Math.round(d % 60); return h ? h + "시간 " + (m % 60) + "분" : m + "분" + (s && s < 60 ? " " + s + "초" : ""); }
function salRow() {
  if (!(window.MKST_XL || {}).sal || !hasCat("rcbook") || (typeof payPart === "function" && payPart())) return "";
  return '<button class="row" data-go="#/sal" data-salrow="1" style="padding:24px 20px;background:linear-gradient(125deg,#14233E,#233C5C);color:#fff;border:0"><span class="pill" style="background:#fff;color:#172844;font-size:15px;padding:6px 14px">강의</span><span class="t"><b style="color:#fff;font-size:20px">📁 나의 살 2키로를 바친 RC 자료</b><small style="color:#fff">문장의 형식 · 품사별 동의어 · 파트7 동의어 해설강의</small></span>›</button>';
}
function rcpRow(ser) {
  var L = ((window.MKST_XL || {}).rcp || {})[ser]; if (!L) return "";
  return '<button class="row" data-go="#/rcp" style="border:2px solid #E95721;background:#FFF9F5"><span class="pill" style="background:#E95721;color:#fff">강의</span><span class="t"><b>📁 파트7 패러프레이즈 강의</b><small>시즌' + ser + ' · 1~10회 · 지문 표현 → 문제 표현 · 동의어 · 착각 주의</small></span>›</button>';
}
function viewXl(title, kicker, sub, G, key) {
  var L = [], B = (window.MKST_XL || {}).base || "", cur = -1;
  G.forEach(function (g) { g.l.forEach(function (l) { l._i = L.length; l._h = g.h; L.push(l); }); });
  render(topbar(title) +
    `<div class="card hero"><span class="kicker">${kicker}</span><h1>${title}</h1><p>${sub}</p></div>` +
    `<div style="position:sticky;top:0;z-index:5;border-radius:14px;overflow:hidden;background:#000;margin-bottom:8px"><video id="xl-v" controls playsinline preload="none" style="display:block;width:100%;aspect-ratio:16/9;background:#000"></video></div>` +
    `<p id="xl-now" style="margin:0 2px 10px;color:#33404F;font-size:14px"></p>` +
    G.map(function (g) {
      return (g.h ? `<div class="grp">${g.h}</div>` : "") + g.l.map(function (l) {
        return `<button class="row" data-xl="${l._i}"><span class="pill n">${l.a ? "전체" : l.n || (l._i - g.l[0]._i + (g.l[0].a ? 0 : 1))}</span><span class="t"><b>${esc(l.t)}</b><small>${xlMin(l.d)}${l.x ? " · 이 회차 시험지와 다른 기출 지문의 표현이에요" : ""}</small></span>▶</button>`;
      }).join("");
    }).join(""));
  bindCommon();
  var v = app.querySelector("#xl-v"), now = app.querySelector("#xl-now");
  function mark() { app.querySelectorAll("[data-xl]").forEach(function (b) { var on = +b.dataset.xl === cur; b.style.borderColor = on ? "#F26B1D" : ""; b.style.background = on ? "#FFF4EC" : ""; }); }
  function pick(i, play) {
    cur = i; mark(); var l = L[i]; ls("xl:" + key, String(i));
    now.innerHTML = `${play ? "▶" : "◻"} <b>${l._h ? esc(l._h) + " · " : ""}${esc(l.t)}</b> ${play ? "재생 중" : "— ▶를 누르면 재생돼요"}`;
    v.src = B + l.u; if (play) { var pr = v.play(); if (pr && pr.catch) pr.catch(function () { }); }
  }
  v.addEventListener("ended", function () { var l = L[cur], n = L[cur + 1]; if (l && !l.a && n && !n.a) pick(cur + 1, true); });
  v.addEventListener("error", function () { if (cur >= 0) now.innerHTML = "영상을 불러오지 못했어요. 잠시 뒤 다시 눌러 주세요."; });
  app.querySelectorAll("[data-xl]").forEach(function (b) { b.onclick = function () { pick(+b.dataset.xl, true); window.scrollTo({ top: Math.max(0, v.parentNode.offsetTop - 8), behavior: "smooth" }); }; });
  var s = +(ls("xl:" + key) || 0); pick(L[s] ? s : 0, false);
}
function viewSal() {
  if (!(window.MKST_XL || {}).sal) return go("#/");
  viewXl("나의 살 2키로를 바친 RC 자료", "MAKE TOEIC · 전 시즌 공통", "꼭 외워야 할 RC 내용을 모은 해설강의예요. 보고 싶은 강의를 누르면 바로 재생돼요.", window.MKST_XL.sal, "sal");
}
function viewRcp() {
  var ser = curSer(), L = ((window.MKST_XL || {}).rcp || {})[ser];
  if (!hasRcm()) return rcmLocked();
  if (!L || allowedSeries().indexOf(ser) < 0) return viewRcm(0);
  viewXl("파트7 패러프레이즈 강의", "RC 기출모의고사 시즌" + ser, "지문 표현이 문제에서 어떻게 바뀌는지, 어디를 착각하기 쉬운지 회차별로 정리했어요.", [{ h: "", l: L }], "rcp" + ser);
}
function viewRcm(r) {
*/});
window.MKST_PATCHES = (window.MKST_PATCHES || []).concat([
["function viewRcm(r) {\n", FN],
["  if (h[0] === \"rcm\") return viewRcm(+(h[1] || 0));\n", "  if (h[0] === \"sal\") return viewSal();\n  if (h[0] === \"rcp\") return viewRcp();\n  if (h[0] === \"rcm\") return viewRcm(+(h[1] || 0));\n"],
["  if (r === \"a\" || r === \"alec\") return hasCat(\"agrade\");\n", "  if (r === \"a\" || r === \"alec\") return hasCat(\"agrade\");\n  if (r === \"sal\") return hasCat(\"rcbook\") && !payPart();\n  if (r === \"rcp\") return hasRcm();\n"],
["  var rcm = r === \"rcm\" ||", "  var rcm = r === \"rcm\" || r === \"rcp\" ||"],
["(typeof ebRmPdf === \"function\" ? (ebStyle(), ebRmPdf(ser)) : \"\") +\n", "(typeof ebRmPdf === \"function\" ? (ebStyle(), ebRmPdf(ser)) : \"\") + rcpRow(ser) +\n"],
["${pkPast() ? \"\" : mkBox() + \"</div>\"}", "${pkPast() ? \"\" : salRow() + mkBox() + \"</div>\"}"]
]);
})();
