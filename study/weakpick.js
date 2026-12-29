/* 유형별 강화 추가문제 — 취약 유형 분석 → 세부 유형이 같은 기출 문제 자동 출제 (2026-12-19)
   - 틀린 문제마다 세부 유형(명사 자리·능동·수동·시제·to부정사·관계사·접속부사 …)을 wpclass.js로 판정
   - 문제은행: 2022~2026 정기토익 PART 5 (드롭박스 기출 파트5 + 해설) /study/gx5/<회차>.json · 목록 /study/gx5idx.json
   - 출제 순서: ① 틀린 문제의 변형 문제 ② 같은 세부 유형 기출 ③ 같은 큰 유형 기출 ④ 기존 방식(부족할 때만)
   - 저장해 둔 50문제는 '틀린 문제 목록'이 같을 때만 다시 씀 (다시 풀어 틀린 문제가 바뀌면 새로 출제) */
window.MKST_WP_VER = "20261219a";
(function () {
function T(f) { var s = f.toString(); return s.slice(s.indexOf("/*") + 2, s.lastIndexOf("*/")); }
var FN = T(function () {/*// 유형별 강화 추가문제 — study/weakpick.js
var WP_IDX = null, WP_SEC = {}, ON_SIG = {}, WP_AN = {};
function wpIdx() {
  if (WP_IDX) return Promise.resolve(WP_IDX);
  return fetch("/study/gx5idx.json?v=" + (window.MKST_BUILD || ""), { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; }).then(function (a) {
    var by = {}; (a || []).forEach(function (r) { (by[r[1]] = by[r[1]] || []).push(r[0]); }); WP_IDX = by; return by;
  });
}
function wpSecLoad(id) {
  if (/^gx5-/.test(id)) {
    if (WP_SEC[id]) return Promise.resolve(WP_SEC[id]);
    return load("sec:" + id).catch(function () { return null; }).then(function (d) {
      if (d && d.items) return (WP_SEC[id] = d);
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
function wpSub(x) {
  if (!window.MKWPC) return x.type || "";
  try { return MKWPC.classify(x.q || {}, x.type).s; } catch (e) { return x.type || ""; }
}
// 틀린 문제 → 세부 유형 분석 (PART 5만 세부, PART 6·7은 기존 유형)
function wpAnalyze(part, wrongTypes) {
  var list = (ON_PL[part] || []).filter(function (x) { return !x.ok; }), by = {}, tot = 0;
  if (part === 5 && list.length) list.forEach(function (x) { var s = wpSub(x); if (!s) return; (by[s] = by[s] || []).push(x); tot++; });
  else Object.keys(wrongTypes || {}).forEach(function (t) { by[t] = new Array(wrongTypes[t]); tot += wrongTypes[t]; });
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
  if (part !== 5) return onPickNew0(part, wrongTypes);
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
// 취약 유형 분석 화면 → 시작
function wpIntro(part, pick, back, start) {
  var A = WP_AN[part] || wpAnalyze(part, null), cnt = {};
  pick.forEach(function (x) { var s = part === 5 ? (x.q && x.q.sub) || wpSub({ q: x.q, type: x.q && x.q.qtype }) : (x.q && x.q.qtype) || ""; cnt[s] = (cnt[s] || 0) + 1; });
  var mx = Math.max.apply(null, A.subs.map(function (o) { return o.n; }).concat([1]));
  var rows = A.subs.map(function (o, i) {
    return `<div style="padding:9px 0;border-bottom:1px solid #EEF1F5"><div style="display:flex;align-items:center;gap:8px;font-size:15px"><b style="flex:1;color:${i === 0 ? "#C8202B" : "#172844"}">${i + 1}. ${esc(String(o.s).replace(/^PART \d · /, ""))}</b><span style="font-weight:800;color:#A13A2C">틀림 ${o.n}</span><span style="font-weight:800;color:#1F4E8C"></span></div>` +
      `<div style="height:8px;background:#EEF1F5;border-radius:6px;margin-top:6px;overflow:hidden"><i style="display:block;height:100%;width:${Math.round(o.n / mx * 100)}%;background:${i === 0 ? "#E95721" : "#F2B33D"}"></i></div>` +
      (part === 5 && o.t && o.t !== o.s ? `<div style="font-size:12.5px;color:#5B6573;margin-top:4px">${esc(o.t)}${o.nos.length ? " · 틀린 번호 " + esc(o.nos.join(", ")) : ""}</div>` : "") + `</div>`;
  }).join("");
  render(topbar("유형별 강화 추가문제") +
    `<div class="card hero"><span class="kicker">PART ${part} · 취약 유형 분석</span><h1>틀린 ${A.tot}문제 분석 결과</h1><p>틀린 문제의 유형을 나눠서, 많이 틀린 유형일수록 문제를 더 많이 넣어요. ${part === 5 ? "2022~2026 정기토익 기출에서 같은 유형만 골랐어요." : ""}</p></div>` +
    `<div class="card"><b style="font-size:16px">📊 취약 유형</b>${rows}</div>` +
    `<div class="card"><b style="font-size:16px">✏️ 몇 문제 풀까요?</b><p style="margin:4px 0 8px;font-size:13.5px;color:#33404F">고른 개수 안에서도 많이 틀린 유형이 더 많이 나와요.</p><div id="wp-n" role="group" aria-label="맞춤 문제 수" style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px">` +
      WP_NS.filter(function (n, i) { return n <= pick.length || i === 0; }).concat(pick.length > 10 && WP_NS.indexOf(pick.length) < 0 ? [pick.length] : []).map(function (n) { n = Math.min(n, pick.length); return `<button class="btn ghost" data-wpn="${n}" style="padding:12px 0;font-size:16px;font-weight:900">${n}문제</button>`; }).join("") + `</div></div>` +
    `<button class="btn" id="wp-go" aria-live="polite" style="padding:15px;font-size:16px">🎯 맞춤 문제 풀기 시작</button><button class="btn ghost" data-go="${back}">돌아가기</button>`);
  bindCommon();
  var sel = Math.min(WP_DEF, pick.length), g = document.getElementById("wp-go");
  function mark() {
    app.querySelectorAll("[data-wpn]").forEach(function (b) { var on = +b.dataset.wpn === sel; b.setAttribute("aria-pressed", String(on)); });
    if (g) g.textContent = "🎯 맞춤 " + sel + "문제 풀기 시작";
  }
  app.querySelectorAll("[data-wpn]").forEach(function (b) { b.onclick = function () { sel = +b.dataset.wpn; try { ls("wpn", String(sel)); } catch (e) { } mark(); }; });
  if (!app.querySelector('[data-wpn="' + sel + '"]')) { var f = app.querySelector("[data-wpn]"); if (f) sel = +f.dataset.wpn; }
  mark();
  if (g) g.onclick = function () { start(wpCut(part, pick, sel)); };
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
 ["function onSetKey(part) { return \"onset2:\" + (ON_SID[part] || ON_CTX) + \":\" + part; }", "function onSetKey(part) { return \"onset3:\" + (ON_SID[part] || ON_CTX) + \":\" + part + \":\" + (ON_SIG[part] || \"\"); }"],
 ["function onPick(part, wrongTypes) {\n  return onSetLoad(part)", "function onPick(part, wrongTypes) {\n  ON_SIG[part] = wpSig(part, wrongTypes); wpAnalyze(part, wrongTypes);\n  return onSetLoad(part)"],
 // 분석 화면을 먼저 보여 주고 시작
 ["    mixQuiz(\"PART \" + part + \" 유형별 강화 추가문제 \" + pick.length + \"문제\", \"RC\", pick, back);", "    wpIntro(part, pick, back, function (sub) { mixQuiz(\"PART \" + part + \" 유형별 강화 추가문제 \" + sub.length + \"문제\", \"RC\", wpNum(sub), back); });"],
 // 교재 전자책: 틀린 문제 내용(해설·보기)을 넘겨 세부 유형을 판정
 ["list.push({ key: \"eb:\" + id + \":\" + n + \":\" + (q.uid || q.n), ok: st.p[i] === q.a, type: q.y });", "list.push({ key: \"eb:\" + id + \":\" + n + \":\" + (q.uid || q.n), ok: st.p[i] === q.a, type: q.y, q: q });"]
]);
})();
