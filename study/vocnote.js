/* 내 단어장 = 필기 노트 앱 방식 (2026-12-27)
   - 책장: 날짜마다 노트 표지 하나 + 전체 단어장
   - 노트: 종이에 단어·문제가 적혀 있고 펜·형광펜·지우개로 바로 필기, 두 손가락 확대, 되돌리기, 쪽 모아보기, 빈 쪽 추가, 뜻 가리기 테이프, PDF
   - 필기는 단어 자리에 붙어서 저장(이 기기) → 단어가 늘거나 글꼴을 바꿔도 그 단어 옆에 그대로 */
(function () {
function T(f) { var s = f.toString(); return s.slice(s.indexOf("/*") + 2, s.lastIndexOf("*/")); }
var FN = T(function () {/*// 내 단어장 노트 — study/vocnote.js
var GN = null, GN_W = 620, GN_H = 877, GN_L = 26, GN_R = 2;
var GN_COL = ["#1B2A4A", "#E03131", "#1C6DD0", "#2B8A3E", "#E8590C"], GN_HLC = ["#FFE14D", "#9BE7A0", "#FFB3D1", "#9AD7FF", "#FFC48A"], GN_PSZ = [1.6, 2.6, 4.2], GN_HSZ = [11, 16, 24];
var GN_CV = ["#2F4B7C", "#E9724C", "#3E8E7E", "#B5527A", "#6C5BA7", "#C9922E", "#3F7CAC", "#7A8B45"];
function gnIc(d, s) { return `<svg viewBox="0 0 24 24" width="${s || 22}" height="${s || 22}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`; }
var GN_I = {
  back: '<path d="M15 5l-7 7 7 7"/>', grid: '<rect x="4" y="4" width="6.500" height="7" rx="1.200"/><rect x="13.500" y="4" width="6.500" height="7" rx="1.200"/><rect x="4" y="14" width="6.500" height="6" rx="1.200"/><rect x="13.500" y="14" width="6.500" height="6" rx="1.200"/>',
  share: '<path d="M12 15V4M8 7.500L12 3.500l4 4M6 11H5v9h14v-9h-1"/>', set: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  hand: '<path d="M8 12V6.200a1.400 1.400 0 0 1 2.800 0V11M10.800 10.500V4.700a1.400 1.400 0 0 1 2.800 0v5.800M13.600 10.700V6a1.400 1.400 0 0 1 2.800 0v6M16.400 9.500a1.400 1.400 0 0 1 2.800 0V15c0 3.500-2.300 6-5.700 6-2.900 0-4.300-1.200-5.600-3.500L5 13.200c-.8-1.500 1.200-2.700 2.200-1.400L8 13"/>',
  pen: '<path d="M4 20l1.200-4.800L16 4.400a1.700 1.700 0 0 1 2.400 0l1.200 1.200a1.700 1.700 0 0 1 0 2.400L8.800 18.800z M14 6.500l3.500 3.500"/>', hl: '<path d="M9 14l-2 2v2.500H4.500L9 14zM9 14l7.500-9.500 4 4L11 16zM4 21.500h16"/>',
  er: '<path d="M8.500 19.500L4 15a1.500 1.500 0 0 1 0-2.100L12.900 4a1.500 1.500 0 0 1 2.100 0l5 5a1.500 1.500 0 0 1 0 2.100l-8.400 8.400zM9 8l7 7M8.500 19.500H20"/>',
  un: '<path d="M8 5L4 9l4 4M4 9h10a5.500 5.500 0 0 1 0 11h-3"/>', re: '<path d="M16 5l4 4-4 4M20 9H10a5.500 5.500 0 0 0 0 11h3"/>', tape: '<path d="M3 9l2 1.500L3 12l2 1.500L3 15h18l-2-1.500 2-1.500-2-1.500L21 9zM9 9v6M14 9v6"/>',
  say: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>', trash: '<path d="M5 7h14M10 7V4.500h4V7M7 7l1 12.500h8L17 7M10.500 10.500v5.500M13.500 10.500v5.500"/>', plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>'
};
function gnStyle() {
  if (document.getElementById("gn-css")) return; var st = document.createElement("style"); st.id = "gn-css";
  st.textContent = ".gn-shelf{display:grid;grid-template-columns:repeat(auto-fill,minmax(98px,1fr));gap:20px 16px;padding:6px 4px 4px}.gn-bk{border:0;background:none;padding:0;text-align:center;font-family:inherit;color:#172844;cursor:pointer;min-width:0}.gn-bk .cv{position:relative;display:block;aspect-ratio:3/4;border-radius:4px 10px 10px 4px;box-shadow:0 1px 0 rgba(255,255,255,.35) inset,3px 3px 0 -1px #fff,3px 3px 0 0 #D5DAE3,0 8px 16px rgba(28,42,74,.24);overflow:hidden}.gn-bk:active .cv{transform:scale(.97)}.gn-bk .cv:before{content:'';position:absolute;left:0;top:0;bottom:0;width:11%;background:rgba(0,0,0,.2)}.gn-bk .cv:after{content:'';position:absolute;right:11%;top:0;bottom:0;width:4px;background:rgba(0,0,0,.24)}" +
    ".gn-bk .lb{position:absolute;left:21%;right:24%;top:17%;background:#FFFDF5;border-radius:3px;padding:8px 2px;line-height:1.2;color:#172844}.gn-bk .lb b{display:block;font-size:17px;white-space:nowrap}.gn-bk .lb small{display:block;font-size:11.500px;font-weight:700;margin-top:2px;color:#26344F}.gn-bk .nm{display:block;margin-top:9px;font-size:14px;font-weight:800}.gn-bk .ct{display:block;font-size:12.500px;font-weight:600;color:#33404F}" +
    ".gnx{position:fixed;inset:0;z-index:2147483100;display:flex;flex-direction:column;background:#DDE1E8;color:#172844;font-family:'Pretendard Variable',Pretendard,'Apple SD Gothic Neo',sans-serif;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}.gnx button{font-family:inherit;color:inherit;border:0;background:none;padding:0;cursor:pointer;-webkit-tap-highlight-color:transparent;display:inline-flex;align-items:center;justify-content:center}" +
    ".gn-top{flex:none;display:flex;align-items:center;gap:2px;background:#fff;padding:calc(4px + env(safe-area-inset-top)) 6px 4px}.gn-top button{width:42px;height:42px;border-radius:10px}.gn-top .t{flex:1;text-align:center;font-size:16px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.gn-top .t small{display:block;font-size:12px;font-weight:700;color:#33404F}" +
    ".gn-bar{flex:none;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:2px 4px;background:#F6F7FA;border-top:1px solid #E3E7EE;border-bottom:1px solid #CDD3DE;padding:4px 6px}.gn-bar .r{display:flex;align-items:center;gap:2px}.gn-bar .r button{width:42px;height:40px;border-radius:10px}.gn-bar .r button.on{background:#1D3A6B;color:#fff}.gn-bar .r button:disabled{opacity:.32}.gn-bar i.v{width:1px;height:24px;background:#CDD3DE;margin:0 4px}" +
    ".gn-bar{position:relative;z-index:2}@media(max-width:640px){.gn-bar .pal{position:absolute;top:calc(100% + 8px);left:50%;transform:translateX(-50%);background:#fff;border-radius:999px;box-shadow:0 4px 14px rgba(23,40,68,.28);padding:3px 10px}}.gn-bar .c button{width:34px;height:36px}.gn-bar .c button span{display:block;width:22px;height:22px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px #B9C1CE}.gn-bar .c button.on{background:none}.gn-bar .c button.on span{box-shadow:0 0 0 3px #1D3A6B}.gn-bar .z button{width:34px;height:36px}.gn-bar .z button span{display:block;border-radius:50%;background:#172844}.gn-bar .z button.on{background:#D7E0EF}" +
    ".gn-sc{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:pan-x pan-y}.gn-sc.dr{touch-action:none;cursor:crosshair}.gn-in{margin:0 auto;padding:14px 0 70px}.gn-pg{position:relative;margin:0 auto 14px;background:#FFFEFA;box-shadow:0 2px 9px rgba(28,42,74,.22);border-radius:2px;overflow:hidden}.gn-pg canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.gn-pg canvas+canvas{mix-blend-mode:multiply}" +
    ".gn-add{display:flex!important;gap:6px;margin:4px auto 0;padding:11px 18px!important;border-radius:999px;background:#fff!important;font-size:15px;font-weight:800;box-shadow:0 2px 6px rgba(28,42,74,.18)}.gn-no{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(14px + env(safe-area-inset-bottom));background:rgba(23,40,68,.86);color:#fff;border-radius:999px;padding:5px 14px;font-size:13.500px;font-weight:700;pointer-events:none}" +
    ".gn-pop{position:absolute;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));max-width:460px;margin:0 auto;display:flex;align-items:center;gap:6px;background:#fff;border-radius:16px;box-shadow:0 8px 26px rgba(23,40,68,.32);padding:8px 8px 8px 16px}.gn-pop b{flex:1;font-size:17px;min-width:0;overflow-wrap:anywhere}.gn-pop button{height:42px;padding:0 12px!important;gap:5px;border-radius:11px;font-size:14px;font-weight:800;background:#EEF2F8!important}.gn-pop button.d{color:#A52A24}" +
    ".gn-sh{position:absolute;inset:0;background:rgba(18,30,54,.42);display:flex;align-items:flex-end;justify-content:center}.gn-sh>div{box-sizing:border-box;width:100%;max-width:720px;max-height:82%;overflow:auto;background:#F6F7FA;border-radius:20px 20px 0 0;padding:14px 16px calc(20px + env(safe-area-inset-bottom))}.gn-sh .h{display:flex;align-items:center;justify-content:space-between;font-size:17px;font-weight:800}.gn-sh .h button{width:42px;height:42px}.gn-sh h4{margin:14px 0 8px;font-size:15px}.gn-th{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:14px}.gn-th button{flex-direction:column;font-size:13.500px;font-weight:800;gap:5px}.gn-th canvas{width:100%;border-radius:3px;box-shadow:0 1px 5px rgba(28,42,74,.28);background:#fff}.gn-th .on canvas{box-shadow:0 0 0 3px #1D3A6B}" +
    ".gn-op{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px}.gn-op button{flex-direction:column;gap:3px;min-height:62px;background:#fff!important;border:2px solid #D5DCE6!important;border-radius:12px;font-size:13px;font-weight:800}.gn-op button.on{border-color:#E95721!important}.gn-op button b{font-size:19px;line-height:1.25}.gn-wide{width:100%;min-height:48px;border-radius:12px;font-size:15.500px;font-weight:800;background:#1D3A6B!important;color:#fff!important;margin-top:10px;gap:8px}.gn-wide.w{background:#fff!important;color:#172844!important;border:1.500px solid #C8D0DD!important}.gn-on{overflow:hidden!important}@media(min-width:600px){.gn-shelf{grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:26px 24px}.gn-bk .lb b{font-size:21px}.gn-bk .lb small{font-size:13px}}";
  document.head.appendChild(st);
}
function gnDayNm(k) { if (k === "all") return "전체 단어장"; var d = new Date(k + "T00:00:00"); return d.getMonth() + 1 + "월 " + d.getDate() + "일 (" + "일월화수목금토"[d.getDay()] + ")"; }
function gnJ(k, v) { if (v !== undefined) { ls(k, JSON.stringify(v)); return v; } try { return JSON.parse(ls(k) || "{}") || {}; } catch (e) { return {}; } }
// ---------- 책장 ----------
function viewEbVoc() {
  var h = location.hash.replace(/^#\/?/, "").split("?")[0].split("/");
  if (h[2] === "list") return viewEbVocL();
  if (h[2] === "n" && h[3]) return gnOpen(decodeURIComponent(h[3]));
  gnClose(); ebStyle(); vxStyle(); gnStyle();
  render(topbar("내 단어장") + '<div class="empty">불러오는 중…</div>'); bindCommon();
  var at = location.hash;
  Promise.race([vxSentFix(), new Promise(function (r) { setTimeout(r, 4000); })]).then(function () { return ebNotes().catch(function () { return []; }); }).then(function (NT) {
    if (location.hash !== at) return;
    var L = ebVoc(), D = {}, C = {}; L.forEach(function (v) { var k = vxDay(v.t); D[k] = (D[k] || 0) + 1; }); (NT || []).forEach(function (n) { var k = vxDay(n.t); C[k] = (C[k] || 0) + 1; });
    var K = Object.keys(D).sort().reverse();
    function bk(k, c, a, b, ct) { return `<button class="gn-bk" data-gn="${k}"><span class="cv" style="background:linear-gradient(120deg,rgba(255,255,255,.16),rgba(255,255,255,0) 60%),${c}"><span class="lb"><b>${a}</b><small>${b}</small></span></span><span class="nm">${gnDayNm(k)}</span><span class="ct">${ct}</span></button>`; }
    render(topbar("내 단어장") + (L.length ? `<div class="card"><div class="gn-shelf">` + bk("all", "#172844", "전체", "MY WORDS", "단어 " + L.length + "개") +
      K.map(function (k) { var d = new Date(k + "T00:00:00"); return bk(k, GN_CV[Math.floor(d.getTime() / 864e5 + 1) % GN_CV.length], d.getMonth() + 1 + "/" + d.getDate(), "VOCA", "단어 " + D[k] + "개" + (C[k] ? " · 캡처 " + C[k] + "장" : "")); }).join("") + `</div></div>` : `<div class="empty">아직 저장한 단어가 없어요. 교재 쪽이나 문제에서 모르는 단어를 눌러 보세요.</div>`) +
      `<div style="display:grid;gap:8px;margin-top:10px">${L.length ? '<button class="btn ghost" data-go="#/eb/voc/list">목록으로 보기</button>' : ""}<button class="btn ghost" data-go="#/eb/note">필기 노트 (캡처 모음)</button><button class="btn ghost" data-go="#/eb${ls("eball") === "1" ? "/all" : ""}">교재 목차로</button></div>`);
    bindCommon();
    app.querySelectorAll("[data-gn]").forEach(function (b) { b.onclick = function () { gnFrom = true; go("#/eb/voc/n/" + b.dataset.gn); }; });
  });
}
var gnFrom = false;
// ---------- 종이에 단어 배치 ----------
function gnFont(w, px) { var th = VX_TH[vxTh()]; return w + " " + (px * th.hs).toFixed(1) + "px " + th.hw + ",'Gowun Dodum','Noto Sans KR',sans-serif"; }
function gnWrap(x, t, w, f) {
  x.font = f; var out = [], cur = "";
  String(t || "").split(/(\s+)/).forEach(function (k) { var nx = cur + k; if (x.measureText(nx).width > w && cur.trim()) { out.push(cur.trim()); cur = k.trim(); } else cur = nx; while (x.measureText(cur).width > w && cur.length > 1) { var n = cur.length - 1; while (n > 1 && x.measureText(cur.slice(0, n)).width > w) n--; out.push(cur.slice(0, n)); cur = cur.slice(n); } });
  if (cur.trim()) out.push(cur.trim()); return out;
}
function gnKey(v) { return "w:" + (v.t || 0) + "|" + (v.w || "").toLowerCase(); }
function gnLayout(day, V, N) {
  var x = document.createElement("canvas").getContext("2d"), L = GN_L, ML = 50, CW = 266, GAP = 20, P = [], top0 = L * 4, topN = L * 2, bot = GN_H - L * 1.5, Y = [0, 0];
  function page() { P.push({ k: "pg:" + day + ":" + P.length, cards: [], first: !P.length }); Y = P.length === 1 ? [top0, top0] : [topN, topN]; }
  if (V.length || !N.length) page();
  V.forEach(function (v) {
    var c = { k: gnKey(v), v: v, w: CW, r: [] }, y = 0, f, tw = CW - 4;
    function row(o) { o.y = y; c.r.push(o); y += L; }
    f = gnFont(700, 25); gnWrap(x, v.w, tw, f).forEach(function (t) { row({ t: t, f: f, x: 0, b: "w" }); });
    if (v.ps) { x.font = gnFont(400, 14); var pw = Math.min(tw, x.measureText(v.ps).width + 16), l = c.r[c.r.length - 1]; x.font = f; var lw = x.measureText(l.t).width; if (lw + 10 + pw <= tw) l.ps = { x: lw + 10, w: pw }; else row({ t: "", f: f, x: 0, ps: { x: 0, w: pw } }); }
    var my = y; f = gnFont(400, 19); gnWrap(x, (v.mn || "") + (v.bs && v.bs !== v.w ? " (원형 " + v.bs + ")" : ""), tw, f).forEach(function (t) { x.font = f; c.tw = Math.max(c.tw || 0, x.measureText(t).width); row({ t: t, f: f, x: 0 }); }); c.ty = my; c.th = y - my;
    f = gnFont(400, 17); var S = gnWrap(x, v.s, tw - 12, f), Q = v.q || [], sy = y, A = S.concat(Q), hk = vxHitLine(A, v);
    S.forEach(function (t, i) { row({ t: t, f: f, x: 12, h: hk === i }); });
    x.font = f; if (Q.length && Q.every(function (t) { return x.measureText(t).width < (tw - 18) / 2; })) for (var i = 0; i < Q.length; i += 2) row({ t: Q[i], f: f, x: 12, h: hk === S.length + i, t2: Q[i + 1], x2: 12 + (tw - 6) / 2, h2: hk === S.length + i + 1 });
    else Q.forEach(function (t, i) { gnWrap(x, t, tw - 12, f).forEach(function (u) { row({ t: u, f: f, x: 12, h: hk === S.length + i }); }); });
    if (y > sy) c.bar = [sy, y];
    if (v.b) row({ t: (v.b || "") + (v.p ? " · " + ebPg(v.p) : ""), f: gnFont(400, 13), x: 0 });
    c.h = y;
    var j = Y[1] < Y[0] ? 1 : 0; if (Y[j] + y > bot) { j = 1 - j; if (Y[j] + y > bot) { page(); j = 0; } }
    c.x = ML + 8 + j * (CW + GAP); c.y = Y[j]; Y[j] += y + L; P[P.length - 1].cards.push(c);
  });
  N.forEach(function (n) { P.push({ k: "n:" + n.id, cards: [], cap: n }); });
  for (var b = 0, nb = gnJ("gnblank")[day] || 0; b < nb; b++) P.push({ k: "pg:" + day + ":b" + b, cards: [], blank: true });
  return P;
}
function gnPaper(x, kind) {
  x.fillStyle = "#FFFEFA"; x.fillRect(0, 0, GN_W, GN_H); var L = GN_L, i, j; x.lineWidth = 0.8;
  if (kind === "line" || kind === "grid") { x.strokeStyle = "#CFE0F0"; x.beginPath(); for (i = L * 2; i < GN_H; i += L) { x.moveTo(0, i); x.lineTo(GN_W, i); } if (kind === "grid") for (i = L; i < GN_W; i += L) { x.moveTo(i, 0); x.lineTo(i, GN_H); } x.stroke(); }
  if (kind === "dot") { x.fillStyle = "#B9C6D6"; for (i = L; i < GN_H; i += L) for (j = L / 2; j < GN_W; j += L) x.fillRect(j - 0.8, i - 0.8, 1.6, 1.6); }
  if (kind === "line") { x.strokeStyle = "#F2A3A3"; x.lineWidth = 1.2; x.beginPath(); x.moveTo(47, 0); x.lineTo(47, GN_H); x.stroke(); }
}
function gnHi(x, t, v, X, Y) {
  var m = null; [vxWordRe(v.o), vxWordRe(v.w), vxWordRe(v.w, true)].some(function (re) { m = re && re.exec(t); return m; }); if (!m) return;
  var a = x.measureText(t.slice(0, m.index + m[1].length)).width, w = x.measureText(m[2]).width; x.save(); x.globalAlpha = 0.75; x.fillStyle = "#FFE476"; ebRR(x, X + a - 2, Y - 11, w + 4, 14, 4); x.fill(); x.restore();
}
function gnDrawPage(x, p, o) {
  gnPaper(x, o.paper); x.textBaseline = "alphabetic"; var INK = "#1B2A4A", B = 20;
  if (p.cap) {
    x.fillStyle = INK; x.font = gnFont(700, 20); x.fillText((p.cap.b || "") + " · " + ebPg(p.cap.p), 58, GN_L * 2 - 6);
    if (p.im) { var s = Math.min((GN_W - 76) / p.im.width, (GN_H - 130 - (p.cap.memo ? 60 : 0)) / p.im.height), iw = p.im.width * s, ih = p.im.height * s; x.drawImage(p.im, 58 + (GN_W - 76 - iw) / 2, GN_L * 2 + 8, iw, ih); if (p.cap.memo) { x.font = gnFont(400, 18); gnWrap(x, p.cap.memo, GN_W - 80, x.font).slice(0, 2).forEach(function (t, i) { x.fillText(t, 58, GN_L * 2 + ih + 34 + i * GN_L); }); } }
    return;
  }
  if (p.first) { x.font = gnFont(700, 32); var tw = x.measureText(o.title).width; x.fillStyle = "#FFD9C7"; x.fillRect(56, GN_L * 2 + 4, tw + 8, 14); x.fillStyle = INK; x.fillText(o.title, 60, GN_L * 2 + 14); x.font = gnFont(400, 17); x.textAlign = "right"; x.fillText("단어 " + o.n + "개", GN_W - 20, GN_L * 2 + 14); x.textAlign = "left"; }
  p.cards.forEach(function (c) {
    if (o.sel === c.k) { x.fillStyle = "rgba(255,225,106,.3)"; ebRR(x, c.x - 6, c.y - 1, c.w + 10, c.h + 4, 8); x.fill(); }
    if (c.bar) { x.fillStyle = "#F2A385"; x.fillRect(c.x + 1, c.y + c.bar[0] + 3, 2.5, c.bar[1] - c.bar[0] - 4); }
    c.r.forEach(function (r) {
      var X = c.x + r.x, Y = c.y + r.y + B; x.font = r.f; if (r.h) gnHi(x, r.t, c.v, X, Y); if (r.h2) gnHi(x, r.t2, c.v, c.x + r.x2, Y);
      x.fillStyle = INK; x.fillText(r.t, X, Y); if (r.t2) x.fillText(r.t2, c.x + r.x2, Y);
      if (r.ps) { x.fillStyle = "#FFE6DA"; ebRR(x, c.x + r.ps.x, Y - 14, r.ps.w, 19, 9); x.fill(); x.fillStyle = "#9A3412"; x.font = gnFont(400, 14); x.fillText(c.v.ps, c.x + r.ps.x + 8, Y, r.ps.w - 12); }
    });
    if (o.tape && !(o.open || {})[c.k]) { var tx = c.x - 2, ty = c.y + c.ty + 2, w = Math.min(c.w, Math.max(70, c.tw + 12)), h = c.th - 2; x.fillStyle = "#A9D6C9"; x.fillRect(tx, ty, w, h); x.fillStyle = "rgba(255,255,255,.4)"; for (var i = 5; i < w - 4; i += 12) x.fillRect(tx + i, ty, 4, h); }
  });
}
function gnStroke(x, s, ox, oy) {
  var p = s.p, n = p.length, i; if (!n) return; x.save(); x.translate(ox, oy); x.lineCap = x.lineJoin = "round"; x.strokeStyle = x.fillStyle = s.c;
  if (s.t === "hl") { x.globalAlpha = 0.5; x.lineWidth = s.s; x.beginPath(); x.moveTo(p[0][0], p[0][1]); if (n === 1) x.lineTo(p[0][0] + 0.1, p[0][1]); for (i = 1; i < n; i++) { var m = [(p[i - 1][0] + p[i][0]) / 2, (p[i - 1][1] + p[i][1]) / 2]; x.quadraticCurveTo(p[i - 1][0], p[i - 1][1], m[0], m[1]); } if (n > 1) x.lineTo(p[n - 1][0], p[n - 1][1]); x.stroke(); }
  else if (n === 1) { x.beginPath(); x.arc(p[0][0], p[0][1], s.s * 0.6, 0, 6.3); x.fill(); }
  else { var a = p[0]; for (i = 1; i < n; i++) { var b = i === n - 1 ? p[i] : [(p[i][0] + p[i + 1 < n ? i + 1 : i][0]) / 2, (p[i][1] + p[i + 1 < n ? i + 1 : i][1]) / 2]; x.lineWidth = s.s * (p[i][2] ? 0.45 + p[i][2] * 1.1 : 1); x.beginPath(); x.moveTo(a[0], a[1]); x.quadraticCurveTo(p[i][0], p[i][1], b[0], b[1]); x.stroke(); a = b; } }
  x.restore();
}
function gnAnch(p) { var A = {}; A[p.k] = [0, 0]; p.cards.forEach(function (c) { A[c.k] = [c.x, c.y]; }); return A; }
function gnInkDraw(x, p, ink) { var A = gnAnch(p); ink.forEach(function (s) { var a = A[s.a]; if (a) gnStroke(x, s, a[0], a[1]); }); }
// ---------- 노트 펼치기 ----------
function gnClose() { if (!GN) return; var g = GN; GN = null; try { g.el.remove(); g.io.disconnect(); } catch (e) { } document.documentElement.classList.remove("gn-on"); document.body.classList.remove("gn-on"); }
window.addEventListener("hashchange", function () { if (GN && !/^#\/eb\/voc\/n\//.test(location.hash)) gnClose(); });
window.addEventListener("resize", function () { if (GN && GN.size) GN.size(); });
function gnOpen(day) {
  gnClose(); ebStyle(); vxStyle(); gnStyle();
  if (day !== "all" && !/^\d{4}-\d\d-\d\d$/.test(day)) return go("#/eb/voc");
  render(topbar("내 단어장") + '<div class="empty">노트를 펼치는 중…</div>'); bindCommon();
  var at = location.hash, G;
  Promise.race([vxSentFix(), new Promise(function (r) { setTimeout(r, 4000); })]).then(function () { return Promise.all([ebInkGet("gnv"), day === "all" ? [] : ebNotes().catch(function () { return []; })]); }).then(function (R) {
    var N = (R[1] || []).filter(function (n) { return vxDay(n.t) === day; });
    function words() { return ebVoc().filter(function (v) { return day === "all" || vxDay(v.t) === day; }).reverse(); }
    var V = words(); return vxFonts(gnTxt(V), vxTh()).then(function () { if (location.hash !== at) return; if (!V.length && !N.length) return go("#/eb/voc"); start(V, N, R[0] || [], words); });
  });
  function gnTxt(V) { return V.map(function (v) { return [v.w, v.ps, v.mn, v.s, (v.q || []).join(" "), v.b].join(" "); }).join(" ") + "전체단어장월일개쪽원형()"; }
  function start(V, N, INK, words) {
    var set = gnJ("gnset"), el = document.createElement("div"); el.className = "gnx"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", gnDayNm(day));
    G = GN = { el: el, tool: "hand", z: 1, tape: false, open: {}, undo: [], redo: [], ink: INK, pc: set.pc || 0, hc: set.hc || 0, ps: set.ps == null ? 1 : set.ps, hs: set.hs == null ? 1 : set.hs, paper: set.paper || "line", pen: false, sel: null, cur: 0 };
    el.innerHTML = `<div class="gn-top"><button data-a="back" aria-label="책장으로">${gnIc(GN_I.back, 26)}</button><button data-a="grid" aria-label="쪽 모아보기">${gnIc(GN_I.grid)}</button><div class="t">${gnDayNm(day)}<small></small></div><button data-a="set" aria-label="글꼴과 종이">${gnIc(GN_I.set)}</button><button data-a="share" aria-label="PDF 보내기">${gnIc(GN_I.share)}</button></div><div class="gn-bar"></div><div class="gn-sc"><div class="gn-in"></div></div><div class="gn-no"></div>`;
    document.body.appendChild(el); document.documentElement.classList.add("gn-on"); document.body.classList.add("gn-on");
    var bar = el.querySelector(".gn-bar"), sc = el.querySelector(".gn-sc"), inn = el.querySelector(".gn-in"), no = el.querySelector(".gn-no"), P = [], pel = [];
    function keep() { gnJ("gnset", { pc: G.pc, hc: G.hc, ps: G.ps, hs: G.hs, paper: G.paper }); }
    function opt() { return { paper: G.paper, title: gnDayNm(day), n: V.length, tape: G.tape, open: G.open, sel: G.sel }; }
    var svT = 0; function save() { clearTimeout(svT); svT = setTimeout(function () { ebInkPut("gnv", G.ink); }, 150); }
    function drawBar() {
      function b(a, ic, t, on, dis) { return `<button data-a="${a}" class="${on ? "on" : ""}" aria-label="${t}" title="${t}" ${dis ? "disabled" : ""}>${gnIc(GN_I[ic])}</button>`; }
      var T = G.tool, hl = T === "hl", C = hl ? GN_HLC : GN_COL, ci = hl ? G.hc : G.pc, si = hl ? G.hs : G.ps;
      bar.innerHTML = `<div class="r">${b("hand", "hand", "보기", T === "hand")}${b("pen", "pen", "펜", T === "pen")}${b("hl", "hl", "형광펜", hl)}${b("er", "er", "지우개", T === "er")}<i class="v"></i>${b("tape", "tape", "뜻 가리기", G.tape)}<i class="v"></i>${b("un", "un", "되돌리기", false, !G.undo.length)}${b("re", "re", "다시 하기", false, !G.redo.length)}</div>` +
        (T === "pen" || hl ? `<div class="r pal"><div class="r c">${C.map(function (c, i) { return `<button data-c="${i}" class="${i === ci ? "on" : ""}" aria-label="색 ${i + 1}"><span style="background:${c}"></span></button>`; }).join("")}</div><i class="v"></i><div class="r z">${[6, 10, 15].map(function (d, i) { return `<button data-s="${i}" class="${i === si ? "on" : ""}" aria-label="굵기 ${i + 1}"><span style="width:${d}px;height:${d}px"></span></button>`; }).join("")}</div></div>` : "");
      sc.classList.toggle("dr", T !== "hand");
    }
    // 쪽: 화면 근처 것만 그려 둔다(메모리)
    function paint(i, what) {
      var e = pel[i], p = P[i]; if (!e || !e._on) return;
      if (what !== "ink") { var x = e._a.getContext("2d"); x.setTransform(GN_R, 0, 0, GN_R, 0, 0); gnDrawPage(x, p, opt()); if (p.cap && !p.im && !p.ld) { p.ld = 1; ebLoadImg(p.cap.img).then(function (m) { p.im = m; paint(i); }); } }
      if (what !== "base") { var y = e._b.getContext("2d"); y.setTransform(1, 0, 0, 1, 0, 0); y.clearRect(0, 0, e._b.width, e._b.height); y.setTransform(GN_R, 0, 0, GN_R, 0, 0); gnInkDraw(y, p, G.ink); }
    }
    function all(w) { pel.forEach(function (e, i) { paint(i, w); }); }
    function vis(e, on) {
      if (on === !!e._on) return; e._on = on;
      if (on) { ["_a", "_b"].forEach(function (k) { var c = e[k] = document.createElement("canvas"); c.width = GN_W * GN_R; c.height = GN_H * GN_R; e.appendChild(c); }); paint(e._i); }
      else ["_a", "_b"].forEach(function (k) { e[k].width = 0; e[k].remove(); e[k] = null; });
    }
    G.io = new IntersectionObserver(function (E) { E.forEach(function (n) { vis(n.target, n.isIntersecting); }); }, { root: sc, rootMargin: "900px 200px" });
    function size() { var w = Math.min(sc.clientWidth - 16, 820) * G.z, w1 = Math.round(w); inn.style.width = Math.max(sc.clientWidth, w1 + 16) + "px"; pel.forEach(function (e) { e.style.width = w1 + "px"; e.style.height = Math.round(w1 * GN_H / GN_W) + "px"; }); where(); }
    G.size = size;
    function where() { var m = sc.scrollTop + sc.clientHeight / 2, c = 0; pel.forEach(function (e, i) { if (e.offsetTop - sc.offsetTop <= m) c = i; }); G.cur = c; no.textContent = c + 1 + " / " + pel.length + "쪽"; }
    function build() {
      G.io.disconnect(); P = gnLayout(day, V, N); inn.innerHTML = ""; pel = P.map(function (p, i) { var e = document.createElement("div"); e.className = "gn-pg"; e._i = i; inn.appendChild(e); return e; });
      var a = document.createElement("button"); a.className = "gn-add"; a.innerHTML = gnIc(GN_I.plus, 18) + "빈 쪽 추가"; a.onclick = function () { var b = gnJ("gnblank"); b[day] = (b[day] || 0) + 1; gnJ("gnblank", b); build(); sc.scrollTop = pel[pel.length - 1].offsetTop - 70; }; inn.appendChild(a);
      el.querySelector(".t small").textContent = "단어 " + V.length + "개" + (N.length ? " · 캡처 " + N.length + "장" : ""); size(); pel.forEach(function (e) { G.io.observe(e); });
    }
    sc.addEventListener("scroll", where, { passive: true });
    // 필기
    var st = null, pinch = null, pan = null, down = null;
    function pos(e, pe) { var r = pe.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * GN_W, (e.clientY - r.top) / r.height * GN_H, e.pointerType === "pen" ? Math.round(e.pressure * 100) / 100 : 0]; }
    function r1(q) { return [Math.round(q[0] * 10) / 10, Math.round(q[1] * 10) / 10].concat(q[2] ? [q[2]] : []); }
    function card(p, q, m) { return p.cards.filter(function (c) { return q[0] >= c.x - m && q[0] <= c.x + c.w + m && q[1] >= c.y - m && q[1] <= c.y + c.h + m; })[0]; }
    function commit(op) { G.undo.push(op); if (G.undo.length > 80) G.undo.shift(); G.redo = []; save(); drawBar(); }
    function live() {
      if (!st || st.raf) return; st.raf = requestAnimationFrame(function () { if (!st) return; st.raf = 0; var c = st.pe._b; if (!c) return; var x = c.getContext("2d"); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); x.drawImage(st.bg, 0, 0); x.setTransform(GN_R, 0, 0, GN_R, 0, 0); gnStroke(x, st.s, st.o[0], st.o[1]); });
    }
    function rub(q) {
      var p = P[st.pe._i], A = gnAnch(p), R2 = 11, hit = false;
      G.ink = G.ink.filter(function (s) { var a = A[s.a]; if (!a) return true; var k = s.p.some(function (t, i) { var n = s.p[i + 1] || t, x0 = t[0] + a[0], y0 = t[1] + a[1], dx = n[0] - t[0], dy = n[1] - t[1], l = dx * dx + dy * dy, u = l ? Math.max(0, Math.min(1, ((q[0] - x0) * dx + (q[1] - y0) * dy) / l)) : 0; return Math.hypot(q[0] - x0 - u * dx, q[1] - y0 - u * dy) < R2 + s.s / 2; }); if (k) { st.del.push(s); hit = true; } return !k; });
      if (hit) paint(st.pe._i, "ink");
    }
    function drop() { if (!st) return; var s = st; st = null; if (s.del && s.del.length) { G.ink = G.ink.concat(s.del); } paint(s.pe._i, "ink"); }
    sc.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "mouse" && e.button) return; if (e.pointerType === "pen") G.pen = true;
      var pe = e.target.closest && e.target.closest(".gn-pg"); down = { x: e.clientX, y: e.clientY, pe: pe, t: Date.now() };
      if (G.tool === "hand" || pinch || st) return;
      if (e.pointerType === "touch" && (G.pen || !pe)) { pan = { id: e.pointerId, x: e.clientX, y: e.clientY }; return; }   // 펜을 쓰면 손가락은 넘기기 전용 (손바닥 방지)
      if (!pe || !pe._on) return; e.preventDefault(); try { sc.setPointerCapture(e.pointerId); } catch (x) { }
      var q = pos(e, pe), p = P[pe._i];
      if (G.tool === "er") { st = { id: e.pointerId, pe: pe, del: [] }; rub(q); return; }
      var c = card(p, q, 8), o = c ? [c.x, c.y] : [0, 0], hl = G.tool === "hl", bg = document.createElement("canvas"); bg.width = pe._b.width; bg.height = pe._b.height; bg.getContext("2d").drawImage(pe._b, 0, 0);
      st = { id: e.pointerId, pe: pe, o: o, bg: bg, s: { a: c ? c.k : p.k, t: hl ? "hl" : "pen", c: hl ? GN_HLC[G.hc] : GN_COL[G.pc], s: hl ? GN_HSZ[G.hs] : GN_PSZ[G.ps], p: [r1([q[0] - o[0], q[1] - o[1], q[2]])] } }; live();
    });
    sc.addEventListener("pointermove", function (e) {
      if (pan && pan.id === e.pointerId && !pinch) { sc.scrollLeft -= e.clientX - pan.x; sc.scrollTop -= e.clientY - pan.y; pan.x = e.clientX; pan.y = e.clientY; return; }
      if (!st || st.id !== e.pointerId) return; e.preventDefault();
      var E = e.getCoalescedEvents ? e.getCoalescedEvents() : []; if (!E.length) E = [e];
      E.forEach(function (v) { var q = pos(v, st.pe); if (st.del) return rub(q); var P0 = st.s.p, l = P0[P0.length - 1], n = r1([q[0] - st.o[0], q[1] - st.o[1], q[2]]); if (Math.hypot(n[0] - l[0], n[1] - l[1]) >= 0.8) P0.push(n); }); if (!st.del) live();
    });
    function up(e) {
      if (pan && pan.id === e.pointerId) pan = null;
      if (!st || st.id !== e.pointerId) return; var s = st; if (e.type === "pointercancel") return drop(); st = null;
      if (s.del) { if (s.del.length) commit({ del: s.del }); return; }
      G.ink.push(s.s); commit({ add: [s.s] }); paint(s.pe._i, "ink");
    }
    sc.addEventListener("pointerup", up); sc.addEventListener("pointercancel", up);
    // 두 손가락: 확대·이동
    sc.addEventListener("touchstart", function (e) {
      if (G.tool !== "hand") e.stopPropagation();   // 왼쪽 끝에서 쓰다가 '뒤로가기'로 넘어가지 않게
      if (e.touches.length !== 2) return; e.stopPropagation(); if (st && (st.del || st.s.p.length < 14)) drop(); if (st) return; pan = null; var a = e.touches[0], b = e.touches[1]; pinch = { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), z: G.z, x: (a.clientX + b.clientX) / 2, y: (a.clientY + b.clientY) / 2 };
    }, { passive: true });
    sc.addEventListener("touchmove", function (e) {
      if (!pinch || e.touches.length !== 2) return; if (e.cancelable) e.preventDefault(); var a = e.touches[0], b = e.touches[1], d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), mx = (a.clientX + b.clientX) / 2, my = (a.clientY + b.clientY) / 2;
      zoom(Math.max(1, Math.min(4, pinch.z * d / pinch.d)), pinch.x, pinch.y, mx, my); pinch.x = mx; pinch.y = my;
    }, { passive: false });
    function pend(e) { if (pinch && e.touches.length < 2) { pinch = null; down = null; } }
    sc.addEventListener("touchend", pend); sc.addEventListener("touchcancel", pend);
    function zoom(z, x0, y0, x1, y1) {
      var r = sc.getBoundingClientRect(), pe = null; pel.some(function (e) { var b = e.getBoundingClientRect(); pe = e; return b.bottom > y0; }); if (!pe) return;
      var b = pe.getBoundingClientRect(), u = (x0 - b.left) / b.width, v = (y0 - b.top) / b.height; if (Math.abs(z - G.z) > 0.005) { G.z = z; size(); }
      b = pe.getBoundingClientRect(); sc.scrollLeft += b.left + u * b.width - x1; sc.scrollTop += b.top + v * b.height - y1;
    }
    sc.addEventListener("wheel", function (e) { if (!e.ctrlKey) return; e.preventDefault(); zoom(Math.max(1, Math.min(4, G.z * Math.exp(-e.deltaY / 300))), e.clientX, e.clientY, e.clientX, e.clientY); }, { passive: false });
    // 보기: 단어를 누르면 발음, 테이프를 누르면 떼기
    var pop = null; function unsel() { if (pop) pop.remove(); pop = null; no.style.display = ""; if (G.sel) { G.sel = null; all("base"); } }
    sc.addEventListener("click", function (e) {
      var pe = e.target.closest(".gn-pg"); if (G.tool !== "hand" || !pe || !down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 9) return;
      var q = pos(e, pe), c = card(P[pe._i], q, 4); if (!c) return unsel();
      if (G.tape && q[1] >= c.y + c.ty && q[1] <= c.y + c.ty + c.th) { if (G.open[c.k]) delete G.open[c.k]; else G.open[c.k] = 1; return paint(pe._i, "base"); }
      unsel(); G.sel = c.k; paint(pe._i, "base"); ebSayWord(c.v.w);
      pop = document.createElement("div"); pop.className = "gn-pop"; pop.innerHTML = `<b>${esc(c.v.w)}</b><button data-p="say">${gnIc(GN_I.say, 19)}발음</button><button class="d" data-p="del">${gnIc(GN_I.trash, 19)}삭제</button>`; no.style.display = "none"; el.appendChild(pop);
      pop.onclick = function (ev) {
        var b = ev.target.closest("[data-p]"); if (!b) return; if (b.dataset.p === "say") return ebSayWord(c.v.w);
        if (!confirm("'" + c.v.w + "' 단어를 지울까요? 이 단어에 쓴 필기도 같이 지워져요.")) return;
        ls("ebvoc", JSON.stringify(ebVoc().filter(function (v) { return gnKey(v) !== c.k; }))); G.ink = G.ink.filter(function (s) { return s.a !== c.k; }); G.undo = []; G.redo = []; save(); unsel(); V = words(); if (!V.length && !N.length) return leave(); var y = sc.scrollTop; build(); drawBar(); sc.scrollTop = y;
      };
    });
    function leave() { if (gnFrom) { gnFrom = false; history.back(); } else go("#/eb/voc"); }
    function sheet(t, html) { var s = document.createElement("div"); s.className = "gn-sh"; s.innerHTML = `<div><div class="h">${t}<button data-x aria-label="닫기">${gnIc(GN_I.x)}</button></div>${html}</div>`; s.onclick = function (e) { if (e.target === s || e.target.closest("[data-x]")) s.remove(); }; el.appendChild(s); return s; }
    function pdf(share, btn) {
      var old = btn.innerHTML; btn.disabled = true; btn.textContent = "PDF 만드는 중…";
      ebLoadJsPDF().then(function (J) {
        var doc = new J({ unit: "pt", format: "a4" }), o = opt(), c = document.createElement("canvas"), i = 0; o.tape = false; o.sel = null; c.width = GN_W * GN_R; c.height = GN_H * GN_R;
        function next() {
          if (i >= P.length) return; var p = P[i]; return (p.cap && !p.im ? ebLoadImg(p.cap.img).then(function (m) { p.im = m; }) : Promise.resolve()).then(function () {
            var x = c.getContext("2d"), k = document.createElement("canvas"); x.setTransform(GN_R, 0, 0, GN_R, 0, 0); gnDrawPage(x, p, o); k.width = c.width; k.height = c.height; var y = k.getContext("2d"); y.setTransform(GN_R, 0, 0, GN_R, 0, 0); gnInkDraw(y, p, G.ink);
            x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = "multiply"; x.drawImage(k, 0, 0); x.globalCompositeOperation = "source-over"; if (i) doc.addPage(); doc.addImage(c.toDataURL("image/jpeg", 0.9), "JPEG", 0, 0, 595.28, 841.89); i++; return new Promise(function (r) { setTimeout(r, 0); }).then(next);
          });
        }
        return next().then(function () {
          var name = "메이크토익_내단어장_" + (day === "all" ? "전체_" + vxDay() : day) + ".pdf", f = null; try { f = new File([doc.output("blob")], name, { type: "application/pdf" }); } catch (e) { }
          if (share && f && navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f], title: "메이크토익 내 단어장" }).catch(function (e) { if (e && e.name === "NotAllowedError") doc.save(name); }); else { doc.save(name); if (share) alert("이 기기에서는 바로 보내기가 안 돼서 PDF 파일로 저장했어요."); }
        });
      }).catch(function () { alert("PDF를 만들지 못했어요. 인터넷 연결을 확인해 주세요."); }).then(function () { btn.disabled = false; btn.innerHTML = old; });
    }
    el.addEventListener("click", function (e) {
      var b = e.target.closest("[data-a],[data-c],[data-s]"); if (!b || b.closest(".gn-sh")) return; var d = b.dataset, hl = G.tool === "hl";
      if (d.c != null) { G[hl ? "hc" : "pc"] = +d.c; keep(); return drawBar(); } if (d.s != null) { G[hl ? "hs" : "ps"] = +d.s; keep(); return drawBar(); }
      if (/^(hand|pen|hl|er)$/.test(d.a)) { G.tool = d.a; unsel(); return drawBar(); }
      if (d.a === "tape") { G.tape = !G.tape; G.open = {}; unsel(); all("base"); drawBar(); if (G.tape) ebToast2("뜻을 가렸어요 — '보기'에서 테이프를 누르면 떼어져요"); return; }
      if (d.a === "un" || d.a === "re") { var A = d.a === "un" ? G.undo : G.redo, op = A.pop(); if (!op) return; (d.a === "un" ? G.redo : G.undo).push(op); var put = d.a === "un" ? op.del : op.add, cut = d.a === "un" ? op.add : op.del; if (cut) G.ink = G.ink.filter(function (s) { return cut.indexOf(s) < 0; }); if (put) G.ink = G.ink.concat(put); all("ink"); save(); return drawBar(); }
      if (d.a === "back") return leave();
      if (d.a === "grid") {
        var s = sheet("쪽 모아보기", `<div class="gn-th">${P.map(function (p, i) { return `<button data-t="${i}" class="${i === G.cur ? "on" : ""}"><canvas width="${GN_W / 2}" height="${Math.round(GN_H / 2)}"></canvas>${i + 1}</button>`; }).join("")}</div>`);
        s.querySelectorAll("canvas").forEach(function (c, i) { setTimeout(function () { if (!c.isConnected) return; var x = c.getContext("2d"); x.setTransform(0.5, 0, 0, 0.5, 0, 0); gnDrawPage(x, P[i], opt()); gnInkDraw(x, P[i], G.ink); }, i * 12); });
        s.querySelectorAll("[data-t]").forEach(function (b) { b.onclick = function () { s.remove(); sc.scrollTop = pel[+b.dataset.t].offsetTop - sc.offsetTop - 10; }; }); return;
      }
      if (d.a === "set") {
        var F = vxTh(), q = sheet("글꼴 · 종이", `<h4>글꼴</h4><div class="gn-op">${Object.keys(VX_TH).map(function (k) { return `<button data-f="${k}" class="${k === F ? "on" : ""}"><b style="font-family:${VX_TH[k].hw.replace(/"/g, "'")},sans-serif">Word 단어</b>${VX_TH[k].nm}</button>`; }).join("")}</div><h4>종이</h4><div class="gn-op">${[["line", "줄 노트"], ["grid", "모눈"], ["dot", "점"], ["none", "무지"]].map(function (k) { return `<button data-pp="${k[0]}" class="${k[0] === G.paper ? "on" : ""}">${k[1]}</button>`; }).join("")}</div>`); Object.keys(VX_TH).forEach(vxCss);
        q.querySelectorAll("[data-f]").forEach(function (b) { b.onclick = function () { ls("vxfont", b.dataset.f); q.remove(); vxFonts(gnTxt(V), b.dataset.f).then(function () { if (GN !== G) return; var y = sc.scrollTop; build(); sc.scrollTop = y; }); }; });
        q.querySelectorAll("[data-pp]").forEach(function (b) { b.onclick = function () { G.paper = b.dataset.pp; keep(); q.remove(); all("base"); }; }); return;
      }
      if (d.a === "share") { var w = sheet("PDF로 내보내기", `<p style="margin:8px 0 2px;font-size:15px;line-height:1.5">단어와 문제, 내가 쓴 필기까지 그대로 들어가요.</p><button class="gn-wide" data-w="1">${gnIc(GN_I.share, 20)}카톡 · 문자로 보내기</button><button class="gn-wide w" data-w="0">PDF 저장</button>`); w.querySelectorAll("[data-w]").forEach(function (b) { b.onclick = function () { pdf(b.dataset.w === "1", b); }; }); }
    });
    function ebToast2(t) { var o = document.createElement("div"); o.className = "gn-no"; o.style.bottom = "auto"; o.style.top = "150px"; o.style.whiteSpace = "nowrap"; o.textContent = t; el.appendChild(o); setTimeout(function () { o.remove(); }, 2200); }
    drawBar(); build();
  }
}
function viewEbVocL() {
  gnClose(); ebStyle(); vxStyle(); var L = ebVoc();
*/});
window.MKST_PATCHES = (window.MKST_PATCHES || []).concat([
 ["function viewEbVoc() {\n  ebStyle(); vxStyle(); var L = ebVoc();\n", FN.replace(/^\n/, "")]
]);
})();
