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
// 정답 버튼 (2026-12-22): 채점 전에는 정답·해설을 가린 문제 쪽(<쪽>q.webp)을 보이고, 채점하면 해설 쪽으로 바뀐다
var LC5_SEE = {};
function lc5G(n) { try { return !!JSON.parse(ls("ebq:l5:" + n) || "{}").g; } catch (e) { return false; } }
function lc5Img(id, n) { return id === "l5" && ((window.MKST_LC5EB || {}).qz || []).indexOf(n) >= 0 && !LC5_SEE[n] && !lc5G(n) ? "q" : ""; }
function lc5Quiz(n, d, st, box) {
  var pg = app.querySelector("#eb-pg"), img = app.querySelector("#eb-img"), ov = app.querySelector("#eb-ov"), m = EB.meta.l5; if (!pg || !img || !ov || !m) return;
  function show() {
    var q = !st.g && !LC5_SEE[n], u = EB_BASE + "l5/i/" + n + (q ? "q" : "") + ".webp?v=" + (m.v || 1);
    pg.classList.toggle("lc5q", q); if (img.getAttribute("src") !== u) img.src = u; if (q) ebHide(); return q;
  }
  show();
  // 문제 번호 옆 ▶ 듣기 (PART 2는 그 문제, PART 3·4는 그 묶음의 대화·담화)
  ov.querySelectorAll(".lc5p").forEach(function (x) { x.remove(); });
  function off() { app.querySelectorAll(".lc5p.on").forEach(function (x) { x.classList.remove("on"); x.textContent = "▶"; }); }
  (d.qz || []).forEach(function (a, i) {
    var P = (d.qp || [])[i]; if (!a || !P) return;
    var b = document.createElement("button"), key = n + ":" + i; b.type = "button"; b.className = "lc5p"; b.dataset.k = key; b.textContent = "▶"; b.setAttribute("aria-label", (d.q[i].label || d.q[i].n) + "번 듣기");
    b.style.left = P[2] * 100 + "%"; b.style.top = P[1] * 100 + "%";
    if (LC5_SEE.on === key) { b.classList.add("on"); b.textContent = "■"; }
    b.onclick = function (e) {
      e.stopPropagation(); var on = b.classList.contains("on"); off(); LC5_SEE.on = ""; var s = app.querySelector("#eb-tstop"); if (s) s.click(); EBP.stop++; stopPlay(); if (on) return;
      LC5_SEE.on = key; b.classList.add("on"); b.textContent = "■";
      ebPlay(m, a, function () { if (LC5_SEE.on === key) { LC5_SEE.on = ""; off(); } });
    };
    ov.appendChild(b);
  });
  var tip = box.querySelector(".eb-qz .eb-tip");
  if (tip) tip.innerHTML = st.g ? "채점했어요. 위 쪽이 <b>정답 · 해설</b>로 바뀌었어요." : "▶를 눌러 듣고, 쪽 위 문제 옆 <b>A B C D</b> 버튼으로 답을 고른 뒤 맨 아래 <b>제출하고 채점하기</b>를 누르세요. 채점하면 정답 · 해설이 나와요.";
  if (!st.g) {
    var t = document.createElement("button"); t.type = "button"; t.className = "btn ghost"; t.id = "lc5-see"; t.style.cssText = "width:100%;margin-top:8px";
    function lab() { t.textContent = LC5_SEE[n] ? "🙈 정답 · 해설 가리기" : "👁 정답 · 해설 먼저 보기"; } lab();
    t.onclick = function () { LC5_SEE[n] = !LC5_SEE[n]; lab(); show(); }; box.querySelector(".eb-qz").appendChild(t);
  } else {
    // 채점 뒤: 문제마다 해설강의로 바로 가기
    var L = ((window.MKST_LC5EB || {}).pq || {})[n] || [], D = box.querySelectorAll(".eb-qz details");
    D.forEach(function (x, i) {
      var q = +d.q[i].n, v = L.filter(function (y) { var r = String(y[1]).match(/\d+/g) || []; return q >= +r[0] && q <= +(r[1] || r[0]); })[0];
      x.insertAdjacentHTML("beforeend", v ? '<button class="btn sm ghost" data-go="#/lc5/' + v[0] + "/" + v[2] + '" style="margin-top:8px;color:#5B2A86;border-color:#5B2A86">🎬 ' + v[0] + "회 " + esc(v[1]) + ' 해설강의</button>' : '<p style="margin:8px 0 0;font-size:14px">해설은 위 쪽 그림에 있어요.</p>');
    });
    var h = D[0] && D[0].parentNode; if (h) { h.querySelector("b").textContent = "문제별 결과 · 해설강의"; h.querySelector("p").textContent = "문제 번호를 누르면 해설강의가 나와요. 글 해설은 위 쪽에 있어요."; }
    box.querySelectorAll("details [data-go]").forEach(function (b) { b.onclick = function () { go(b.dataset.go); }; });
  }
}
// 문제집 전자책 l6 (2026-12-22): 문제만 모은 쪽 — ▶는 시험처럼 문제 읽기·쉬는 시간까지, 채점 뒤 해설 쪽(l5)·해설강의로 연결
function lc6Rd(n) { var R = window.MKST_LC6 || {}; for (var r in R) if (n >= R[r].s && n <= R[r].e) return +r; return 1; }
function lc6Sum(r) { var R = (window.MKST_LC6 || {})[r], o = { ok: 0, n: 0, pg: 0, all: R ? R.e - R.s + 1 : 0 }; if (R) for (var i = R.s; i <= R.e; i++) { var v = String(ls("lc6s:" + i) || "").split("/"); if (v.length === 2) { o.ok += +v[0]; o.n += +v[1]; o.pg++; } } return o; }
function lc6Quiz(n, d, st, box) {
  var ov = app.querySelector("#eb-ov"), m = EB.meta.l6, r = lc6Rd(n); if (!ov || !m) return;
  ov.querySelectorAll(".lc5p").forEach(function (x) { x.remove(); });
  function off() { app.querySelectorAll(".lc5p.on").forEach(function (x) { x.classList.remove("on"); x.textContent = "▶"; }); }
  (d.sp || []).forEach(function (P, i) {
    var b = document.createElement("button"), key = "l6:" + n + ":" + i; b.type = "button"; b.className = "lc5p"; b.textContent = "▶"; b.setAttribute("aria-label", r + "회 " + P[3] + " 듣기");
    b.style.left = P[0] * 100 + "%"; b.style.top = P[1] * 100 + "%"; if (n !== (window.MKST_LC6[r] || {}).s) b.style.transform = "none";
    if (LC5_SEE.on === key) { b.classList.add("on"); b.textContent = "■"; }
    b.onclick = function (e) {
      e.stopPropagation(); var on = b.classList.contains("on"); off(); LC5_SEE.on = ""; var s = app.querySelector("#eb-tstop"); if (s) s.click(); EBP.stop++; stopPlay(); if (on) return;
      LC5_SEE.on = key; b.classList.add("on"); b.textContent = "■";
      ebPlay(m, d.a[P[2]], function () { if (LC5_SEE.on === key) { LC5_SEE.on = ""; off(); } });
    };
    ov.appendChild(b);
  });
  var ok = 0; d.q.forEach(function (q, i) { if (st.p[i] === q.a) ok++; });
  if (st.g) ls("lc6s:" + n, ok + "/" + d.q.length); else if (ls("lc6s:" + n)) ls("lc6s:" + n, "");
  var S = lc6Sum(r), tip = box.querySelector(".eb-qz .eb-tip");
  if (tip) tip.innerHTML = (st.g ? "채점했어요. 틀린 문제는 아래에서 <b>해설</b>과 <b>해설강의</b>를 보세요." : "▶를 누르면 시험처럼 문제 읽기와 쉬는 시간까지 나와요. <b>A B C D</b>로 답을 고른 뒤 맨 아래 <b>제출하고 채점하기</b>를 누르세요.") + (S.pg ? "<br><b>" + r + "회 점수</b> " + S.ok + " / " + S.n + " (채점한 쪽 " + S.pg + " / " + S.all + ")" : "");
  if (!st.g) return;
  var D = box.querySelectorAll(".eb-qz details");
  D.forEach(function (x, i) {
    var q = +d.q[i].n, pg = d.ex[i], v = (((window.MKST_LC5EB || {}).pq || {})[pg] || []).filter(function (y) { var a = String(y[1]).match(/\d+/g) || []; return q >= +a[0] && q <= +(a[1] || a[0]); })[0];
    if (!v) { var Lr = lc5L().filter(function (y) { return y.r === r; })[0]; if (Lr) Lr.l.forEach(function (y, k) { var a = String(y.q).match(/\d+/g) || []; if (q >= +a[0] && q <= +(a[1] || a[0])) v = [r, y.q + "번", k]; }); }
    x.insertAdjacentHTML("beforeend", '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px"><button class="btn sm ghost" data-l5="' + pg + '" style="color:#5B2A86;border-color:#5B2A86">📖 정답 · 해설 쪽</button>' + (v ? '<button class="btn sm ghost" data-go="#/lc5/' + v[0] + "/" + v[2] + '" style="color:#5B2A86;border-color:#5B2A86">🎬 해설강의</button>' : "") + '</div>');
  });
  var h = D[0] && D[0].parentNode; if (h) { h.querySelector("b").textContent = "문제별 결과 · 해설"; h.querySelector("p").textContent = "문제 번호를 누르면 해설 쪽과 해설강의 버튼이 나와요."; }
  box.querySelectorAll("details [data-go]").forEach(function (b) { b.onclick = function () { go(b.dataset.go); }; });
  box.querySelectorAll("[data-l5]").forEach(function (b) { b.onclick = function () { LC5_SEE[+b.dataset.l5] = true; go("#/eb/l5/" + b.dataset.l5); }; });
}
function viewLearn() {
*/});
(function () { var c = document.createElement("style"); c.textContent = ".mkst .lc5q .eb-w,.mkst .lc5q .eb-ft,.mkst .lc5q .eb-tp{display:none!important}.mkst .lc5p{position:absolute;z-index:4;width:3.2cqw;height:auto!important;min-width:0;min-height:0;aspect-ratio:1;padding:0;border:0;border-radius:50%;background:#E95721;color:#fff;font-size:max(7px,1.3cqw);line-height:1;transform:translateY(-14%);cursor:pointer}.mkst .lc5p.on{background:#C8202B}"; document.head.appendChild(c); })();
window.MKST_PATCHES = (window.MKST_PATCHES || []).concat([
["function viewLearn() {\n", FN + "\n"],
// 정답 버튼 · 문제 쪽 그림 (2026-12-22)
["<img id=\"eb-img\" alt=\"${n}쪽\" src=\"${EB_BASE + id}/i/${n}.webp?v=", "<img id=\"eb-img\" alt=\"${n}쪽\" src=\"${EB_BASE + id}/i/${n}${lc5Img(id, n)}.webp?v="],
["pre.src = EB_BASE + id + \"/i/\" + (n + 1) + \".webp?v=\"", "pre.src = EB_BASE + id + \"/i/\" + (n + 1) + lc5Img(id, n + 1) + \".webp?v=\""],
["    // 쪽 위 문제 옆 정답 칸 (같은 답과 연결)\n", "    if (id === \"l5\") lc5Quiz(n, d, st, box); else if (id === \"l6\") lc6Quiz(n, d, st, box);\n    // 쪽 위 문제 옆 정답 칸 (같은 답과 연결)\n"],
["pg.querySelectorAll(\".eb-qo button,.eb-qc\")", "pg.querySelectorAll(\".eb-qo button,.eb-qc,.lc5p\")"],
// 책 id l5는 Season과 상관없이 열기
['var ser = curSer(), bk = ebBooks(ser).filter(function (b) { return b.id === id; })[0];',
 'var ser = curSer(), bk = (id === "l5" ? [{ id: "l5", nm: "LC 모의고사", sub: "1~5회 정답·해설" }] : id === "l6" ? [{ id: "l6", nm: "LC 모의고사 문제집", sub: "1~5회 문제" }] : ebBooks(ser)).filter(function (b) { return b.id === id; })[0];'],
// 목차·뒤로 → LC 모의고사 화면
['go(ls("eball") === "1" ? "#/eb/all/" + ser : "#/eb"); }; });', 'go(/^l\\d/.test(id) ? "#/lc5" : ls("eball") === "1" ? "#/eb/all/" + ser : "#/eb"); }; });'],
]);
})();
