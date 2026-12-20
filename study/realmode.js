/* 문제 풀기 '실전처럼' 켜기/끄기 (2026-12-20)
   - 문제 화면 위 '🎯 실전처럼 풀기' 버튼 → 켜면 채점 전까지 질문 해석·풀이 포인트·힌트·지문 해석이 안 보이고,
     LC PART 1·2는 실제 시험처럼 선택지 글도 숨기고 A B C D만 (채점하면 모두 공개)
   - 켜 둔 상태는 기기에 기억(mkst:real) */
(function () {
var BTN = '<div style="display:flex;justify-content:flex-end;margin:-2px 0 8px"><button type="button" id="mk-real" class="btn sm ${realOn() ? "navy" : "ghost"}" style="width:auto;padding:8px 14px">${realOn() ? "🎯 실전처럼 풀기 ON · 해석·풀이 포인트 숨김" : "🎯 실전처럼 풀기 OFF"}</button></div>';
window.MKST_PATCHES = (window.MKST_PATCHES || []).concat([
  ["var Q = null;\n", "var Q = null;\nfunction realOn() { return ls(\"real\") === \"1\"; }\n"],
  ['var hide = lc2 && S.level === "고급", hideOpt = lc2 && S.level !== "기초";',
   'var RO = realOn() && !st.done, hide = lc2 && (S.level === "고급" || RO), hideOpt = lc2 && (S.level !== "기초" || RO);'],
  ['var qko = lc2 && S.level === "기초" && q.translation', 'var qko = lc2 && !RO && S.level === "기초" && q.translation'],
  ['${st.done ? "" : hintHtml(q, set)}', '${st.done || RO ? "" : hintHtml(q, set)}'],
  ['${set.translation && (st.done || S.level === "기초") ?', '${set.translation && (st.done || (S.level === "기초" && !RO)) ?'],
  ['<div class="qhead"><span>${esc(Q.sec.title)}</span><span>${Q.i + 1} / ${Q.pages.length}</span></div>',
   '<div class="qhead"><span>${esc(Q.sec.title)}</span><span>${Q.i + 1} / ${Q.pages.length}</span></div>' + BTN],
  ['var sh = document.getElementById("mkst-show");',
   'var rb = document.getElementById("mk-real"); if (rb) rb.onclick = function () { ls("real", realOn() ? "0" : "1"); draw(); };\n    var sh = document.getElementById("mkst-show");']
]);
})();
