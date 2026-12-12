/* 🔤 VOCA 단어 해설강의 (2026-12-12)
   - 학습실 첫 화면: Season 바꾸기 → 기초 RC 입문 교재 전자책 → VOCA 단어 해설강의 순서
   - 30회 해설강의 영상 + 회차별 전자책(단어·예문 누르면 토익 성우 음성) · 가입한 학생은 평생 무료
   - 이용 기간이 끝난 학생도 (기간 끝남 결제 화면에서) 볼 수 있음
   - 영상 voca30/v/N.mp4 · 전자책 voca30/e/N.html (R2) · 목록은 vocaroom-data.js
   - rcbasic.js 다음에 불러와야 한다(그 파일이 바꾼 코드를 앵커로 쓴다). */
(function () {
function T(f) { var s = f.toString(); return s.slice(s.indexOf("/*") + 2, s.lastIndexOf("*/")); }
var FN = T(function () {/*// VOCA 단어 해설강의 — study/vocaroom.js
function vocL() { return window.MKST_VOCA30 || []; }
function vocBase() { return ((window.MKST_CONFIG || {}).audioBase || "").replace(/\/$/, "") + "/voca30/"; }
function vocMin(d) { return Math.max(1, Math.round((d || 0) / 60)) + "분"; }
function vocaBox() {
  var L = vocL(); if (!L.length || !window.MKST_VOCA30_ON) return "";
  return '<button class="row" data-vocgo="" style="padding:24px 20px;background:linear-gradient(125deg,#1D4E89,#3B82C4);color:#fff;border:0"><span class="pill" style="background:#fff;color:#1D4E89;font-size:15px;padding:6px 14px">VOCA</span><span class="t"><b style="color:#fff;font-size:20px">🔤 VOCA 단어 해설강의</b><small style="color:#fff">' + L.length + '회 해설강의 · 단어 누르면 성우 음성 전자책 · 평생 무료</small></span><span style="font-size:22px;color:#fff">›</span></button>';
}
function vocNav(p) { if (S.vocEx) vocView(p); else go("#/voca" + (p ? "/" + p : "")); }
function vocTop(t, back) {
  if (!S.vocEx && back === "__ex") return topbar(t);
  return '<div class="top"><button class="back" data-vocgo="' + esc(back) + '">‹ 뒤로</button><div class="tt">' + esc(t) + "</div></div>";
}
function vocEb(n, t) {
  var old = document.getElementById("voc-eb"); if (old) old.remove();
  var src = vocBase() + "e/" + n + ".html";
  var d = document.createElement("div"); d.id = "voc-eb";
  d.style.cssText = "position:fixed;inset:0;z-index:9999;background:#fff;display:flex;flex-direction:column";
  d.innerHTML = '<div style="display:flex;align-items:center;gap:8px;padding:10px 12px;background:#1D4E89;color:#fff;font-weight:800;font-size:15px"><span style="flex:1;min-width:0">📖 ' + esc(t) + '</span><a href="' + esc(src) + '" target="_blank" rel="noopener" style="color:#fff;font-size:13px;text-decoration:underline">새 창</a><button id="voc-eb-x" style="border:0;background:#fff;color:#1D4E89;border-radius:10px;padding:7px 12px;font-weight:900">✕ 닫기</button></div><iframe src="' + esc(src) + '" style="flex:1;width:100%;border:0" allow="autoplay"></iframe>';
  (document.querySelector(".mkst") || document.body).appendChild(d);
  d.querySelector("#voc-eb-x").onclick = function () { d.remove(); };
}
function vocView(p) {
  stopPlay && stopPlay();
  var L = vocL(), a = String(p || "").split("/").filter(Boolean);
  if (!a.length) {
    render(vocTop("🔤 VOCA 단어 해설강의", "__ex") +
      '<div class="card hero"><span class="kicker">MAKE TOEIC · VOCA</span><h1>🔤 VOCA 단어 해설강의</h1><p>토익 기출 단어를 주제별 ' + L.length + '회로 정리했어요. 회차를 눌러 해설강의를 보고, <b>전자책</b>에서 단어·예문을 누르면 토익 성우 목소리로 몇 번이든 다시 들을 수 있어요. <b>가입한 학생은 평생 무료</b>예요.</p></div>' +
      L.map(function (x) { return '<button class="row" data-vocgo="' + x.n + '"><span class="pill" style="background:#1D4E89;color:#fff">' + x.n + '회</span><span class="t"><b>' + esc(x.t) + '</b><small>단어 ' + x.w + '개 · 해설강의 ' + vocMin(x.d) + ' · 전자책</small></span>▶</button>'; }).join(""));
  } else {
    var i = -1; L.forEach(function (x, j) { if (x.n === +a[0]) i = j; });
    var x = L[i];
    if (!x) { render(vocTop("VOCA", "__list") + '<div class="empty">강의를 찾지 못했어요.</div>'); }
    else {
      render(vocTop("VOCA " + x.n + "회 · " + x.t, "__list") +
        '<div style="position:sticky;top:0;z-index:5;border-radius:14px;overflow:hidden;background:#000;margin-bottom:8px"><video id="voc-v" src="' + esc(vocBase() + "v/" + x.n + ".mp4") + '" controls playsinline preload="metadata" style="display:block;width:100%;aspect-ratio:16/9;background:#000"></video></div>' +
        '<div class="card" style="margin-bottom:8px"><b style="font-size:17px;color:#172844">VOCA ' + x.n + '회 · ' + esc(x.t) + '</b><small style="display:block;color:#33404F;font-weight:600;margin-top:2px">단어 ' + x.w + '개 · 해설강의 ' + vocMin(x.d) + '</small>' +
        '<button class="btn" data-voceb="' + x.n + '" style="display:block;width:100%;margin-top:10px;background:#1D4E89">📖 ' + x.n + '회 전자책 열기 · 단어 누르면 성우 음성</button>' +
        '<div style="display:flex;gap:8px;margin-top:8px">' + (i > 0 ? '<button class="btn ghost sm" data-vocgo="' + L[i - 1].n + '" style="flex:1">◀ ' + L[i - 1].n + '회</button>' : "") + (i < L.length - 1 ? '<button class="btn sm" data-vocgo="' + L[i + 1].n + '" style="flex:1">' + L[i + 1].n + '회 ▶</button>' : "") + "</div></div>" +
        L.map(function (y) { return '<button class="row" data-vocgo="' + y.n + '"' + (y.n === x.n ? ' style="border-color:#1D4E89;background:#EEF4FB"' : "") + '><span class="pill" style="background:' + (y.n === x.n ? "#F26B1D" : "#1D4E89") + ';color:#fff">' + y.n + '회</span><span class="t"><b>' + esc(y.t) + "</b></span>" + (y.n === x.n ? "♪" : "▶") + "</button>"; }).join(""));
    }
  }
  if (!S.vocEx) bindCommon();
  app.querySelectorAll("[data-vocgo]").forEach(function (b) { b.onclick = function () { var g = b.dataset.vocgo; if (g === "__list") g = ""; if (g === "__ex") { if (S.vocEx) { S.vocEx = 0; viewExpired(); } else go("#/"); return; } vocNav(g); window.scrollTo(0, 0); }; });
  app.querySelectorAll("[data-voceb]").forEach(function (b) { b.onclick = function () { var y = vocL().filter(function (z) { return z.n === +b.dataset.voceb; })[0]; if (y) vocEb(y.n, "VOCA " + y.n + "회 · " + y.t + " 전자책"); }; });
  window.scrollTo(0, 0);
}
function vocExBind() {
  app.querySelectorAll("[data-vocex]").forEach(function (b) { b.onclick = function () { S.vocEx = 1; vocView(""); }; });
}
function viewLectures(id) {
*/});
var EXB = !window.MKST_VOCA30_ON ? "" : '<button class="row" data-vocex="1" style="padding:20px 18px;background:linear-gradient(125deg,#1D4E89,#3B82C4);color:#fff;border:0;margin-bottom:12px"><span class="pill" style="background:#fff;color:#1D4E89">VOCA</span><span class="t"><b style="color:#fff;font-size:19px">🔤 VOCA 단어 해설강의 · 평생 무료</b><small style="color:#fff">이용 기간과 상관없이 계속 볼 수 있어요</small></span><span style="font-size:22px;color:#fff">›</span></button>';
window.MKST_PATCHES = (window.MKST_PATCHES || []).concat([
["function viewLectures(id) {\n", FN + "\n"],
['  if (h[0] === "rcb") return rcbView(', '  if (h[0] === "voca") return vocView(h.slice(1).join("/"));\n  if (h[0] === "rcb") return rcbView('],
// 첫 화면 순서: Season 바꾸기 → 기초 RC 입문 교재 전자책 → VOCA → 교재 전자책
['    ${rcbEbBox()}${allowedSeries().length ? serBar() : ""}${ebFreePdf()}${ebRoomBox()}', '    ${allowedSeries().length ? serBar() : ""}${rcbEbBox()}${vocaBox()}${ebFreePdf()}${ebRoomBox()}'],
// 기간 끝남 결제 화면: RC 기초강의 아래 VOCA (평생 무료)
["  S.rcbEx = 0; rcbExBind();\n", "  S.rcbEx = 0; rcbExBind(); S.vocEx = 0; vocExBind();\n"],
["    '<button class=\"row\" data-rcbex=\"1\"", "    '" + EXB.replace(/'/g, "\\'") + "' +\n    '<button class=\"row\" data-rcbex=\"1\""]
]);
// 첫 화면 버튼 (data-vocgo="")은 bindCommon이 모르니 여기서 연결
document.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest('.mkst [data-vocgo=""]'); if (!b) return; e.preventDefault(); if (typeof go === "function") go("#/voca"); else location.hash = "#/voca"; }, true);
})();
