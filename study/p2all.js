/* 🎧 PART 2 연습문제: 유형별 문제를 한 번에 이어 듣고 OMR로 마킹 (2027-01-02)
   - 유형 목록 각 줄 아래 · 단원 화면 · 채점 결과 화면에 '한 번에 듣기' 버튼 → #/s/{단원}/all
   - 1번부터 끝까지 음성이 이어서 나온다(문항 뒤 5초). 답안지는 전 문항 A·B·C — 언제든 마킹·고치기
   - 멈춤·이전·다음·배속 가능, 나가도 듣던 번호와 마킹이 이 기기에 남는다
   - 채점하면 기존 채점 결과 화면(#/ex/…) · 오답노트 · 틀린 문제 음원으로 이어진다
   realmode·lcrate·backnav 등 다른 패치 다음, 맨 끝에 불러온다. */
(function () {
function T(f) { var s = f.toString(); return s.slice(s.indexOf("/*") + 2, s.lastIndexOf("*/")); }
var FN = T(function () {/*// PART 2 유형별 한 번에 듣기 + OMR — study/p2all.js
function p2allHref(id) { return "#/s/" + encodeURIComponent(id) + "/all"; }
function p2allRow(s) {
  if (!isLc2(s) || seasonOf([s])) return "";
  var n = (s.keys || itemsOf(s)).length, sv = exGet("all:" + s.id), mid = sv.i > 0 || Object.keys(sv.ans || {}).length > 0;
  return `<button class="btn p2a-open" data-go="${p2allHref(s.id)}" style="margin:-4px 0 14px;padding:13px 8px;font-size:16px">🎧 ${mid ? "한 번에 듣기 이어서 · " + (sv.no || sv.i + 1) + "번부터" : n + "문제 한 번에 듣기 · OMR 마킹"}</button>`;
}
function viewP2All(id) {
  render('<div class="empty">불러오는 중…</div>');
  var h0 = location.hash;
  load("sec:" + id).then(function (sec) {
    if (location.hash !== h0) return;
    if (!sec || !isLc2(sec) || !S.catalog.sections.some(function (s) { return s.id === id; })) return viewSection(id);
    p2allRun(sec, itemsOf(sec));
  }).catch(function () { if (location.hash === h0 && S.token) { render(topbar("한 번에 듣기") + '<div class="empty">문제를 불러오지 못했어요. 인터넷 연결을 확인하고 다시 열어 주세요.</div>'); bindCommon(); } });
}
function p2allRun(sec, list) {
  stopPlay();
  var run = PL.run, key = "all:" + sec.id, sv = exGet(key), ans = sv.ans || {}, N = list.length;
  var i = Math.min(Math.max(0, sv.i || 0), N - 1), phase = "play", paused = false, left = 0, last = 0, err = 0, done = false, lock = null;
  function no(x) { return x.q.no != null ? x.q.no : list.indexOf(x) + 1; }
  function cell(x) {
    return `<div class="p2a-r" data-row="${esc(x.key)}"><b>${esc(no(x))}</b>${(x.q.options || []).map(function (o, k) { return `<button type="button" class="p2a-b${ans[x.key] === k ? " on" : ""}" data-key="${esc(x.key)}" data-k="${k}" aria-label="${esc(no(x))}번 ${L[k]}" aria-pressed="${ans[x.key] === k}">${L[k]}</button>`; }).join("")}</div>`;
  }
  // 실제 답안지처럼 10문항씩 한 묶음 (왼쪽 5 · 오른쪽 5, 위에서 아래로)
  var blocks = ""; for (var b = 0; b < N; b += 10) blocks += `<div class="p2a-g"><div>${list.slice(b, b + 5).map(cell).join("")}</div><div>${list.slice(b + 5, b + 10).map(cell).join("")}</div></div>`;
  render(`${topbar(sec.title + " · 한 번에 듣기")}
    <style>
    .mkst .p2a-top{position:sticky;top:var(--p2a-top,64px);z-index:20;background:#fff;border:1px solid #DCE3EE;border-radius:16px;padding:10px 12px;margin-bottom:12px;box-shadow:0 4px 14px rgba(16,40,75,.12)}
    body:has(.p2a-sheet) :is(.mk-fab,.mk-fab-px){display:none!important}
    .mkst .p2a-time{display:flex;align-items:center;justify-content:center;flex-wrap:wrap}
    .mkst .p2a-top #lc-time{color:#172844;font-size:18px;font-weight:850;font-variant-numeric:tabular-nums}
    .mkst .p2a-top .mkw{display:none!important}
    .mkst .p2a-ctl{display:grid;grid-template-columns:1fr 1.5fr 1fr;gap:8px;margin-top:10px}
    .mkst .p2a-ctl .btn{margin:0;padding:11px 4px;font-size:15px}
    .mkst .p2a-sheet{background:#fff;border:1.5px solid #172844;border-radius:14px;padding:4px 8px}
    .mkst .p2a-g{display:grid;grid-template-columns:1fr 1fr;column-gap:10px;padding:8px 0;border-bottom:1px solid #C9D3E2}
    .mkst .p2a-g:last-child{border-bottom:0}
    .mkst .p2a-r{display:flex;align-items:center;justify-content:space-between;gap:2px;padding:4px 5px;border-radius:10px}
    .mkst .p2a-r b{width:24px;text-align:right;font-size:15px;color:#172844;font-variant-numeric:tabular-nums}
    .mkst .p2a-r.now{background:#FFE9DD;box-shadow:inset 0 0 0 2px #E95721}
    html body .mkst .p2a-sheet button.p2a-b{width:36px!important;height:36px!important;min-width:0!important;min-height:0!important;flex:none;border-radius:50%!important;border:1.5px solid #5F7190!important;background:#fff!important;color:#172844!important;font:800 14px/1 inherit;padding:0!important;margin:0!important;box-shadow:none!important;touch-action:manipulation}
    html body .mkst .p2a-sheet button.p2a-b.on{background:#172844!important;border-color:#172844!important;color:#fff!important}
    @media(min-width:700px){.mkst .p2a-sheet{padding:6px 20px}.mkst .p2a-g{column-gap:48px}.mkst .p2a-r{justify-content:flex-start;gap:16px}}
    </style>
    <div class="p2a-top"><div class="p2a-time"><span id="lc-time" aria-live="off"></span></div>
      <div class="bar" style="margin:8px 0 0"><i id="p2a-bar"></i></div>
      <div class="p2a-ctl"><button class="btn ghost" id="p2a-prev">‹ 이전</button><button class="btn navy" id="p2a-pp">❚❚ 멈춤</button><button class="btn ghost" id="p2a-next">다음 ›</button></div></div>
    <div class="p2a-sheet">${blocks}</div>
    <div class="sticky" style="margin-top:12px"><button class="btn" id="p2a-ok" style="width:100%"></button></div>`);
  bindCommon();
  var $ = function (x) { return document.getElementById(x); }, tm = $("lc-time"), pp = $("p2a-pp"), bar = $("p2a-bar"), ok = $("p2a-ok"), top = app.querySelector(".p2a-top");
  var hd = document.querySelector(".mk-top"); if (hd) top.style.setProperty("--p2a-top", Math.round(hd.getBoundingClientRect().height + 6) + "px");
  function alive() { return run === PL.run && document.contains(tm); }
  function save() { exSet(key, { ans: ans, i: i, no: no(list[i]) }); }
  function cnt() { return list.filter(function (x) { return ans[x.key] != null; }).length; }
  function paint() {
    var n = no(list[i]);
    tm.textContent = done ? "끝 · 확인 후 채점하세요" : paused ? n + "번 · 멈춤" : phase === "play" ? "🔊 " + n + "번 듣는 중" : (err ? n + "번 음원 오류 · " : n + "번 답 고르기 · ") + Math.max(0, Math.ceil(left / 1000)) + "초";
    pp.textContent = done ? "↻ 1번부터 다시" : paused ? "▶ 이어 듣기" : "❚❚ 멈춤";
    bar.style.width = pct(done ? N : i, N) + "%"; ok.textContent = "채점하기 (" + cnt() + "/" + N + " 마킹)";
  }
  function mark() {
    app.querySelectorAll(".p2a-r.now").forEach(function (r) { r.classList.remove("now"); });
    var r = app.querySelector('.p2a-r[data-row="' + list[i].key + '"]'); if (!r) return;
    r.classList.add("now");
    var y = r.getBoundingClientRect(), lo = top.getBoundingClientRect().bottom + 8, hi = window.innerHeight - 150;
    if (y.top < lo || y.bottom > hi) window.scrollBy({ top: y.top - lo - 40, behavior: "smooth" });
  }
  function toGap(e) { if (!alive() || phase !== "play" || done) return; phase = "gap"; err = e; left = LC_ANSWER_SEC * 1000; last = Date.now(); paint(); }
  function sound() {
    var a = PL.audio, mine = i; if (!a) a = PL.audio = new Audio();
    a.onloadedmetadata = null;
    a.onended = function () { if (mine === i) toGap(0); };
    a.onerror = function () { if (mine === i) toGap(1); };
    if (!list[i].q.audio) { toGap(1); return; }
    a.src = audioUrl(list[i].q.audio); a.currentTime = 0; resume();
    if (i + 1 < N && list[i + 1].q.audio) { var p = new Audio(); p.preload = "auto"; p.src = audioUrl(list[i + 1].q.audio); }   // 다음 문제 미리 받기
  }
  function resume() {
    var pr = PL.audio.play();
    if (pr && pr.catch) pr.catch(function (e) { if (alive() && e && e.name === "NotAllowedError") { paused = true; paint(); } });   // 자동 재생이 막힌 기기: ▶ 한 번 누르면 시작
  }
  function at(n) { if (PL.audio) PL.audio.pause(); i = n; phase = "play"; err = 0; done = false; paused = false; save(); paint(); mark(); sound(); }
  function end() { if (PL.audio) PL.audio.pause(); done = true; paused = false; paint(); app.querySelectorAll(".p2a-r.now").forEach(function (r) { r.classList.remove("now"); }); }
  function awake() { try { if (navigator.wakeLock && !document.hidden) navigator.wakeLock.request("screen").then(function (l) { if (alive()) lock = l; else l.release(); }).catch(function () { }); } catch (e) { } }   // 듣는 동안 화면 안 꺼지게
  var tick = setInterval(function () {
    if (!alive()) { clearInterval(tick); document.removeEventListener("visibilitychange", awake); if (lock) lock.release().catch(function () { }); return; }
    if (phase !== "gap" || paused || done) return;
    var t = Date.now(); left -= t - last; last = t;
    if (left > 0) paint(); else if (i + 1 < N) at(i + 1); else end();
  }, 200);
  document.addEventListener("visibilitychange", awake); awake();
  pp.onclick = function () {
    if (done) return at(0);
    paused = !paused;
    if (phase === "play") { if (paused) PL.audio.pause(); else resume(); } else last = Date.now();
    paint();
  };
  $("p2a-prev").onclick = function () { at(done ? N - 1 : Math.max(0, i - 1)); };
  $("p2a-next").onclick = function () { if (done) return; if (i + 1 < N) at(i + 1); else end(); };
  app.querySelectorAll(".p2a-b").forEach(function (b) {
    b.onclick = function () {
      var k = b.dataset.key, v = +b.dataset.k;
      if (ans[k] === v) delete ans[k]; else ans[k] = v;   // 같은 답을 다시 누르면 지움
      app.querySelectorAll('.p2a-b[data-key="' + k + '"]').forEach(function (o) { var on = ans[k] === +o.dataset.k; o.classList.toggle("on", on); o.setAttribute("aria-pressed", on); });
      save(); paint();
    };
  });
  ok.onclick = function () {
    var miss = N - cnt();
    if ((miss || !done) && !confirm((done ? "" : "아직 끝까지 듣지 않았어요. ") + (miss ? "마킹 안 한 " + miss + "문제는 오답 처리돼요. " : "") + "지금 채점할까요?")) return;
    stopPlay();
    list.forEach(function (y) {
      var c = ans[y.key] != null ? ans[y.key] : -1, good = c === y.q.answer, prev = S.prog[y.key];
      S.prog[y.key] = [c, good, prev ? prev[2] + 1 : 1];
      api("save_progress", { p_token: S.token, p_item: y.key, p_chosen: c, p_correct: good }).catch(function () { });
    });
    exSet(key, null);
    location.replace("#/ex/" + encodeURIComponent(sec.id));
  };
  at(i);
}
*/});
window.MKST_PATCHES = (window.MKST_PATCHES || []).concat([
["function isLc2(sec) {", FN + "function isLc2(sec) {"],
['  if (h[0] === "s" && h[1]) return viewSection(', '  if (h[0] === "s" && h[1] && h[2] === "all") return viewP2All(decodeURIComponent(h[1]));\n  if (h[0] === "s" && h[1]) return viewSection('],
// 유형 목록(BASIC) 각 줄 아래
['</button>`;\n      }).join("") + `</div>` : "");\n    }\n    var gs = Object.keys(groups)', '</button>` + p2allRow(s) + vrec2Btn(s);\n      }).join("") + `</div>` : "");\n    }\n    var gs = Object.keys(groups)'],
// 단원 화면
['            <button class="btn" id="mkst-lc">', '            ${p2allRow(sec).replace("margin:-4px 0 14px", "margin:0")}${vrec2Btn(sec).replace("margin:-4px 0 14px", "margin:0")}<button class="btn navy" id="mkst-lc">'],
// 채점 결과 화면
['<button class="btn ghost" id="ex-retry">처음부터 다시 풀기</button></div>', '${p2allRow(sec).replace("margin:-4px 0 14px", "margin:0")}${vrec2Btn(sec).replace("margin:-4px 0 14px", "margin:0")}<button class="btn ghost" id="ex-retry">처음부터 다시 풀기</button></div>']
]);
})();
