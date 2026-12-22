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
// 실전 모의고사 l7 (2026-12-22): 1~100번 · 원본 음원을 처음부터 끝까지(약 45분) 이어 틀고, 다 풀면 한 번에 채점
var LCT = { r: 0, au: null, i: -1, cue: -1, auto: true, by: false, seek: null };
function lctD(r) { return (window.MKST_LC7 || {})[r]; }
function lctRd(n) { var R = window.MKST_LC7 || {}; for (var r in R) if (n >= R[r].s && n <= R[r].e) return +r; return 1; }
function lctIn(id, a, b) { if (id !== "l7") return true; var D = lctD(lctRd(a)); return !D || (b >= D.s && b <= D.e); }
function lctPg(id, i, all) { if (id !== "l7") return i + " / " + all; var D = lctD(lctRd(i)); return (i - D.s + 1) + " / " + (D.e - D.s + 1); }
function lctS(r, v) { if (v !== undefined) { ls("lct7:" + r, v ? JSON.stringify(v) : ""); return v; } try { return JSON.parse(ls("lct7:" + r) || "null"); } catch (e) { return null; } }
function lctTot(r) { var T = lctD(r).T; return T[T.length - 1][2]; }
function lctMs(t) { t = Math.max(0, Math.round(t)); return Math.floor(t / 60) + ":" + ("0" + t % 60).slice(-2); }
function lctPos() { var D = lctD(LCT.r), S = lctS(LCT.r); if (LCT.seek != null) return LCT.seek; return LCT.au && LCT.i >= 0 && D ? D.T[LCT.i][1] + (LCT.au.currentTime || 0) : (S && S.t) || 0; }
function lctOn() { return !!(LCT.au && LCT.i >= 0 && !LCT.au.paused); }
function lctHere() { var m = /^#\/eb\/l7\/(\d+)/.exec(location.hash); return m ? +m[1] : 0; }
function lctCue(r, t) { var C = lctD(r).c, k = 0; for (var i = 0; i < C.length; i++) if (C[i][0] <= t + 0.05) k = i; return k; }
function lctAu() {
  if (LCT.au) return LCT.au;
  var a = LCT.au = new Audio(); a.preload = "auto"; a.setAttribute("playsinline", "");
  a.addEventListener("timeupdate", lctTick);
  a.addEventListener("ended", function () { var D = lctD(LCT.r); if (!D || LCT.i < 0) return; if (LCT.i + 1 < D.T.length) lctPlay(D.T[LCT.i + 1][1]); else lctEnd(); });
  ["pause", "playing", "waiting"].forEach(function (e) { a.addEventListener(e, function () { lctSave(); lctBar(); }); });
  a.addEventListener("error", function () { if (LCT.i < 0) return; LCT.err = true; lctBar(); });
  return a;
}
function lctPlay(t) {
  var D = lctD(LCT.r), a = lctAu(), i = 0, m = EB.meta.l7; if (!D || !m) return;
  for (var k = 0; k < D.T.length; k++) if (t >= D.T[k][1] - 0.01) i = k;
  var off = Math.max(0, t - D.T[i][1]), src = m.au[D.T[i][0]]; LCT.err = false; LCT.i = i;
  EBP.stop++; stopPlay();
  function go2() { if (off > 0.3 && Math.abs(a.currentTime - off) > 0.3) { try { a.currentTime = off; } catch (e) { } } LCT.seek = null; }
  if (a.dataset.src !== src) { LCT.seek = t; a.dataset.src = src; a.onloadedmetadata = function () { go2(); }; a.src = src; } else { a.onloadedmetadata = null; go2(); }
  var p = a.play(); if (p && p.catch) p.catch(function () { lctBar(); });
  lctWake();
}
function lctWake() { try { if (navigator.wakeLock) navigator.wakeLock.request("screen").then(function (w) { LCT.wl = w; }).catch(function () { }); } catch (e) { } }
function lctSave() { var S = LCT.r && lctS(LCT.r); if (S && S.s === "run" && LCT.i >= 0 && LCT.seek == null) { S.t = Math.round(lctPos() * 10) / 10; lctS(LCT.r, S); LCT.sv = Date.now(); } }
function lctTick() {
  if (!LCT.r) return; var t = lctPos(), k = lctCue(LCT.r, t), C = lctD(LCT.r).c;
  if (Date.now() - (LCT.sv || 0) > 3000) lctSave();
  if (k !== LCT.cue) {
    var pv = LCT.cue >= 0 ? C[LCT.cue][1] : 0; LCT.cue = k; lctMark();
    if (LCT.auto && lctHere() && pv !== C[k][1] && lctHere() !== C[k][1]) { ebHide(); location.replace("#/eb/l7/" + C[k][1]); }
  }
  lctBar();
}
function lctEnd() { var S = lctS(LCT.r); if (S && S.s === "run") { S.t = lctTot(LCT.r); S.e = 1; lctS(LCT.r, S); } LCT.i = -1; try { LCT.wl && LCT.wl.release(); } catch (e) { } lctBar(); lctBox(); }
function lctStop() { lctSave(); if (LCT.au) LCT.au.pause(); LCT.i = -1; LCT.cue = -1; try { LCT.wl && LCT.wl.release(); } catch (e) { } LCT.wl = null; }
function lctAll(r, f) { var D = lctD(r), L = []; for (var n = D.s; n <= D.e; n++) L.push(n); return Promise.all(L.map(function (n) { return ebPage("l7", n).then(function (d) { return [n, d]; }); })).then(function (A) { A.forEach(function (x) { var st; try { st = JSON.parse(ls("ebq:l7:" + x[0]) || "{}"); } catch (e) { st = {}; } st.p = st.p || {}; f(x[0], x[1], st); }); }); }
function lctDone(r) { var D = lctD(r), c = 0; for (var n = D.s; n <= D.e; n++) { try { var p = (JSON.parse(ls("ebq:l7:" + n) || "{}").p) || {}; for (var k in p) if (p[k] != null) c++; } catch (e) { } } return c; }
// 지금 나오는 문제 표시
function lctMark() {
  var S = lctS(LCT.r), c = LCT.cue >= 0 && S && S.s === "run" ? lctD(LCT.r).c[LCT.cue] : null;
  app.querySelectorAll("#eb-ov .eb-qo").forEach(function (x) { var q = +(String(x.getAttribute("aria-label")).match(/(\d+)번/) || [0, 0])[1]; x.classList.toggle("lcx-now", !!(c && q && q >= c[3] && q <= c[4])); });
}
function lctBar() {
  var h = lctHere(), r = h ? lctRd(h) : 0, S = r ? lctS(r) : null, on = !!(S && S.s === "run"), b = document.getElementById("lcx-bar");
  document.documentElement.classList.toggle("lcx-run", on);
  if (!on) { if (b) b.remove(); return; }
  if (!b) {
    b = document.createElement("div"); b.id = "lcx-bar";
    b.innerHTML = '<b class="t"></b><span class="q"></span><button type="button" class="p">▶ 이어서 듣기</button><button type="button" class="a"></button><button type="button" class="s">제출</button>';
    document.body.appendChild(b);
    b.querySelector(".p").onclick = function () { var R = lctRd(lctHere()); if (LCT.r !== R) { LCT.r = R; LCT.cue = -1; } var Z = lctS(R); lctPlay((Z && Z.t) || 0); lctBar(); };
    b.querySelector(".a").onclick = function () { LCT.auto = !LCT.auto; if (LCT.auto && LCT.cue >= 0) { var g = lctD(LCT.r).c[LCT.cue][1]; if (g !== lctHere()) { ebHide(); location.replace("#/eb/l7/" + g); } } lctBar(); };
    b.querySelector(".s").onclick = function () { lctSubmit(lctRd(lctHere())); };
  }
  var play = LCT.r === r && lctOn(), t = LCT.r === r && LCT.i >= 0 ? lctPos() : S.t || 0, c = lctD(r).c[lctCue(r, t)];
  function tx(q, v) { var e = b.querySelector(q); if (e.textContent !== v) e.textContent = v; }
  tx(".t", S.e ? "듣기 끝" : "⏱ " + lctMs(lctTot(r) - t));
  tx(".q", S.e ? "답안을 확인하고 제출하세요" : "PART " + c[2] + (c[3] ? " · " + c[3] + (c[4] > c[3] ? "–" + c[4] : "") + "번" : " · 안내"));
  tx(".p", LCT.err ? "⚠ 다시 연결" : t < 1 ? "▶ 시작" : "▶ 이어서"); b.querySelector(".p").style.display = play || S.e ? "none" : "";
  tx(".a", LCT.auto ? "자동넘김 ✓" : "자동넘김 ✕"); b.querySelector(".a").style.display = play && window.innerWidth >= 360 ? "" : "none";
}
function lctSubmit(r) {
  var c = lctDone(r), S = lctS(r); if (!S) return;
  if (!confirm((c < 100 ? "아직 답을 안 고른 문제가 " + (100 - c) + "개 있어요.\n" : "") + (S.e ? "" : "듣기가 아직 끝나지 않았어요.\n") + "제출하고 채점할까요?")) return;
  lctStop();
  var R = { s: "done", ok: 0, P: [0, 0, 0, 0], a: "", m: "", t: S.t, d: new Date().toISOString().slice(0, 10) }, A = [];
  lctAll(r, function (n, d, st) { d.q.forEach(function (q, i) { A[+q.n] = [q.a, st.p[i]]; }); st.g = 1; st.splitSets = 1; ls("ebq:l7:" + n, JSON.stringify(st)); }).then(function () {
    for (var q = 1; q <= 100; q++) { var x = A[q] || [0, null], k = x[1] === x[0], pt = q < 7 ? 0 : q < 32 ? 1 : q < 71 ? 2 : 3; R.a += "ABCD"[x[0]]; R.m += x[1] == null ? "-" : "ABCD"[x[1]]; if (k) { R.ok++; R.P[pt]++; } }
    lctS(r, R); if (document.fullscreenElement) document.exitFullscreen().catch(function () { }); document.documentElement.classList.remove("eb-full"); go("#/lct/" + r); lctBar();
  });
}
function lctReset(r) { var D = lctD(r); for (var n = D.s; n <= D.e; n++) ls("ebq:l7:" + n, ""); lctS(r, null); }
function lctLec(r, q) { var L = lc5L().filter(function (y) { return y.r === r; })[0], v = -1; if (L) L.l.forEach(function (y, k) { var a = String(y.q).match(/\d+/g) || []; if (q >= +a[0] && q <= +(a[1] || a[0])) v = k; }); return v; }
function lctLinks(r, q, ex, pg) {
  var v = lctLec(r, q);
  return '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">' + (pg ? '<button class="btn sm ghost" data-go="#/eb/l7/' + pg + '">📝 문제</button>' : "") +
    '<button class="btn sm ghost" ' + (q < 7 ? 'data-go="#/lct/' + r + '/p1"' : 'data-l5="' + ex + '"') + ' style="color:#5B2A86;border-color:#5B2A86">📖 해설</button>' +
    (v >= 0 ? '<button class="btn sm ghost" data-go="#/lc5/' + r + "/" + v + '" style="color:#5B2A86;border-color:#5B2A86">🎬 해설강의</button>' : "") + '</div>';
}
function lctBind(el) {
  el.querySelectorAll("[data-go]").forEach(function (b) { b.onclick = function () { go(b.dataset.go); }; });
  el.querySelectorAll("[data-l5]").forEach(function (b) { b.onclick = function () { LC5_SEE[+b.dataset.l5] = true; go("#/eb/l5/" + b.dataset.l5); }; });
}
function lctStart(r, t) {
  LCT.r = r; LCT.cue = -1; LCT.auto = true; if (!lctS(r)) lctS(r, { s: "run", t: 0 });
  lctPlay(t); go("#/eb/l7/" + lctD(r).c[lctCue(r, t)][1]);
}
function viewLct(p) {
  var a = String(p || "").split("/"), r = Math.max(1, Math.min(5, +a[0] || 1)), D = lctD(r), S = lctS(r);
  if (!D) return go("#/lc5");
  if (a[1] === "p1") {
    render(topbar("LC 실전 모의고사 " + r + "회 · PART 1 해설") + (S && S.s === "done" ? "" : '<div class="card" style="margin-bottom:8px"><b>정답이 나와 있어요.</b> 아직 안 풀었다면 먼저 풀고 보세요.</div>') +
      [1, 2].map(function (i) { return '<img alt="PART 1 해설 ' + i + '" src="' + EB_BASE + 'l7/i/x' + r + '_' + i + '.webp" style="display:block;width:100%;border-radius:12px;border:1px solid var(--line);margin-bottom:10px;background:#fff">'; }).join("") +
      '<button class="btn ghost" data-go="#/lct/' + r + '">‹ 결과로</button>');
    bindCommon(); window.scrollTo(0, 0); return;
  }
  var tot = Math.round(lctTot(r) / 60);
  if (!S || S.s === "run") {
    var c = S ? lctDone(r) : 0;
    render(topbar("LC 실전 모의고사 " + r + "회") +
      '<div class="card hero"><span class="kicker">MAKE TOEIC · LC</span><h1>⏱ 실전 모의고사 ' + r + '회</h1><p>PART 1~4 · 100문항 · 약 ' + tot + '분<br>시험처럼 음원이 처음부터 끝까지 이어서 나와요.</p></div>' +
      '<div class="card" style="line-height:1.8;font-size:15.5px;margin-bottom:10px"><b style="display:block;font-size:17px;margin-bottom:4px">시작하기 전에</b>· 이어폰과 소리 크기를 먼저 확인하세요.<br>· 문제에 맞춰 쪽이 저절로 넘어가요. 끄려면 위쪽 <b>자동넘김</b>을 누르세요.<br>· 문제 옆 <b>A B C D</b>로 답을 고르고, 필기도 할 수 있어요.<br>· 정답과 해설은 <b>제출한 뒤</b>에 한꺼번에 나와요.<br>· 중간에 나가도 듣던 자리와 답이 저장돼요.</div>' +
      (S ? (S.e ? '<button class="btn" data-lcx="mark" style="padding:16px;font-size:18px;width:100%">답안 확인하고 제출하기 (' + c + ' / 100)</button>' : '<button class="btn" data-lcx="go" style="padding:16px;font-size:18px;width:100%">▶ 이어서 풀기 · 남은 시간 ' + lctMs(lctTot(r) - (S.t || 0)) + '</button>') + '<button class="btn ghost" data-lcx="re" style="width:100%;margin-top:8px">처음부터 다시 풀기</button>'
        : '<button class="btn" data-lcx="new" style="padding:18px;font-size:19px;width:100%">▶ 시험 시작</button>') +
      '<div style="display:flex;gap:6px;margin-top:14px">' + [1, 2, 3, 4, 5].map(function (i) { return '<button class="btn sm ' + (i === r ? "" : "ghost") + '" data-go="#/lct/' + i + '" style="flex:1;padding:8px 4px">' + i + '회</button>'; }).join("") + '</div>');
    bindCommon(); window.scrollTo(0, 0);
    var ready = ebMeta("l7");
    app.querySelectorAll("[data-lcx]").forEach(function (b) {
      b.onclick = function () {
        var k = b.dataset.lcx; if (k === "mark") return go("#/eb/l7/" + D.s);
        if (!EB.meta.l7) { b.textContent = "불러오는 중… 다시 눌러 주세요"; ready.then(function () { b.textContent = "▶ 시작"; }); return; }
        if (k === "re") { if (!confirm("지금까지 고른 답을 지우고 처음부터 다시 풀까요?")) return; lctStop(); lctReset(r); }
        lctStart(r, k === "go" ? Math.max(0, (S.t || 0) - 1) : 0);
      };
    });
    return;
  }
  // 결과
  var N = [6, 25, 39, 30], cell = "";
  for (var q = 1; q <= 100; q++) { var m = S.m[q - 1], ok = m === S.a[q - 1]; cell += (q === 1 || q === 7 || q === 32 || q === 71 ? (q > 1 ? "</div>" : "") + '<div class="grp">PART ' + (q === 1 ? 1 : q === 7 ? 2 : q === 32 ? 3 : 4) + '</div><div class="lcx-g">' : "") + '<button type="button" data-q="' + q + '" class="' + (ok ? "o" : m === "-" ? "n" : "x") + '">' + q + "<small>" + (ok ? m : (m === "-" ? "–" : m) + "→" + S.a[q - 1]) + "</small></button>"; }
  render(topbar("LC 실전 모의고사 " + r + "회 결과") +
    '<div class="card" style="text-align:center"><small style="font-weight:700;color:#33404F">' + esc(S.d || "") + ' · ' + r + '회</small><div style="font-size:52px;font-weight:900;color:#172844;line-height:1.15">' + S.ok + '<span style="font-size:22px;color:#33404F"> / 100</span></div>' +
    '<div style="display:grid;gap:8px;margin-top:12px;text-align:left">' + S.P.map(function (v, i) { return '<div style="display:flex;align-items:center;gap:8px"><b style="width:62px;font-size:14px">PART ' + (i + 1) + '</b><span style="flex:1;height:12px;border-radius:99px;background:#EEF0F4;overflow:hidden"><span style="display:block;height:100%;width:' + Math.round(v / N[i] * 100) + '%;background:#1E8E5A"></span></span><b style="width:58px;text-align:right;font-size:14px">' + v + " / " + N[i] + "</b></div>"; }).join("") + "</div></div>" +
    '<div class="card" style="margin-top:10px"><b style="font-size:16px">문제별 결과</b><p style="margin:2px 0 6px;font-size:13.5px;color:#33404F">번호를 누르면 문제 · 해설 · 해설강의로 갈 수 있어요. (내 답→정답)</p>' + cell + "</div></div>" +
    '<div style="display:grid;gap:8px;margin-top:10px"><button class="btn ghost" data-go="#/eb/l7/' + D.s + '">📝 채점된 문제지 보기</button><button class="btn ghost" data-lcx="re">다시 풀기</button><button class="btn ghost" data-go="#/lc5">LC 5회 실전문제 목록으로</button></div>');
  bindCommon(); window.scrollTo(0, 0);
  app.querySelector("[data-lcx]").onclick = function () { if (!confirm("이 결과를 지우고 처음부터 다시 풀까요?")) return; lctReset(r); viewLct(String(r)); };
  var W = {}; lctAll(r, function (n, d) { d.q.forEach(function (x, i) { W[+x.n] = [d.ex[i], n]; }); });
  app.querySelectorAll("[data-q]").forEach(function (b) {
    b.onclick = function () {
      var o = app.querySelector(".lcx-o"), same = o && o.dataset.f === b.dataset.q; if (o) o.remove(); if (same) return; var q = +b.dataset.q, w = W[q]; if (!w) return;
      o = document.createElement("div"); o.className = "lcx-o"; o.dataset.f = q; o.innerHTML = "<b>" + q + "번</b> · 정답 <b>" + S.a[q - 1] + "</b> · 내 답 " + (S.m[q - 1] === "-" ? "안 고름" : S.m[q - 1]) + lctLinks(r, q, w[0], w[1]);
      var g = b.parentNode, L = [].slice.call(g.children), z = b; L.forEach(function (x) { if (x.offsetTop === b.offsetTop) z = x; }); z.after(o); lctBind(o);
    };
  });
}
var LCTB = null;
function lctBox() { if (LCTB && LCTB[3].isConnected) lc7Quiz(LCTB[0], LCTB[1], LCTB[2], LCTB[3]); }
function lc7Quiz(n, d, st, box) {
  var ov = app.querySelector("#eb-ov"), m = EB.meta.l7, r = lctRd(n), S = lctS(r), D = lctD(r); if (!ov || !m) return; LCTB = [n, d, st, box];
  ov.querySelectorAll(".lc5p").forEach(function (x) { x.remove(); });
  var tk = app.querySelector("#eb-trk"), done = !!(S && S.s === "done"), h = "";
  if (tk) tk.style.display = done ? "block" : "none";
  if (!done) {
    if (!S) h = '<div class="card eb-qz"><h3>⏱ 실전 모의고사 ' + r + '회</h3><button class="btn" data-go="#/lct/' + r + '" style="padding:15px;font-size:17px;width:100%">시험 시작하러 가기</button></div>';
    else h = '<div class="card eb-qz"><h3>답안 ' + lctDone(r) + ' / 100</h3><p class="eb-tip" style="margin:0 0 8px">' + (S.e ? "듣기가 끝났어요. 빠진 답이 없는지 보고 제출하세요." : "정답과 해설은 제출한 뒤에 나와요.") + '</p><button class="btn" data-lcxs="1" style="padding:15px;font-size:17px;width:100%">✅ 100문항 제출하고 채점하기</button></div>';
    box.innerHTML = h; lctBind(box); var s = box.querySelector("[data-lcxs]"); if (s) s.onclick = function () { lctSubmit(r); };
    setTimeout(lctMark, 0); lctBar(); return;
  }
  function off() { app.querySelectorAll(".lc5p.on").forEach(function (x) { x.classList.remove("on"); x.textContent = "▶"; }); }
  (d.sp || []).forEach(function (P, i) {
    var b = document.createElement("button"), key = "l7:" + n + ":" + i; b.type = "button"; b.className = "lc5p"; b.textContent = "▶"; b.setAttribute("aria-label", r + "회 " + P[3] + " 듣기");
    b.style.left = P[0] * 100 + "%"; b.style.top = P[1] * 100 + "%"; if (n >= D.p[2]) b.style.transform = "none";
    if (LC5_SEE.on === key) { b.classList.add("on"); b.textContent = "■"; }
    b.onclick = function (e) {
      e.stopPropagation(); var on = b.classList.contains("on"); off(); LC5_SEE.on = ""; var s = app.querySelector("#eb-tstop"); if (s) s.click(); EBP.stop++; stopPlay(); if (on) return;
      LC5_SEE.on = key; b.classList.add("on"); b.textContent = "■";
      ebPlay(m, d.a[P[2]], function () { if (LC5_SEE.on === key) { LC5_SEE.on = ""; off(); } });
    };
    ov.appendChild(b);
  });
  var tip = box.querySelector(".eb-qz .eb-tip"), re = box.querySelector("#eb-qre");
  if (tip) tip.innerHTML = "<b>" + r + "회 " + S.ok + " / 100</b> · ▶를 누르면 다시 들을 수 있어요.";
  if (re) { re.textContent = "📊 전체 결과 보기"; re.onclick = function () { go("#/lct/" + r); }; }
  var Q = box.querySelectorAll(".eb-qz details");
  Q.forEach(function (x, i) { x.insertAdjacentHTML("beforeend", lctLinks(r, +d.q[i].n, d.ex[i], 0)); });
  var hd = Q[0] && Q[0].parentNode; if (hd) { hd.querySelector("b").textContent = "문제별 결과 · 해설"; hd.querySelector("p").textContent = "문제 번호를 누르면 해설과 해설강의 버튼이 나와요."; }
  lctBind(box); lctBar();
}
if (!window.__lct7) {
  window.__lct7 = 1;
  window.addEventListener("hashchange", function () { var h = lctHere(); if (LCT.r && LCT.i >= 0 && (!h || lctRd(h) !== LCT.r)) lctStop(); lctBar(); });
  window.addEventListener("pagehide", lctSave);
  document.addEventListener("visibilitychange", function () { if (document.hidden) lctSave(); else if (lctOn()) lctWake(); });
}
function viewLearn() {
*/});
(function () { var c = document.createElement("style"); c.textContent = ".mkst .lc5q .eb-w,.mkst .lc5q .eb-ft,.mkst .lc5q .eb-tp{display:none!important}.mkst .lc5p{position:absolute;z-index:4;width:3.2cqw;height:auto!important;min-width:0;min-height:0;aspect-ratio:1;padding:0;border:0;border-radius:50%;background:#E95721;color:#fff;font-size:max(7px,1.3cqw);line-height:1;transform:translateY(-14%);cursor:pointer}.mkst .lc5p.on{background:#C8202B}.mkst .eb-qo.lcx-now{outline:2px solid #E95721;outline-offset:0;border-radius:7px;background:#FFE3D3}#lcx-bar{position:fixed;left:0;right:0;top:0;z-index:2147481000;display:flex;align-items:center;gap:8px;height:calc(50px + env(safe-area-inset-top,0px));padding:env(safe-area-inset-top,0px) 10px 0;box-sizing:border-box;background:#172844;color:#fff;font-family:inherit;font-size:14px;font-weight:800;box-shadow:0 3px 12px rgba(0,0,0,.25)}#lcx-bar .t{font-size:17px;font-variant-numeric:tabular-nums;white-space:nowrap}#lcx-bar .q{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#FFD9C7}#lcx-bar button{flex:none;border:0;border-radius:9px;min-height:36px;padding:0 10px;font:inherit;font-size:13px;background:#33476b;color:#fff;cursor:pointer}#lcx-bar .p{background:#E95721}#lcx-bar .s{background:#fff;color:#172844}html.lcx-run body{padding-top:calc(50px + env(safe-area-inset-top,0px))}html.lcx-run .mkst .eb-bar{top:calc(52px + env(safe-area-inset-top,0px))}html.lcx-run .mkst .ql-folder,html.lcx-run .mkst .eb-audf,html.lcx-run .mkst .mr-audio,html.lcx-run .mkst [data-fx=lec],html.lcx-run .mkst [data-fx=aud]{display:none!important}html.lcx-run.eb-full .mkst #eb-sc.eb-fitted{padding-top:calc(50px + env(safe-area-inset-top,0px))!important}.mkst .lcx-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(54px,1fr));gap:6px;margin-bottom:8px}.mkst .lcx-g>button{border:1.5px solid #D9DEE8;border-radius:10px;background:#fff;padding:7px 2px;font:inherit;font-size:15px;font-weight:900;color:#172844;line-height:1.2;cursor:pointer}.mkst .lcx-g small{display:block;font-size:11.5px;font-weight:800}.mkst .lcx-g .o{background:#EAF7F0;border-color:#1E8E5A;color:#14683F}.mkst .lcx-g .x{background:#FDEDEC;border-color:#D2453B;color:#B3261E}.mkst .lcx-g .n{background:#F1F3F7;color:#4A5568}.mkst .lcx-o{grid-column:1/-1;background:#F6F8FB;border-radius:12px;padding:10px 12px;font-size:14.5px}"; document.head.appendChild(c); })();
window.MKST_PATCHES = (window.MKST_PATCHES || []).concat([
["function viewLearn() {\n", FN + "\n"],
// 정답 버튼 · 문제 쪽 그림 (2026-12-22)
["<img id=\"eb-img\" alt=\"${n}쪽\" src=\"${EB_BASE + id}/i/${n}.webp?v=", "<img id=\"eb-img\" alt=\"${n}쪽\" src=\"${EB_BASE + id}/i/${n}${lc5Img(id, n)}.webp?v="],
["pre.src = EB_BASE + id + \"/i/\" + (n + 1) + \".webp?v=\"", "pre.src = EB_BASE + id + \"/i/\" + (n + 1) + lc5Img(id, n + 1) + \".webp?v=\""],
["    // 쪽 위 문제 옆 정답 칸 (같은 답과 연결)\n", "    if (id === \"l5\") lc5Quiz(n, d, st, box); else if (id === \"l7\") lc7Quiz(n, d, st, box);\n    // 쪽 위 문제 옆 정답 칸 (같은 답과 연결)\n"],
["pg.querySelectorAll(\".eb-qo button,.eb-qc\")", "pg.querySelectorAll(\".eb-qo button,.eb-qc,.lc5p\")"],
// 실전 모의고사: 쪽 넘기기는 그 회차 안에서만
["function goP(p) { if (p >= 1 && p <= m.n) {", "function goP(p) { if (p >= 1 && p <= m.n && lctIn(id, n, p)) {"],
["for (var i = 1; i <= m.n; i++) opts.push(i);", "for (var i = 1; i <= m.n; i++) if (lctIn(id, n, i)) opts.push(i);"],
["${i === n ? \"selected\" : \"\"}>${i} / ${m.n}쪽</option>", "${i === n ? \"selected\" : \"\"}>${lctPg(id, i, m.n)}쪽</option>"],
// 책 id l5는 Season과 상관없이 열기
['var ser = curSer(), bk = ebBooks(ser).filter(function (b) { return b.id === id; })[0];',
 'var ser = curSer(), bk = (id === "l5" ? [{ id: "l5", nm: "LC 모의고사", sub: "1~5회 정답·해설" }] : id === "l7" ? [{ id: "l7", nm: "LC 실전 모의고사", sub: "1~5회 · 100문항" }] : ebBooks(ser)).filter(function (b) { return b.id === id; })[0];'],
// 목차·뒤로 → LC 모의고사 화면
['go(ls("eball") === "1" ? "#/eb/all/" + ser : "#/eb"); }; });', 'go(/^l\\d/.test(id) ? "#/lc5" : ls("eball") === "1" ? "#/eb/all/" + ser : "#/eb"); }; });'],
]);
})();
