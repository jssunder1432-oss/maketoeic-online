/* 교재 전자책 문제: 제출하면 ① 오답노트 받기(출력·PDF) ② 틀린 유형 분석 → 유형별 강화 추가문제 50문제 (2026-12-16)
   - 제출 기록을 서버에 저장 → 관리자 수강생 진도 화면 '📖 전자책 오답노트'에서 다시 열어 블로그용으로 사용
     문항: save_progress p_item "eb:<책>:<쪽>:<문제번호>" (p_chosen 고른 답, 안 풀면 -1)
     제출: save_progress p_item "ebs:<책>:<쪽>:<YYYYMMDD>" (p_chosen = 맞은 수 × 1000 + 문항 수) */
(function () {
function T(f) { var s = f.toString(); return s.slice(s.indexOf("/*") + 2, s.lastIndexOf("*/")); }
var FN = T(function () {/*// 전자책 오답노트 · 제출 기록 — study/ebnote.js
function ebNoteTitle(id, n) {
  var bk = null; Object.keys(EB_BOOKS).forEach(function (k) { EB_BOOKS[k].forEach(function (b) { if (b.id === id) bk = b; }); });
  var m = EB.meta[id] || {}, ch = (m.toc || []).filter(function (c) { return n >= c.p && n <= c.e; })[0];
  return (bk ? bk.nm : "교재") + " " + n + "쪽" + (ch ? " · " + ch.t : "");
}
function ebNoteOpen(id, n, d, st) {
  if (!window.MKONOTE || !MKONOTE.ebParts) { alert("오답노트를 준비 중이에요. 잠시 뒤 다시 눌러 주세요."); return; }
  var t = new Date();
  MKONOTE.open({ name: (S.profile || {}).name || "", title: ebNoteTitle(id, n), date: t.getFullYear() + "." + (t.getMonth() + 1) + "." + t.getDate(), parts: MKONOTE.ebParts(d, st.p || {}, "eb:" + id + ":" + n) });
}
function ebNoteSave(id, n, Q, st) {
  if (!S.token) return;
  var ok = 0, tot = 0, jobs = [];
  Q.forEach(function (q, i) {
    if (!ebPartOf(q)) return; tot++;
    var p = st.p[i] == null ? -1 : +st.p[i], c = p === q.a; if (c) ok++;
    var k = "eb:" + id + ":" + n + ":" + q.n; S.prog[k] = [p, c, 1];
    jobs.push(api("save_progress", { p_token: S.token, p_item: k, p_chosen: p, p_correct: c }).catch(function () { }));
  });
  if (!tot) return;
  var mk = "ebs:" + id + ":" + n + ":" + ymdLocal(new Date()).replace(/-/g, ""), v = ok * 1000 + tot;
  S.prog[mk] = [v, true, 1];
  Promise.all(jobs).then(function () { return api("save_progress", { p_token: S.token, p_item: mk, p_chosen: v, p_correct: true }); }).catch(function () { });
}
function ebHasPos(d, i) { var P = (d.qp || [])[i]; return !!(P && (P.c || P.length >= 2)); }
// 답 고르기는 쪽 위 OMR 버튼으로만 — 쪽 위에 OMR 칸이 없는 문제만 아래에 답 칸을 남김
function ebRowsPre(Q, st, d) {
  var LT = "ABCD", miss = Q.map(function (q, i) { return i; }).filter(function (i) { return !ebHasPos(d, i); });
  var rows = miss.map(function (i) {
    var q = Q[i], p = st.p[i];
    return `<div class="eb-qr"><div class="hd"><span class="no">${esc(q.n)}</span><span class="ch">${LT.slice(0, q.k || 4).split("").map(function (L, j) { return `<button data-qi="${i}" data-qj="${j}" class="${p === j ? "on" : ""}">${L}</button>`; }).join("")}</span></div></div>`;
  }).join("");
  var vids = Q.map(function (q, i) { var v = ebvAfterQ(q, i); return v ? `<div style="border-top:1px solid var(--line);padding:8px 0"><b style="font-size:15px;color:#172844">${esc(q.n)}번</b>${v}</div>` : ""; }).join("");
  return rows + (vids ? `<details class="eb-cat" style="margin-top:10px;border:2px solid #E95721;border-radius:14px;padding:10px 12px;background:#FFF8F3"><summary style="font-weight:900;font-size:16px;cursor:pointer">🎬 해설강의 모아 보기 <small style="font-weight:700;color:#33404F">누르면 열려요</small></summary>${vids}</details>` : "");
}
// 채점 뒤: 해설 카테고리 (문제마다 누르면 해설 · 해석 · 해설강의)
function ebExCat(Q, st) {
  var LT = "ABCD";
  var rows = Q.map(function (q, i) {
    var p = st.p[i], ok = p === q.a, v = ebvAfterQ(q, i);
    var hd = p == null ? `<span style="color:#C8202B">✘ 안 풂 · 정답 ${LT[q.a]}</span>` : ok ? `<span style="color:#1E8E5A">✔ 정답 ${LT[q.a]}</span>` : `<span style="color:#C8202B">✘ 내 답 ${LT[p]} → 정답 ${LT[q.a]}</span>`;
    return `<details style="border-top:1px solid var(--line);padding:9px 0"><summary style="cursor:pointer;font-weight:900;font-size:15px;display:flex;gap:10px;align-items:center"><span style="min-width:46px;color:#172844">${esc(q.n)}</span>${hd}${q.y ? `<small style="margin-left:auto;font-weight:700;color:#33404F">${esc(String(q.y).replace(/^PART \d · /, ""))}</small>` : ""}</summary>` +
      (q.ex || q.tr ? `<div style="white-space:pre-wrap;font-size:14px;line-height:1.6;margin-top:8px;background:#F6F8FB;border-radius:10px;padding:10px 12px">${esc(q.ex || "")}${q.tr ? "\n\n해석  " + esc(q.tr) : ""}</div>` : "") + (v ? `<div style="margin-top:6px">${v}</div>` : "") + `</details>`;
  }).join("");
  return `<div style="margin-top:12px;border:2px solid #172844;border-radius:14px;padding:10px 12px;background:#fff"><b style="font-size:16px">📘 해설 · 해설강의</b><p style="margin:2px 0 4px;font-size:13px;color:#33404F">문제 번호를 누르면 해설 · 해석 · 해설강의가 열려요.</p>${rows}</div>`;
}
function ebQuiz(id, n, d) {
*/});
var ROWS = "      Q.map(function (q, i) {\n        var p = st.p[i], g = st.g;\n        return `<div class=\"eb-qr\"><div class=\"hd\"><span class=\"no\">${esc(q.n)}</span><span class=\"ch\">${LT.slice(0, q.k || 4).split(\"\").map(function (L, j) {\n          var c = g ? (j === q.a ? \"ok\" : (p === j ? \"bad\" : \"\")) : (p === j ? \"on\" : \"\");\n          return `<button data-qi=\"${i}\" data-qj=\"${j}\" class=\"${c}\">${L}</button>`; }).join(\"\")}</span>` +\n          (g ? `<span class=\"rs ${p === q.a ? \"o\" : \"x\"}\">${p == null ? \"안 풂 · 정답 \" + LT[q.a] : p === q.a ? \"✔ 정답\" : \"✘ 정답 \" + LT[q.a]}</span>${q.ex || q.tr ? `<button class=\"exb\" data-qx=\"${i}\">해설</button>` : \"\"}` : \"\") +\n          `</div><div class=\"ex\" id=\"eb-x${i}\" style=\"display:none\">${esc(q.ex || \"\")}${q.tr ? \"\\n\\n해석  \" + esc(q.tr) : \"\"}</div>${ebvAfterQ(q, i)}</div>`;\n      }).join(\"\") +\n";
window.MKST_PATCHES = (window.MKST_PATCHES || []).concat([
 ["function ebQuiz(id, n, d) {\n", FN + "\n"],
 ["st.g = 1; save(); draw();", "st.g = 1; save(); ebNoteSave(id, n, Q, st); draw();"],
 ["<div style=\"display:grid;gap:8px;margin-top:10px\"><button class=\"btn ghost\" id=\"eb-qre\">다시 풀기</button></div>",
  "<div style=\"display:grid;gap:8px;margin-top:10px\">${Q.some(function (q) { return ebPartOf(q); }) ? `<button class=\"btn\" data-ebnote=\"1\" style=\"padding:15px;font-size:16px\">📄 오답노트 받기 · 출력 · PDF 저장</button>` : \"\"}<button class=\"btn ghost\" id=\"eb-qre\">다시 풀기</button></div>${ebExCat(Q, st)}"],
 ["box.querySelectorAll(\"[data-ebp]\").forEach(function (b) { b.onclick = function () { ebPractice(id, n, +b.dataset.ebp, Q, st); }; });",
  "box.querySelectorAll(\"[data-ebp]\").forEach(function (b) { b.onclick = function () { ebPractice(id, n, +b.dataset.ebp, Q, st); }; });\n    box.querySelectorAll(\"[data-ebnote]\").forEach(function (b) { b.onclick = function () { ebNoteOpen(id, n, d, st); }; });"],
 // 아래 답 칸 · 해설 줄을 없애고(쪽 위 OMR로만 답 고르기) 해설 카테고리로 정리
 [ROWS, "      (st.g ? \"\" : ebRowsPre(Q, st, d)) +\n"],
 // 쪽 위 OMR 옆 주황 '해설 · 추가설명' 버튼 없앰
 ["ebPage(id, n).then(function (d) { ebDraw(m, d); ebPs(d); ebQuiz(id, n, d); ebAudFloat(); ebvPg(d); });", "ebPage(id, n).then(function (d) { ebDraw(m, d); ebPs(d); ebQuiz(id, n, d); ebAudFloat(); });"],
 ["\"정답을 맞춰 봤어요. 해설 버튼을 누르면 정답 해설이 나와요.\" : \"문제를 풀고 답을 고른 뒤", "\"채점했어요. 아래 오답 분석 · 오답노트 · 해설에서 확인하세요.\" : \"쪽 위 문제 옆 OMR 버튼으로 답을 고른 뒤"],
 ["문제 옆 <b>해설</b>을 눌러 틀린 이유를 확인하세요.", "아래 <b>📘 해설</b>에서 문제 번호를 누르면 틀린 이유가 나와요."],
 ["var N = Math.min(50, Math.max(10, cnt * 10));", "var N = 50;"],
 ["ON_N = Math.min(50, Math.max(10, cnt * 10));", "ON_N = 50;"],
 ["틀린 문제를 바로 분석해서 유형별 강화 추가문제를 드려요.", "틀린 문제를 바로 분석해서 오답노트와 유형별 강화 추가문제 50문제를 드려요."]
]);
})();
