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
function rcbPdfUrl(k) { if (k === "book") return "/study/eb/files/rcb_5746e2295d.pdf"; try { return ((window.MKST_CONFIG || {}).audioBase || "").replace(/\/$/, "") + "/" + atob(rcbD().p[k]).split("").reverse().join(""); } catch (e) { return ""; } }
function rcbSrc(f) { return /^https:/.test(f) ? f : f.charAt(0) === "/" ? "https://pub-461f2400791f4f4ea5c7a14ea96c96cf.r2.dev" + f : rcbBase() + f; }
function rcbUnit(k, u) { return rcbD().units.filter(function (x) { return x.k === k && x.u === +u; })[0]; }
function rcbBox() {
  var n = 0; rcbD().units.forEach(function (x) { n += x.v.length; });
  return '<button class="row" data-rcbgo="" style="padding:26px 20px;background:linear-gradient(125deg,#0E7A5F,#19A77E);color:#fff;border:0"><span class="pill" style="background:#fff;color:#0E7A5F;font-size:15px;padding:6px 14px">기초</span><span class="t"><b style="color:#fff;font-size:21px">📘 RC 기초강의</b><small style="color:#fff">문법 · 독해 Unit별 해설강의 ' + n + '개 · 평생 무료</small></span><span style="font-size:22px;color:#fff">›</span></button>';
}
function rcbEbBox() {
  return '<button class="row" data-rcbeb="1" style="padding:24px 20px;background:linear-gradient(125deg,#0E7A5F,#19A77E);color:#fff;border:0"><span class="pill" style="background:#fff;color:#0E7A5F;font-size:15px;padding:6px 14px">기초</span><span class="t"><b style="color:#fff;font-size:20px">📖 기초 RC 입문 교재 전자책</b><small style="color:#fff">쪽마다 해설강의 · 단어 품사·뜻 · 채점·해설 · 평생 무료</small></span><span style="font-size:22px;color:#fff">›</span></button>';
}
function rcbNav(p) { if (S.rcbEx) rcbView(p); else go("#/rcb" + (p ? "/" + p : "")); }
function rcbTop(t, back) {
  if (!S.rcbEx) return topbar(t);
  return '<div class="top"><button class="back" data-rcbgo="' + esc(back == null ? "__ex" : back) + '">‹ 뒤로</button><div class="tt">' + esc(t) + "</div></div>";
}
function rcbPdfBox() {
  if (!window.MKST_RCB_PDF) return "";
  var R = [["book", "메이크토익 기초RC 입문 교재 PDF", "교재", "#172844", "6MB", "메이크토익 기초RC 입문 교재.pdf"], ["ans", "메이크토익 기초RC 입문 해설지 PDF", "해설", "#1E8E5A", "8MB", "메이크토익 기초RC 입문 해설지.pdf"]];
  return '<div class="card" style="border:2px solid #0E7A5F"><b style="font-size:17px;color:#172844">📁 교재 · 해설지 PDF 받기</b><div style="display:grid;gap:8px;margin-top:10px">' + R.map(function (r) { return '<a class="row" href="' + esc(rcbPdfUrl(r[0])) + '" data-rcbdl="' + esc(r[5]) + '" target="_blank" rel="noopener" style="margin:0"><span class="pill" style="background:' + r[3] + ';color:#fff">' + r[2] + '</span><span class="t"><b>' + r[1] + '</b><small>' + r[4] + ' · 누르면 내려받아요</small></span>⬇</a>'; }).join("") + '</div></div>';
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
        '<div style="position:sticky;top:0;z-index:5;border-radius:14px;overflow:hidden;background:#000;margin-bottom:8px"><video id="rcb-v" src="' + esc(rcbSrc(v.f)) + '" controls playsinline preload="metadata" data-rcbv="1" style="display:block;width:100%;aspect-ratio:16/9;background:#000"></video></div>' +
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
['    ${allowedSeries().length ? serBar() : ""}${ebFreePdf()}${ebRoomBox()}', '    ${rcbEbBox()}${allowedSeries().length ? serBar() : ""}${ebFreePdf()}${ebRoomBox()}'],
["    '<button class=\"btn ghost\" id=\"mkst-out\">다른 이름으로 로그인</button>');\n  spBind();", "    '" + EXB.replace(/'/g, "\\'") + "<button class=\"btn ghost\" id=\"mkst-out\">다른 이름으로 로그인</button>');\n  S.rcbEx = 0; rcbExBind();\n  spBind();"]
]);
// 첫 화면 버튼 (data-rcbgo="")은 bindCommon이 모르니 여기서 연결
document.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest('.mkst [data-rcbgo=""]'); if (!b) return; e.preventDefault(); if (typeof go === "function") go("#/rcb"); else location.hash = "#/rcb"; }, true);
// 기초 RC 입문 교재 · 해설지 PDF → 파일로 내려받기 (2026-12-11)
document.addEventListener("click", function (e) {
  var a = e.target.closest && e.target.closest(".mkst [data-rcbdl]"); if (!a) return;
  e.preventDefault(); e.stopPropagation(); if (a.dataset.busy) return; a.dataset.busy = "1";
  var sm = a.querySelector("small"), old = sm ? sm.textContent : "", url = a.href, nm = a.dataset.rcbdl;
  if (sm) sm.textContent = "내려받는 중…";
  fetch(url).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) {
    var u = URL.createObjectURL(new Blob([b], { type: "application/pdf" })), l = document.createElement("a");
    l.href = u; l.download = nm; document.body.appendChild(l); l.click(); l.remove();
    setTimeout(function () { URL.revokeObjectURL(u); }, 60000);
    if (sm) sm.textContent = "다 받았어요 · 다운로드 폴더를 확인하세요";
  }).catch(function () { if (sm) sm.textContent = old; window.open(url, "_blank"); }).then(function () { delete a.dataset.busy; });
}, true);
// 첫 화면 보라색 교재 버튼 · 원본 PDF 받기 → 시즌 교재 쪽 (기초 RC 입문 탭은 없앰, 2026-12-11)
document.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest('.mkst [data-ebt0]'); if (!b) return; try { localStorage.setItem("mkst:ebtab", "0"); } catch (x) { } if (typeof ls === "function") ls("ebtab", "0"); }, true);
// 첫 화면 '기초 RC 입문 교재 전자책' 버튼 → 교재 전자책의 기초 RC 입문 탭
document.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest('.mkst [data-rcbeb]'); if (!b) return; e.preventDefault(); e.stopPropagation(); try { localStorage.setItem("mkst:ebtab", "1"); } catch (x) { } if (typeof ls === "function") ls("ebtab", "1"); var s = typeof curSer === "function" ? curSer() : 1; location.hash = "#/eb/all/" + s; }, true);
// 기초 RC 입문 전자책 쪽 안: 이 쪽 해설강의 (쪽 아래 문항별 목록) → 팝업 재생
(function () {
  var B = function () { return ((window.MKST_CONFIG || {}).audioBase || "").replace(/\/$/, "") + "/rcbasic/"; };
  var J = {};
  function pj(n) { return J[n] || (J[n] = fetch("/study/eb/bb/p/" + n + ".json").then(function (r) { return r.json(); }).catch(function () { return {}; })); }
  function esc2(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function play(f, t) { return playU(f.charAt(0) === "/" ? "https://pub-461f2400791f4f4ea5c7a14ea96c96cf.r2.dev" + f : B() + f, t); }
  function playU(src, t) {
    var root = document.querySelector(".mkst") || document.body, old = document.getElementById("rcb-pop"); if (old) old.remove();
    var d = document.createElement("div"); d.id = "rcb-pop";
    d.style.cssText = "position:fixed;inset:0;z-index:9999;background:rgba(10,18,35,.72);display:flex;align-items:center;justify-content:center;padding:12px";
    d.innerHTML = '<div style="width:100%;max-width:820px;background:#fff;border-radius:16px;overflow:hidden"><div style="display:flex;align-items:center;gap:8px;padding:10px 12px;background:#172844;color:#fff;font-weight:800;font-size:15px"><span style="flex:1;min-width:0">🎬 ' + esc2(t) + '</span><button id="rcb-pop-x" style="border:0;background:#fff;color:#172844;border-radius:10px;padding:7px 12px;font-weight:900">✕ 닫기</button></div><div style="background:#000"><video src="' + esc2(src) + '" controls playsinline autoplay preload="metadata" style="display:block;width:100%;aspect-ratio:16/9;background:#000"></video></div></div>';
    root.appendChild(d);
    d.querySelector("#rcb-pop-x").onclick = function () { var v = d.querySelector("video"); if (v) v.pause(); d.remove(); };
    d.onclick = function (e) { if (e.target === d) { var v = d.querySelector("video"); if (v) v.pause(); d.remove(); } };
  }
  function listBtn() {
    var h1 = document.querySelector(".mkst .card.hero h1");
    if (!h1 || !/기초 RC 입문 전자책/.test(h1.textContent) || document.getElementById("rcb-ebl")) return;
    var b = document.createElement("button"); b.id = "rcb-ebl"; b.className = "row";
    b.style.cssText = "padding:20px 18px;background:linear-gradient(125deg,#E95721,#FF8A3D);color:#fff;border:0";
    b.innerHTML = '<span class="pill" style="background:#fff;color:#E95721">영상</span><span class="t"><b style="color:#fff;font-size:18px">🎬 기초 RC 해설강의 ' + ((window.MKST_RCB || {}).units || []).reduce(function (a, x) { return a + x.v.length; }, 0) + '개</b><small style="color:#fff">문법 Unit 01~18 · 독해 Unit 01~18 · 교재 위 해설 영상 폴더에서 강의를 선택하세요</small></span><span style="font-size:22px;color:#fff">›</span>';
    b.onclick = function () { location.hash = "#/rcb"; };
    (document.getElementById("eb-bookfd") || h1.closest(".card")).insertAdjacentElement("afterend", b); // 전자책 폴더 아래
  }
  // 각 교재 전자책 목차: PART 5 문법 카테고리 바로 위에 '파트5 기초 해설강의' (2026-12-10)
  function p5bList() {
    var E = window.MKST_EBV || {}, L = null;
    Object.keys(E).some(function (k) { return (E[k] || []).some(function (c) { if (c.c === "파트5 기초 해설강의") { L = c.l || []; return true; } }); });
    return L || [];
  }
  function p5bPdf() { try { return ((window.MKST_CONFIG || {}).audioBase || "").replace(/\/$/, "") + "/" + atob("ZmRwLmtvb2ItYjVwLzQwMjFkYzgyNzQ1ZGE0NjM5ODg4NzdiYS1mZHAvY2lzYWJjcg==").split("").reverse().join(""); } catch (e) { return ""; } }
  function p5bPdfBtn() { return '<a class="btn" href="' + esc2(p5bPdf()) + '" target="_blank" rel="noopener" download style="background:#E95721;display:block;text-align:center;margin:8px 0">📥 파트5 기초 해설강의 교재 PDF 다운로드</a>'; }
  function p5bRoom() {
    if (location.hash !== "#/basicrc" || document.getElementById("rcb-p5pdf")) return;
    var c = document.querySelector(".mkst .card"); if (!c) return;
    var d = document.createElement("div"); d.id = "rcb-p5pdf"; d.innerHTML = p5bPdfBtn(); c.insertAdjacentElement("afterend", d);
  }
  // 교재 전자책 목차: PART 5 어휘 · PART 7 바로 위 이론 강의 (2026-12-10, 기초 RC 입문 제외)
  function thvBox(key, re, id, ttl, sub) {
    if (document.getElementById(id)) return;
    var L = ((window.MKST_THV || {})[key]) || []; if (!L.length) return;
    var chs = [].slice.call(document.querySelectorAll(".mkst .eb-ch"));
    var t = chs.filter(function (c) { var b = c.querySelector("b"); return b && re.test(b.textContent); })[0]; if (!t) return;
    var base = (window.MKST_EBV_BASE || "");
    var d = document.createElement("div"); d.className = "eb-ch"; d.id = id; d.style.borderColor = "#1F3864";
    d.innerHTML = '<b style="background:#EEF3FB">' + ttl + ' <small style="color:#5B6573;font-weight:700">' + L.length + '강 · ' + sub + '</small></b><div class="eb-sub">' +
      L.map(function (l, i) { return '<button data-thv="' + i + '">' + esc2(l.h) + '<small>▶ ' + Math.max(1, Math.round(l.d / 60)) + "분</small></button>"; }).join("") + "</div>";
    t.parentNode.insertBefore(d, t); lecFold(d, id);
    d.querySelectorAll("[data-thv]").forEach(function (b) { b.onclick = function () { var l = L[+b.dataset.thv]; playU(base + l.u, l.h); }; });
  }
  // 교재1·2·3 전자책: PART 5 어휘 · PART 7 시작 쪽 위 이론 강의 / RC 모의고사 상단 이론 강의 모음 (2026-12-11)
  var THV_PG = { b1: { 85: "vt", 108: "pt" }, b2: { 91: "vt", 112: "pt" }, b3: { 77: "vt", 98: "pt" } };
  window.MKST_THV_PAGES=THV_PG;
  var THV_NM = { p5b: ["📘 파트5 문법 이론 강의", "#E95721", "#FFF4EC"], vt: ["📗 파트5 어휘 이론 강의", "#1F7A4D", "#EEF8F1"], pt: ["📙 파트7 독해 이론 강의", "#1F3864", "#EEF3FB"] };
  function thvList(k) { if (k === "p5b") return p5bList().map(function (l) { return { h: l.h || l.t, u: l.u, d: l.d }; }); return ((window.MKST_THV || {})[k]) || []; }
  function thvHtml(k, open) {
    var L = thvList(k), c = THV_NM[k]; if (!L.length) return "";
    return '<details class="card" style="border:2px solid ' + c[1] + ';padding:10px 12px;margin:0 0 10px"' + (open ? " open" : "") + '><summary style="font-weight:800;font-size:16px;color:#172844;cursor:pointer">' + c[0] + ' <small style="color:#33404F;font-weight:700">' + L.length + '강</small></summary><div style="display:grid;gap:6px;margin-top:8px">' +
      L.map(function (l, i) { return '<button class="row" data-thvk="' + k + '" data-thvi="' + i + '" style="background:' + c[2] + '"><span class="pill" style="background:' + c[1] + ';color:#fff">▶</span><span class="t"><b>' + esc2(l.h) + '</b><small>' + (l.d ? Math.max(1, Math.round(l.d / 60)) + "분" : "") + '</small></span>›</button>'; }).join("") + "</div></details>";
  }
  function thvBind(el) { el.querySelectorAll("[data-thvk]").forEach(function (b) { b.onclick = function () { var l = thvList(b.dataset.thvk)[+b.dataset.thvi]; playU((window.MKST_EBV_BASE || "") + l.u, l.h); }; }); }
  function thvPage() {
    var m = /^#\/eb\/(b1|b2|b3)\/(\d+)/.exec(location.hash), old = document.getElementById("rcb-thvp");
    var k = m && (THV_PG[m[1]] || {})[+m[2]], sc = document.getElementById("eb-sc");
    if (!k || !sc) { if (old) old.remove(); return; }
    if (old && old.dataset.k === m[1] + m[2]) return; if (old) old.remove();
    var d = document.createElement("div"); d.id = "rcb-thvp"; d.dataset.k = m[1] + m[2]; d.innerHTML = thvHtml(k, true);
    sc.parentNode.insertBefore(d, sc); thvBind(d);
  }
  function thvMock() {
    if (!/^#\/rcm(\/|$)/.test(location.hash) || document.getElementById("rcb-thvm")) return;
    var v = document.getElementById("rcm-v"), at = v ? v.parentNode : document.querySelector(".mkst .card.hero");
    if (!at) return;
    var d = document.createElement("div"); d.id = "rcb-thvm";
    d.innerHTML = '<details class="card" style="border:2px solid #172844;padding:12px 14px;margin:0 0 12px;background:#F7F9FC"><summary style="font-weight:900;font-size:17px;color:#172844;cursor:pointer">📁 파트5·7 이론 강의 <small style="color:#33404F;font-weight:700">문법 · 어휘 · 독해 · 누르면 열려요</small></summary><div style="margin-top:10px">' + thvHtml("p5b") + thvHtml("vt") + thvHtml("pt") + '</div></details>';
    if (v) at.parentNode.insertBefore(d, at); else at.insertAdjacentElement("afterend", d);
    thvBind(d);
  }
  // 강의 목록 박스 펼치기/접기 (2026-12-20) — 기본은 접힘, 상태 기억
  function lecFold(d, key) {
    var b = d.querySelector("b"); if (!b) return;
    var k = "mkst:fold:" + key, on = false; try { on = localStorage.getItem(k) === "1"; } catch (x) { }
    var bt = document.createElement("button"); bt.type = "button"; bt.className = "rcb-fold";
    bt.style.cssText = "display:block;margin-top:8px;width:100%;border:1.5px solid #172844;background:#fff;color:#172844;border-radius:10px;padding:9px 0;font-size:14px;font-weight:900";
    b.appendChild(bt); b.style.cursor = "pointer";
    function set(v) { on = v; [].forEach.call(d.children, function (c) { if (c !== b) c.style.display = on ? "" : "none"; }); bt.textContent = on ? "▲ 접기" : "▼ 강의 목록 펼치기"; try { localStorage.setItem(k, on ? "1" : "0"); } catch (x) { } }
    b.onclick = function (e) { e.preventDefault(); set(!on); };
    set(on);
  }
  function p5bBox() {
    if (document.getElementById("rcb-p5b")) return;
    var bbOn = false; try { bbOn = localStorage.getItem("mkst:ebtab") === "1"; } catch (x) { } if (typeof ls === "function") bbOn = ls("ebtab") === "1"; var h1b = document.querySelector(".mkst .card.hero h1"); if (bbOn || (h1b && /기초 RC 입문/.test(h1b.textContent)) || /^#\/eb\/bb\//.test(location.hash)) return; // 기초 RC 입문에는 안 넣음 (2026-12-11)
    var chs = [].slice.call(document.querySelectorAll(".mkst .eb-ch")); if (!chs.length) return;
    var t = chs.filter(function (c) { var b = c.querySelector("b"); return b && /PART 5 (기초 문법|기출문법|문법)/.test(b.textContent); })[0];
    var L = p5bList(); if (!t || !L.length) return;
    var base = (window.MKST_EBV_BASE || "");
    var d = document.createElement("div"); d.className = "eb-ch"; d.id = "rcb-p5b"; d.style.borderColor = "#E95721";
    d.innerHTML = '<b style="background:#FFF4EC">📘 파트5 기초 해설강의 <small style="color:#5B6573;font-weight:700">' + L.length + '강 · PART 5 문법 들어가기 전에</small></b><div class="eb-sub">' +
      L.map(function (l, i) { return '<button data-p5b="' + i + '"' + (l.d ? "" : " disabled") + '>' + esc2(l.h || l.t || (i + 1) + "강") + (l.d ? '<small>▶ ' + Math.floor(l.d / 60) + "분</small>" : "<small>곧 열려요</small>") + "</button>"; }).join("") + "</div>" + '<div style="padding:0 10px 10px">' + p5bPdfBtn() + "</div>";
    t.parentNode.insertBefore(d, t); lecFold(d, "p5b");
    d.querySelectorAll("[data-p5b]").forEach(function (b) { b.onclick = function () { var l = L[+b.dataset.p5b]; playU(base + l.u, l.h || l.t); }; });
  }
  function tick() {
    if (/^#\/eb/.test(location.hash)) { listBtn(); p5bBox(); }
    p5bRoom(); thvMock();
    var m = /^#\/eb\/bb\/(\d+)/.exec(location.hash), qb = document.getElementById("eb-qbox") || document.getElementById("eb-psbox");
    var old = document.getElementById("rcb-ebv");
    if (!m || !qb) { if (old && !m) old.remove(); return; }
    var n = +m[1], L = (window.MKST_RCBP || {})[n] || [];
    if (L.length) { if(old)old.remove();return; }
    if (old && old.dataset.n === String(n)) return;
    if (old) old.remove();
    var box = document.createElement("div"); box.id = "rcb-ebv"; box.dataset.n = n;
    qb.parentNode.insertBefore(box, qb);
    pj(n).then(function (d) {
      if (!box.isConnected) return;
      var Q = d.q || [];
      box.innerHTML = '<div class="card" style="border:2px solid #0E7A5F"><b style="font-size:17px;color:#172844">이 쪽 해설강의</b>' +
        (L.length ? L.map(function (v, i) { return '<button class="row" data-rcbp="' + i + '" style="margin-top:8px"><span class="pill" style="background:' + (v[0] >= 0 ? "#172844" : "#E95721") + ';color:#fff">▶</span><span class="t"><b>' + esc2(v[0] >= 0 && Q[v[0]] ? Q[v[0]].n + "번 · " : "") + esc2(v[2]) + '</b></span>›</button>'; }).join("") : '<p style="margin:6px 0 0;font-size:14px;color:#33404F;font-weight:600">' + (n < 20 ? '기초편은 해설강의가 없어요. 문법 Unit 01부터 쪽마다 해설강의가 있어요.' : '이 쪽에는 해설강의가 없어요. 앞뒤 쪽에서 확인해 보세요.') + '</p>') +
        '<button class="btn ghost" data-rcball="1" style="width:100%;margin-top:10px">📘 RC 기초강의 전체 목록</button></div>';
      box.querySelectorAll("[data-rcbp]").forEach(function (b) { b.onclick = function () { var v = L[+b.dataset.rcbp]; play(v[1], v[2]); }; });
      box.querySelector("[data-rcball]").onclick = function () { location.hash = "#/rcb"; };
    });
  }
  var tm = 0; function later() { clearTimeout(tm); tm = setTimeout(tick, 120); }
  window.addEventListener("hashchange", later);
  (function st() { if (!document.body) return setTimeout(st, 300); new MutationObserver(later).observe(document.body, { childList: true, subtree: true }); later(); })();
})();
})();
