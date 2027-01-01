/* 유형별 강화 추가문제 — 취약 유형 분석 → 세부 유형이 같은 기출 문제 자동 출제 (2026-12-19)
   - 틀린 문제마다 세부 유형(명사 자리·능동·수동·시제·to부정사·관계사·접속부사 …)을 wpclass.js로 판정
   - 문제은행: 2022~2026 정기토익 PART 5 (드롭박스 기출 파트5 + 해설) /study/gx5/<회차>.json · 목록 /study/gx5idx.json
   - 출제 순서: ① 틀린 문제의 변형 문제 ② 같은 세부 유형 기출 ③ 같은 큰 유형 기출 ④ 기존 방식(부족할 때만)
   - 저장해 둔 50문제는 '틀린 문제 목록'이 같을 때만 다시 씀 (다시 풀어 틀린 문제가 바뀌면 새로 출제) */
window.MKST_WP_VER = "20261229a";
(function () {
function T(f) { var s = f.toString(); return s.slice(s.indexOf("/*") + 2, s.lastIndexOf("*/")); }
var FN = T(function () {/*// 유형별 강화 추가문제 — study/weakpick.js
var WP_IDX = null, WP_SEC = {}, ON_SIG = {}, WP_AN = {};
function wpIdx() {
  if (WP_IDX) return Promise.resolve(WP_IDX);
  function get(u) { return fetch(u + "?v=" + (window.MKST_BUILD || ""), { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; }); }
  return Promise.all([get("/study/gx5idx.json"), get("/study/gb/idx.json")]).then(function (z) {
    var a = z[0].concat(z[1]), by = {}; (a || []).forEach(function (r) { (by[r[1]] = by[r[1]] || []).push(r[0]); }); WP_IDX = by; return by;
  });
}
function wpSecLoad(id) {
  if (/^gx5-/.test(id)) {
    if (WP_SEC[id]) return Promise.resolve(WP_SEC[id]);
    return load("sec:" + id).catch(function () { return null; }).then(function (d) {
      if (d && d.items) return (WP_SEC[id] = window.MKFIX5 ? MKFIX5(d) : d);
      return fetch("/study/gx5/" + id + ".json?v=" + (window.MKST_BUILD || "")).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }).then(function (d) { if (d) WP_SEC[id] = d; return d; });
    });
  }
  return load("sec:" + id).catch(function () { return null; });
}
function wpLoadKeys(keys, part) {
  var ids = []; keys.forEach(function (k) { var id = k.split(":")[0]; if (ids.indexOf(id) < 0) ids.push(id); });
  return Promise.all(ids.map(wpSecLoad)).then(function (secs) {
    var M = {}; secs.forEach(function (sec) { if (sec) itemsOf(sec).forEach(function (x) { x.sec = sec; if (part === 6 && x.set && typeof onFill === "function") x.set = onFill(x.set, x.q.no); M[x.key] = x; }); });
    return keys.map(function (k) { return M[k]; }).filter(Boolean);
  });
}
// PART 6·7: 기초 변형 문제은행(gb) — 기출의 지문 종류·출제 포인트를 쉬운 문장으로 새로 쓴 문제 (2026-12-29)
var WP_T67 = { 6: ["문법", "어휘", "접속부사", "문장 고르기"], 7: ["주제·목적", "세부 사항", "사실 확인", "NOT 문제", "추론", "의도 파악", "문장 삽입", "동의어"] };
function wpCanon(part, t) {
  t = String(t || ""); var k;
  if (part === 6) k = /접속부사/.test(t) ? "접속부사" : /문장/.test(t) ? "문장 고르기" : /어휘/.test(t) ? "어휘" : "문법";
  else k = /문장 (삽입|위치)/.test(t) ? "문장 삽입" : /동의어/.test(t) ? "동의어" : /의도/.test(t) ? "의도 파악" : /NOT/i.test(t) ? "NOT 문제" : /추론|암시|공통점/.test(t) ? "추론" : /사실/.test(t) ? "사실 확인" : /주제|목적/.test(t) ? "주제·목적" : "세부 사항";
  return "PART " + part + " · " + k;
}
// 같은 지문의 문제는 이어서 나오게
function wpGroup(L) {
  var g = {}, o = []; L.forEach(function (x) { var k = x.key.replace(/-[^-]*$/, ""); if (!g[k]) { g[k] = []; o.push(k); } g[k].push(x); });
  return o.reduce(function (a, k) { return a.concat(g[k].sort(function (x, y) { return (x.q.no || 0) - (y.q.no || 0); })); }, []);
}
function wpSub(x) {
  if (!window.MKWPC) return x.type || "";
  try { return MKWPC.classify(x.q || {}, x.type).s; } catch (e) { return x.type || ""; }
}
// 틀린 문제 → 세부 유형 분석 (PART 5만 세부, PART 6·7은 기존 유형)
function wpAnalyze(part, wrongTypes) {
  var list = (ON_PL[part] || []).filter(function (x) { return !x.ok; }), by = {}, tot = 0;
  if (part === 5 && list.length) list.forEach(function (x) { var s = wpSub(x); if (!s) return; (by[s] = by[s] || []).push(x); tot++; });
  else if (list.length) list.forEach(function (x) { var s = wpCanon(part, x.type || (x.q && x.q.qtype)); (by[s] = by[s] || []).push(x); tot++; });
  else Object.keys(wrongTypes || {}).forEach(function (t) { var s = wpCanon(part, t); by[s] = (by[s] || []).concat(new Array(wrongTypes[t]).fill(null)); tot += wrongTypes[t]; });
  var subs = Object.keys(by).sort(function (a, b) { return by[b].length - by[a].length; }), want = {}, sum = 0;
  subs.forEach(function (s) { want[s] = Math.max(3, Math.round(ON_N * by[s].length / Math.max(1, tot))); sum += want[s]; });
  while (sum > ON_N && subs.length) { var big = subs.slice().sort(function (a, b) { return want[b] - want[a]; })[0]; if (want[big] <= 3) break; want[big]--; sum--; }
  while (sum < ON_N && subs.length) { want[subs[0]]++; sum++; }
  var A = { part: part, tot: tot, subs: subs.map(function (s) { return { s: s, t: window.MKWPC && MKWPC.SUB2T[s] || s, n: by[s].length, want: want[s], nos: by[s].map(function (x) { return x && x.q ? (x.q.label || x.q.no || x.q.n || "") : ""; }).filter(Boolean) }; }) };
  WP_AN[part] = A; return A;
}
function wpSig(part, wrongTypes) {
  var w = (ON_PL[part] || []).filter(function (x) { return !x.ok; }).map(function (x) { return x.key; }).sort();
  return (w.length ? w.join(",") : Object.keys(wrongTypes || {}).sort().join(",")).replace(/[^A-Za-z0-9가-힣:,_-]/g, "").slice(-180);
}
function onSetLoad(part) {
  var keys; try { keys = JSON.parse(ls(onSetKey(part)) || "null"); } catch (e) { keys = null; }
  if (!keys || !keys.length) return Promise.resolve(null);
  return wpLoadKeys(keys, part).then(function (out) { return out.length ? out : null; });
}
function onPickNew(part, wrongTypes) {
  if (part !== 5) {
    var A7 = wpAnalyze(part, wrongTypes); if (!A7.subs.length) return onPickNew0(part, wrongTypes);
    return wpFromBank(part, A7.subs.map(function (o) { return o.s; }), ON_N).then(function (out) {
      if (!out || !out.length) return onPickNew0(part, wrongTypes);
      if (ON_CTX) ls(onSetKey(part), JSON.stringify(out.map(function (x) { return x.key; })));
      return out;
    });
  }
  var A = wpAnalyze(part, wrongTypes); if (!A.subs.length) return onPickNew0(part, wrongTypes);
  var wrong = (ON_PL[part] || []).filter(function (x) { return !x.ok; }), mine = {};
  (ON_PL[part] || []).forEach(function (x) { mine[x.key] = 1; });
  function st(k) { var p = S.prog[k]; return !p ? 0 : !p[1] ? 1 : 2; }
  return Promise.all([wpIdx(), onVmap()]).then(function (r) {
    var by = r[0] || {}, vm = r[1] || {}, used = {}, keys = [], left = ON_N;
    function take(arr, n) {
      var c = arr.filter(function (k) { return !used[k] && !mine[k]; }).map(function (k) { return { k: k, st: st(k), r: Math.random() }; });
      c.sort(function (a, b) { return a.st - b.st || a.r - b.r; });
      var got = c.slice(0, Math.max(0, Math.min(n, left))).map(function (o) { used[o.k] = 1; return o.k; });
      keys = keys.concat(got); left -= got.length; return got.length;
    }
    A.subs.forEach(function (o) {
      var need = o.want;
      // ① 틀린 그 문제를 변형한 문제 (한 문제당 2개까지)
      wrong.forEach(function (x) { if (need > 0 && wpSub(x) === o.s) need -= take(vm[x.key] || [], Math.min(2, need)); });
      // ② 같은 세부 유형 기출
      if (need > 0) need -= take(by[o.s] || [], need);
      // ③ 같은 큰 유형의 다른 세부 유형 기출
      if (need > 0 && window.MKWPC) Object.keys(by).forEach(function (s) { if (need > 0 && s !== o.s && MKWPC.SUB2T[s] === o.t) need -= take(by[s], need); });
      o.got = o.want - need;
    });
    return wpLoadKeys(keys, part).then(function (out) {
      var have = {}; out.forEach(function (x) { var s = (x.q && x.q.sub) || wpSub({ q: x.q, type: x.q && x.q.qtype }); have[s] = (have[s] || 0) + 1; });
      var short = A.subs.filter(function (o) { return (have[o.s] || 0) < o.want; });
      if (!short.length || out.length >= ON_N) return out;
      // 기출 문제은행이 모자라면 기존 문제(변형·교재·유형 연습)를 넉넉히 모아 세부 유형이 같은 것부터 채운다
      var keepN = ON_N; ON_N = 200;
      return onPickNew0(part, wrongTypes).then(function (b) {
        ON_N = keepN;
        var pool = (b || []).filter(function (x) { return !used[x.key] && !mine[x.key]; }).map(function (x) { return { x: x, s: wpSub({ q: x.q, type: x.q && (x.q.qtype || (x.sec && x.sec.qtype)) }) }; });
        short.forEach(function (o) {
          var need = o.want - (have[o.s] || 0);
          pool.filter(function (p) { return !p.u && p.s === o.s; }).slice(0, need).forEach(function (p) { p.u = 1; out.push(p.x); need--; });
          if (need > 0 && window.MKWPC) pool.filter(function (p) { return !p.u && MKWPC.SUB2T[p.s] === o.t; }).slice(0, need).forEach(function (p) { p.u = 1; out.push(p.x); });
        });
        return out.slice(0, ON_N);
      }, function () { ON_N = keepN; return out; });
    });
  }).then(function (pick) {
    if (!pick || !pick.length) return null;
    pick = shuffle(pick);
    if (ON_CTX) ls(onSetKey(part), JSON.stringify(pick.map(function (x) { return x.key; })));
    return pick;
  });
}
// 추가문제 번호는 원본 번호 대신 1번부터 순서대로 (원본 문항은 건드리지 않고 복사본에만)
function wpNum(pick) {
  var n = 0;
  return pick.map(function (x) { if (x.set) return x; n++; var y = {}; for (var k in x) y[k] = x[k]; y.q = {}; for (var j in x.q) y.q[j] = x.q[j]; y.q.no = n; y.q.label = String(n); return y; });
}
// 고른 유형만 문제은행에서 출제 — PART 5는 드롭박스 정기토익 기출 문제은행(gx5)에서 출제 (2026-12-29)
//  - 안 푼 문제 → 전에 틀린 문제 → 맞힌 문제 순, 유형마다 돌아가며 틀린 개수만큼 가중치
function wpFromBank(part, subs, n) {
  var A = WP_AN[part], w = {}, mine = {};
  (A ? A.subs : []).forEach(function (o) { w[o.s] = o.n; });
  (ON_PL[part] || []).forEach(function (x) { mine[x.key] = 1; });
  function st(k) { var p = S.prog[k]; return !p ? 0 : !p[1] ? 1 : 2; }
  return wpIdx().then(function (by) {
    var q = {}, keys = [];
    subs.forEach(function (s) {
      q[s] = (by[s] || []).filter(function (k) { return !mine[k]; }).map(function (k) { return { k: k, st: st(k), r: Math.random() }; })
        .sort(function (a, b) { return a.st - b.st || a.r - b.r; }).map(function (o) { return o.k; });
    });
    var ord = subs.slice().sort(function (a, b) { return (w[b] || 0) - (w[a] || 0); });
    while (keys.length < n && ord.some(function (s) { return q[s].length; }))
      ord.forEach(function (s) { var k = Math.max(1, w[s] || 1); while (k-- > 0 && q[s].length && keys.length < n) keys.push(q[s].shift()); });
    return wpLoadKeys(keys, part).then(function (out) { out = shuffle(out); return part === 5 ? out : wpGroup(out); });
  });
}
// 취약 유형 분석 화면 → 유형 고르기 → 시작
function wpIntro(part, pick, back, start) {
  var A = WP_AN[part] || wpAnalyze(part, null), bank = true, by = null, nmB = part === 5 ? "기출 " : "기초 ";
  function sOf(x) { return part !== 5 ? wpCanon(part, x.q && x.q.qtype) : (x.q && x.q.sub) || wpSub({ q: x.q, type: x.q && x.q.qtype }); }
  var pc = {}; pick.forEach(function (x) { var s = sOf(x); if (s) pc[s] = (pc[s] || 0) + 1; });
  var weak = A.subs.map(function (o) { return o.s; }), on = {}, mx = Math.max.apply(null, A.subs.map(function (o) { return o.n; }).concat([1]));
  // PART 6·7은 받은 문제에 실제로 있는 유형만 고를 수 있다
  var canSel = bank || weak.some(function (s) { return pc[s]; });
  var rest = bank && window.MKWPC ? (part === 5 ? Object.keys(MKWPC.SUB2T) : WP_T67[part].map(function (t) { return "PART " + part + " · " + t; })).filter(function (s) { return weak.indexOf(s) < 0; }) : Object.keys(pc).filter(function (s) { return weak.indexOf(s) < 0; });
  weak.forEach(function (s) { if (bank || pc[s]) on[s] = 1; });
  function nm(s) { return esc(String(s).replace(/^PART \d · /, "")); }
  function box(s) { return `<i data-wpc="${esc(s)}" aria-hidden="true" style="flex:0 0 24px;height:24px;border-radius:7px;border:2px solid #1F4E8C;display:inline-flex;align-items:center;justify-content:center;font-style:normal;font-weight:900;font-size:15px;line-height:1;color:#fff"></i>`; }
  var rows = A.subs.map(function (o, i) {
    var ok = canSel && (bank || pc[o.s]);
    return `<button type="button" ${ok ? `data-wps="${esc(o.s)}" aria-pressed="true"` : "disabled"} style="display:block;width:100%;text-align:left;background:none;border:0;border-bottom:1px solid #EEF1F5;padding:11px 0;color:inherit;font:inherit;box-shadow:none"><span style="display:flex;align-items:center;gap:10px;font-size:15px">${ok ? box(o.s) : ""}<b style="flex:1;color:${i === 0 ? "#C8202B" : "#172844"}">${i + 1}. ${nm(o.s)}</b><span style="font-weight:800;color:#A13A2C">틀림 ${o.n}</span></span>` +
      `<span style="display:block;height:8px;background:#EEF1F5;border-radius:6px;margin-top:7px;overflow:hidden"><i style="display:block;height:100%;width:${Math.round(o.n / mx * 100)}%;background:${i === 0 ? "#E95721" : "#F2B33D"}"></i></span>` +
      `<span style="display:block;font-size:12.5px;color:#33404F;margin-top:5px">${bank ? `<span data-wpb="${esc(o.s)}"></span>` : ""}${o.nos.length ? (bank ? " · " : "") + "틀린 번호 " + esc(o.nos.join(", ")) : ""}</span></button>`;
  }).join("");
  var more = canSel && rest.length ? `<button type="button" class="btn ghost" id="wp-more" aria-expanded="false" style="margin-top:12px">＋ 다른 유형도 고르기</button><div id="wp-rest" style="display:none;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px">` +
    rest.map(function (s) { return `<button type="button" data-wps="${esc(s)}" aria-pressed="false" style="display:flex;align-items:center;gap:8px;text-align:left;background:#fff;border:1px solid #D5DEE9;border-radius:12px;padding:10px;font:inherit;font-size:14px;color:#172844;box-shadow:none">${box(s)}<span><b>${nm(s)}</b>${bank ? `<br><small data-wpb="${esc(s)}" style="color:#33404F"></small>` : ""}</span></button>`; }).join("") + `</div>` : "";
  render(topbar("유형별 강화 추가문제") +
    `<div class="card hero"><span class="kicker">PART ${part} · 취약 유형 분석</span><h1>틀린 ${A.tot}문제 분석 결과</h1><p>${canSel ? "풀고 싶은 유형을 눌러서 고르세요. 고른 유형의 문제만 나와요." : "틀린 문제의 유형을 나눠서, 많이 틀린 유형일수록 문제를 더 많이 넣어요."}${part === 5 ? " 문제는 모두 2022~2026 정기토익 기출에서 뽑아요." : " 기출에 나온 유형을 짧고 쉬운 지문으로 바꾼 기초 문제예요."}</p></div>` +
    `<div class="card"><div style="display:flex;align-items:center;gap:8px"><b style="font-size:16px;flex:1">${canSel ? "유형 고르기" : "취약 유형"}</b>${canSel ? `<button type="button" id="wp-all" style="background:#fff;border:1px solid #1F4E8C;border-radius:10px;padding:7px 11px;font:inherit;font-size:13px;font-weight:800;color:#1F4E8C;box-shadow:none">모두 해제</button>` : ""}</div>${rows}${more}</div>` +
    `<div class="card"><b style="font-size:16px">몇 문제 풀까요?</b><p style="margin:4px 0 8px;font-size:13.5px;color:#33404F">여러 유형을 고르면 많이 틀린 유형이 더 많이 나와요.</p><div id="wp-n" role="group" aria-label="맞춤 문제 수" style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px"></div></div>` +
    `<button class="btn" id="wp-go" aria-live="polite" style="padding:15px;font-size:16px">맞춤 문제 풀기 시작</button><button class="btn ghost" data-go="${back}">돌아가기</button>`);
  bindCommon();
  var want = WP_DEF, sel = 0, busy = false, g = document.getElementById("wp-go"), box0 = document.getElementById("wp-n");
  function subs() { return Object.keys(on).filter(function (s) { return on[s]; }); }
  function avail() {
    if (!canSel) return pick.length;
    var mine = {}; (ON_PL[part] || []).forEach(function (x) { mine[x.key] = 1; });
    return subs().reduce(function (a, s) { return a + (bank ? (by ? (by[s] || []).filter(function (k) { return !mine[k]; }).length : 0) : pc[s] || 0); }, 0);
  }
  function mark() {
    app.querySelectorAll("[data-wps]").forEach(function (b) { b.setAttribute("aria-pressed", String(!!on[b.dataset.wps])); });
    app.querySelectorAll("[data-wpc]").forEach(function (b) { var o = !!on[b.dataset.wpc]; b.style.background = o ? "#1F4E8C" : "#fff"; b.textContent = o ? "✓" : ""; });
    var al = document.getElementById("wp-all"); if (al) al.textContent = subs().length ? "모두 해제" : "취약 유형 모두 선택";
    var m = avail(), ns = WP_NS.filter(function (n) { return n < m; }); if (m > 0 && ns.length < 4) ns.push(m); ns = ns.slice(0, 4);
    sel = ns.indexOf(want) >= 0 ? want : ns.filter(function (n) { return n <= want; }).pop() || ns[0] || 0;
    box0.innerHTML = ns.map(function (n) { return `<button class="btn ghost" data-wpn="${n}" aria-pressed="${n === sel}" style="padding:12px 0;font-size:16px;font-weight:900">${n}문제</button>`; }).join("");
    box0.querySelectorAll("[data-wpn]").forEach(function (b) { b.onclick = function () { want = +b.dataset.wpn; WP_DEF = want; try { ls("wpn", String(want)); } catch (e) { } mark(); }; });
    if (g) { g.disabled = !sel || busy; g.textContent = busy ? "문제를 불러오는 중…" : bank && !by ? "문제은행을 불러오는 중…" : !subs().length && canSel ? "유형을 하나 이상 골라 주세요" : "맞춤 " + sel + "문제 풀기 시작"; }
  }
  app.querySelectorAll("[data-wps]").forEach(function (b) { b.onclick = function () { on[b.dataset.wps] = on[b.dataset.wps] ? 0 : 1; mark(); }; });
  var al = document.getElementById("wp-all"); if (al) al.onclick = function () { var any = subs().length; on = {}; if (!any) weak.forEach(function (s) { if (bank || pc[s]) on[s] = 1; }); mark(); };
  var mo = document.getElementById("wp-more"); if (mo) mo.onclick = function () { var r = document.getElementById("wp-rest"), o = r.style.display === "none"; r.style.display = o ? "grid" : "none"; mo.setAttribute("aria-expanded", String(o)); mo.textContent = o ? "－ 다른 유형 접기" : "＋ 다른 유형도 고르기"; };
  mark();
  if (bank) wpIdx().then(function (r) { by = r || {}; app.querySelectorAll("[data-wpb]").forEach(function (e) { e.textContent = nmB + (by[e.dataset.wpb] || []).length + "문제"; }); if (!Object.keys(by).length) { WP_IDX = null; bank = false; canSel = false; } mark(); });
  if (g) g.onclick = function () {
    if (busy || !sel) return;
    if (!canSel) return start(wpCut(part, pick, sel));
    var L = subs();
    if (!bank) return start(wpCut(part, pick.filter(function (x) { return L.indexOf(sOf(x)) >= 0; }), sel));
    busy = true; mark();
    wpFromBank(part, L, sel).then(function (out) { busy = false; if (out && out.length) start(out); else { mark(); g.textContent = "문제를 불러오지 못했어요. 다시 눌러 주세요"; } }, function () { busy = false; mark(); g.textContent = "문제를 불러오지 못했어요. 다시 눌러 주세요"; });
  };
}
// 고른 개수만큼: 세부 유형 비율을 지키며 줄인다
var WP_NS = [10, 20, 30, 50], WP_DEF = 20;
try { var _wn = +ls("wpn"); if (_wn) WP_DEF = _wn; } catch (e) { }
function wpCut(part, pick, n) {
  if (n >= pick.length) return pick;
  var by = {}, order = [];
  pick.forEach(function (x) { var s = part === 5 ? (x.q && x.q.sub) || wpSub({ q: x.q, type: x.q && x.q.qtype }) : (x.q && x.q.qtype) || ""; if (!by[s]) { by[s] = []; order.push(s); } by[s].push(x); });
  var A = WP_AN[part], w = {}; (A ? A.subs : []).forEach(function (o) { w[o.s] = o.n; });
  order.sort(function (a, b) { return (w[b] || 0) - (w[a] || 0) || by[b].length - by[a].length; });
  var out = [], i = 0;
  while (out.length < n && order.some(function (s) { return by[s].length; })) {
    // 많이 틀린 유형부터 돌아가며, 틀린 개수만큼 가중치를 줘서 뽑는다
    order.forEach(function (s) { var k = Math.max(1, w[s] || 1); while (k-- > 0 && by[s].length && out.length < n) out.push(by[s].shift()); });
    if (++i > 200) break;
  }
  return shuffle(out);
}
function onPickNew0(part, wrongTypes) {
*/});
window.MKST_PATCHES = (window.MKST_PATCHES || []).concat([
 // 기존 저장 불러오기는 새 함수(기출 문제은행 파일도 불러옴)로 대체 — FN을 넣기 전에 이름부터 바꿈
 ["function onSetLoad(part) {\n", "function onSetLoad0(part) {\n"],
 // 새 출제 함수 + 기존 함수는 onPickNew0으로 남겨 PART 6·7 · 부족분에 씀
 ["function onPickNew(part, wrongTypes) {\n", FN + "\n"],
 // 저장 키에 '틀린 문제 목록'을 넣어 다시 풀어 틀린 문제가 바뀌면 새로 출제
 ["function onSetKey(part) { return \"onset2:\" + (ON_SID[part] || ON_CTX) + \":\" + part; }", "function onSetKey(part) { return (part === 5 ? \"onset3:\" : \"onset4:\") + (ON_SID[part] || ON_CTX) + \":\" + part + \":\" + (ON_SIG[part] || \"\"); }"],
 ["function onPick(part, wrongTypes) {\n  return onSetLoad(part)", "function onPick(part, wrongTypes) {\n  ON_SIG[part] = wpSig(part, wrongTypes); wpAnalyze(part, wrongTypes);\n  return onSetLoad(part)"],
 // 분석 화면을 먼저 보여 주고 시작
 ["    mixQuiz(\"PART \" + part + \" 유형별 강화 추가문제 \" + pick.length + \"문제\", \"RC\", pick, back);", "    wpIntro(part, pick, back, function (sub) { mixQuiz(\"PART \" + part + \" 유형별 강화 추가문제 \" + sub.length + \"문제\", \"RC\", wpNum(sub), back); });"],
 // 기초 변형 문제은행(gb6·gb7)은 사이트 파일에서 불러온다 — 오답 다시 풀기 등 다른 화면에서도 열리게 load에 붙임
 ["function load0(key) {\n  if (S.cache[key]) return Promise.resolve(S.cache[key]);\n", "function load0(key) {\n  if (S.cache[key]) return Promise.resolve(S.cache[key]);\n  if (/^sec:gb[67]-\\d+$/.test(key)) return fetch(\"/study/gb/\" + key.slice(4) + \".json?v=\" + (window.MKST_BUILD || \"\")).then(function (r) { if (!r.ok) throw new Error(\"gb\"); return r.json(); }).then(function (d) { S.cache[key] = d; return d; });\n"],
 // 교재 전자책: 틀린 문제 내용(해설·보기)을 넘겨 세부 유형을 판정
 ["list.push({ key: \"eb:\" + id + \":\" + n + \":\" + (q.uid || q.n), ok: st.p[i] === q.a, type: q.y });", "list.push({ key: \"eb:\" + id + \":\" + n + \":\" + (q.uid || q.n), ok: st.p[i] === q.a, type: q.y, q: q });"]
]);
})();
