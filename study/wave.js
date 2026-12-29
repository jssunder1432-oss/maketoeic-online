/* LC 문제 풀기: 듣기 음원 음파 보기 + 구간 골라 듣기 (2026-11-06)
   - 음성 듣기 줄(.audio) 빈 공간 아래에 음파를 그린다
   - 실전 모드(자동 넘김) · 실전 모의고사 회차 전체 풀기도 남은 시간 아래에 음파를 그린다
   - [구간 설정] 버튼(누르면 소리 멈춤) → 시작점 탭(재생 안 함) → 끝점 탭 → 그 구간 반복 재생 (2026-12-19)
   - 구간 설정 중이 아닐 때 음파를 짧게 누르면 그 위치부터 재생, A·B 막대는 끌어서 조절 */
window.MKST_PATCHES = (window.MKST_PATCHES || []).concat([
  ["var PL = { audio: null, run: 0, playing: false };", "var PL = { audio: null, run: 0, playing: false }; window.MKST_PL = PL;"]
]);
(function () {
if (window.MKST_WAVE) return; window.MKST_WAVE = 1;
var PK = {}, SEL = {}, AC = null, H = 76;
var css = ".mkw.eb .r button:disabled{display:none}.mkw.eb:not(.pk):not(.hs) .r:nth-of-type(1){display:none}.mkw .ppc{display:inline-flex;align-items:center;gap:6px;margin-right:4px}.mkw .ppc button{display:inline-flex;align-items:center;justify-content:center;gap:3px;height:40px!important;padding:0 11px!important}.mkw .ppc button.pp{width:56px;height:44px!important;padding:0!important;background:#1D3A6B;border-color:#1D3A6B;color:#fff}" +
  ".mkw{flex:0 0 100%;width:100%;margin-top:10px}.mkw.tm{margin:0 0 12px;background:#fff;border-radius:14px;padding:12px;box-sizing:border-box}.mkw canvas{display:block;width:100%;height:" + H + "px;border-radius:10px;background:#F1F4F9;touch-action:none;cursor:crosshair}" +
  ".mkw .r{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:8px}.mkw .r b{font-size:13px;color:#172844}.mkw .r small{font-size:12px;color:#5B6573}" +
  ".mkw button{font:700 13px inherit;border:1px solid #D5DBE5;background:#fff;color:#172844;border-radius:999px;padding:6px 12px;cursor:pointer}.mkw button.on{background:#FF581F;border-color:#FF581F;color:#fff}.mkw button.rp{background:#FF581F;border-color:#FF581F;color:#fff;font-size:14px;padding:8px 16px}.mkw button.rp.on{background:#172844;border-color:#172844}.mkw button:disabled{opacity:.4}.mkw button.sb{background:#fff;border:2px solid #FF581F;color:#FF581F;font-size:14px;padding:7px 14px}.mkw button.sb.on{background:#FFF1EA;animation:mkwbl 1s infinite}@keyframes mkwbl{50%{border-color:#FFB89C}}.mkw.pk canvas{outline:2px dashed #FF581F;outline-offset:-2px}";
var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

function peaks(src) {
  if (PK[src]) return PK[src];
  PK[src] = fetch(src, { mode: "cors" }).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function (buf) {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    return new Promise(function (ok, no) { AC.decodeAudioData(buf, ok, no); });
  }).then(function (ab) {
    var d = ab.getChannelData(0), N = 700, HN = Math.max(700, Math.min(9000, Math.round(ab.duration * 14))), step = Math.max(1, Math.floor(d.length / N)), P = [], mx = 0;
    for (var i = 0; i < N; i++) { var m = 0, s = i * step, e = Math.min(d.length, s + step); for (var j = s; j < e; j += 4) { var v = Math.abs(d[j]); if (v > m) m = v; } P.push(m); if (m > mx) mx = m; }
    var HP = [], hs = d.length / HN; for (var k = 0; k < HN; k++) { var hm = 0, e2 = Math.min(d.length, Math.floor((k + 1) * hs)); for (var q = Math.floor(k * hs); q < e2; q += 4) { var u = Math.abs(d[q]); if (u > hm) hm = u; } HP.push(mx ? hm / mx : 0); }
    return { p: P.map(function (v) { return mx ? v / mx : 0; }), h: HP, dur: ab.duration };
  });
  PK[src].catch(function () { delete PK[src]; });
  return PK[src];
}
function fmt(t) { return (Math.round(t * 10) / 10).toFixed(1) + "초"; }

// host 안에 음파를 붙인다. getA() = 지금 재생에 쓰는 audio, plBtn() = 그 화면의 재생 버튼(없으면 null)
function build(host, getA, plBtn, cls) {
  var w = document.createElement("div"); w.className = "mkw" + (cls ? " " + cls : "");
  w.innerHTML = '<canvas></canvas><div class="r"><b class="lab">구간 설정을 누르고 시작점·끝점을 차례로 누르세요</b><small class="tip">짧게 누르면 그 위치부터 재생</small></div>' +
    '<div class="r"><button class="sb">✂ 구간 설정</button><button class="lp rp" disabled>▶ 이 구간 반복 듣기</button><button class="pr" disabled>한 번만 듣기</button><button class="cl" disabled>✕ 선택 해제</button></div>';
  if (cls === "eb") {   // 전자책: 재생·일시정지, 5초 앞뒤 (2026-12-27)
    var pc = document.createElement("span"); pc.className = "ppc";
    pc.innerHTML = '<button type="button" class="b5" aria-label="5초 뒤로"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11a8 8 0 1 1 2 6.500M4 5v6h6"/></svg>5초</button><button type="button" class="pp" aria-label="재생"></button><button type="button" class="f5" aria-label="5초 앞으로">5초<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 1 0-2 6.500M20 5v6h-6"/></svg></button>';
    var r2 = w.querySelectorAll(".r")[1]; r2.insertBefore(pc, r2.firstChild);
  }
  host.appendChild(w);
  var cv = w.querySelector("canvas"), g = cv.getContext("2d"), lab = w.querySelector(".lab"), tip = w.querySelector(".tip");
  var bPr = w.querySelector(".pr"), bLp = w.querySelector(".lp"), bCl = w.querySelector(".cl"), bSb = w.querySelector(".sb");
  var src = "", S = { a: null, b: null, loop: false }, data = null, drag = null, range = false, wait = 0, pick = 0, pa = null; // pick: 0 꺼짐, 1 시작점 기다림, 2 끝점 기다림
  function au() { return getA(); }
  function dur() { var x = au(); return data ? data.dur : (x && x.duration) || 0; }
  // 전자책 PART 2처럼 질문·정답이 다른 파일이면 두 음파를 이어 붙여 한 번에 보여 줌 (window.MKST_EBPAIR) (2026-12-21)
  function abs(u) { try { return new URL(u, location.href).href; } catch (e) { return u; } }
  function combo() {
    if (cls !== "eb") return null; var p = window.MKST_EBPAIR, g1 = window.MKST_EBSEG, x = au(); if (!x || !x.src) return null;
    if (p && (abs(p[0][0]) === x.src || abs(p[1][0]) === x.src) && (!g1 || [p[0], p[1]].some(function (q) { return abs(q[0]) === abs(g1[0]) && (+q[1] || 0) === g1[1]; }))) return p;
    return g1 && g1[2] && abs(g1[0]) === x.src ? [g1] : null;   // 한 구간만 트는 음원: 그 구간만
  }
  function part(sr, ct) { if (!data || !data.parts) return null; if (data.rev) return data.parts[(window.MKST_EBSEG || [])[5] ? 1 : 0]; var m = data.parts.filter(function (q) { return q.src === sr; }); if (m.length > 1 && ct != null) { for (var i = m.length - 1; i >= 0; i--) if (ct >= m[i].st - 0.05) return m[i]; } return m[0] || null; }
  function now() {
    var x = au(); if (!x) return 0;
    if (data && data.parts) { var q = part(x.src, x.currentTime); return q ? q.off + Math.max(0, Math.min(q.len, x.currentTime - q.st)) : 0; }
    return x.src === src ? x.currentTime : 0;
  }
  function seek(t, play) {
    var x = au(); if (!x) return;
    if (!(data && data.parts)) { try { x.currentTime = t; } catch (e) { } if (play) x.play().then(function () { setPl("❚❚"); }).catch(function () { }); return; }
    var P = data.parts, q = P[P.length - 1];
    for (var i = 0; i < P.length; i++) if (t < P[i].off + P[i].len) { q = P[i]; break; }
    if (data.rev && window.MKST_EBSEG) window.MKST_EBSEG[5] = q === P[1] ? 1 : 0;
    var at = q.st + Math.max(0, t - q.off);
    function go() { try { x.currentTime = at; } catch (e) { } if (play) x.play().then(function () { setPl("❚❚"); }).catch(function () { }); }
    if (x.src !== q.src) { x.pause(); x.dataset.src = q.raw; x.src = q.raw; x.preload = "auto"; x.addEventListener("loadedmetadata", function f() { x.removeEventListener("loadedmetadata", f); go(); }); x.load(); }
    else go();
  }
  var cont = false;
  // 재생이 자리 잡은 뒤에 음파용 파일을 받는다 (같은 파일을 동시에 받느라 첫 소리가 끊기지 않게)
  function calm(L) { if (L.every(function (u) { return PK[u]; })) return Promise.resolve(); return new Promise(function (ok) { var t0 = Date.now(); (function chk() { var x = au(); if (!x || Date.now() - t0 > 3500 || (x.readyState >= 4 && !x.paused && !x.muted && Date.now() - t0 > 700)) return ok(); setTimeout(chk, 150); })(); }); }
  function load() {
    var cb = combo();
    if (cb) {
      var key = "pair:" + cb.map(function (q) { return abs(q[0]) + "|" + q[1] + "|" + q[2]; }).join("|");
      if (key === src) return;
      src = key; w.dataset.src = key; data = null; pick = 0; pa = null; S = SEL[key] = SEL[key] || { a: null, b: null, loop: false }; range = false; ui();
      calm(cb.map(function (q) { return abs(q[0]); })).then(function () { return Promise.all(cb.map(function (q) { return peaks(abs(q[0])); })); }).then(function (R) {
        if (src !== key) return;
        var P = [], off = 0, parts = [], GAP = 0.6;
        R.forEach(function (r, i) {
          var st = +cb[i][1] || 0, en = +cb[i][2] || r.dur; if (en > r.dur) en = r.dur; var len = Math.max(0.1, en - st);
          var hp = r.h || r.p, n = hp.length, a = Math.floor(st / r.dur * n), b = Math.ceil(en / r.dur * n);
          parts.push({ src: abs(cb[i][0]), raw: cb[i][0], st: st, len: len, off: off });
          var sl = hp.slice(a, b); P = P.concat(sl);
          off += len;
          if (i === 0 && cb.length > 1) { var gn = Math.max(4, Math.round(GAP / len * (b - a))); for (var k = 0; k < gn; k++) P.push(0); off += GAP; }
        });
        if (P.length > 700) { var Z = [], k2 = P.length / 700; for (var z = 0; z < 700; z++) { var mz = 0; for (var y = Math.floor(z * k2); y < Math.floor((z + 1) * k2) || y === Math.floor(z * k2); y++) if (P[y] > mz) mz = P[y]; Z.push(mz); } P = Z; }
        var rv = cb.length === 1 && cb[0][3] > cb[0][1] && /^문제/.test(cb[0][4] || ""), mlen = 0;
        if (rv) {   // 지문 → 문제 순서로 바꿔 그림
          var ql = cb[0][3] - cb[0][1], tl = parts[0].len - ql, cut = Math.round(P.length * ql / parts[0].len), z0 = parts[0];
          P = P.slice(cut).concat(P.slice(0, cut)); mlen = tl;
          parts = [{ src: z0.src, raw: z0.raw, st: cb[0][3], len: tl, off: 0 }, { src: z0.src, raw: z0.raw, st: z0.st, len: ql, off: tl }];
        }
        data = { p: P, dur: off, parts: parts, one: cb.length === 1, rev: rv, mid: rv ? mlen : cb.length === 1 && cb[0][3] > cb[0][1] ? cb[0][3] - cb[0][1] : 0, nm: rv ? String(cb[0][4]).split("|").reverse() : String(cb[0][4] || "").split("|") }; draw();
      }).catch(function () { if (src === key) lab.textContent = "음파를 불러오지 못했어요 · 음성 듣기는 그대로 돼요"; });
      return;
    }
    var x = au(), s = x && x.src; if (!s || s === src) return;
    src = s; w.dataset.src = s; data = null; pick = 0; pa = null; S = SEL[s] = SEL[s] || { a: null, b: null, loop: false }; range = false; ui();
    peaks(s).then(function (r) { if (src === s) { data = r; draw(); } }).catch(function () { if (src === s) lab.textContent = "음파를 불러오지 못했어요 · 음성 듣기는 그대로 돼요"; });
  }
  function draw() {
    var dpr = window.devicePixelRatio || 1, W = cv.clientWidth || 300; if (cv.width !== W * dpr) { cv.width = W * dpr; cv.height = H * dpr; }
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    var D = dur(), x = au(), ct = now();
    if (S.a != null && D) { g.fillStyle = "rgba(255,88,31,.16)"; g.fillRect(S.a / D * W, 0, (S.b - S.a) / D * W, H); }
    if (data) {
      var P = data.p, n = P.length, bw = W / n;
      for (var i = 0; i < n; i++) {
        var t = (i + .5) / n * D, inS = S.a != null && t >= S.a && t <= S.b, played = ct && t <= ct;
        g.fillStyle = inS ? "#FF581F" : played ? "#3C5A86" : "#AAB6C8";
        var h = Math.max(1.5, P[i] * (H - 10)); g.fillRect(i * bw, (H - h) / 2, Math.max(1, bw - .4), h);
      }
    } else { g.fillStyle = "#5B6573"; g.font = "13px sans-serif"; g.fillText(src ? "음파 불러오는 중…" : "음성이 시작되면 음파가 보여요", 12, H / 2 + 4); }
    if (S.a != null && D) {
      g.fillStyle = "#FF581F"; g.font = "bold 11px sans-serif";
      [[S.a, "A"], [S.b, "B"]].forEach(function (m) { var X = m[0] / D * W; g.fillRect(X - 1, 0, 2.5, H); g.fillRect(X - 5, H / 2 - 9, 10, 18); g.fillText(m[1], m[1] === "A" ? X + 4 : X - 11, 12); });
    }
    if (pick === 2 && pa != null && D) { var XA = pa / D * W; g.fillStyle = "#FF581F"; g.fillRect(XA - 1, 0, 2.5, H); g.font = "bold 11px sans-serif"; g.fillText("A", XA + 4, 12); }
    if (data && data.mid && D) {
      var gm = data.mid / D * W; g.fillStyle = "#8FA0BA"; g.fillRect(gm - 0.5, 4, 1, H - 8); g.font = "bold 11px sans-serif"; g.fillStyle = "#172844"; g.fillText(data.nm[0] || "", 6, H - 6); g.fillStyle = "#1E8E5A"; g.fillText(data.nm[1] || "", gm + 4, H - 6);
    }
    if (data && data.parts && !data.one && D) {
      var q2 = data.parts[1], gx = (q2.off - 0.3) / D * W; g.fillStyle = "#D5DBE5"; g.fillRect(gx - 0.5, 4, 1, H - 8);
      g.font = "bold 11px sans-serif"; g.fillStyle = "#172844"; g.fillText("질문", 6, H - 6); g.fillStyle = "#1E8E5A"; g.fillText("정답", q2.off / D * W + 4, H - 6);
    }
    if (D && ct) { g.fillStyle = "#172844"; g.fillRect(ct / D * W - 1, 0, 2, H); }
  }
  function ui() {
    var has = S.a != null;
    if (cls === "tm") window.MKST_WHOLD = has;
    bPr.disabled = !has; bCl.disabled = !has; bLp.disabled = !has; bLp.className = "lp rp" + (S.loop ? " on" : ""); bLp.textContent = S.loop ? "■ 반복 멈추기" : "▶ 이 구간 반복 듣기";
    w.classList.toggle("pk", !!pick); w.classList.toggle("hs", has); bSb.className = "sb" + (pick ? " on" : "");
    bSb.textContent = pick === 1 ? "① 시작점 누르기 · 취소" : pick === 2 ? "② 끝점 누르기 · 취소" : has ? "✂ 구간 다시 설정" : "✂ 구간 설정";
    if (pick) { lab.textContent = pick === 1 ? "음파에서 시작점(A)을 누르세요" : "A " + fmt(pa) + " · 이제 끝점(B)을 누르세요"; tip.textContent = "끝점을 누르면 바로 반복 재생돼요"; }
    else {
      lab.textContent = has ? "A " + fmt(S.a) + " ~ B " + fmt(S.b) + " (" + fmt(S.b - S.a) + ")" : "구간 설정을 누르고 시작점·끝점을 차례로 누르세요";
      tip.textContent = has ? "A·B 막대를 끌어 구간 조절" : "음파를 누르면 그 위치부터 재생";
    }
    draw();
  }
  (function loop() {
    if (!document.contains(cv)) { if (cls === "tm") window.MKST_WHOLD = false; return; }
    load();
    var x = au();
    if (bPP && x) { var pg = !x.paused; if (bPP._on !== pg) { bPP._on = pg; bPP.innerHTML = pg ? '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M7 5h3.500v14H7zM13.500 5H17v14h-3.500z"/></svg>' : '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M8 5l11 7-11 7z"/></svg>'; bPP.setAttribute("aria-label", pg ? "일시정지" : "재생"); } }
    if (!range && x && data && data.parts && data.one && !data.rev && !x.paused && x.src === data.parts[0].src && x.currentTime >= data.parts[0].st + data.parts[0].len + 0.25) x.pause();   // 구간 끝에서 멈춤
    if (!range && x && data && data.rev && !x.paused && !x.seeking && !x.ontimeupdate) { var rq = part(); if (x.currentTime >= rq.st + rq.len - 0.03) { if (rq === data.parts[0]) seek(data.parts[1].off, true); else x.pause(); } }
    if (cont && !range && x && data && data.parts && !data.one && !x.paused) { var p0 = data.parts[0]; if (x.src === p0.src && x.currentTime >= p0.st + p0.len - 0.03) { cont = false; x.pause(); setTimeout(function () { seek(data.parts[1].off, true); }, 450); } }
    if (cont && !range && x && data && data.parts && !data.one && x.ended && x.src === data.parts[0].src) { cont = false; setTimeout(function () { seek(data.parts[1].off, true); }, 450); }
    if (range && x && S.a != null && !x.paused && data && data.parts && data.parts.length > 1 && S.b > data.parts[1].off && x.src === data.parts[0].src && !x.seeking && (!data.rev || part() === data.parts[0]) && x.currentTime >= data.parts[0].st + data.parts[0].len - 0.03) { x.pause(); clearTimeout(wait); wait = setTimeout(function () { if (range) seek(data.parts[1].off, true); }, 450); }
    if (range && x && S.a != null && !x.paused && now() >= S.b) {
      x.pause(); setPl("▶");
      if (S.loop) { clearTimeout(wait); wait = setTimeout(function () { if (range && S.loop && document.contains(cv)) { seek(S.a, true); } }, 400); }
      else { range = false; seek(S.a, false); }
    }
    draw();
    requestAnimationFrame(loop);
  })();
  function setPl(t) { var p = plBtn && plBtn(); if (p) p.textContent = t; }
  function playFrom(t, asRange) {
    var x = au(); if (!x) return; range = !!asRange; clearTimeout(wait); if (cls === "tm") window.MKST_WSYNC = 1;
    x.muted = false; if (cls === "eb") x.onseeked = null;
    if (cls === "eb" && !asRange && data && data.parts && data.one) { cont = false; seek(t, true); return; }   // 묶음 재생 순서는 그대로 두고 위치만 옮김
    if (cls === "eb") { x.ontimeupdate = null; x.onended = null; x.onseeked = null; }
    if (data && data.parts) { cont = !asRange && !data.one && t < data.parts[1].off; seek(t, true); return; }
    try { x.currentTime = t; } catch (e) { }
    x.play().then(function () { setPl("❚❚"); }).catch(function () { });
  }
  var bPP = w.querySelector(".pp");
  if (bPP) {
    bPP.onclick = function () {
      var x = au(); if (!x || !x.src) return; clearTimeout(wait); if (!x.paused) { x.pause(); return; }
      x.muted = false; if (S.a != null) { playFrom(now() > S.a && now() < S.b - 0.2 ? now() : S.a, true); return; }
      if (data && now() >= dur() - 0.3) { playFrom(0, false); return; } x.play().catch(function () { });
    };
    var jump = function (d) { var x = au(); if (!x || !dur()) return; var t = Math.max(0, Math.min(dur() - 0.2, now() + d)); if (S.a != null) t = Math.max(S.a, Math.min(S.b - 0.2, t)); if (x.paused) seek(t, false); else playFrom(t, S.a != null); };
    w.querySelector(".b5").onclick = function () { jump(-5); }; w.querySelector(".f5").onclick = function () { jump(5); };
  }
  function tAt(ev) { var r = cv.getBoundingClientRect(); return Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)) * dur(); }
  function edge(ev) {
    if (S.a == null || !dur()) return null; var r = cv.getBoundingClientRect(), px = ev.clientX - r.left, D = dur();
    var da = Math.abs(px - S.a / D * r.width), db = Math.abs(px - S.b / D * r.width);
    if (Math.min(da, db) > 16) return null; return da <= db ? "a" : "b";
  }
  cv.addEventListener("pointerdown", function (ev) { if (!dur()) return;
    if (pick) { drag = { x: ev.clientX, t: tAt(ev), pk: 1 }; ev.preventDefault(); return; } try { cv.setPointerCapture(ev.pointerId); } catch (e) { } drag = { x: ev.clientX, t: tAt(ev), e: edge(ev) }; ev.preventDefault(); });
  cv.addEventListener("pointermove", function (ev) {
    if (!drag || drag.pk || !drag.e || Math.abs(ev.clientX - drag.x) < 6) return; // 빈 곳 드래그로는 구간을 만들지 않음 (A·B 막대만 끌기)
    var t = tAt(ev);
    if (drag.e) { if (drag.e === "a") S.a = Math.min(t, S.b - 0.15); else S.b = Math.max(t, S.a + 0.15); }
    drag.moved = true; ui();
  });
  cv.addEventListener("pointerup", function () {
    if (!drag) return; var d = drag; drag = null;
    if (d.pk) {
      if (pick === 1) { pa = d.t; pick = 2; S.loop = false; ui(); return; } // 끝점 누르기 전까지는 재생하지 않음
      if (pick === 2) {
        var a = Math.min(pa, d.t), b = Math.max(pa, d.t); if (b - a < 0.15) b = Math.min(dur(), a + 0.15);
        S.a = a; S.b = b; S.loop = true; pick = 0; pa = null; ui(); playFrom(S.a, true); return;
      }
    }
    if (!d.moved) { if (d.e) return; S.a = S.b = null; S.loop = false; ui(); playFrom(d.t, false); return; }
    if (S.b - S.a < 0.15) S.b = Math.min(dur(), S.a + 0.15);
    ui(); playFrom(S.a, true);
  });
  cv.addEventListener("pointercancel", function () { drag = null; });
  bSb.onclick = function () {
    if (!dur()) return;
    if (pick) { pick = 0; pa = null; ui(); return; } // 취소
    var x = au(); S.loop = false; range = false; clearTimeout(wait); if (x && !x.paused) { x.pause(); setPl("▶"); }
    pick = 1; pa = null; ui();
  };
  bPr.onclick = function () { if (S.a != null) { S.loop = false; ui(); playFrom(S.a, true); } };
  bLp.onclick = function () {
    if (S.a == null) return; var x = au();
    if (S.loop) { S.loop = false; range = false; clearTimeout(wait); if (x) x.pause(); setPl("▶"); ui(); return; }
    S.loop = true; ui(); playFrom(S.a, true);
  };
  bCl.onclick = function () {
    // 선택 해제: 반복하던 자리에서 그대로 이어서 재생 (다음 문제로 넘어가지 않음)
    var x = au(), act = S.loop || range, pb = document.getElementById("lc-pause"), userPaused = pb && /계속/.test(pb.textContent || "");
    S.a = S.b = null; S.loop = false; range = false; pick = 0; pa = null; clearTimeout(wait); ui();
    if (cls === "tm") window.MKST_WSYNC = 1;
    if (act && x && x.paused && !userPaused && x.currentTime < (x.duration || 1e9) - 0.05) x.play().then(function () { setPl("❚❚"); }).catch(function () { });
  };
  var pl = plBtn && plBtn(); if (pl) pl.addEventListener("click", function () { range = false; clearTimeout(wait); }, true);
  ui();
  return w;
}

function scan() {
  // 1) 일반 문제 풀기 · 채점 후 보기: 음성 듣기 줄 아래 (RC '지문 읽어주기'는 제외)
  document.querySelectorAll(".mkst .audio").forEach(function (box) {
    if (!box.querySelector("audio") || box.querySelector(".mkw") || /지문 읽어주기/.test(box.textContent || "")) return;
    try { build(box, function () { return box.querySelector("audio"); }, function () { return box.querySelector(".play"); }); } catch (e) { }
  });
  // 2) 실전 모드 · 회차 전체 풀기: 남은 시간 아래
  var tm = document.getElementById("lc-time");
  if (tm && window.MKST_PL) {
    var row = tm.parentNode;
    if (!row.nextElementSibling || !row.nextElementSibling.classList.contains("mkw")) {
      var host = document.createElement("div"); row.parentNode.insertBefore(host, row.nextSibling);
      try { var w = build(host, function () { return window.MKST_PL.audio; }, null, "tm"); host.replaceWith(w); } catch (e) { host.remove(); }
    }
  }
}
// 3) 교재(전자책) 예문 음원: 화면 아래에 음파 (예문을 누르면 그 음원이 보여요)
// 사용자가 직접 재생할 때만 연다. 자동 반복, 정지, 구간 이동에는 개입하지 않는다.
document.addEventListener("click", function (e) {
  if (!e.target.closest) return;
  if (e.target.closest("#eb-ov .eb-w")) {
    // 단어 뜻만 열었을 때는 음파를 펼치지 않는다. 실제로 새 구간을 재생했는지 확인한다.
    var before = window.MKST_EBSEG;
    setTimeout(function () {
      var panel = document.getElementById("mkw-eb");
      if (panel && panel.revealWave && window.MKST_EBSEG && window.MKST_EBSEG !== before) panel.revealWave();
    }, 0);
    return;
  }
  var play = e.target.closest('#eb-tall, .mkst button[data-tk], #eb-xall, .mkst .eb-ft[data-k], .eb-pop button[data-p="1"]');
  if (!play || play.disabled || play.matches("[data-tk].on, .eb-ft.on")) return;
  var panel = document.getElementById("mkw-eb");
  if (panel && panel.revealWave) panel.revealWave();
}, true);
function ebScan() {
  var au = document.getElementById("eb-au"), root = au && au.closest(".mkst");
  var old = document.getElementById("mkw-eb");
  if (!au) { if (old) old.remove(); return; }
  if (old && old.dataset.for === "1" && document.contains(old)) return;
  var box = document.createElement("div"); box.id = "mkw-eb"; box.dataset.for = "1";
  box.style.cssText = "position:fixed;left:50%;transform:translateX(-50%);bottom:calc(8px + env(safe-area-inset-bottom));width:min(760px,calc(100% - 16px));z-index:60;background:#fff;border:1px solid #E7EAF0;border-radius:14px;box-shadow:0 6px 24px rgba(23,40,68,.18);padding:8px 10px;box-sizing:border-box;display:none";
  box.innerHTML = '<div class="mkw-hd" style="display:flex;align-items:center;gap:8px;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none"><span style="font-size:15px;color:#8A94A6;letter-spacing:-2px">⠿⠿</span><b style="font-size:13px;color:#172844;flex:1">🎧 예문 음파 <small style="font-weight:600;color:#5B6573">· 끌어서 옮기기</small></b><button class="mkw-mn" style="border:0;background:#EEF2F8;border-radius:8px;font-size:12px;font-weight:900;color:#172844;padding:4px 8px;cursor:pointer">접기</button><button class="mkw-x" style="border:0;background:none;font-size:16px;cursor:pointer">✕</button></div>';
  (root || document.body).appendChild(box);
  var w = build(box, function () { return document.getElementById("eb-au"); }, null, "eb"); w.style.marginTop = "4px";
  // 떠 있는 음파 창: 머리줄을 끌어서 자유롭게 옮기기 · 접기 (위치만 기억) (2026-12-21)
  (function () {
    var hd = box.querySelector(".mkw-hd"), mn = box.querySelector(".mkw-mn"), K = "mkst:mkwxy";
    function clamp(x, y) { var r = box.getBoundingClientRect(); return [Math.max(4, Math.min(innerWidth - r.width - 4, x)), Math.max(4, Math.min(innerHeight - r.height - 4, y))]; }
    function place(x, y) { var c = clamp(x, y); box.style.left = c[0] + "px"; box.style.top = c[1] + "px"; box.style.bottom = "auto"; box.style.transform = "none"; }
    // 접기는 현재 재생 중에만 유지한다. 이전 버전의 저장된 접힘 값은 무시한다.
    function setMin(m) {
      w.style.display = m ? "none" : "";
      mn.textContent = m ? "펼치기" : "접기";
      mn.setAttribute("aria-expanded", String(!m));
      if (!m && box.style.top && box.style.top !== "auto" && box.offsetWidth && getComputedStyle(box).position === "fixed") {
        var r = box.getBoundingClientRect();
        if (r.bottom > innerHeight) place(r.left, r.top);
      }
    }
    setMin(false);
    box.revealWave = function () {
      hid = "";
      if (w.style.display === "none") setMin(false);
    };
    mn.onclick = function (e) { e.stopPropagation(); setMin(w.style.display !== "none"); };
    var saved = null; try { saved = JSON.parse(localStorage.getItem(K) || "null"); } catch (_) {}
    if (saved) { var t0 = setInterval(function () { if (!document.contains(box)) return clearInterval(t0); if (box.style.display !== "none") { clearInterval(t0); place(saved[0], saved[1]); } }, 200); }
    var sx = 0, sy = 0, bx = 0, by = 0, on = false;
    hd.addEventListener("pointerdown", function (e) {
      if (e.target.closest("button")) return;
      var r = box.getBoundingClientRect(); on = true; sx = e.clientX; sy = e.clientY; bx = r.left; by = r.top;
      hd.setPointerCapture(e.pointerId); hd.style.cursor = "grabbing"; e.preventDefault();
    });
    hd.addEventListener("pointermove", function (e) { if (on) place(bx + e.clientX - sx, by + e.clientY - sy); });
    function end() { if (!on) return; on = false; hd.style.cursor = "grab"; var r = box.getBoundingClientRect(); try { localStorage.setItem(K, JSON.stringify([r.left, r.top])); } catch (_) {} }
    hd.addEventListener("pointerup", end); hd.addEventListener("pointercancel", end);
    hd.addEventListener("dblclick", function () { box.style.left = "50%"; box.style.top = "auto"; box.style.bottom = "calc(8px + env(safe-area-inset-bottom))"; box.style.transform = "translateX(-50%)"; try { localStorage.removeItem(K); } catch (_) {} });
    addEventListener("resize", function () { if (box.style.top && box.style.top !== "auto") { var r = box.getBoundingClientRect(); place(r.left, r.top); } });
  })();
  var hid = "", last = "";
  box.querySelector(".mkw-x").onclick = function () { hid = (document.getElementById("eb-au") || {}).src || ""; box.style.display = "none"; };
  (function vis() {
    if (!document.contains(box)) return;
    var a = document.getElementById("eb-au"), s = a && a.src;
    if (!a || !document.contains(a)) { box.remove(); document.querySelectorAll(".eb-camf,.eb-audf,.eb-inkf,.mk-fab").forEach(function (b) { b.style.bottom = ""; }); return; }
    box.style.display = s && s !== hid ? "" : "none";
    // 캡처·음원·필기 떠 있는 버튼이 음파에 가리지 않게: 음파가 보이면 버튼을 음파 위로 올림
    var up = box.style.display === "" && (!box.style.top || box.style.top === "auto") ? Math.ceil(box.getBoundingClientRect().height) + 20 : 0;
    document.querySelectorAll(".eb-camf,.eb-audf,.eb-inkf,.mk-fab").forEach(function (b) {
      var v = up ? "calc(" + up + "px + env(safe-area-inset-bottom))" : "";
      if (b.style.bottom !== v) { b.style.bottom = v; b.style.transition = "bottom .2s"; }
    });
    setTimeout(vis, 300);
  })();
}
var tmo = 0; new MutationObserver(function () { clearTimeout(tmo); tmo = setTimeout(function () { scan(); try { ebScan(); } catch (e) { } }, 60); }).observe(document.documentElement, { childList: true, subtree: true });
})();
