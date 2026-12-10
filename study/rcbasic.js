/* 📘 RC 기초강의 (2026-12-10)
   - 학습실 첫 화면 LC · RC 버튼 아래 '📘 RC 기초강의' → 문법 Unit · 독해 Unit → 영상 골라 재생 (이전 · 다음)
   - 강의는 평생 무료: 이용 기간이 끝난 학생도 (기간 끝남 결제 화면에서) 볼 수 있음 · 카테고리 제한 학생도 열림
   - 교재 · 해설지 PDF 받기 버튼은 window.MKST_RCB_PDF가 켜져 있을 때만 (rcbasic-data.js)
   - 영상 · PDF는 R2 (rcbasic/…) · 목록은 rcbasic-data.js */
(function () {
function T(f) { var s = f.toString(); return s.slice(s.indexOf("/*") + 2, s.lastIndexOf("*/")); }
var FN = T(function () {/*// RC 기초강의 — study/rcbasic.js
function rcbD() { return window.MKST_RCB || { units: [], p: {} }; }
function rcbBase() { return ((window.MKST_CONFIG || {}).audioBase || "").replace(/\/$/, "") + "/rcbasic/"; }
function rcbPdfUrl(k) { try { return ((window.MKST_CONFIG || {}).audioBase || "").replace(/\/$/, "") + "/" + atob(rcbD().p[k]).split("").reverse().join(""); } catch (e) { return ""; } }
function rcbUnit(k, u) { return rcbD().units.filter(function (x) { return x.k === k && x.u === +u; })[0]; }
function rcbBox() {
  var n = 0; rcbD().units.forEach(function (x) { n += x.v.length; });
  return '<button class="row" data-rcbgo="" style="padding:26px 20px;background:linear-gradient(125deg,#0E7A5F,#19A77E);color:#fff;border:0"><span class="pill" style="background:#fff;color:#0E7A5F;font-size:15px;padding:6px 14px">기초</span><span class="t"><b style="color:#fff;font-size:21px">📘 RC 기초강의</b><small style="color:#fff">문법 · 독해 Unit별 해설강의 ' + n + '개 · 평생 무료</small></span><span style="font-size:22px;color:#fff">›</span></button>';
}
function rcbNav(p) { if (S.rcbEx) rcbView(p); else go("#/rcb" + (p ? "/" + p : "")); }
function rcbTop(t, back) {
  if (!S.rcbEx) return topbar(t);
  return '<div class="top"><button class="back" data-rcbgo="' + esc(back == null ? "__ex" : back) + '">‹ 뒤로</button><div class="tt">' + esc(t) + "</div></div>";
}
function rcbPdfBox() {
  if (!window.MKST_RCB_PDF) return "";
  return '<div class="card" style="border:2px solid #0E7A5F"><b style="font-size:17px;color:#172844">📄 교재 · 해설지 PDF</b><div style="display:grid;gap:8px;margin-top:10px"><a class="btn" href="' + esc(rcbPdfUrl("book")) + '" target="_blank" rel="noopener" style="background:#0E7A5F">📘 메이크토익 기초RC 입문 교재 PDF</a><a class="btn navy" href="' + esc(rcbPdfUrl("ans")) + '" target="_blank" rel="noopener">📗 메이크토익 기초RC 입문 해설지 PDF</a></div></div>';
}
function rcbView(p) {
  var a = String(p || "").split("/").filter(Boolean), D = rcbD();
  if (!a.length) {
    var grp = function (k, nm) { var L = D.units.filter(function (x) { return x.k === k; }); if (!L.length) return ""; return '<div class="grp">' + nm + '</div>' + L.map(function (x) { return '<button class="row" data-rcbgo="' + k + "/" + x.u + '"><span class="pill ' + (k === "g" ? "o" : "n") + '">Unit ' + (x.u < 10 ? "0" : "") + x.u + '</span><span class="t"><b>' + esc(x.nm || (k === "g" ? "문법" : "독해") + " Unit " + x.u) + '</b><small>' + (k === "g" ? "문법" : "독해") + " · 강의 " + x.v.length + "개</small></span>›</button>"; }).join(""); };
    render(rcbTop("📘 RC 기초강의", "__ex") +
      '<div class="card hero"><span class="kicker">MAKE TOEIC · RC 기초강의</span><h1>📘 RC 기초강의</h1><p>메이크토익 기초RC 입문 교재 해설강의예요. 문법 Unit부터 독해 Unit까지 차례대로 들으면 돼요. <b>강의는 평생 무료</b>로 볼 수 있어요.</p></div>' +
      (S.rcbEx ? "" : '<button class="row" data-rcbeb="1" style="border:2px solid #5B2A86;background:#F6F0FC"><span class="pill" style="background:#5B2A86;color:#fff">전자책</span><span class="t"><b>📖 기초 RC 입문 교재 전자책</b><small>단어를 누르면 품사·뜻 · 문제 풀고 채점하면 정답·해설</small></span>›</button>') + rcbPdfBox() + grp("g", "📝 문법") + grp("r", "📖 독해"));
  } else if (a.length === 2) {
    var x = rcbUnit(a[0], a[1]);
    if (!x) { render(rcbTop("RC 기초강의", "") + '<div class="empty">강의를 찾지 못했어요.</div>'); }
    else render(rcbTop((a[0] === "g" ? "문법" : "독해") + " Unit " + x.u + " " + (x.nm || ""), "") +
      '<div class="card hero"><span class="kicker">RC 기초강의 · ' + (a[0] === "g" ? "문법" : "독해") + ' Unit ' + (x.u < 10 ? "0" : "") + x.u + '</span><h1>' + esc(x.nm || "") + '</h1><p>강의 ' + x.v.length + '개 · 위에서부터 차례대로 들어 보세요.</p></div>' +
      x.v.map(function (v, i) { return '<button class="row" data-rcbgo="' + a[0] + "/" + x.u + "/" + i + '"><span class="pill" style="background:' + (/^이론/.test(v.t) ? "#E95721" : "#172844") + ';color:#fff">' + (i + 1) + '</span><span class="t"><b>' + esc(v.t) + '</b><small>' + (/^이론/.test(v.t) ? "이론 설명" : /지문/.test(v.t) ? "지문 해석" : "문제 해설") + "</small></span>▶</button>"; }).join(""));
  } else {
    var y = rcbUnit(a[0], a[1]), i = +a[2], v = y && y.v[i];
    if (!v) { render(rcbTop("RC 기초강의", "") + '<div class="empty">강의를 찾지 못했어요.</div>'); }
    else {
      var up = a[0] + "/" + y.u;
      render(rcbTop((a[0] === "g" ? "문법" : "독해") + " Unit " + y.u + " · " + (i + 1) + "/" + y.v.length, up) +
        '<div style="position:sticky;top:0;z-index:5;border-radius:14px;overflow:hidden;background:#000;margin-bottom:8px"><video id="rcb-v" src="' + esc(rcbBase() + v.f) + '" controls playsinline preload="metadata" data-rcbv="1" style="display:block;width:100%;aspect-ratio:16/9;background:#000"></video></div>' +
        '<div class="card" style="margin-bottom:8px"><b style="font-size:17px;color:#172844">' + esc(v.t) + '</b><small style="display:block;color:#33404F;font-weight:600;margin-top:2px">' + esc(y.nm || "") + '</small>' +
        '<div style="display:flex;gap:8px;margin-top:10px">' + (i > 0 ? '<button class="btn ghost sm" data-rcbgo="' + up + "/" + (i - 1) + '" style="flex:1">◀ 이전 강의</button>' : "") + (i < y.v.length - 1 ? '<button class="btn sm" data-rcbgo="' + up + "/" + (i + 1) + '" style="flex:1">다음 강의 ▶</button>' : "") + "</div></div>" +
        y.v.map(function (w, j) { return '<button class="row" data-rcbgo="' + up + "/" + j + '"' + (j === i ? ' style="border-color:#F26B1D;background:#FFF4EC"' : "") + '><span class="pill" style="background:' + (j === i ? "#F26B1D" : "#172844") + ';color:#fff">' + (j + 1) + '</span><span class="t"><b>' + esc(w.t) + "</b></span>" + (j === i ? "♪" : "▶") + "</button>"; }).join(""));
      var ve = document.getElementById("rcb-v");
      if (ve) { ve.addEventListener("ended", function () { if (i < y.v.length - 1) rcbNav(up + "/" + (i + 1)); }); var pp = ve.play && ve.play(); if (pp && pp.catch) pp.catch(function () { }); }
    }
  }
  if (!S.rcbEx) bindCommon();
  app.querySelectorAll("[data-rcbgo]").forEach(function (b) { b.onclick = function () { var g = b.dataset.rcbgo; if (g === "__ex") { if (S.rcbEx) { S.rcbEx = 0; viewExpired(); } else go("#/"); return; } rcbNav(g); window.scrollTo(0, 0); }; });
  app.querySelectorAll("[data-rcbeb]").forEach(function (b) { b.onclick = function () { ls("ebtab", "1"); go("#/eb/all/" + curSer()); }; });
  window.scrollTo(0, 0);
}
function rcbExBind() {
  app.querySelectorAll("[data-rcbex]").forEach(function (b) { b.onclick = function () { S.rcbEx = 1; rcbView(""); }; });
}
function viewLectures(id) {
*/});
var EXB = '<button class="row" data-rcbex="1" style="padding:20px 18px;background:linear-gradient(125deg,#0E7A5F,#19A77E);color:#fff;border:0;margin-bottom:12px"><span class="pill" style="background:#fff;color:#0E7A5F">기초</span><span class="t"><b style="color:#fff;font-size:19px">📘 RC 기초강의 · 평생 무료</b><small style="color:#fff">이용 기간과 상관없이 계속 볼 수 있어요</small></span><span style="font-size:22px;color:#fff">›</span></button>';
window.MKST_PATCHES = (window.MKST_PATCHES || []).concat([
["function viewLectures(id) {\n", FN + "\n"],
['  if (h[0] === "spay") return viewSpay(h[1] || "");', '  if (h[0] === "rcb") return rcbView(h.slice(1).join("/"));\n  if (h[0] === "spay") return viewSpay(h[1] || "");'],
["\n    ${recBox()}\n    <div class=\"foot\">", "\n    ${rcbBox()}${recBox()}\n    <div class=\"foot\">"],
["    '<button class=\"btn ghost\" id=\"mkst-out\">다른 이름으로 로그인</button>');\n  spBind();", "    '" + EXB.replace(/'/g, "\\'") + "<button class=\"btn ghost\" id=\"mkst-out\">다른 이름으로 로그인</button>');\n  S.rcbEx = 0; rcbExBind();\n  spBind();"]
]);
// 첫 화면 버튼 (data-rcbgo="")은 bindCommon이 모르니 여기서 연결
document.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest('.mkst [data-rcbgo=""]'); if (!b) return; e.preventDefault(); if (typeof go === "function") go("#/rcb"); else location.hash = "#/rcb"; }, true);
})();
