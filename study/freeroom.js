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
  return '<button class="row" data-go="#/free" style="padding:26px 20px;background:linear-gradient(125deg,#0E7A5F,#1D4E89 55%,#5B2A86);color:#fff;border:0"><span class="pill" style="background:#fff;color:#0E7A5F;font-size:15px;padding:6px 14px">무료</span><span class="t"><b style="color:#fff;font-size:21px">🎁 메이크토익 무료강의</b><small style="color:#fff">기초 RC 입문 전자책 · VOCA 해설강의 · LC 5회 실전문제 + 해설강의 · VOCA 교재 · PART 2 연습문제 · 단어 게임 · ' + n + '개 · 평생 무료</small></span><span style="font-size:22px;color:#fff">›</span></button>';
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
    '<section class="mf-intro"><div><span>MAKE TOEIC</span><h1>메이크토익 무료강의</h1></div><div class="mf-pass"><b>수강 혜택</b><svg aria-hidden="true" width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M2 8h20v4H2zM4 12v9h16v-9M12 8v13M12 8C3 9 4 1 8 3q3 1 4 5C21 9 20 1 16 3q-3 1-4 5"/></svg><strong>평생 무료</strong></div><p>가입한 학생은 수강 기간이 끝나도 계속 이용할 수 있어요.</p></section><div class="mf-list">' +
    freeCat("rc", "RC 기초", "기초 RC 입문 전자책 · 해설강의", "#0E7A5F", rcbEbBox()) +
    freeCat("voca", "VOCA 단어", "해설강의 · VOCA 교재 · 단어 게임", "#1D4E89", vocaBox() + (typeof vocEbRow === "function" ? vocEbRow() : "") + freeGameRows()) +
    freeCat("lc", "LC 듣기", "LC 5회 실전문제 + 해설강의 · PART 2 연습문제", "#5B2A86", lc5Box() + freeP2Row()) + '</div>');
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

(function(){var style=document.createElement("style");style.textContent=".mkst .mf-intro,.mkst .mf-list{border-radius:19px;border:1px solid #dfe5ed;background:white;color:#112544;box-shadow:0 4px 14px #14264a08;letter-spacing:-.025em}\n.mkst .mf-intro{display:grid;align-items:center;grid-template-columns:minmax(0,1fr) auto;gap:12px 8px;background:linear-gradient(112deg,#fff 54%,#f4f7fc);padding:18px;margin:0 0 15px}\n.mkst .mf-intro>div:first-child span{display:flex;align-items:center;gap:6px;font-size:13px;font-weight:800;color:#b74316}\n.mkst .mf-intro>div:first-child span:before{content:\"\";width:6px;height:6px;border-radius:50%;background:#fa5b20}\n.mkst .mf-intro h1{color:#112544;font-weight:840;font-size:clamp(18px,5.45vw,28px);line-height:1.28;letter-spacing:-.05em;margin:8px 0 0;word-break:keep-all}\n.mkst .mf-intro p{grid-column:1/-1;margin:0;font-size:14px;line-height:1.5;color:#566479;word-break:keep-all;text-wrap:pretty}\n.mkst .mf-pass{display:grid;text-align:center;width:78px;background:linear-gradient(145deg,#25416a,#101f38);border-radius:14px;box-shadow:0 5px 10px #14264a21;overflow:hidden;color:white}\n.mkst .mf-pass b{background:#fa6129;color:#142138;font-size:12px;font-weight:850;padding:4px}\n.mkst .mf-pass svg{margin:6px auto 1px;color:white}\n.mkst .mf-pass strong{color:white;font-size:14px;padding-bottom:7px}\n.mkst .mf-list{padding:0 15px;overflow:hidden}\n.mkst .mf-group+.mf-group{border-top:1px solid #e0e5ec}\n.mkst .mf-group>[data-fcat]{display:flex;width:100%;align-items:center;gap:12px;color:#112544;background:none;border:0;padding:17px 0;min-height:84px;text-align:left;box-shadow:none}\n.mkst .mf-icon{display:grid;flex:none;place-items:center;background:#edf0f5;border-radius:13px;width:46px;height:46px;font-size:22px;font-weight:550}\n.mkst .mf-text{flex:1;min-width:0;word-break:keep-all}\n.mkst .mf-text b{font-size:18px;font-weight:810;color:#112544;letter-spacing:-.025em}\n.mkst .mf-text small{display:block;font-size:13px;font-weight:500;line-height:1.48;color:#566479;margin-top:4px}\n.mkst .mf-group .fcat-ar{width:10px;height:10px;flex:none;border:solid #435369;border-width:0 2px 2px 0;transform:rotate(45deg);margin:0 5px 5px 0;transition:transform .18s}\n.mkst .mf-group [aria-expanded=true] .fcat-ar{transform:rotate(225deg);border-color:#dc4e18;margin-top:8px}\n.mkst .mf-group [aria-expanded=true] .mf-icon{color:#cb4613;background:#fff0e7}\n.mkst .mf-group .fcat-b{display:grid;grid-template-columns:minmax(0,1fr);gap:7px;padding:8px;background:#f2f5f9;border-radius:15px;margin-bottom:15px}\nhtml.mint body .mkst .wrap .mf-group .fcat-b button.row{background:#fff!important;border:1px solid #e3e9f0!important;color:#142742!important;border-radius:11px!important;box-shadow:none!important;margin:0!important;padding:13px 10px!important;min-width:0;gap:9px!important}\n.mkst .mf-group .fcat-b .row .t b{font-size:15px!important;color:#132846!important}\n.mkst .mf-group .fcat-b .row .t small{color:#58697e!important;font-size:13px!important;line-height:1.5}\n.mkst .mf-group .fcat-b .row .pill{background:#edf1f7!important;color:#193253!important}\n.mkst .mf-group .fcat-b .row>span:last-child{color:#62718a!important}\n@media(max-width:360px){.mkst .mf-intro{padding:15px 12px}.mkst .mf-pass{width:68px}.mkst .mf-list{padding:0 11px}.mkst .mf-group>[data-fcat]{gap:8px}.mkst .mf-icon{width:38px;height:38px}}";document.head.appendChild(style);})();
