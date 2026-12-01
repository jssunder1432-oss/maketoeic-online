/* 교재 전자책 > 📁 수업 영상 (2026-12-01)
   - 교재 전자책 목록 아래 '원본 PDF 받기' 다음에 '수업 영상' 폴더 → 누르면 #/ebv/<Season> 영상 목록 → 골라 재생
   - Season 1 = 교재1 RC PART 7 해설강의 40개 (ebvid-data.js, window.MKST_EBV), 영상 = R2 MKST_EBV_BASE + "s1/p7_01.mp4"
   - d(길이)가 0인 영상은 '준비 중'으로 보인다. 재생 도구는 player.js가 자동으로 붙인다.
   - get_app 코드에 문자열 패치로 덧붙임 — ebook.js 다음에 불러와야 한다. */
(function () {
function T(f) { var s = f.toString(); return s.slice(s.indexOf("/*") + 2, s.lastIndexOf("*/")); }
var FN = T(function () {/*// 교재 수업 영상 — study/ebvid.js
function ebvCats(ser) { return (window.MKST_EBV || {})[ser] || []; }
function ebvAll(ser) { var o = []; ebvCats(ser).forEach(function (c, ci) { (c.l || []).forEach(function (l) { o.push(Object.assign({ ci: ci }, l)); }); }); return o; }
function ebvSrc(ser, l) { return (window.MKST_EBV_BASE || "") + "s" + ser + "/p7_" + (l.n < 10 ? "0" : "") + l.n + ".mp4"; }
function ebVidFolder(ser) {
  var L = ebvAll(ser); if (!L.length) return "";
  var on = L.filter(function (l) { return l.d; }).length;
  return `<div class="eb-fd"><b>📁 수업 영상 <small>Season ${ser}</small></b><button class="row" data-go="#/ebv/${ser}"><span class="pill" style="background:#E95721;color:#fff">영상</span><span class="t"><b>${ebvCats(ser).map(function (c) { return esc(c.c); }).join(" · ")}</b><small>${on ? on + "개 영상 · 누르면 목록이 열려요" : "영상 올리는 중 — 곧 열려요"}</small></span>›</button></div>`;
}
function viewEbVid(ser) {
  ebStyle();
  if (allowedSeries().indexOf(ser) < 0) { render(topbar("수업 영상") + '<div class="empty">이 Season은 수강 기간에 포함되지 않았어요.</div>'); bindCommon(); return; }
  var C = ebvCats(ser), L = ebvAll(ser), cur = -1;
  if (!L.length) { render(topbar("수업 영상") + '<div class="empty">Season ' + ser + ' 수업 영상은 곧 열려요.</div>'); bindCommon(); return; }
  render(topbar("수업 영상") +
    `<div style="position:sticky;top:0;z-index:5;border-radius:14px;overflow:hidden;background:#000;margin-bottom:8px"><video id="ebv-v" controls playsinline preload="none" style="display:block;width:100%;aspect-ratio:16/9;background:#000"></video></div>` +
    `<p id="ebv-now" style="margin:0 2px 10px;color:#33404F;font-size:14px">아래에서 영상을 고르면 바로 재생돼요.</p>` +
    C.map(function (c, ci) {
      return `<div class="grp">${esc(c.c)}</div>` + L.map(function (l, i) {
        if (l.ci !== ci) return "";
        var t = `<b>${l.r}번 · ${esc(l.t)}</b>`;
        if (!l.d) return `<div class="row" style="cursor:default"><span class="pill n">${l.n}</span><span class="t">${t}<small>영상 올리는 중 — 곧 열려요</small></span></div>`;
        return `<button class="row" data-ebv="${i}"><span class="pill n">${l.n}</span><span class="t">${t}<small>${esc(l.k)} · ${Math.floor(l.d / 60)}분 ${Math.round(l.d % 60)}초</small></span>›</button>`;
      }).join("");
    }).join("") +
    `<div style="display:grid;gap:8px;margin-top:12px"><button class="btn ghost" data-go="#/eb">교재 전자책으로</button></div>`);
  bindCommon();
  var v = app.querySelector("#ebv-v"), now = app.querySelector("#ebv-now");
  function mark() { app.querySelectorAll("[data-ebv]").forEach(function (b) { var on = +b.dataset.ebv === cur; b.style.borderColor = on ? "#F26B1D" : ""; b.style.background = on ? "#FFF4EC" : ""; b.querySelector(".pill").className = "pill " + (on ? "o" : "n"); }); }
  function pick(i, play) {
    cur = i; mark(); var l = L[i]; ls("ebv:" + ser, String(i));
    now.innerHTML = `${play ? "▶" : "◻"} <b>${l.r}번 · ${esc(l.t)}</b> ${play ? "재생 중" : "— ▶를 누르면 재생돼요"}`;
    v.src = ebvSrc(ser, l);
    if (play) { var pr = v.play(); if (pr && pr.catch) pr.catch(function () { }); }
  }
  v.addEventListener("ended", function () { var nx = cur + 1; while (nx < L.length && !L[nx].d) nx++; if (cur >= 0 && nx < L.length) pick(nx, true); else if (cur >= 0) now.innerHTML = "✓ 영상을 다 봤어요."; });
  v.addEventListener("play", function () { if (cur >= 0) now.innerHTML = `▶ <b>${L[cur].r}번 · ${esc(L[cur].t)}</b> 재생 중`; });
  v.addEventListener("error", function () { if (cur >= 0) now.innerHTML = "영상을 불러오지 못했어요. 잠시 뒤 다시 눌러 주세요."; });
  app.querySelectorAll("[data-ebv]").forEach(function (b) { b.onclick = function () { pick(+b.dataset.ebv, true); window.scrollTo({ top: 0, behavior: "smooth" }); }; });
  var last = +(ls("ebv:" + ser) || -1), first = L[last] && L[last].d ? last : L.findIndex(function (l) { return l.d; });
  if (first >= 0) pick(first, false);
}
function lecturesOf(sec) {
*/});
window.MKST_PATCHES = (window.MKST_PATCHES || []).concat([
["function lecturesOf(sec) {\n", FN + "\n"],
["${ebPdfFolder(ser)}", "${ebPdfFolder(ser)}${ebVidFolder(ser)}"],
["  if (h[0] === \"pick\") return viewPick();\n", "  if (h[0] === \"pick\") return viewPick();\n  if (h[0] === \"ebv\" && h[1]) return viewEbVid(+h[1]);\n"]
]);
})();
