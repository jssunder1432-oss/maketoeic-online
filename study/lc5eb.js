/* 📖 LC 모의고사 1~5회 전자책 (2026-12-15)
   - 쪽 = 해설집(정답·해설) 파트2~4 쪽, 단어 누르면 품사·뜻, 영어 문장 누르면 원본 음원
   - 쪽 위: 전체 듣기 · 문제 골라 듣기 · 정답 반복 듣기(파트2) + 그 쪽 문제의 해설강의 버튼
   - 교재 전자책(ebook.js) 화면을 그대로 쓰고, 책 id "l5"만 Season과 상관없이 열리게 함
   - ebook.js · lc5room.js 다음에 불러와야 한다. */
(function () {
function T(f) { var s = f.toString(); return s.slice(s.indexOf("/*") + 2, s.lastIndexOf("*/")); }
var FN = T(function () {/*// LC 모의고사 전자책 — study/lc5eb.js
function lc5EbVids(n) {
  var E = window.MKST_LC5EB || {}, L = (E.pq || {})[n] || []; if (!L.length) return "";
  return '<div class="card ql-lc-fallback" style="padding:10px 12px;margin:0 0 10px"><b style="font-size:15px;color:#5B2A86">🎬 이 쪽 문제 해설강의</b><div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px">' +
    L.map(function (x) { return '<button class="btn sm ghost" data-go="#/lc5/' + x[0] + '/' + x[2] + '" style="padding:7px 10px;font-size:13.5px;color:#5B2A86;border-color:#5B2A86">▶ ' + x[0] + '회 ' + esc(x[1]) + '</button>'; }).join("") + '</div></div>';
}
function viewLearn() {
*/});
window.MKST_PATCHES = (window.MKST_PATCHES || []).concat([
["function viewLearn() {\n", FN + "\n"],
// 책 id l5는 Season과 상관없이 열기
['var ser = curSer(), bk = ebBooks(ser).filter(function (b) { return b.id === id; })[0];',
 'var ser = curSer(), bk = (id === "l5" ? [{ id: "l5", nm: "LC 모의고사", sub: "1~5회 정답·해설" }] : ebBooks(ser)).filter(function (b) { return b.id === id; })[0];'],
// 목차·뒤로 → LC 모의고사 화면
['go(ls("eball") === "1" ? "#/eb/all/" + ser : "#/eb"); }; });', 'go(id === "l5" ? "#/lc5" : ls("eball") === "1" ? "#/eb/all/" + ser : "#/eb"); }; });'],
// 쪽 아래: 그 쪽 문제 해설강의
['<div id="eb-psbox"></div>', '<div id="eb-psbox"></div>${id === "l5" ? lc5EbVids(n) : ""}']
]);
})();
