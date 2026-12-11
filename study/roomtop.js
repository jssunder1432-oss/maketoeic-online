/* 학습실 첫 화면(학습실 고르기) 순서 바꾸기 (2026-12-10)
   - Season 바꾸기 → 📚 교재 전자책 순서로 맨 위(큰 카드 바로 아래)에
   - LC · RC 학습실 위에 '📘 기초 RC 토익 학습실' → #/basicrc = 파트5 기초 해설강의(1~21강)만 모아 보는 영상 목록
   - ebook.js · ebvid.js · nmeb.js 다음에 불러와야 한다(그 파일들이 넣은 코드를 앵커로 쓴다). */
(function () {
function T(f) { var s = f.toString(); return s.slice(s.indexOf("/*") + 2, s.lastIndexOf("*/")); }
var FN = T(function () {/*// 기초 RC 토익 학습실 — study/roomtop.js
function basicRcList() { var o = []; ebvAll(curSer()).forEach(function (l, i) { var c = ebvCats(curSer())[l.ci]; if (c && /기초/.test(c.c)) o.push(l); }); return o; }
function basicRcBox() {
  if (typeof payPart === "function" && payPart()) return "";
  var L = basicRcList(); if (!L.length) return "";
  var on = L.filter(function (l) { return l.d; }).length;
  return `<button class="row" data-go="#/basicrc" style="padding:26px 20px;background:linear-gradient(125deg,#0E6B5C,#1FA187);color:#fff;border:0"><span class="pill" style="background:#fff;color:#0E6B5C;font-size:15px;padding:6px 14px">기초</span><span class="t"><b style="color:#fff;font-size:21px">📘 기초 RC 토익 학습실</b><small style="color:#fff">PART 5 기초 해설강의 · ${on}강 · 문장의 5형식부터 차근차근</small></span>›</button>`;
}
*/});
window.MKST_PATCHES = (window.MKST_PATCHES || []).concat([
// 교재 전자책을 맨 위로 (기초 RC 학습실은 rcbasic.js가 기초 전자책 바로 아래 맨 위에 붙임, 2026-12-11)
["    ${ebFreePdf()}${ebRoomBox()}${recBox()}", "    ${recBox()}"],
["<p>들어간 학습실의 학습만 보여요. 안에서 언제든 학습실을 바꿀 수 있어요.</p></div>\n    ${allowedSeries().length ? serBar() : \"\"}\n    <button class=\"row\" data-room=\"LC\"",
 "<p>들어간 학습실의 학습만 보여요. 안에서 언제든 학습실을 바꿀 수 있어요.</p></div>\n    ${allowedSeries().length ? serBar() : \"\"}${ebFreePdf()}${ebRoomBox()}\n    <button class=\"row\" data-room=\"LC\""],
// 영상 목록 화면을 기초 강의만 보이게도 쓸 수 있게
["function viewEbVid(ser) {\n", FN + "\nfunction viewEbVid(ser, bc) {\n  var TT = bc ? \"기초 RC 토익 학습실\" : \"수업 영상\";\n"],
["  var C = ebvCats(ser), L = ebvAll(ser), cur = -1;\n", "  var C = ebvCats(ser), L = ebvAll(ser), cur = -1;\n  if (bc) L = L.filter(function (l) { return C[l.ci] && /기초/.test(C[l.ci].c); });\n"],
["  render(topbar(\"수업 영상\") +\n    `<div style=\"position:sticky", "  render(topbar(TT) +\n    `<div style=\"position:sticky"],
["      return `<div class=\"grp\">${esc(c.c)}</div>` + L.map(", "      if (!L.some(function (l) { return l.ci === ci; })) return \"\";\n      return `<div class=\"grp\">${esc(c.c)}</div>` + L.map("],
["<button class=\"btn ghost\" data-go=\"#/eb\">교재 전자책으로</button>", "${bc ? `<button class=\"btn ghost\" data-go=\"#/\">학습실 첫 화면으로</button>` : `<button class=\"btn ghost\" data-go=\"#/eb\">교재 전자책으로</button>`}"],
["  var last = +(ls(\"ebv:\" + ser) || -1), first", "  var last = +(ls(\"ebv:\" + ser + (bc ? \"b\" : \"\")) || -1), first"],
["cur = i; mark(); var l = L[i]; ls(\"ebv:\" + ser, String(i));", "cur = i; mark(); var l = L[i]; ls(\"ebv:\" + ser + (bc ? \"b\" : \"\"), String(i));"],
["  if (h[0] === \"ebv\" && h[1]) return viewEbVid(+h[1]);\n", "  if (h[0] === \"ebv\" && h[1]) return viewEbVid(+h[1]);\n  if (h[0] === \"basicrc\") return viewEbVid(curSer(), 1);\n"]
]);
})();
