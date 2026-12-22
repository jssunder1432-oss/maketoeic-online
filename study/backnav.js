/* 뒤로가기 = 항상 바로 앞 화면 (2026-12-22)
   - 시즌 선택 → 학습실 선택 → LC/RC 학습실은 주소(#/)가 같아서 뒤로가기를 누르면 앱이 닫혔음 → 화면마다 방문 기록을 남김
   - 문제 풀이·채점 결과·해설 보기처럼 주소가 안 바뀌는 안쪽 화면도 기록을 남겨 바로 앞 화면으로
   - 팝업(해설영상·질문·출석 시간·단어 뜻 등)이 떠 있으면 뒤로가기는 팝업만 닫음
   기록(history.state): { id, root: pick|room|home, area, sub: 안쪽 깊이, ov: 팝업, par: 아래 화면 id } */
(function () {
var KIT = `// 뒤로가기 — study/backnav.js
var MKB = { cur: null, show: {}, clicked: false, pend: null, n: 0 };
function mkRoot() { return /^(#\\/?)?$/.test(location.hash); }
function mkNew(o) { o.id = Date.now().toString(36) + "-" + (++MKB.n); o.area = S.area; return o; }
function mkSave(o, push) { try { history[push ? "pushState" : "replaceState"](o, "", location.href); MKB.cur = o; return true; } catch (e) { return false; } }
// 지금 기록에 이름표가 없으면 붙임 (새 주소로 막 들어온 화면)
function mkTag() { var h = history.state; if (h && h.id) { if (!MKB.cur || MKB.cur.id !== h.id) MKB.cur = h; } else mkSave(mkNew({}), false); return MKB.cur; }
function mkAt(v) {
  if (!mkRoot()) return;
  var c = mkTag() || {}; if (c.root === v) return;
  if (!c.root) mkSave(Object.assign({}, c, { root: v, area: S.area }), false); else mkSave(mkNew({ root: v }), true);
}
// 안쪽 화면으로 들어감. redraw = 지금 화면을 다시 그리는 함수(없으면 주소로 다시 그림). 누르지 않고 자동으로 열린 화면은 기록하지 않음
function mkSub(redraw) {
  var c = mkTag(); if (!c) return null;
  if (redraw) MKB.show[c.id] = redraw;
  if (!MKB.clicked) return null; MKB.clicked = false;
  return mkSave(mkNew({ root: c.root, sub: (c.sub || 0) + 1, par: c.id }), true) ? MKB.cur.id : null;
}
function mkHere(redraw) { var c = mkTag(); if (c) MKB.show[c.id] = redraw; }
function mkIs(id) { return !!id && !!MKB.cur && MKB.cur.id === id; }
// 안쪽 화면에서 '목록으로'가 같은 주소를 가리키면 그 깊이만큼 되돌아감
function mkSame(h) { var c = MKB.cur; if (!c || !c.sub || c.ov || h !== location.hash) return false; history.go(-c.sub); return true; }
// 전자책 쪽 넘기기: 기록을 늘리지 않고 바꿈 (팝업 기록이 위에 있으면 먼저 걷어 냄)
function mkFlip(h) { if (MKB.cur && MKB.cur.ov) { MKB.pend = h; history.back(); } else location.replace(h); }
var MK_OV = [["#mk-ipdf", ".no"], ["#mk-qask", ".x"], ["#mk-fab-sh", ".x"], [".mk-fab-dim", ""], ["#mk-onote", ".x"], [".ebv-md", "[data-ebvx]"], ["#rcb-pop", "#rcb-pop-x"], ["#voc-eb", "#voc-eb-x"], ["#att-pop", "[data-attc]"], [".mkst dialog[open]", "dialog"], [".mkst .eb-auds", ".x"], [".mkst .eb-pop", ".x"], [".mkst .eb-side", "[data-sx]"], [".mkst .eb-fitted", "esc"]];
function mkOv() { return MK_OV.filter(function (o) { return !(o[1] === "esc" && document.fullscreenElement) && document.querySelector(o[0]); }); }
// 맨 위 팝업 하나만 닫음
function mkOvClose() {
  var o = mkOv()[0]; if (!o) return; var e = document.querySelector(o[0]);
  if (o[1] === "esc") { document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" })); return; }
  if (o[1] === "dialog") { e.close(); return; }
  var b = o[1] ? e.querySelector(o[1]) : e; if (b) b.click(); else e.remove();
}
function mkSync() {
  var c = MKB.cur; if (!c || MKB.pend) return;
  var on = mkOv().length > 0;
  if (on && !c.ov) { if (history.state && history.state.id === c.id) mkSave(mkNew({ root: c.root, sub: c.sub, par: c.id, ov: 1 }), true); }
  else if (!on && c.ov) { clearTimeout(MKB.t); MKB.t = setTimeout(function () { if (MKB.cur === c && !mkOv().length && history.state && history.state.id === c.id) history.back(); }, 120); }
}
function mkPop() {
  var st = history.state, old = MKB.cur || {}, same = MKB.hash === location.hash; MKB.hash = location.hash;
  if (MKB.pend) { var p = MKB.pend; MKB.pend = null; MKB.cur = st; location.replace(p); return; }
  if (!st || !st.id) { if (!same) MKB.cur = null; return; }
  if (st.id === old.id) return;
  MKB.cur = st;
  if (old.ov && st.id === old.par) { if (mkOv().length) { mkOvClose(); mkSync(); } return; }
  if (st.area && st.area !== S.area) { S.area = st.area; ls("area", st.area); }
  if (st.root) { S.picked = st.root !== "pick"; if (st.root !== "pick") S.roomPicked = st.root === "home"; }
  if (!same) { if (st.sub || st.ov) MKB.cur = Object.assign({}, st, { dead: 1 }); return; }   // 화면은 hashchange → route()가 그림
  if (old.dead) { if (st.sub || st.ov) { MKB.cur = Object.assign({}, st, { dead: 1 }); history.back(); } return; }
  var f = MKB.show[st.id];
  if (st.ov || (st.sub && !f)) { history.back(); return; }
  if (f) { stopPlay(); f(); } else route();
  scrollTop();
}
window.addEventListener("click", function () { MKB.clicked = true; }, true);
window.addEventListener("popstate", mkPop);
window.addEventListener("hashchange", function () { MKB.hash = location.hash; setTimeout(function () { if (MKB.cur && MKB.cur.dead) history.back(); }, 0); });
document.addEventListener("fullscreenchange", function () { setTimeout(mkSync, 50); });
new MutationObserver(function () { mkSync(); }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["open", "class"] });
function mkRoute() {
  MKB.clicked = false; MKB.hash = location.hash;
  var h = history.state;
  if (!MKB.cur && h && h.id) {   // 새로고침하거나 다른 페이지에서 돌아온 경우: 보던 화면으로
    if (h.area) S.area = h.area;
    if (h.root) { S.picked = h.root !== "pick"; S.roomPicked = h.root === "home"; }
    if (h.sub || h.ov) mkSave(mkNew({ root: h.root }), false);
  }
  var c = mkTag(); if (c) delete MKB.show[c.id];
}
function go(h) { if (mkSame(h)) return; location.hash = h; }`;
function head(sig, code) { return [sig, sig + code]; }
window.MKST_PATCHES = (window.MKST_PATCHES || []).concat([
  ["function go(h) { location.hash = h; }", KIT],
  head("  if (!S.catalog) return boot();\n", "  mkRoute();\n"),
  head("function viewPick() {\n", "  mkAt(\"pick\");\n"),
  head("function viewRoom() {\n", "  mkAt(\"room\");\n"),
  head("  if (!S.roomPicked) return viewRoom();\n", "  mkAt(\"home\");\n"),
  head("function page() {\n", "  if (!Q._mk) { Q._mk = 1; mkSub(); }\n"),
  head("function examPage() {\n", "  if (!Q._mk) { Q._mk = 1; mkSub(); }\n"),
  head("function lcPage() {\n", "  if (!Q._mk) { Q._mk = 1; mkSub(); }\n"),
  head("function fullPage(F) {\n", "  if (!F._mk) { F._mk = 1; mkSub(); }\n"),
  head("function examRun(F) {\n", "  mkSub();\n"),
  head("function onPractice(part, wrongTypes, back) {\n", "  mkSub();\n"),
  head("function wpIntro(part, pick, back, start) {\n", "  mkHere(function () { wpIntro(part, pick, back, start); });\n"),
  head("function vtypPlay(n, mode) {\n", "  mkSub();\n"),
  head("function lcxReportView(D, R, ans, back) {\n", "  mkSub(back);\n"),
  head("function result() {\n", "  mkHere(result);\n"),
  ["    render(topbar(F.g + \" 전체\") + `<div class=\"card hero score\">", "    mkHere(draw); render(topbar(F.g + \" 전체\") + `<div class=\"card hero score\">"],
  ["    render(topbar(sec.title) + `<div class=\"card hero score\"><span class=\"kicker\">실전 테스트 결과", "    mkHere(draw); render(topbar(sec.title) + `<div class=\"card hero score\"><span class=\"kicker\">실전 테스트 결과"],
  head("function examReview(sec, picked, back) {\n", "  var mkId = mkSub(back);\n"),
  ["document.getElementById(\"rv-back2\").onclick = function () { stopPlay(); back(); scrollTop(); };", "document.getElementById(\"rv-back2\").onclick = function () { stopPlay(); if (mkIs(mkId)) { history.back(); return; } back(); scrollTop(); };"],
  ["onclick = function () { S._otEdit = true; otSheet(o, full);", "onclick = function () { mkSub(function () { S._otEdit = false; route(); }); S._otEdit = true; otSheet(o, full);"],
  // 아직 다 안 푼 채점표 주소는 문제 화면으로 바꿔치기 (뒤로가기가 되돌이표가 되지 않게)
  ["return !S.prog[x.key]; })) return go(\"#/s/\" + encodeURIComponent(id));", "return !S.prog[x.key]; })) return location.replace(\"#/s/\" + encodeURIComponent(id));"],
  ["ebHide(); ebSideClose(); location.replace(\"#/eb/\" + id + \"/\" + p);", "ebHide(); ebSideClose(); mkFlip(\"#/eb/\" + id + \"/\" + p);"],
  ["ebHide(); location.replace(\"#/eb/l7/\" + C[k][1]);", "ebHide(); mkFlip(\"#/eb/l7/\" + C[k][1]);"],
  ["ebHide(); location.replace(\"#/eb/l7/\" + g);", "ebHide(); mkFlip(\"#/eb/l7/\" + g);"]
]);
})();
