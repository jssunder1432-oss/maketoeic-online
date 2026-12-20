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
  return '<button class="row" data-go="#/free" style="padding:26px 20px;background:linear-gradient(125deg,#0E7A5F,#1D4E89 55%,#5B2A86);color:#fff;border:0"><span class="pill" style="background:#fff;color:#0E7A5F;font-size:15px;padding:6px 14px">무료</span><span class="t"><b style="color:#fff;font-size:21px">🎁 메이크토익 무료강의</b><small style="color:#fff">기초 RC 입문 전자책 · VOCA 해설강의 · LC 모의고사 해설강의·전자책 · VOCA 교재 · PART 2 연습문제 · 단어 게임 · ' + n + '개 · 평생 무료</small></span><span style="font-size:22px;color:#fff">›</span></button>';
}
function freeGameRows() { // 단어 게임: RC 학습실에서 옮겨 옴 (2026-12-20)
  return roomRow("#/game", "GAME", "🎮 단어 점프 게임", "뜻을 보고 철자가 맞는 단어 블록을 점프로 치기", "") +
    roomRow("#/race", "GAME", "🚗 빈칸 레이서", "파트5 빈칸에 맞는 차선으로 운전 · 시간 순위", "");
}
function freeCat(id, t, sub, col, inner) {
  if (!inner) return "";
  return '<div style="border:2px solid ' + col + ';border-radius:20px;margin:0 0 14px;overflow:hidden;background:#fff;box-shadow:0 4px 14px rgba(20,38,74,.08)"><button type="button" data-fcat="' + id + '" style="display:flex;align-items:center;gap:12px;width:100%;padding:16px;border:0;background:linear-gradient(90deg,' + col + '22,#fff);text-align:left;cursor:pointer"><span style="width:8px;align-self:stretch;border-radius:6px;background:' + col + '"></span><span style="flex:1"><b style="display:block;font-size:20px;color:' + col + ';font-weight:900">' + t + '</b><small style="font-size:13px;color:#33404F;font-weight:700">' + sub + '</small></span><span class="fcat-ar" style="width:30px;height:30px;border-radius:50%;background:' + col + ';color:#fff;display:flex;align-items:center;justify-content:center;font-size:13px">▲</span></button><div class="fcat-b" style="padding:8px 10px 2px;display:grid;gap:8px">' + inner + '</div></div>';
}
function viewFree() {
  stopPlay && stopPlay();
  render(topbar("메이크토익 무료강의") +
    '<div class="card hero"><span class="kicker">MAKE TOEIC · 무료강의</span><h1>🎁 메이크토익 무료강의</h1><p>가입한 학생은 <b>평생 무료</b>로 볼 수 있어요. 이용 기간과 상관없이 계속 열려 있어요.</p></div>' +
    freeCat("rc", "📘 RC 기초", "기초 RC 입문 교재 전자책·해설강의", "#0E7A5F", rcbEbBox()) +
    freeCat("voca", "🔤 VOCA 단어", "해설강의 · VOCA 교재 · 단어 게임", "#1D4E89", vocaBox() + (typeof vocEbRow === "function" ? vocEbRow() : "") + freeGameRows()) +
    freeCat("lc", "🎧 LC 듣기", "LC 모의고사 해설강의·전자책 · PART 2 연습문제", "#5B2A86", lc5Box() + freeP2Row()));
  bindCommon();
  app.querySelectorAll("[data-fcat]").forEach(function (h) { var g = h.parentNode, b = g.querySelector(".fcat-b"), k = "mkst:fcat:" + h.dataset.fcat, o = true; try { o = localStorage.getItem(k) !== "0"; } catch (_) {} function set(v) { o = v; b.style.display = o ? "" : "none"; h.querySelector(".fcat-ar").textContent = o ? "▲" : "▼"; } h.onclick = function () { set(!o); try { localStorage.setItem(k, o ? "1" : "0"); } catch (_) {} }; set(o); });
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
