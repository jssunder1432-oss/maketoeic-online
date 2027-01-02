/* 🔤 VOCA 단어 해설강의 (2026-12-12)
   - 학습실 첫 화면: Season 바꾸기 → 기초 RC 입문 교재 전자책 → VOCA 단어 해설강의 순서
   - 30회 해설강의 영상 + 회차별 전자책(단어·예문 누르면 토익 성우 음성) · 가입한 학생은 평생 무료
   - 이용 기간이 끝난 학생도 (기간 끝남 결제 화면에서) 볼 수 있음
   - 영상 voca30/v/N.mp4 · 전자책 voca30/e/N.html (R2) · 목록은 vocaroom-data.js
   - rcbasic.js 다음에 불러와야 한다(그 파일이 바꾼 코드를 앵커로 쓴다). */
(function () {
function T(f) { var s = f.toString(); return s.slice(s.indexOf("/*") + 2, s.lastIndexOf("*/")); }
var FN = T(function () {/*// VOCA 단어 해설강의 — study/vocaroom.js
function vocL() { return window.MKST_VOCA30 || []; }
function vocBase() { return ((window.MKST_CONFIG || {}).audioBase || "").replace(/\/$/, "") + "/voca30/"; }
function vocMin(d) { return Math.max(1, Math.round((d || 0) / 60)) + "분"; }
function vocaBox() {
  var L = vocL(); if (!L.length) return "";
  return '<button class="row" data-vocgo="" style="padding:24px 20px;background:linear-gradient(125deg,#1D4E89,#3B82C4);color:#fff;border:0"><span class="pill" style="background:#fff;color:#1D4E89;font-size:15px;padding:6px 14px">VOCA</span><span class="t"><b style="color:#fff;font-size:20px">🔤 VOCA 단어 해설강의</b><small style="color:#fff">' + L.length + '회 해설강의 · 단어 누르면 성우 음성 전자책 · 평생 무료</small></span><span style="font-size:22px;color:#fff">›</span></button>';
}
function vocNav(p) { if (S.vocEx) vocView(p); else go("#/voca" + (p ? "/" + p : "")); }
function vocTop(t, back) {
  if (!S.vocEx && back === "__ex") return topbar(t);
  return '<div class="top"><button class="back" data-vocgo="' + esc(back) + '">‹ 뒤로</button><div class="tt">' + esc(t) + "</div></div>";
}
function vocEb(n, t) {
  var old = document.getElementById("voc-eb"); if (old) old.remove();
  var src = "/study/voca-reader.html?v=202701012150&lesson=" + n;
  var d = document.createElement("div"); d.id = "voc-eb";
  d.style.cssText = "position:fixed;inset:0;z-index:9999;background:#fff;display:flex;flex-direction:column";
  d.innerHTML = '<div class="voc-head" style="display:flex;align-items:center;gap:8px;padding:10px 12px;background:#14264a;color:#fff;font-weight:800;font-size:15px"><span style="flex:1;min-width:0;word-break:keep-all">' + esc(t) + '</span><a href="' + esc(src) + '" target="_blank" rel="noopener" style="color:#fff;font-size:13px;text-decoration:underline"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 4h7v7m0-7L10 14M9 5H4v15h15v-5"/></svg>새 창</a><button id="voc-eb-x" style="border:0;background:#fff;color:#1D4E89;border-radius:10px;padding:7px 12px;font-weight:900">✕ 닫기</button></div><iframe title="VOCA 교재" src="' + esc(src) + '" style="flex:1;width:100%;border:0" allow="autoplay"></iframe>';
  (document.querySelector(".mkst") || document.body).appendChild(d);
  if (window.MKST_VOCA30_ON && vocL().some(function(x){return +x.n===+n;})) {
    var folder=ebvFolder();
    folder.offer("VOCA "+n+"회",t.replace(/( 교재)? 전자책$/,"")+" 해설강의",vocBase()+"v/"+n+".mp4");
    folder.mount(d.querySelector("iframe"));
  }
  d.querySelector("#voc-eb-x").onclick = function () { d.remove(); };
}
function vocView(p) {
  stopPlay && stopPlay();
  var L = vocL(), a = String(p || "").split("/").filter(Boolean);
  if (a[0] === "t" && a[1]) { vtypView(+a[1]); return; }
  if (a[0] === "r") { if (a[1]) vrecView(+a[1]); else vrecList(); return; }
  S.vrL = 0;
  if (a[0] === "eb") {
    render(vocTop("📖 VOCA 교재 전자책", "__ex") +
      '<div class="card hero"><span class="kicker">MAKE TOEIC · VOCA 교재</span><h1>📖 VOCA 교재 전자책</h1><p>해설강의에서 설명한 내용을 회차별로 정리한 교재예요. PDF에서 밑줄 친 영어를 누르면 바로 발음을 들을 수 있어요. 성우 음성 · 단어에서 영어 버튼이나 노란 표시를 누르면 <b>토익 성우 목소리</b>로 들을 수 있어요. <b>가입한 학생은 평생 무료</b>예요.</p></div>' +
      '<a class="row" href="' + esc(vocBase() + "MAKE_TOEIC_VOCA_교재.pdf") + '" target="_blank" rel="noopener" style="border:1.5px dashed #172844;text-decoration:none;color:inherit"><span class="pill" style="background:#172844;color:#fff">PDF</span><span class="t"><b>📁 VOCA 교재 PDF 받기</b><small>1~30회 전체 · 인쇄용 2단</small></span>›</a>' +
      L.map(function (x) { return '<button class="row" data-voceb="' + x.n + '"><span class="pill" style="background:#1D4E89;color:#fff">' + x.n + '회</span><span class="t"><b>📖 ' + esc(x.t) + '</b><small>단어 ' + x.w + '개 · 누르면 성우 음성</small></span>›</button>'; }).join(""));
    if (!S.vocEx) bindCommon();
    app.querySelectorAll("[data-vocgo]").forEach(function (b) { b.onclick = function () { var g = b.dataset.vocgo; if (g === "__ex") { if (S.vocEx) { S.vocEx = 0; viewExpired(); } else go("#/"); return; } vocNav(g); }; });
    app.querySelectorAll("[data-voceb]").forEach(function (b) { b.onclick = function () { var y = vocL().filter(function (z) { return z.n === +b.dataset.voceb; })[0]; if (y) vocEb(y.n, "VOCA " + y.n + "회 · " + y.t + " 교재 전자책"); }; });
    window.scrollTo(0, 0); return;
  }
  if (!a.length) {
    var MON = !!window.MKST_VOCA30_ON;
    render(vocTop("🔤 VOCA 단어 해설강의", "__ex") +
      '<div class="card hero"><span class="kicker">MAKE TOEIC · VOCA</span><h1>🔤 VOCA 단어 해설강의</h1><p>토익 기출 단어를 주제별 ' + L.length + '회로 정리했어요. ' + (MON ? '회차를 눌러 해설강의를 보고, <b>전자책</b>에서 단어·예문을 누르면 토익 성우 목소리로 다시 들을 수 있어요. ' : '') + '<b>⌨️ 단어 타자 숙제</b>는 떨어지는 단어를 바닥에 닿기 전에 쳐서 없애는 게임이에요. 회차 단어를 다 없애면 숙제 완료! <b>🎤 따라 읽기</b>는 성우 발음을 한 번 듣고 3번 따라 읽는 녹음 숙제예요. <b>가입한 학생은 평생 무료</b>예요.</p></div>' +
      (MON ? '<button class="row" data-vocgo="eb" style="background:#EEF4FB;border:2px solid #1D4E89"><span class="pill" style="background:#1D4E89;color:#fff">교재</span><span class="t"><b>📖 VOCA 교재 전자책 · PDF</b><small>강의 설명 그대로 정리 · 영어 누르면 성우 음성</small></span>›</button>' : '<div class="card" style="border:2px dashed #1D4E89;font-weight:700;color:#1D4E89">🎬 해설강의 영상 · 전자책은 곧 열려요. 지금은 단어 타자 숙제를 먼저 할 수 있어요.</div>') +
      L.map(function (x) { var d = vtypDone(x.n); return '<div class="row voc-row" style="cursor:default;gap:8px;flex-wrap:wrap"><span class="pill" style="background:#1D4E89;color:#fff">' + x.n + '회</span><span class="t"><b>' + esc(x.t) + '</b><small>단어 ' + x.w + '개' + (MON ? ' · 해설강의 ' + vocMin(x.d) : '') + (d ? ' · <b style="color:#1F7A4D">✔ 숙제 완료' + (d > 1 ? ' ★실력' : '') + '</b>' : '') + '<span data-vrn="' + x.n + '"></span></small></span><span style="display:flex;gap:6px;flex:1 0 100%">' + (MON ? '<button class="btn sm ghost" data-vocgo="' + x.n + '" style="flex:1;margin:0;padding:8px 2px;font-size:13px;white-space:nowrap">▶ 강의</button><button class="btn sm ghost" data-voceb="' + x.n + '" style="flex:1;margin:0;padding:8px 2px;font-size:13px;white-space:nowrap">📖 책</button>' : '') + '<button class="btn sm" data-vocgo="t/' + x.n + '" style="flex:1;margin:0;padding:8px 2px;font-size:13px;white-space:nowrap;background:' + (d ? '#1F7A4D' : '#F26B1D') + '">⌨️ 타자</button><button class="btn sm" data-vocgo="r/' + x.n + '" style="flex:1.35;margin:0;padding:8px 2px;font-size:13px;white-space:nowrap;background:#1D4E89">🎤 따라 읽기</button></span></div>'; }).join(""));
    vrecCounts();
  } else {
    var i = -1; L.forEach(function (x, j) { if (x.n === +a[0]) i = j; });
    var x = L[i];
    if (!x) { render(vocTop("VOCA", "__list") + '<div class="empty">강의를 찾지 못했어요.</div>'); }
    else {
      render(vocTop("VOCA " + x.n + "회 · " + x.t, "__list") +
        '<div style="position:sticky;top:0;z-index:5;border-radius:14px;overflow:hidden;background:#000;margin-bottom:8px"><video id="voc-v" src="' + esc(vocBase() + "v/" + x.n + ".mp4") + '" controls playsinline preload="metadata" style="display:block;width:100%;aspect-ratio:16/9;background:#000"></video></div>' +
        '<div class="card" style="margin-bottom:8px"><b style="font-size:17px;color:#172844">VOCA ' + x.n + '회 · ' + esc(x.t) + '</b><small style="display:block;color:#33404F;font-weight:600;margin-top:2px">단어 ' + x.w + '개 · 해설강의 ' + vocMin(x.d) + '</small>' +
        '<button class="btn" data-voceb="' + x.n + '" style="display:block;width:100%;margin-top:10px;background:#1D4E89">📖 ' + x.n + '회 전자책 열기 · 단어 누르면 성우 음성</button>' +
        '<button class="btn" data-vocgo="t/' + x.n + '" style="display:block;width:100%;margin-top:8px;background:#F26B1D">⌨️ ' + x.n + '회 단어 타자 숙제' + (vtypDone(x.n) ? ' · ✔ 완료' : '') + '</button>' +
        '<button class="btn" data-vocgo="r/' + x.n + '" style="display:block;width:100%;margin-top:8px;background:#172844">🎤 ' + x.n + '회 따라 읽기 녹음 숙제</button>' +
        '<div style="display:flex;gap:8px;margin-top:8px">' + (i > 0 ? '<button class="btn ghost sm" data-vocgo="' + L[i - 1].n + '" style="flex:1">◀ ' + L[i - 1].n + '회</button>' : "") + (i < L.length - 1 ? '<button class="btn sm" data-vocgo="' + L[i + 1].n + '" style="flex:1">' + L[i + 1].n + '회 ▶</button>' : "") + "</div></div>" +
        L.map(function (y) { return '<button class="row" data-vocgo="' + y.n + '"' + (y.n === x.n ? ' style="border-color:#1D4E89;background:#EEF4FB"' : "") + '><span class="pill" style="background:' + (y.n === x.n ? "#F26B1D" : "#1D4E89") + ';color:#fff">' + y.n + '회</span><span class="t"><b>' + esc(y.t) + "</b></span>" + (y.n === x.n ? "♪" : "▶") + "</button>"; }).join(""));
    }
  }
  if (!S.vocEx) bindCommon();
  app.querySelectorAll("[data-vocgo]").forEach(function (b) { b.onclick = function () { var g = b.dataset.vocgo; if (g === "__list") g = ""; if (g === "__ex") { if (S.vocEx) { S.vocEx = 0; viewExpired(); } else go("#/"); return; } vocNav(g); window.scrollTo(0, 0); }; });
  app.querySelectorAll("[data-voceb]").forEach(function (b) { b.onclick = function () { var y = vocL().filter(function (z) { return z.n === +b.dataset.voceb; })[0]; if (y) vocEb(y.n, "VOCA " + y.n + "회 · " + y.t + " 전자책"); }; });
  window.scrollTo(0, 0);
}

function vtypW(n) { return ((window.MKST_VTYP || {})[n]) || []; }
function vtypDone(n) { var P = S.prog || {}, best = 0; Object.keys(P).forEach(function (k) { if (k.indexOf("vtyp:" + n + ":") === 0 && P[k] && P[k][1]) { var v = +P[k][0] || 0; best = Math.max(best, v % 10 === 1 ? 2 : 1); } }); return best; }
function vtypNorm(t) { return String(t || "").toLowerCase().replace(/[’']/g, "'").replace(/\s+/g, " ").trim(); }
function vtypView(n) {
  var x = vocL().filter(function (y) { return y.n === n; })[0], W = vtypW(n);
  if (!x || !W.length) { render(vocTop("단어 타자", "__list") + '<div class="empty">단어를 찾지 못했어요.</div>'); return vtypBind(); }
  var mode = ls("vtypmode") || "easy", d = vtypDone(n);
  render(vocTop("⌨️ VOCA " + n + "회 단어 타자", "__list") +
    '<div class="card hero" style="padding:16px 18px"><span class="kicker">VOCA ' + n + '회 · ' + esc(x.t) + ' · 숙제</span><h1 style="font-size:22px">⌨️ 떨어지는 단어 치기</h1><p>위에서 떨어지는 단어를 <b>바닥에 닿기 전에</b> 영어로 쳐서 없애세요. 맞게 치면 저절로 사라져요. 놓치면 ♥가 하나 줄고, 그 단어는 다시 떨어져요. <b>' + W.length + '개를 다 없애면 숙제 완료!</b>' + (d ? '<br><b style="color:#1F7A4D">✔ 이미 완료한 숙제예요' + (d > 1 ? ' (★실력 모드)' : '') + '. 또 해도 돼요.</b>' : '') + '</p></div>' +
    '<div class="card" style="padding:12px"><b style="color:#172844">모드</b><div style="display:flex;gap:8px;margin-top:8px">' +
    '<button class="btn sm' + (mode === "easy" ? '' : ' ghost') + '" data-vtm="easy" style="flex:1">연습 · 단어+뜻 보기</button><button class="btn sm' + (mode === "hard" ? '' : ' ghost') + '" data-vtm="hard" style="flex:1">★ 실력 · 뜻만 보고 치기</button></div>' +
    '<button class="btn" id="vt-go" style="display:block;width:100%;margin-top:12px;background:#F26B1D;font-size:18px;padding:14px">▶ 시작하기</button></div>' +
    '<div class="card" style="padding:12px"><b style="color:#172844">이번 회차 단어 ' + W.length + '개</b><div style="display:grid;grid-template-columns:1fr 1fr;gap:2px 10px;margin-top:6px;font-size:14px">' + W.map(function (w) { return '<div style="display:grid;grid-template-columns:auto 1fr;gap:6px;border-bottom:1px dotted #C9D3E6;padding:3px 0"><b>' + esc(w[0]) + '</b><span style="text-align:right">' + esc(w[1]) + '</span></div>'; }).join("") + '</div></div>');
  vtypBind();
  app.querySelectorAll("[data-vtm]").forEach(function (b) { b.onclick = function () { ls("vtypmode", b.dataset.vtm); vtypView(n); }; });
  document.getElementById("vt-go").onclick = function () { vtypPlay(n, mode); };
}
function vtypBind() {
  if (!S.vocEx) bindCommon();
  app.querySelectorAll("[data-vocgo]").forEach(function (b) { b.onclick = function () { var g = b.dataset.vocgo; if (g === "__list") g = ""; if (g === "__ex") { if (S.vocEx) { S.vocEx = 0; viewExpired(); } else go("#/"); return; } vocNav(g); window.scrollTo(0, 0); }; });
}
function vtypPlay(n, mode) {
  var W = vtypW(n).slice(), x = vocL().filter(function (y) { return y.n === n; })[0], hard = mode === "hard";
  for (var i = W.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = W[i]; W[i] = W[j]; W[j] = t; }
  render('<div class="top"><button class="back" data-vocgo="t/' + n + '">‹ 그만하기</button><div class="tt">⌨️ VOCA ' + n + '회 · ' + (hard ? "★실력" : "연습") + '</div></div>' +
    '<div style="display:flex;justify-content:space-between;align-items:center;font-weight:800;color:#172844;margin:4px 2px 6px;font-size:15px"><span id="vt-left">남은 단어 ' + W.length + '</span><span id="vt-sc">점수 0</span><span id="vt-hp" style="color:#E0322B">♥♥♥♥♥</span></div>' +
    '<div id="vt-f" style="position:relative;height:56vh;min-height:300px;border-radius:14px;overflow:hidden;background:linear-gradient(180deg,#EAF2FC,#FFFFFF 70%,#FFE9DC);border:2px solid #1D4E89"><div style="position:absolute;left:0;right:0;bottom:0;height:6px;background:#F26B1D"></div><div id="vt-msg" style="position:absolute;left:0;right:0;top:40%;text-align:center;font-weight:900;font-size:20px;color:#1D4E89;pointer-events:none"></div></div>' +
    '<div style="display:flex;gap:8px;margin-top:8px"><input id="vt-in" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="여기에 영어로 치세요" style="flex:1;font-size:20px;padding:12px 14px;border-radius:12px;border:2px solid #1D4E89;font-weight:800"><button class="btn" id="vt-ok" style="flex:none;background:#1D4E89">입력</button></div>' +
    '<p style="font-size:13px;color:#33404F;font-weight:700;margin:6px 2px">맞게 치면 바로 사라져요 · 띄어쓰기도 맞게 · 대소문자는 상관없어요</p>');
  vtypBind();
  var F = document.getElementById("vt-f"), IN = document.getElementById("vt-in"), MSG = document.getElementById("vt-msg");
  var VT_MAX = 2;
  var Q = W.slice(), live = [], hp = 5, sc = 0, done = 0, miss = 0, total = W.length, t0 = Date.now(), last = 0, nextAt = 600, alive = true, prev = 0;
  function upd() { document.getElementById("vt-left").textContent = "남은 단어 " + (total - done); document.getElementById("vt-sc").textContent = "점수 " + sc; document.getElementById("vt-hp").textContent = "♥♥♥♥♥".slice(0, hp) + "♡♡♡♡♡".slice(0, 5 - hp); }
  function flash(t, c) { MSG.innerHTML = t; MSG.style.color = c || "#1D4E89"; clearTimeout(flash.t); flash.t = setTimeout(function () { MSG.innerHTML = ""; }, 1100); }
  function spawn() {
    if (!Q.length) return; var w = Q.shift(), el = document.createElement("div");
    el.style.cssText = "position:absolute;top:0;padding:6px 10px;border-radius:10px;background:#fff;border:2px solid #1D4E89;box-shadow:0 2px 6px rgba(0,0,0,.12);text-align:center;white-space:nowrap;max-width:78%";
    el.innerHTML = (hard ? "" : '<b style="display:block;font-size:18px;color:#172844">' + esc(w[0]) + "</b>") + '<span style="font-size:' + (hard ? 17 : 13) + 'px;font-weight:800;color:' + (hard ? "#172844" : "#1D4E89") + '">' + esc(w[1]) + "</span>";
    F.appendChild(el); var fw = F.clientWidth, ew = el.offsetWidth;
    el.style.left = Math.max(4, Math.random() * (fw - ew - 8)) + "px";
    live.push({ w: w, el: el, y: -el.offsetHeight });
  }
  function speed() { var p = done / total; return F.clientHeight / ((hard ? 14 : 13) - p * 3); }
  function gap() { var p = done / total; return (hard ? 4200 : 3800) - p * 1000; }
  function hit(v) {
    v = vtypNorm(v); if (!v) return false;
    var k = -1, by = -1; live.forEach(function (o, i) { if (vtypNorm(o.w[0]) === v && o.y > by) { by = o.y; k = i; } });
    if (k < 0) return false;
    var o = live.splice(k, 1)[0]; o.el.style.transition = "transform .25s, opacity .25s"; o.el.style.transform = "scale(1.3)"; o.el.style.opacity = "0"; o.el.style.background = "#DFF5E3";
    setTimeout(function () { o.el.remove(); }, 260);
    done++; sc += 10 + o.w[0].length + Math.round((1 - o.y / F.clientHeight) * 10); upd();
    if (!live.length && Q.length) nextAt = Math.min(nextAt, 700);
    return true;
  }
  IN.addEventListener("input", function () { if (hit(IN.value)) IN.value = ""; });
  function enter() { if (!IN.value.trim()) return; if (hit(IN.value)) { IN.value = ""; return; } IN.style.borderColor = "#E0322B"; setTimeout(function () { IN.style.borderColor = "#1D4E89"; }, 350); }
  IN.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); enter(); } });
  document.getElementById("vt-ok").onclick = function () { enter(); IN.focus(); };
  function end(ok) {
    alive = false; var sec = Math.round((Date.now() - t0) / 1000), acc = Math.round(total / (total + miss) * 100);
    if (ok) {
      var d0 = new Date(), key = "vtyp:" + n + ":" + d0.getFullYear() + String(d0.getMonth() + 1).padStart(2, "0") + String(d0.getDate()).padStart(2, "0"), val = sc * 10 + (hard ? 1 : 0), P = S.prog = S.prog || {};
      if (!P[key] || (+P[key][0] || 0) < val) { P[key] = [val, true, 1]; if (S.token) api("save_progress", { p_token: S.token, p_item: key, p_chosen: val, p_correct: true }).catch(function () { }); }
    }
    F.insertAdjacentHTML("beforeend", '<div style="position:absolute;inset:0;background:rgba(255,255,255,.94);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:16px">' +
      (ok ? '<div style="font-size:44px">🎉</div><b style="font-size:24px;color:#1F7A4D">숙제 완료!</b><p style="font-weight:800;color:#172844;margin:8px 0">' + n + '회 단어 ' + total + '개 모두 성공' + (hard ? ' · ★실력 모드' : '') + '</p>'
          : '<div style="font-size:44px">💦</div><b style="font-size:24px;color:#E0322B">♥가 다 떨어졌어요</b><p style="font-weight:800;color:#172844;margin:8px 0">' + done + ' / ' + total + '개 성공 · 다시 도전해 보세요</p>') +
      '<p style="font-weight:700;color:#172844">점수 <b>' + sc + '</b> · 걸린 시간 ' + Math.floor(sec / 60) + '분 ' + (sec % 60) + '초 · 놓친 단어 ' + miss + '번' + (ok ? ' · 정확도 ' + acc + '%' : '') + '</p>' +
      '<div style="display:flex;gap:8px;margin-top:10px"><button class="btn" data-vtagain="1" style="background:#F26B1D">↻ 다시 하기</button><button class="btn ghost" data-vocgo="">회차 목록</button></div></div>');
    vtypBind(); F.querySelector("[data-vtagain]").onclick = function () { vtypPlay(n, mode); };
    try { IN.blur(); } catch (e) { }
  }
  function frame(ts) {
    if (!alive) return;
    if (!document.body.contains(F)) { alive = false; return; }
    if (!prev) prev = ts; var dt = Math.min(0.05, (ts - prev) / 1000); prev = ts; last += dt * 1000;
    if (last >= nextAt && Q.length && live.length < VT_MAX) { spawn(); last = 0; nextAt = gap(); }
    var H = F.clientHeight - 6, v = speed();
    for (var i = live.length - 1; i >= 0; i--) {
      var o = live[i]; o.y += v * dt; o.el.style.transform = "translateY(" + o.y + "px)";
      if (o.y + o.el.offsetHeight >= H) {
        live.splice(i, 1); o.el.remove(); hp--; miss++; Q.push(o.w); upd();
        flash('놓쳤어요 · 정답 <span style="color:#172844">' + esc(o.w[0]) + "</span>", "#E0322B");
        if (hp <= 0) { end(false); return; }
      }
    }
    if (!live.length && !Q.length) { end(true); return; }
    requestAnimationFrame(frame);
  }
  upd(); flash("준비… 시작!"); setTimeout(function () { IN.focus(); }, 50); requestAnimationFrame(frame);
}
function vocEbRow() { if (!window.MKST_VOCA30_ON || !vocL().length) return ""; return '<button class="row" data-vocebk="1"><span class="pill" style="background:#1D4E89;color:#fff">VOCA</span><span class="t"><b>📖 VOCA 교재</b><small>VOCA 1~30회 · 영어 누르면 성우 음성 · 평생 무료</small></span>›</button>'; }
function vocExBind() {
  app.querySelectorAll("[data-vocex]").forEach(function (b) { b.onclick = function () { S.vocEx = 1; vocView(""); }; });
}
function viewLectures(id) {
*/});
var EXB = '<button class="row" data-vocex="1" style="padding:20px 18px;background:linear-gradient(125deg,#1D4E89,#3B82C4);color:#fff;border:0;margin-bottom:12px"><span class="pill" style="background:#fff;color:#1D4E89">VOCA</span><span class="t"><b style="color:#fff;font-size:19px">🔤 VOCA 단어 해설강의 · 평생 무료</b><small style="color:#fff">이용 기간과 상관없이 계속 볼 수 있어요</small></span><span style="font-size:22px;color:#fff">›</span></button>';
window.MKST_PATCHES = (window.MKST_PATCHES || []).concat([
// VOCA 교재는 무료강의 폴더로 옮김 (2026-12-20)
["function viewLectures(id) {\n", FN + "\n"],
['  if (h[0] === "rcb") return rcbView(', '  if (h[0] === "voca") return vocView(h.slice(1).join("/"));\n  if (h[0] === "rcb") return rcbView('],
// 첫 화면 순서: Season 바꾸기 → 기초 RC 입문 교재 전자책 → VOCA → 교재 전자책
['    ${rcbEbBox()}${allowedSeries().length ? serBar() : ""}${ebFreePdf()}${ebRoomBox()}', '    ${allowedSeries().length ? serBar() : ""}${rcbEbBox()}${vocaBox()}${ebFreePdf()}${ebRoomBox()}'],
// 기간 끝남 결제 화면: RC 기초강의 아래 VOCA (평생 무료)
["  S.rcbEx = 0; rcbExBind();\n", "  S.rcbEx = 0; rcbExBind(); S.vocEx = 0; vocExBind();\n"],
["    '<button class=\"row\" data-rcbex=\"1\"", "    '" + EXB.replace(/'/g, "\\'") + "' +\n    '<button class=\"row\" data-rcbex=\"1\""]
]);
// 첫 화면 버튼 (data-vocgo="")은 bindCommon이 모르니 여기서 연결
document.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest('.mkst [data-vocebk]'); if (!b) return; e.preventDefault(); e.stopPropagation(); if (typeof go === "function") go("#/voca/eb"); else location.hash = "#/voca/eb"; }, true);
document.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest('.mkst [data-vocgo=""]'); if (!b) return; e.preventDefault(); if (typeof go === "function") go("#/voca"); else location.hash = "#/voca"; }, true);
})();
