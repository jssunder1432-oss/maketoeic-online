/* 🎯 나의 맞춤 문제 (#/my) — 학생이 앱에서 푼 기록 전체를 유형별로 분석하고, 약한 유형 문제를 바로 출제 (2026-12-29)
   - 분석: S.prog(그 학생의 기록 전체: 모의고사·A급 과제·OT·교재·전자책·추가문제)를 pidx.json(전 문항 유형표)으로 분류
   - 약한 순서: 틀린 수 ÷ (푼 수 + 4) — 한두 문제만 풀고 틀린 유형이 맨 위로 오지 않게
   - 출제: PART 5 = 정기토익 기출(gx5) → 모자라거나 열람 권한이 없으면 같은 유형 교재 문제 / PART 6·7 = 기초 변형(gb)
           LC = 지금 Season 실전 모의고사 + PART 2 유형별 연습 (열려 있는 것만)
   - weakpick.js 뒤에 불러와야 한다 (wpIdx·wpLoadKeys·wpNum을 같이 쓰고, wpFromBank 부족분도 여기서 채움)
   - pidx.json은 문제를 새로 올리면 다시 만들어야 한다 (유형표에 없는 문항은 분석에서만 빠짐) */
(function () {
function T(f) { var s = f.toString(); return s.slice(s.indexOf("/*") + 2, s.lastIndexOf("*/")); }
var FN = T(function () {/*// 나의 맞춤 문제 — study/mypick.js
var MP_D = null, MP_N = 20;
function mpIdx() {
  if (MP_D) return Promise.resolve(MP_D);
  return fetch("/study/pidx.json?v=" + (window.MKST_BUILD || "")).then(function (r) { if (!r.ok) throw new Error("pidx"); return r.json(); }).then(function (d) { MP_D = d; return d; });
}
function mpType(D, k) { var i = k.lastIndexOf(":"), o = D.s[k.slice(0, i)], n = o && o[k.slice(i + 1)]; return n == null || /기타 의문문$/.test(D.t[n]) ? null : D.t[n]; }
function mpPart(t) { var m = /^PART (\d)/.exec(t); return m ? +m[1] : 5; }
function mpNm(t) { return t.replace(/^PART \d · /, ""); }
function mpAreas() { var a = []; if (planLC()) a.push("LC"); if (planRC()) a.push("RC"); return a.length ? a : ["RC"]; }
function mpAnalyze(D, area) {
  var by = {}, P = {}, n = 0, ok = 0;
  Object.keys(S.prog).forEach(function (k) {
    var t = mpType(D, k), p = S.prog[k]; if (!t || !p || p[0] == null || p[0] < 0) return;   // 답을 안 고르고 제출한 문제(-1)는 약점이 아니라 안 푼 문제
    var pt = mpPart(t); if ((pt < 5) !== (area === "LC")) return;
    var b = by[t] = by[t] || { t: t, p: pt, n: 0, ok: 0 }, q = P[pt] = P[pt] || { p: pt, n: 0, ok: 0 };
    b.n++; q.n++; n++; if (p[1]) { b.ok++; q.ok++; ok++; }
  });
  var L = Object.keys(by).map(function (t) { var b = by[t]; b.w = b.n - b.ok; b.sc = b.w / (b.n + 4); return b; });
  var weak = L.filter(function (b) { return b.n >= 3 && b.w > 0; }).sort(function (a, b) { return b.sc - a.sc || b.w - a.w; });
  return { n: n, ok: ok, by: by, weak: weak, parts: Object.keys(P).map(function (k) { return P[k]; }).sort(function (a, b) { return a.p - b.p; }) };
}
// 지금 열려 있는 섹션에서 유형별 문항 모으기 (LC 출제 · PART 5 부족분)
function mpPool(D, test) {
  var by = {}, own = typeof planSec === "function";
  S.catalog.sections.forEach(function (s) {
    if (!inSea(s) || !test(s) || own && !planSec(s)) return;
    var o = D.s[s.id]; if (!o) return;
    for (var k in o) { var t = D.t[o[k]]; if (!/기타 의문문$/.test(t)) (by[t] = by[t] || []).push(s.id + ":" + k); }
  });
  return by;
}
function mpLcPool(D) { var ok = lcMockOk(); return mpPool(D, function (s) { return s.area === "LC" && (ok || !lcMockSec(s)); }); }
function mpSt(k) { var p = S.prog[k]; return !p || p[0] == null || p[0] < 0 ? 0 : !p[1] ? 1 : 2; }
// 유형별 줄(q)에서 약한 정도(w)에 비례해 n개
function mpDraw(q, w, n) {
  var ts = shuffle(Object.keys(q)).sort(function (a, b) { return (w[b] || 1) - (w[a] || 1); }), got = {}, keys = [], tot = 0;
  ts.forEach(function (t) { got[t] = 0; tot += w[t] || 1; });
  while (keys.length < n) {
    var best = null, bv = 0;
    ts.forEach(function (t) { if (!q[t].length) return; var v = (w[t] || 1) / (got[t] + 1); if (v > bv) { bv = v; best = t; } });
    if (!best) break;
    got[best]++; keys.push(q[best].shift());
  }
  return keys;
}
function mpQueue(by, types, rank) {
  var q = {}, R = {};
  types.forEach(function (t) {
    q[t] = (by[t] || []).map(function (k) { var id = k.split(":")[0]; if (R[id] == null) R[id] = Math.random(); return { k: k, st: rank(k, id), r: R[id] + Math.random() * 0.15 }; })
      .sort(function (a, b) { return a.st - b.st || a.r - b.r; }).map(function (o) { return o.k; });
  });
  return q;
}
// PART 5: 기출이 모자라거나 열리지 않으면 같은 유형의 교재·유형별 연습 문제로 채움 (A급 과제는 숙제라 뺌)
function mpFill5(types, w, n, out) {
  if (out.length >= n) return Promise.resolve(out);
  return mpIdx().then(function (D) {
    var by = mpPool(D, function (s) { return s.area === "RC" && +s.part === 5 && s.group !== "A급 과제"; });
    return wpLoadKeys(mpDraw(mpQueue(by, types, mpSt), w, n - out.length), 5).then(function (m) { return out.concat(m); });
  }).catch(function () { return out; });
}
function mpPick(D, area, types, w, n) {
  if (area === "LC") {
    var seen = {}; Object.keys(S.prog).forEach(function (k) { seen[k.split(":")[0]] = 1; });
    // 틀린 문제 + 안 푼 문제를 섞어서(아직 안 연 회차는 적게) → 맞힌 문제
    var q = mpQueue(mpLcPool(D), types, function (k, id) { var s = mpSt(k); return s === 2 ? 3 : Math.random() < (s === 1 || seen[id] || /^lc-p2/.test(id) ? 0.5 : 0.25) ? 0 : 1; });
    return wpLoadKeys(mpDraw(q, w, n + 3), 2).then(function (o) { return o.slice(0, n); });   // 화면에서 뺀 문항(itemsOf)이 있을 수 있어 여유로 뽑음
  }
  return wpIdx().then(function (by) {
    var keys = mpDraw(mpQueue(by, types, mpSt), w, n), g = { 5: [], 6: [], 7: [] };
    keys.forEach(function (k) { g[/^gb6/.test(k) ? 6 : /^gb7/.test(k) ? 7 : 5].push(k); });
    var t5 = types.filter(function (t) { return mpPart(t) === 5; }), n5 = n - g[6].length - g[7].length;
    return Promise.all([
      wpLoadKeys(g[5], 5).then(function (o) { return t5.length ? mpFill5(t5, w, n5, o) : o; }), wpLoadKeys(g[6], 6), wpLoadKeys(g[7], 7)
    ]).then(function (r) { return shuffle(r[0]).concat(wpGroup(r[1]), wpGroup(r[2])); });
  });
}
function mpStart(area, list, back) {
  if (area === "LC") list = list.slice().sort(function (a, b) { return (a.sec.part || 0) - (b.sec.part || 0); });
  var pages = [], at = [], title = "나의 맞춤 " + list.length + "문제";
  wpNum(list).forEach(function (x) {
    // 같은 지문·대화의 문제는 한 화면에
    var i = x.set ? at.indexOf(x.set) : -1;
    if (i >= 0) pages[i].push(x); else { at.push(x.set || null); pages.push([x]); }
  });
  pages.forEach(function (p) { p.sort(function (a, b) { return (a.q.no || 0) - (b.q.no || 0); }); });
  Q = { sec: mixSec(title, area, list), pages: pages, i: 0, title: title, ok: 0, n: 0, back: back };
  Q.sec.title = area + " 약한 유형 맞춤"; page();
}
function mpRow(area) {
  if (typeof pkPast === "function" && pkPast()) return "";
  return `<button class="row" data-go="#/my${area ? "/" + area : ""}" style="padding:22px 20px;background:linear-gradient(125deg,#1F4E8C,#2F7DD1);color:#fff;border:0"><span class="pill" style="background:#fff;color:#1F4E8C;font-size:15px;padding:6px 14px">맞춤</span><span class="t"><b style="color:#fff;font-size:19px">🎯 나의 맞춤 문제</b><small style="color:#fff">지금까지 푼 기록을 분석해서 약한 유형 문제만 내 드려요</small></span>›</button>`;
}
function mpTip(t) {
  if (mpPart(t) < 5) return typeof LCX_TIP !== "undefined" && LCX_TIP[mpNm(t)] || "";
  var f = window.MKWPFIX && MKWPFIX[t]; return f ? f[1][0] : window.MKWPFIX7 && mpPart(t) === 7 ? MKWPFIX7[1][0] : "";
}
function viewMy(ar) {
  var As = mpAreas(), area = As.indexOf(ar) >= 0 ? ar : As.indexOf(S.area) >= 0 ? S.area : As[As.length - 1];
  S.area = area; ls("area", area);
  render(topbar("나의 맞춤 문제") + '<div class="empty">푼 기록을 분석하는 중…</div>'); bindCommon();
  var here = location.hash;
  Promise.all([mpIdx(), area === "RC" ? wpIdx() : null]).then(function (r) {
    if (location.hash === here) mpDrawView(r[0], area, As, area === "RC" ? r[1] : mpLcPool(r[0]));
  }).catch(function () {
    if (location.hash !== here) return;
    render(topbar("나의 맞춤 문제") + '<div class="empty">분석 자료를 불러오지 못했어요.</div><button class="btn" id="mp-re">다시 불러오기</button>'); bindCommon();
    document.getElementById("mp-re").onclick = function () { viewMy(ar); };
  });
}
function mpDrawView(D, area, As, pool) {
  var A = mpAnalyze(D, area), top = A.weak.filter(function (b) { return (pool[b.t] || []).length; }).slice(0, 5), on = {}, diag = !top.length, busy = false;
  top.forEach(function (b) { on[b.t] = 1; });
  var all = D.t.filter(function (t) { return (mpPart(t) < 5) === (area === "LC") && (pool[t] || []).length; });
  var rest = all.filter(function (t) { return !on[t]; });
  function rt(b) { return pct(b.ok, b.n); }
  function box(t) { return `<i data-mpc="${esc(t)}" aria-hidden="true" style="flex:0 0 24px;height:24px;border-radius:7px;border:2px solid #1F4E8C;display:inline-flex;align-items:center;justify-content:center;font-style:normal;font-weight:900;font-size:15px;line-height:1;color:#fff"></i>`; }
  var rows = top.map(function (b, i) {
    var tip = mpTip(b.t);
    return `<button type="button" data-mpt="${esc(b.t)}" aria-pressed="true" style="display:block;width:100%;text-align:left;background:none;border:0;border-bottom:1px solid #EEF1F5;padding:12px 0;color:inherit;font:inherit;box-shadow:none"><span style="display:flex;align-items:center;gap:10px;font-size:16px">${box(b.t)}<b style="flex:1;color:${i === 0 ? "#C8202B" : "#172844"}">${i + 1}. ${esc(mpNm(b.t))}</b><span class="pill n" style="font-size:12px">PART ${b.p}</span></span>` +
      `<span style="display:block;height:8px;background:#EEF1F5;border-radius:6px;margin-top:8px;overflow:hidden"><i style="display:block;height:100%;width:${rt(b)}%;background:${rt(b) >= 60 ? "#F2B33D" : "#E95721"}"></i></span>` +
      `<span style="display:block;font-size:13.5px;color:#172844;margin-top:5px"><b>정답률 ${rt(b)}%</b> · ${b.n}문제 중 ${b.w}개 틀림</span>` +
      (tip ? `<span style="display:block;font-size:13.5px;color:#33404F;margin-top:3px;line-height:1.5">💡 ${esc(tip)}</span>` : "") + `</button>`;
  }).join("");
  var groups = {}; rest.forEach(function (t) { var p = mpPart(t); (groups[p] = groups[p] || []).push(t); });
  var more = Object.keys(groups).sort().map(function (p) {
    return `<div style="font-weight:900;color:#172844;margin:14px 0 6px">PART ${p}</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">` + groups[p].map(function (t) {
      var b = A.by[t];
      return `<button type="button" data-mpt="${esc(t)}" aria-pressed="false" style="display:flex;align-items:center;gap:8px;text-align:left;background:#fff;border:1px solid #D5DEE9;border-radius:12px;padding:10px;font:inherit;font-size:14px;color:#172844;box-shadow:none">${box(t)}<span style="min-width:0"><b>${esc(mpNm(t))}</b><br><small style="color:#33404F">${b ? "정답률 " + rt(b) + "% (" + b.ok + "/" + b.n + ")" : "아직 안 풂"}</small></span></button>`;
    }).join("") + "</div>";
  }).join("");
  var src = area === "LC" ? "문제는 지금 Season 실전 모의고사와 PART 2 연습에서 나와요. 전에 틀린 문제와 안 푼 문제를 섞어서 내요." : "PART 5는 정기토익 기출, PART 6·7은 기출 유형을 쉽게 바꾼 기초 문제예요. 안 푼 문제가 먼저 나와요.";
  render(topbar("나의 맞춤 문제") +
    (As.length > 1 ? `<div class="seg" style="margin-bottom:10px">${["LC", "RC"].map(function (a) { return `<button data-go="#/my/${a}" class="${a === area ? "on" : ""}" aria-pressed="${a === area}">${a === "LC" ? "🎧 LC" : "📖 RC"}</button>`; }).join("")}</div>` : "") +
    `<div class="card hero"><span class="kicker">${area} · 내 기록 분석</span><h1>${diag ? "먼저 진단부터 해요" : esc((S.profile || {}).name || "") + "님의 약한 유형 " + top.length + "가지"}</h1><p>${A.n ? `지금까지 푼 ${area} 문제 <b>${A.n}개</b>를 분석했어요 · 정답률 ${pct(A.ok, A.n)}%` : "아직 푼 " + area + " 문제가 없어요."}</p></div>` +
    (A.parts.length ? `<div class="card" style="display:grid;grid-template-columns:repeat(${A.parts.length},1fr);gap:6px;text-align:center;padding:12px 8px">${A.parts.map(function (p) { var v = pct(p.ok, p.n); return `<div><div style="font-size:13px;font-weight:800;color:#33404F">PART ${p.p}</div><div style="font-size:21px;font-weight:900;color:${v >= 80 ? "#1E8E5A" : v >= 60 ? "#9A6200" : "#C8202B"}">${v}%</div><div style="font-size:12px;color:#33404F">${p.ok}/${p.n}</div></div>`; }).join("")}</div>` : "") +
    (diag ? `<div class="card peach" style="font-size:15px;line-height:1.6">${A.n ? "아직 약한 유형을 가려낼 만큼 기록이 쌓이지 않았어요. (유형마다 3문제 이상 풀어야 해요)" : "기록이 있어야 약한 유형을 찾을 수 있어요."}<br>여러 유형을 골고루 풀면 다음부터 약한 유형만 골라 드려요.</div>`
      : `<div class="card"><div style="display:flex;align-items:center;gap:8px"><b style="font-size:17px;flex:1">약한 유형 TOP ${top.length}</b><button type="button" id="mp-all" style="background:#fff;border:1px solid #1F4E8C;border-radius:10px;padding:7px 11px;font:inherit;font-size:13px;font-weight:800;color:#1F4E8C;box-shadow:none">모두 해제</button></div>${rows}</div>`) +
    `<div class="card"><b style="font-size:16px">몇 문제 풀까요?</b><p style="margin:4px 0 8px;font-size:13.5px;color:#33404F;line-height:1.5">${diag ? "" : "약한 유형일수록 더 많이 나와요. "}${src}</p><div id="mp-n" role="group" aria-label="맞춤 문제 수" style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px"></div></div>` +
    `<button class="btn" id="mp-go" aria-live="polite" style="padding:16px;font-size:17px"></button>` +
    (rest.length && !diag ? `<button type="button" class="btn ghost" id="mp-more" aria-expanded="false" style="margin-top:10px">＋ 다른 유형도 고르기 · 전체 정답률</button><div class="card" id="mp-rest" style="display:none;margin-top:10px">${more}</div>` : "") +
    `<p style="color:#33404F;font-size:13px;line-height:1.6;margin:12px 4px">모의고사 · A급 과제 · OT · 교재 · 전자책 · 추가문제에서 푼 기록을 모두 더해요. 같은 문제를 다시 풀면 마지막에 푼 결과로 계산하고, 답을 고르지 않은 문제는 빼요. 문제를 풀 때마다 분석도 바뀌어요.</p>` +
    `<button class="btn ghost" data-go="#/">학습실로</button>`);
  bindCommon();
  var g = document.getElementById("mp-go"), nb = document.getElementById("mp-n"), sel = 0;
  function types() { return diag ? all : Object.keys(on).filter(function (t) { return on[t]; }); }
  function mark() {
    app.querySelectorAll("[data-mpt]").forEach(function (b) { b.setAttribute("aria-pressed", String(!!on[b.dataset.mpt])); });
    app.querySelectorAll("[data-mpc]").forEach(function (b) { var o = !!on[b.dataset.mpc]; b.style.background = o ? "#1F4E8C" : "#fff"; b.textContent = o ? "✓" : ""; });
    var ts = types(), m = ts.reduce(function (a, t) { return a + (pool[t] || []).length; }, 0), ns = [10, 20, 30, 50].filter(function (n) { return n < m; });
    if (m && ns.length < 4) ns.push(m);
    sel = ns.filter(function (n) { return n <= MP_N; }).pop() || ns[0] || 0;
    nb.innerHTML = ns.map(function (n) { return `<button class="btn ghost" data-mpn="${n}" aria-pressed="${n === sel}" style="padding:12px 0;font-size:16px;font-weight:900;${n === sel ? "background:#1F4E8C;color:#fff;border-color:#1F4E8C" : ""}">${n}문제</button>`; }).join("");
    nb.querySelectorAll("[data-mpn]").forEach(function (b) { b.onclick = function () { MP_N = +b.dataset.mpn; mark(); }; });
    var al = document.getElementById("mp-all"); if (al) al.textContent = ts.length ? "모두 해제" : "약한 유형 모두 선택";
    g.disabled = !sel || busy;
    g.textContent = busy ? "문제를 고르는 중…" : !sel ? "유형을 하나 이상 골라 주세요" : diag ? "진단 " + sel + "문제 풀기" : "🎯 맞춤 " + sel + "문제 풀기";
  }
  app.querySelectorAll("[data-mpt]").forEach(function (b) { b.onclick = function () { on[b.dataset.mpt] = on[b.dataset.mpt] ? 0 : 1; mark(); }; });
  var al = document.getElementById("mp-all"); if (al) al.onclick = function () { var any = types().length; on = {}; if (!any) top.forEach(function (b) { on[b.t] = 1; }); mark(); };
  var mo = document.getElementById("mp-more"); if (mo) mo.onclick = function () { var r = document.getElementById("mp-rest"), o = r.style.display === "none"; r.style.display = o ? "" : "none"; mo.setAttribute("aria-expanded", String(o)); mo.textContent = o ? "－ 접기" : "＋ 다른 유형도 고르기 · 전체 정답률"; };
  mark();
  g.onclick = function () {
    if (busy || !sel) return;
    var w = {}; types().forEach(function (t) { var b = A.by[t]; w[t] = diag ? 1 : Math.max(0.1, b ? b.sc : 0.1); });
    busy = true; mark(); var here = location.hash;
    mpPick(D, area, types(), w, sel).then(function (L) {
      busy = false; if (location.hash !== here || !g.isConnected) return;
      if (L && L.length) mpStart(area, L, "#/my/" + area); else { mark(); g.textContent = "문제를 불러오지 못했어요. 다시 눌러 주세요"; }
    }, function () { busy = false; if (g.isConnected) { mark(); g.textContent = "문제를 불러오지 못했어요. 다시 눌러 주세요"; } });
  };
}
*/});
window.MKST_PATCHES = (window.MKST_PATCHES || []).concat([
 ["function wpIdx() {\n", FN + "\nfunction wpIdx() {\n"],
 ["  if (h[0] === \"pick\") return viewPick();\n", "  if (h[0] === \"pick\") return viewPick();\n  if (h[0] === \"my\") return viewMy(h[1]);\n"],
 ["\"lock\", \"pick\", \"room\", \"lcf\"];", "\"lock\", \"pick\", \"room\", \"lcf\", \"my\"];"],
 // 들어가는 곳: 첫 화면(정규과정 칸 안) · LC/RC 학습실 맨 위
 ["${pkPast() ? \"\" : salRow() + mkBox()", "${pkPast() ? \"\" : mpRow(\"\") + salRow() + mkBox()"],
 ["  ${todayCard()}\n  ${top}\n", "  ${todayCard()}\n  ${mpRow(S.area)}\n  ${top}\n"],
 // 취약 유형 고르기 화면: 기출이 모자라거나 열리지 않는 학생도 같은 유형 교재 문제로 채움
 ["    return wpLoadKeys(keys, part).then(function (out) { out = shuffle(out); return part === 5 ? out : wpGroup(out); });", "    return wpLoadKeys(keys, part).then(function (out) { return part === 5 ? mpFill5(subs, w, Math.min(n, keys.length), out) : out; }).then(function (out) { out = shuffle(out); return part === 5 ? out : wpGroup(out); });"]
]);
})();
