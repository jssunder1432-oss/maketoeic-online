/* 교재 전자책 = 노트 앱 방식 화면 (2026-12-27, 시즌1·2·3 교재)
   - 교재 쪽 그림·단어 누르기·정답 버튼·음원·해설강의·채점·필기 저장은 기존 코드 그대로 쓰고, 화면 배치와 도구 막대만 새로 짠다
   - 켜고 끄기: GB_BOOKS 에 든 교재만. 학생이 '예전 화면'을 고르면 그 기기에서는 원래 화면 */
(function () {
function T(f) { var s = f.toString(); return s.slice(s.indexOf("/*") + 2, s.lastIndexOf("*/")); }
var FN = T(function () {/*// 교재 노트 화면 — study/booknote.js
var GB_BOOKS = { b1: 1, b2: 1, b3: 1, r1: 1, r2: 1, r3: 1, bb: 1 }, GB = { tool: "hand", redo: [], panel: "", last: 0, dir: 0 };
var GB_COL = { pen: ["#1F2A44", "#E0322B", "#1F5FD6", "#0E9F6E"], pencil: ["#4A4A4A", "#E0322B", "#1F5FD6", "#8A5A2B"], hl: ["#FFE14D", "#8BE38B", "#FF9AD5", "#7FD3FF"], text: ["#E0322B", "#1F2A44", "#1F5FD6", "#0E9F6E"] };
var GB_I = {
  pencil: '<path d="M4 20l1.500-5L16.500 4l3.500 3.500L9 18.500zM14 6.500l3.500 3.500M5.500 15l3.500 3.500"/>', text: '<path d="M5 7V4.500h14V7M12 4.500v15M9 19.500h6"/>', cam: '<path d="M4 8h3.500L9 5.500h6L16.500 8H20v11H4z"/><circle cx="12" cy="13" r="3.500"/>',
  more: '<circle cx="5.500" cy="12" r="1.300"/><circle cx="12" cy="12" r="1.300"/><circle cx="18.500" cy="12" r="1.300"/>', mark: '<path d="M7 4h10v16l-5-4-5 4z"/>', next: '<path d="M9 5l7 7-7 7"/>', ruler: '<path d="M3 15.500L15.500 3 21 8.500 8.500 21zM7 11.500l2 2M10.500 8l2 2M14 4.500l2 2"/>',
  lec: '<rect x="3.500" y="5" width="17" height="14" rx="3"/><path d="M10 9v6l5-3z"/>', aud: '<path d="M4 15v-3a8 8 0 0 1 16 0v3M4 14.500h3V20H5.500A1.500 1.500 0 0 1 4 18.500zM20 14.500h-3V20h1.500a1.500 1.500 0 0 0 1.500-1.500z"/>', ps: '<path d="M4 5.500h6.500L12 7l1.500-1.500H20v13h-6.500L12 20l-1.500-1.500H4zM12 7v13"/>', quiz: '<rect x="5" y="4.500" width="14" height="16" rx="2"/><path d="M9 3.500h6v3H9zM8.500 13l2.300 2.300 4.700-4.800"/>'
};
function gbOn(id) { return !!GB_BOOKS[id] && ls("gboff") !== "1" && !!(window.CSS && window.CSS.supports && window.CSS.supports("selector(:has(a))")); }
function gbStyle() {
  gnStyle(); if (document.getElementById("gb-css")) return; var st = document.createElement("style"); st.id = "gb-css"; var W = "html body .mkst .wrap:has(>.gnb-h)";
  st.textContent = "html:has(.gnb-h),html:has(.gnb-h) body{overflow:hidden!important;height:100%!important}html body:has(.gnb-h) .mkst{transform:none!important;animation:none!important;filter:none!important}" +
    "html:has(.gnb-h) :is(.mk-fab,#mk-fab,.mk-landbtn,#mk-inst),html:has(.gnb-h) .mkst :is(.eb-inkbar,.eb-camf,.eb-audf,.eb-inkf,.eb-posf){display:none!important}" +
    W + "{position:fixed!important;inset:0;z-index:100;margin:0!important;padding:0!important;max-width:none!important;width:auto!important;min-height:0!important;transform:none!important;animation:none!important;display:grid!important;grid-template:'h' auto 't' auto 's' minmax(0,1fr) 'd' auto 'b' auto / minmax(0,1fr);background:#DDE1E8;color:#172844}" +
    W + ">*:not(.gnb-h,.gnb-t,.gnb-d,.gnb-b,.gnb-fit,.gn-sh,#eb-sc,audio,dialog,.eb-pop,.eb-side,.eb-auds,.ebv-md,.eb-toast){display:none!important}" +
    W + ">#eb-sc{grid-area:s;margin:0!important;border:0!important;border-radius:0!important;box-shadow:none!important;background:none!important;max-width:none!important;max-height:none!important;height:auto!important;min-height:0;width:100%!important;display:flex!important;overflow:auto;overscroll-behavior:contain!important;padding:0!important;isolation:isolate}@media(max-width:640px){html body .mkst.eb-inking .wrap:has(>.gnb-h)>#eb-sc{padding-top:54px!important}}" + W + " .eb-ink.on{outline:0!important;box-shadow:none!important;border:0!important}" +
    W + ">#eb-sc>#eb-pg{margin:auto!important;flex:none;background:#fff;box-shadow:0 2px 10px rgba(28,42,74,.28)}" +
    "@keyframes gbN{from{transform:translateX(34px);opacity:.35}}@keyframes gbP{from{transform:translateX(-34px);opacity:.35}}" + W + ">#eb-sc.gbn>#eb-pg{animation:gbN .22s ease-out}" + W + ">#eb-sc.gbp>#eb-pg{animation:gbP .22s ease-out}@media(prefers-reduced-motion:reduce){" + W + ">#eb-sc>#eb-pg{animation:none!important}}" +
    ".gnb-x button:where(:not(.db button)){font-family:inherit;color:#172844;border:0;background:none;padding:0;margin:0;min-width:0;min-height:0;box-shadow:none;cursor:pointer;-webkit-tap-highlight-color:transparent;display:inline-flex;align-items:center;justify-content:center}.gnb-x{-webkit-user-select:none;user-select:none}" +
    ".gnb-h{grid-area:h}.gnb-h.gn-top button{width:42px!important;height:42px!important;border-radius:10px!important}.gnb-t .r button{height:40px!important;border-radius:10px!important}.gnb-t .c button,.gnb-t .z button{height:36px!important}.gnb-h .t{min-width:0}.gnb-h button.on{color:#E95721}.gnb-h button.on svg{fill:#E95721}.gnb-t{grid-area:t}.gnb-t.gn-bar{padding:4px 2px}.gnb-t>.r{gap:0}.gnb-t .r button{width:min(40px,9.8vw)!important}@media(min-width:600px){.gnb-t .r button{width:46px!important}}.gnb-t .pal button.rl{width:auto!important;padding:0 9px;gap:4px;font-size:13px;font-weight:800;height:36px}.gnb-t .pal{white-space:nowrap}.gnb-t .z button{width:32px!important}.gnb-t .c button{width:32px!important}" +
    ".gnb-b{grid-area:b;display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:4px 10px;background:#fff;border-top:1px solid #CDD3DE;padding:5px 8px calc(5px + env(safe-area-inset-bottom))}.gnb-b .n,.gnb-b .p{display:flex;align-items:center;gap:4px}.gnb-b .n button{width:46px!important;height:44px!important;border-radius:11px!important;background:#EEF2F8}.gnb-b .n button:disabled{opacity:.35}.gnb-b .p button{height:44px!important;padding:0 10px!important;gap:5px;border-radius:11px!important;font-size:14px;font-weight:800;background:#EEF2F8}.gnb-b .p button.on{background:#1D3A6B;color:#fff}.gnb-b .p button[hidden]{display:none!important}@media(max-width:430px){.gnb-b{gap:4px 6px;padding-left:4px;padding-right:4px}.gnb-b .n{gap:0}.gnb-b .n button{width:36px!important}.gnb-b .p button{padding:0 7px!important;font-size:13px;gap:3px}.gnb-b .p button svg{width:18px;height:18px}html body .mkst .gnb-b #eb-sel{min-width:82px!important;font-size:13.500px;padding:0}}" +
    "html body .mkst .gnb-b #eb-sel{appearance:none;-webkit-appearance:none;border:0;background:#fff;color:#172844;height:44px;min-width:96px!important;width:auto;flex:none!important;padding:0 6px;margin:0;font:800 15px/1 inherit;font-family:inherit;text-align:center;text-align-last:center;border-radius:11px;box-shadow:none}" +
    ".gnb-d{grid-area:d;display:flex;flex-direction:column;min-height:0;height:min(50vh,490px);background:#F5F7FB;border-top:1px solid #CDD3DE;box-shadow:0 -6px 18px rgba(28,42,74,.14);z-index:3}.gnb-d[hidden]{display:none}.gnb-d .dh{flex:none;display:flex;align-items:center;justify-content:space-between;padding:2px 4px 2px 16px;background:#fff;border-bottom:1px solid #E3E7EE;font-size:16px;font-weight:800}.gnb-d .dh button{width:44px;height:42px}.gnb-d .db{flex:1;min-height:0;overflow:auto;padding:10px 12px 18px;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}.gnb-d .db>*{display:none!important}" +
    ".gnb-d[data-p=lec] .db>.ql-folder,.gnb-d[data-p=aud] .db>#eb-trk,.gnb-d[data-p=ps] .db>#eb-psbox,.gnb-d[data-p=quiz] .db>#eb-qbox{display:block!important;margin:0!important}.gnb-d .ql-folder>.ql-toggle{display:none!important}.gnb-d .ql-folder .ql-panel-body{max-height:none!important}" +
    "html:has(.gnb-h) #mkw-eb{z-index:120!important}html:has(.gnb-h) .mkst>#mkw-eb[style*=\"left: 50%\"],html:has(.gnb-h) .mkst>#mkw-eb[style*=\"left:50%\"]{bottom:calc(66px + env(safe-area-inset-bottom))!important}.gnb-d[data-p=aud] .db>#mkw-eb:not([style*=\"display: none\"]){display:block!important;position:sticky!important;left:auto!important;top:auto!important;bottom:-8px!important;transform:none!important;width:100%!important;border-radius:18px!important;margin:10px 0 0!important;box-shadow:0 -4px 14px rgba(28,42,74,.12)!important}html:has(.gnb-h) #mkw-eb .r button:disabled{display:none}html:has(.gnb-h) #mkw-eb .mkw:not(.pk):not(.hs) .r:nth-of-type(1){display:none}html:has(.gnb-h) .mkst>#mkw-eb{width:min(480px,calc(100% - 16px))!important}@media(max-width:640px){.gnb-d[data-p=aud]{height:56vh}html:has(.gnb-h) #mkw-eb .tip{display:none}}.gnb-d #mkw-eb .mkw-hd{cursor:default!important;touch-action:auto!important}.gnb-d #mkw-eb .mkw-hd>span,.gnb-d #mkw-eb .mkw-hd small{display:none!important}" +
    ".gnb-fit{grid-area:s;justify-self:end;align-self:end;margin:0 12px 12px 0;z-index:2;height:38px!important;padding:0 14px!important;border-radius:999px;background:rgba(23,40,68,.88)!important;color:#fff!important;font-size:13.500px;font-weight:800;border:0;font-family:inherit}.gnb-fit[hidden]{display:none}" +
    "@media(min-width:900px) and (orientation:landscape){" + W + "{grid-template:'h h' auto 't t' auto 's d' minmax(0,1fr) 'b b' auto / minmax(0,1fr) auto}.gnb-d{width:min(400px,38vw);height:auto;border-top:0;border-left:1px solid #CDD3DE}}" +
    W + ">.gn-sh{position:fixed;z-index:20}.gnb-m{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px;margin-top:8px}.gnb-m button{flex-direction:column;gap:5px;min-height:74px;border-radius:14px;background:#fff!important;font-size:13px;font-weight:800;line-height:1.25;padding:8px 4px!important}" +
    ".gnb-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(138px,1fr));gap:14px 12px}.gnb-g button{flex-direction:column;gap:4px;font-size:13.500px;font-weight:800;position:relative}.gnb-g .im{display:block;width:100%;aspect-ratio:1800/1273;background:#fff;border-radius:3px;box-shadow:0 1px 5px rgba(28,42,74,.28);overflow:hidden}.gnb-g img{width:100%;height:100%;display:block}.gnb-g .on .im{box-shadow:0 0 0 3px #1D3A6B}.gnb-g .bd{position:absolute;right:4px;top:4px;display:flex;gap:3px}.gnb-g .bd i{width:24px;height:24px;border-radius:50%;background:#1D3A6B;color:#fff;display:flex;align-items:center;justify-content:center}.gnb-g .bd i.m{background:#E95721}.gnb-s{display:flex;gap:6px;overflow:auto;margin:0 -16px 10px;padding:8px 16px;position:sticky;top:-14px;z-index:2;background:#F6F7FA}.gnb-s button{flex:none;height:38px!important;padding:0 13px!important;border-radius:999px;background:#fff!important;font-size:13.500px;font-weight:800}.gnb-s button.on{background:#1D3A6B!important;color:#fff!important}.gnb-e{padding:26px 8px;text-align:center;font-size:15px;font-weight:700}";
  document.head.appendChild(st);
}
function gbMarks(id, v) { if (v) { ls("ebmk:" + id, JSON.stringify(v)); return v; } try { return JSON.parse(ls("ebmk:" + id) || "[]") || []; } catch (e) { return []; } }
function gbInked(id) { return ebInkDB().then(function (db) { return new Promise(function (res) { var r = db.transaction("p").objectStore("p").getAllKeys(); r.onsuccess = function () { res((r.result || []).filter(function (k) { return String(k).indexOf(id + ":") === 0; }).map(function (k) { return +String(k).slice(id.length + 1); }).filter(Boolean).sort(function (a, b) { return a - b; })); }; r.onerror = function () { res([]); }; }); }).catch(function () { return []; }); }
// 쪽 그림 위에 필기를 얹어 PDF로
function gbPdf(id, m, L, share, name, btn) {
  var old = btn.innerHTML; btn.disabled = true; btn.textContent = "PDF 만드는 중…";
  return ebLoadJsPDF().then(function (J) {
    var doc = null, i = 0;
    function nx() {
      if (i >= L.length) return; var p = L[i++]; btn.textContent = "PDF 만드는 중… " + i + " / " + L.length + "쪽";
      return Promise.all([ebLoadImg(EB_BASE + id + "/i/" + p + ".webp?v=" + (m.v || 1)), ebInkGet(id + ":" + p)]).then(function (R) {
        var im = R[0]; if (!im) throw new Error("img"); var c = document.createElement("canvas"), k = document.createElement("canvas"); c.width = k.width = im.naturalWidth; c.height = k.height = im.naturalHeight;
        var x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0); if (R[1] && R[1].length) { ebInkPaint(k, R[1]); x.drawImage(k, 0, 0); }
        var o = c.width >= c.height ? "l" : "p"; if (!doc) doc = new J({ orientation: o, unit: "mm", format: "a4", compress: true }); else doc.addPage("a4", o);
        var W = o === "l" ? 297 : 210, H = o === "l" ? 210 : 297, r = Math.min(W / c.width, H / c.height); doc.addImage(c.toDataURL("image/jpeg", 0.88), "JPEG", (W - c.width * r) / 2, (H - c.height * r) / 2, c.width * r, c.height * r, undefined, "FAST"); c.width = k.width = 0; return nx();
      });
    }
    return nx().then(function () {
      var f = null; try { f = new File([doc.output("blob")], name, { type: "application/pdf" }); } catch (e) { }
      if (share && f && navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f], title: name }).catch(function (e) { if (e && e.name === "NotAllowedError") doc.save(name); }); else doc.save(name);
    });
  }).catch(function () { alert("PDF를 만들지 못했어요. 인터넷 연결을 확인해 주세요."); }).then(function () { btn.disabled = false; btn.innerHTML = old; });
}
function gbTool(t) {
  GB.tool = t;
  if (t === "hand") { if (EBI.on) ebInkToggle(false); }
  else { EBI.tool = t; EBI.hand = false; if (t === "er" || t === "text") EBI.ruler = false; if (!EBI.on) ebInkToggle(true); else ebInkHand(); }
  if (GB.bar) GB.bar();
}
function gbMount(bk, n, m, sc, pg, goP, ch) {
  var id = bk.id;
  if (!GB_BOOKS[id]) return;
  if (!gbOn(id)) { var nv = app.querySelector(".eb-nav"); if (nv && ls("gboff") === "1") { var bb = document.createElement("button"); bb.className = "btn ghost"; bb.style.cssText = "width:100%;margin-top:8px"; bb.textContent = "노트 화면으로 보기"; bb.onclick = function () { ls("gboff", "0"); viewEbPage(id, n); }; nv.after(bb); } return; }
  gbStyle(); document.documentElement.classList.remove("eb-full");
  var wrap = sc.parentNode, q = function (s) { return wrap.querySelector(s); };
  if (GB.last && GB.last !== n) sc.classList.add(n > GB.last ? "gbn" : "gbp"); GB.last = n; GB.redo = [];
  function mk(c, h) { var e = document.createElement("div"); e.className = "gnb-x " + c; e.innerHTML = h; wrap.appendChild(e); return e; }
  function b(a, ic, t, on, dis, x) { return `<button type="button" data-g="${a}" class="${on ? "on" : ""}" aria-label="${t}" title="${t}" ${dis ? "disabled" : ""}>${gnIc(GB_I[ic] || GN_I[ic])}${x || ""}</button>`; }
  var isM = function () { return gbMarks(id).indexOf(n) >= 0; };
  var h = mk("gnb-h gn-top", b("back", "back", "목차로") + b("grid", "grid", "쪽 모아보기") + `<div class="t">${esc(bk.nm)} · ${ebNo(m, n)}쪽<small>${esc(ch ? ch.t : "")}</small></div>` + b("mark", "mark", "책갈피", isM()) + b("share", "share", "PDF"));
  var t = mk("gnb-t gn-bar", ""), d = mk("gnb-d", '<div class="dh"><span></span><button type="button" data-g="dx" aria-label="접기">' + gnIc(GN_I.x) + '</button></div><div class="db"></div>'), db = d.querySelector(".db");
  var f = mk("gnb-b", '<div class="n">' + b("prev", "back", "이전 쪽", false, n <= 1) + '<span class="se"></span>' + b("next", "next", "다음 쪽", false, n === m.n) + '</div><div class="p">' + [["lec", "강의"], ["aud", "음원"], ["ps", "해석"], ["quiz", "문제"]].map(function (k) { return b("p-" + k[0], k[0], k[1], false, false, k[1]).replace("<button", "<button hidden"); }).join("") + "</div>");
  var sel = q("#eb-sel"); if (sel) f.querySelector(".se").replaceWith(sel);
  var fit = document.createElement("button"); fit.type = "button"; fit.className = "gnb-fit"; fit.hidden = true; wrap.appendChild(fit);
  fit.onclick = function () { var r = sc.getBoundingClientRect(); EBI.zoom.to(1, 0.5, 0.5, r.left + r.width / 2, r.top + r.height / 2); EBI.zoom.keep(); };
  if (window.ResizeObserver) new ResizeObserver(function () { var z = EBI.zoom ? EBI.zoom.get() : 1; fit.hidden = !(z > 1.02); fit.textContent = "맞춤 " + Math.round(z * 100) + "%"; }).observe(pg);
  d.hidden = true;
  // 도구 막대
  function bar() {
    if (!t.isConnected) return; var T = EBI.on ? EBI.tool : "hand", C = GB_COL[T];
    t.innerHTML = `<div class="r">${b("t-hand", "hand", "보기 · 단어 누르기", T === "hand")}${b("t-pen", "pen", "볼펜", T === "pen")}${b("t-pencil", "pencil", "연필", T === "pencil")}${b("t-hl", "hl", "형광펜", T === "hl")}${b("t-er", "er", "지우개", T === "er")}${b("t-text", "text", "글자", T === "text")}${b("un", "un", "되돌리기", false, !EBI.hist.length)}${b("re", "re", "다시 하기", false, !GB.redo.length)}${b("cap", "cam", "캡처")}${b("more", "more", "더보기")}</div>` +
      (C || T === "er" ? `<div class="r pal">${C ? `<div class="r c">${C.map(function (c, i) { return `<button type="button" data-gc="${c}" class="${EBI.c[T] === c ? "on" : ""}" aria-label="색 ${i + 1}"><span style="background:${c}"></span></button>`; }).join("")}</div><i class="v"></i><div class="r z">${[6, 10, 15].map(function (s, i) { return `<button type="button" data-gw="${i}" class="${EBI.w[T] === i ? "on" : ""}" aria-label="굵기 ${i + 1}"><span style="width:${s}px;height:${s}px"></span></button>`; }).join("")}</div>` : ""}${C && T !== "text" ? `<i class="v"></i><button type="button" data-g="ruler" class="rl ${EBI.ruler ? "on" : ""}">${gnIc(GB_I.ruler, 18)}자</button>` : ""}${T === "er" ? `<button type="button" data-g="clear" class="rl">${gnIc(GN_I.trash, 18)}이 쪽 필기 모두 지우기</button>` : ""}</div>` : "");
  }
  GB.bar = bar;
  function put(S) { EBI.S = S; EBI.paint && EBI.paint(); EBI.save && EBI.save(); bar(); }
  var hl0 = 0; function ink0() { hl0 = EBI.hist.length; }
  pg.addEventListener("pointerdown", ink0, true);
  function ink1() { setTimeout(function () { if (!sc.isConnected) return; if (EBI.hist.length > hl0) GB.redo = []; hl0 = EBI.hist.length; bar(); }, 40); }
  pg.addEventListener("pointerup", function () { if (EBI.on) ink1(); }); pg.addEventListener("focusout", ink1);
  // 아래(넓은 화면은 옆) 칸: 해설강의 · 음원 · 지문 해석 · 문제 채점을 기존 상자 그대로 옮겨 담는다
  var SRC = { lec: ".ql-folder", aud: "#eb-trk", ps: "#eb-psbox", quiz: "#eb-qbox" }, NM = { lec: "이 쪽 해설강의", aud: "이 쪽 음원", ps: "지문 해석 · 분석", quiz: "이 쪽 문제 풀기" };
  function has(k) { var e = db.querySelector(SRC[k]); return !!e && (k === "aud" ? !!e.querySelector("button") : e.childElementCount > 0); }
  function panel(k) {
    if (GB.panel === k) k = ""; if (k && !has(k)) k = ""; GB.panel = k; d.hidden = !k; d.dataset.p = k; d.querySelector(".dh span").textContent = NM[k] || "";
    if (k === "lec") { var g = db.querySelector(".ql-toggle"), y = db.querySelector(".ql-panel-body"); if (g && y && y.hidden) g.click(); } db.scrollTop = 0; dock(); sync();
  }
  function sync() { Object.keys(SRC).forEach(function (k) { var e = f.querySelector("[data-g=p-" + k + "]"); if (e.hidden === has(k)) e.hidden = !has(k); e.classList.toggle("on", GB.panel === k); }); }
  // 음파 플레이어: 음원 칸이 열려 있으면 그 안에, 아니면 쪽 위에 떠 있게 (2026-12-27)
  //   '띄우기'를 누르면 칸에서 떼어 교재 위에 띄우고(끌어서 옮기기), '칸에 넣기'로 되돌린다. 고른 방식은 기억
  function dock() {
    var w = document.getElementById("mkw-eb"), host = wrap.closest(".mkst"); if (!w || !host) return; var fl = ls("gbfloat") === "1", inn = GB.panel === "aud" && !fl;
    var z = w.querySelector(".gbf"), mn = w.querySelector(".mkw-mn");
    if (!z && mn) {
      z = document.createElement("button"); z.type = "button"; z.className = "mkw-mn gbf"; z.style.cssText = mn.style.cssText; mn.parentNode.insertBefore(z, mn);
      z.onclick = function (e) {
        e.stopPropagation(); var on = ls("gbfloat") !== "1"; ls("gbfloat", on ? "1" : "0");
        if (on) { var r = sc.getBoundingClientRect(); dock(); var ww = w.getBoundingClientRect().width, x = Math.max(4, r.left + (r.width - ww) / 2), y = r.top + 12; w.style.left = x + "px"; w.style.top = y + "px"; w.style.bottom = "auto"; w.style.transform = "none"; try { localStorage.setItem("mkst:mkwxy", JSON.stringify([x, y])); } catch (_) { } }
        else { if (GB.panel !== "aud") panel("aud"); dock(); }
      };
    }
    if (z) { var tx = fl ? "칸에 넣기" : "띄우기"; if (z.textContent !== tx) z.textContent = tx; z.style.display = inn || fl ? "" : "none"; }
    if (inn) { if (w !== db.lastElementChild) db.appendChild(w); } else if (w.parentNode === db) host.appendChild(w);
  }
  function take() { dock(); Object.keys(SRC).forEach(function (k) { [].forEach.call(wrap.children, function (e) { if (e !== d && e.matches(SRC[k])) db.appendChild(e); }); }); }
  var want = GB.panel; GB.panel = ""; take(); sync();
  var tq = 0, mo = new MutationObserver(function () { if (!sc.isConnected) return mo.disconnect(); if (tq) return; tq = setTimeout(function () { tq = 0; take(); sync(); if (want && has(want)) { var w = want; want = ""; panel(w); } }, 30); });
  mo.observe(wrap, { childList: true }); if (wrap.parentNode) mo.observe(wrap.parentNode, { childList: true }); mo.observe(db, { childList: true, subtree: true });
  function sheet(tt, html) { var s = document.createElement("div"); s.className = "gn-sh gnb-x"; s.innerHTML = `<div><div class="h">${tt}<button type="button" data-x aria-label="닫기">${gnIc(GN_I.x)}</button></div>${html}</div>`; s.addEventListener("click", function (e) { if (e.target === s || e.target.closest("[data-x]")) s.remove(); }); wrap.appendChild(s); return s; }
  function grid() {
    gbInked(id).then(function (K) {
      var M = gbMarks(id), s = sheet("쪽 모아보기", '<div class="gnb-s"></div><div class="gnb-g"></div>'), tab = 0, g = s.querySelector(".gnb-g"), sb = s.querySelector(".gnb-s"), box = s.firstChild; box.style.maxHeight = "92%"; box.style.maxWidth = "980px";
      var A = []; for (var i = 1; i <= m.n; i++) { A.push(i); if (m.ins && i === m.ins[0]) for (var j = m.ins[1]; j <= m.ins[2]; j++) A.push(j); }
      function draw() {
        var TB = [["전체"], ["필기한 쪽 " + K.length], ["책갈피 " + M.length]].concat((m.toc || []).map(function (c) { return [c.t, c]; }));
        sb.innerHTML = TB.map(function (x, i) { return `<button type="button" data-tb="${i}" class="${i === tab ? "on" : ""}">${esc(x[0])}</button>`; }).join("");
        var L = tab === 1 ? K : tab === 2 ? M.slice().sort(function (a, b) { return a - b; }) : tab > 2 ? A.filter(function (p) { var v = ebIns(m, p) ? m.ins[0] : p; return v >= TB[tab][1].p && v <= TB[tab][1].e; }) : A;
        g.innerHTML = L.length ? L.map(function (p) { return `<button type="button" data-pg="${p}" class="${p === n ? "on" : ""}"><span class="im"><img loading="lazy" decoding="async" alt="" src="${EB_BASE + id}/i/${p}.webp?v=${m.v || 1}"></span>${ebNo(m, p)}쪽<span class="bd">${M.indexOf(p) >= 0 ? `<i class="m">${gnIc(GB_I.mark, 14)}</i>` : ""}${K.indexOf(p) >= 0 ? `<i>${gnIc(GN_I.pen, 14)}</i>` : ""}</span></button>`; }).join("") : `<div class="gnb-e" style="grid-column:1/-1">${tab === 1 ? "아직 필기한 쪽이 없어요." : "아직 책갈피가 없어요. 위쪽 책갈피 버튼을 누르면 모여요."}</div>`;
        var o = g.querySelector(".on"); box.scrollTop = o ? Math.max(0, o.offsetTop - 160) : 0;
      }
      s.addEventListener("click", function (e) { var x = e.target.closest("[data-tb]"), y = e.target.closest("[data-pg]"); if (x) { tab = +x.dataset.tb; draw(); } if (y) { s.remove(); if (+y.dataset.pg !== n) goP(+y.dataset.pg, 1); } }); draw();
    });
  }
  function more() {
    var L = [["home", "back", "홈"], ["toc", "grid", "교재 목차"], ["note", "ps", "필기 노트<br>(캡처 모음)"], ["voc", "quiz", "내 단어장"]];
    if (q(".eb-answers-trigger")) L.push(["ans", "quiz", "답안 한눈에"]); if (window.MK_ASK) L.push(["ask", "text", "질문하기"]);
    L.push(["zi", "plus", "확대"], ["zo", "x", "축소"]); if (document.documentElement.requestFullscreen) L.push(["fs", "share", document.fullscreenElement ? "전체화면 끄기" : "전체화면"]); L.push(["old", "un", "예전 화면"]);
    var I = { home: '<path d="M4 11l8-7 8 7v9h-5.500v-6h-5v6H4z"/>', toc: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.1M4 12h.1M4 18h.1"/>', voc: '<path d="M12 4l2.400 5 5.600.700-4.100 3.800 1.100 5.500-5-2.700-5 2.700 1.100-5.500L4 9.700 9.600 9z"/>', ask: '<path d="M12 4a8.500 7.500 0 1 1-4.600 13.800L3.500 19l1.200-3.600A7.500 7.500 0 0 1 12 4z"/>', zo: '<path d="M5 12h14"/>', fs: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>' };
    var s = sheet("더보기", '<div class="gnb-m">' + L.map(function (x) { return `<button type="button" data-mo="${x[0]}">${gnIc(I[x[0]] || GB_I[x[1]] || GN_I[x[1]], 24)}<span>${x[2]}</span></button>`; }).join("") + "</div>");
    s.addEventListener("click", function (e) {
      var x = e.target.closest("[data-mo]"); if (!x) return; var k = x.dataset.mo; if (k !== "zi" && k !== "zo") s.remove();
      if (k === "home") { S.picked = true; location.hash = "#/"; } if (k === "toc") q("[data-ebtoc]").click(); if (k === "note") go("#/eb/note"); if (k === "voc") go("#/eb/voc"); if (k === "ans") q(".eb-answers-trigger").click(); if (k === "ask") window.MK_ASK();
      if (k === "zi") q("#eb-zi").click(); if (k === "zo") q("#eb-zo").click(); if (k === "fs") { if (document.fullscreenElement) document.exitFullscreen().catch(function () { }); else document.documentElement.requestFullscreen().catch(function () { }); }
      if (k === "old") { gbTool("hand"); ls("gboff", "1"); viewEbPage(id, n); }
    });
  }
  function share() {
    gbInked(id).then(function (K) {
      var s = sheet("PDF로 내보내기", `<p style="margin:8px 0 2px;font-size:15px;line-height:1.5">교재 쪽 위에 쓴 필기까지 그대로 들어가요.</p><button type="button" class="gn-wide" data-pf="1">${gnIc(GN_I.share, 20)}이 쪽 카톡 · 문자로 보내기</button><button type="button" class="gn-wide w" data-pf="0">이 쪽 PDF 저장</button>${K.length ? `<button type="button" class="gn-wide w" data-pf="2">필기한 쪽 모두 PDF 저장 (${K.length}쪽)</button>` : ""}<button type="button" class="gn-wide w" data-pf="3">쪽 골라 PDF 저장 (필기 없이 교재만)</button>`);
      s.addEventListener("click", function (e) { var x = e.target.closest("[data-pf]"); if (!x) return; var k = x.dataset.pf; if (k === "3") { s.remove(); return ebPdfDialog(id, n); } gbPdf(id, m, k === "2" ? K : [n], k === "1", "메이크토익_" + bk.nm + (k === "2" ? "_필기한쪽_" + vxDay() : "_" + n + "쪽") + ".pdf", x); });
    });
  }
  [h, t, f, d].forEach(function (x) {
    x.addEventListener("click", function (e) {
      var y = e.target.closest("[data-g],[data-gc],[data-gw]"); if (!y || y.disabled) return; var D = y.dataset, a = D.g || "";
      if (D.gc) { EBI.c[EBI.tool] = D.gc; return bar(); } if (D.gw) { EBI.w[EBI.tool] = +D.gw; return bar(); }
      if (a.slice(0, 2) === "t-") return gbTool(a.slice(2)); if (a.slice(0, 2) === "p-") return panel(a.slice(2)); if (a === "dx") return panel("");
      if (a === "prev" || a === "next") return goP(n + (a === "next" ? 1 : -1));
      if (a === "un") { if (!EBI.hist.length) return; GB.redo.push(EBI.S.slice()); return put(EBI.hist.pop()); }
      if (a === "re") { if (!GB.redo.length) return; EBI.hist.push(EBI.S.slice()); return put(GB.redo.pop()); }
      if (a === "ruler") { EBI.ruler = !EBI.ruler; return bar(); }
      if (a === "clear") { if (EBI.S.length && confirm("이 쪽 필기를 모두 지울까요?")) { EBI.hist.push(EBI.S.slice()); GB.redo = []; put([]); } return; }
      if (a === "cap") return q("#eb-cap").click();
      if (a === "mark") { var M = gbMarks(id), i = M.indexOf(n); if (i >= 0) M.splice(i, 1); else M.push(n); gbMarks(id, M); y.classList.toggle("on", i < 0); return; }
      if (a === "back") return q("[data-ebtoc]").click(); if (a === "grid") return grid(); if (a === "more") return more(); if (a === "share") return share();
    });
  });
  db.addEventListener("pointerdown", function (e) { if (e.target.closest(".mkw-hd") && !e.target.closest("button")) e.stopPropagation(); }, true);   // 칸 안에서는 끌기 끔
  bar(); if (GB.tool !== "hand") gbTool(GB.tool);
}
window.addEventListener("hashchange", function () { var x = /^#\/eb\/(\w+)\/\d+/.exec(location.hash); if (!x || !GB_BOOKS[x[1]]) { GB.tool = "hand"; GB.panel = ""; GB.last = 0; GB.bar = null; } });
function ebInkToggle(on) {
*/});
var A = "ebInk(id, n, sc, pg); app.querySelector(\"#eb-inkb\").onclick = function () { ebInkToggle(); };";
window.MKST_PATCHES = (window.MKST_PATCHES || []).concat([
 ["function ebInkToggle(on) {\n", FN.replace(/^\n/, "")],
 [A, A + "\n    try { gbMount(bk, n, m, sc, pg, goP, ch); } catch (e) { console.error(\"교재 노트 화면\", e); }"]
]);
})();
