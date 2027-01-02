/* 🎁 메이크토익 무료강의 폴더 (2026-12-15)
   - 학습실 첫 화면: 기초 RC 입문 교재 전자책 · VOCA 단어 해설강의 · LC 모의고사 해설강의 + PART 2 연습문제를 한 폴더로
   - PART 2 연습문제(교재 파트2 추가 유형 연습문제)는 LC 학습실에서 빼고 여기로 옮김
   - lc5room.js 다음에 불러와야 한다(그 파일이 넣은 코드를 앵커로 쓴다). */
(function () {
function T(f) { var s = f.toString(); return s.slice(s.indexOf("/*") + 2, s.lastIndexOf("*/")); }
var FN = T(function () {/*// 메이크토익 무료강의 — study/freeroom.js
function freeP2Row() {
  return '<button class="row" data-freep2="1" style="padding:24px 20px;background:linear-gradient(125deg,#14233E,#233C5C);color:#fff;border:0"><span class="pill" style="background:#fff;color:#172844;font-size:15px;padding:6px 14px">PART 2</span><span class="t"><b style="color:#fff;font-size:20px">📝 PART 2 연습문제</b><small style="color:#fff">교재 파트2 추가 유형 연습문제 · 문장마다 원본 음원</small></span><span style="font-size:22px;color:#fff">›</span></button>';
}
function freeBox() {
  var n = 1 + (typeof vocaBox === "function" && vocaBox() ? 1 : 0) + (typeof lc5Box === "function" && lc5Box() ? 1 : 0) + 3;
  return '<button class="row" data-go="#/free" style="padding:26px 20px;background:linear-gradient(125deg,#0E7A5F,#1D4E89 55%,#5B2A86);color:#fff;border:0"><span class="pill" style="background:#fff;color:#0E7A5F;font-size:15px;padding:6px 14px">무료</span><span class="t"><b style="color:#fff;font-size:21px">🎁 메이크토익 무료강의</b><small style="color:#fff">기초 RC 입문 전자책 · VOCA 해설강의 · LC 5회 실전문제 + 해설강의 · VOCA 교재 · 따라 읽기 녹음 · PART 2 연습문제 · 단어 게임 · ' + n + '개 · 평생 무료</small></span><span style="font-size:22px;color:#fff">›</span></button>';
}
function freeGameRows() { // 단어 게임: RC 학습실에서 옮겨 옴 (2026-12-20)
  return roomRow("#/game", "GAME", "🎮 단어 점프 게임", "뜻을 보고 철자가 맞는 단어 블록을 점프로 치기", "") +
    roomRow("#/race", "GAME", "🚗 빈칸 레이서", "파트5 빈칸에 맞는 차선으로 운전 · 시간 순위", "");
}
function freeCat(id, t, sub, col, inner) {
  if (!inner) return "";
  var icons={rc:'M12 6Q8 3 2 5v15q5-2 10 1 5-3 10-1V5q-6-2-10 1V21',lc:'M3 15v-4a9 9 0 0 1 18 0v4M3 13h4v8H5a2 2 0 0 1-2-2zM21 13h-4v8h2a2 2 0 0 0 2-2z'};
  var icon=id==="voca"?"Aa":'<svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="'+icons[id]+'"/></svg>';
  return '<section class="mf-group"><button type="button" data-fcat="'+id+'" aria-controls="mf-'+id+'"><span aria-hidden="true" class="mf-icon">'+icon+'</span><span class="mf-text"><b>'+t+'</b><small>'+sub+'</small></span><span aria-hidden="true" class="fcat-ar"></span></button><div class="fcat-b" id="mf-'+id+'">'+inner+'</div></section>';
}
function viewFree() {
  stopPlay && stopPlay();
  render(topbar("메이크토익 무료강의") +
    '<section class="mf-intro"><div><span>MAKE TOEIC</span><h1>메이크토익 무료강의</h1></div><div class="mf-pass" role="group" aria-label="수강 혜택"><svg aria-hidden="true" width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M2 8h20v4H2zM4 12v9h16v-9M12 8v13M12 8C3 9 4 1 8 3q3 1 4 5C21 9 20 1 16 3q-3 1-4 5"/></svg><strong>평생 무료</strong></div><p>가입한 학생은 수강 기간이 끝나도 계속 이용할 수 있어요.</p></section><div class="mf-list">' +
    freeCat("rc", "RC 기초", "기초 RC 입문 전자책 · 해설강의", "#0E7A5F", rcbEbBox()) +
    freeCat("voca", "VOCA 단어", "해설강의 · VOCA 교재 · 따라 읽기 녹음 · 단어 게임", "#1D4E89", vocaBox() + (typeof vocEbRow === "function" ? vocEbRow() : "") + (typeof vrecRow === "function" ? vrecRow() : "") + freeGameRows()) +
    freeCat("lc", "LC 듣기", "LC 5회 실전문제 + 해설강의 · PART 2 연습문제 · 따라 읽기 녹음", "#5B2A86", lc5Box() + freeP2Row() + (typeof vrec2Row === "function" ? vrec2Row() : "")) + '</div>');
  bindCommon();
  app.querySelectorAll("[data-fcat]").forEach(function (h) { var g = h.parentNode, b = g.querySelector(".fcat-b"), k = "mkst:fcat:" + h.dataset.fcat, o = true; try { o = localStorage.getItem(k) !== "0"; } catch (_) {} function set(v) { o = v; b.style.display = o ? "" : "none"; h.setAttribute("aria-expanded",String(o)); } h.onclick = function () { set(!o); try { localStorage.setItem(k, o ? "1" : "0"); } catch (_) {} }; set(o); });
  app.querySelectorAll("[data-freep2]").forEach(function (b) { b.onclick = function () { S.area = "LC"; ls("area", "LC"); S.roomPicked = true; go("#/learn"); }; });
  window.scrollTo(0, 0);
}
function viewLearn() {
*/});
window.MKST_PATCHES = (window.MKST_PATCHES || []).concat([
["function viewLearn() {\n", FN + "\n"],
['  if (h[0] === "lc5") return lc5View(', '  if (h[0] === "free") return viewFree();\n  if (h[0] === "lc5") return lc5View('],
// 첫 화면: 기초·VOCA·LC 모의고사 세 버튼 → 무료강의 폴더 하나
['${rcbEbBox()}${vocaBox()}${lc5Box()}', '${freeBox()}'],
// LC 학습실: PART 2 문제 풀기·교재 강의 줄 모두 뺌 (2026-12-19)
['      roomRow("#/lcf/p2", "PART 2", "📂 PART 2 문제 풀기 · 교재 강의", "문제 풀기(교재 파트2 추가 유형 연습문제)" + (tblOf(ser).length ? " · 교재 강의" : ""), "linear-gradient(125deg,#14233E,#233C5C)") +\n',
 ''],  // 교재 강의 줄도 뺌(2026-12-19) — 교재 강의는 전자책 쪽 해설강의로 봄
['    ? roomRow("#/learn", "문제", "📝 PART 2 문제 풀기", "교재 파트2 추가 유형 연습문제", "linear-gradient(125deg,#14233E,#233C5C)") +\n      (tblOf(ser).length', '    ? (tblOf(ser).length']
]);
})();

(function(){var style=document.createElement("style");style.textContent=`
@media screen {
.mkst .mf-intro,.mkst .mf-group{border-radius:19px;border:1px solid #ffffffc9;background:var(--s-panel,#edf4ff);color:var(--s-ink,#11284d);box-shadow:var(--s-rise);letter-spacing:-.025em}
.mkst .mf-intro{display:grid;align-items:center;grid-template-columns:minmax(0,1fr) auto;gap:10px;padding:clamp(15px,3vw,23px);margin:0 0 16px}
.mkst .mf-intro>div:first-child span{font-size:12px;font-weight:850;color:#105ecb;letter-spacing:.075em}
.mkst .mf-intro h1{color:#10284c;font-weight:850;font-size:clamp(20px,5.4vw,29px);line-height:1.25;letter-spacing:-.05em;margin:6px 0 0;word-break:keep-all}
.mkst .mf-intro p{grid-column:1/-1;margin:0;font-size:14px;line-height:1.5;color:#425b79;word-break:keep-all;text-wrap:pretty}
.mkst .mf-pass{display:grid;justify-items:center;gap:4px;padding:10px 12px;background:var(--s-blue,#1059c8);border-radius:16px;box-shadow:var(--s-lit);color:white}
.mkst .mf-pass strong{color:white;font-size:14px}
.mkst .mf-list{display:grid;grid-template-columns:minmax(0,1fr);gap:16px;padding-bottom:16px}
.mkst .mf-group{min-width:0}
html.mint body :is(#mk-host,.mkst) .mf-group>button[data-fcat]{display:flex;width:100%;align-items:center;gap:13px;color:#11284d!important;background:var(--s-button)!important;border:0!important;padding:15px 16px;min-height:76px;text-align:left;box-shadow:var(--s-key)!important;border-radius:18px!important;transition:filter .15s,box-shadow .15s}
html.mint body :is(#mk-host,.mkst) .mf-group>button[data-fcat][aria-expanded=true]{background:var(--s-blue)!important;color:#fff!important;box-shadow:var(--s-lit)!important;border-radius:18px 18px 0 0!important}
.mkst .mf-icon{display:grid;flex:none;place-items:center;border-radius:13px;width:44px;height:44px;font-size:22px;font-weight:750;background:var(--s-button);color:#135ec8;box-shadow:var(--s-key)}
.mkst .mf-text{flex:1;min-width:0;word-break:keep-all}
.mkst .mf-text b{font-size:18px;font-weight:810;color:inherit;letter-spacing:-.025em}
.mkst .mf-text small{display:block;font-size:13px;font-weight:500;line-height:1.44;color:#415b7a;margin-top:3px}
html.mint body :is(#mk-host,.mkst) .mf-group [aria-expanded=true] :is(.mf-text,b,small,.mf-icon,svg){color:white!important}
.mkst .mf-group [aria-expanded=true] .mf-icon{background:#ffffff26;box-shadow:inset 0 1px 2px #ffffff80}
.mkst .mf-group .fcat-ar{width:10px;height:10px;flex:none;border:solid currentColor;border-width:0 2px 2px 0;transform:rotate(45deg);margin:0 5px 5px 0;transition:transform .18s}
.mkst .mf-group [aria-expanded=true] .fcat-ar{transform:rotate(225deg);margin-top:8px}
.mkst .mf-group .fcat-b{display:grid;grid-template-columns:minmax(0,1fr);gap:10px;padding:13px 11px}
html.mint body :is(#mk-host,.mkst) .wrap .mf-group .fcat-b button.row{background:var(--s-button)!important;border:1px solid #ffffffbd!important;color:#142742!important;border-radius:13px!important;box-shadow:var(--s-key)!important;margin:0!important;padding:13px 11px!important;min-width:0;gap:10px!important}
html.mint body :is(#mk-host,.mkst) .mf-group .fcat-b .row .t{min-width:0;white-space:normal!important;word-break:keep-all;overflow-wrap:anywhere}
html.mint body :is(#mk-host,.mkst) .mf-group .fcat-b .row .t b{font-size:15px!important;color:#132846!important}
html.mint body :is(#mk-host,.mkst) .mf-group .fcat-b .row .t small{color:#485e7b!important;font-size:13px!important;line-height:1.5}
html.mint body :is(#mk-host,.mkst) .mf-group .fcat-b .row .pill{background:#deedff!important;color:#1157b5!important;box-shadow:inset 0 1px 3px #7da1cf42!important;font-size:12px!important;padding:7px 8px!important;white-space:nowrap}
html.mint body :is(#mk-host,.mkst) .mf-group .fcat-b .row>span:last-child{color:#416593!important}
html.mint body :is(#mk-host,.mkst) .wrap .mf-group button:is([data-fcat],.row):active{filter:brightness(.92);box-shadow:var(--s-press)!important}
@media(max-width:380px){.mkst .mf-pass{padding:9px}.mkst .mf-pass strong{font-size:12px}html.mint body :is(#mk-host,.mkst) .mf-group>button[data-fcat]{gap:9px;padding:12px}.mkst .mf-icon{width:37px;height:37px}.mkst .mf-group .fcat-b{padding:10px 7px}}
@media(prefers-reduced-motion:reduce){.mkst .mf-group .fcat-ar,html.mint body :is(#mk-host,.mkst) .mf-group>button[data-fcat]{transition:none}}
}
`;document.head.appendChild(style);})();
