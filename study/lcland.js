/* LC 모의고사 가로 화면 (2026-12-13)
   - LC PART 3·4 세트 화면(회차 전체 풀기 · 문제 풀기 · 실제 시험처럼)에 '📱 가로 화면' 버튼
   - 누르면: 안드로이드 = 전체 화면 + 가로 고정 / 아이폰 등 고정이 안 되는 폰 = 화면을 90° 돌려서 가로로 보여 줌
   - 가로일 때 세트 문제 3개와 선택지를 옆으로 나란히(3칸) 놓아 한 화면에 다 보이게
   - 휴대폰을 직접 가로로 돌려도 같은 배치가 자동으로 적용됨
   - 앱 코드 패치 없이 화면(DOM)만 보고 동작 */
(function () {
  if (window.__mkLand) return; window.__mkLand = 1;
  var css = document.createElement("style"); css.id = "mk-land-css";
  css.textContent = [
    ".mk-landbtn{position:fixed;left:12px;bottom:84px;z-index:950;border:0;border-radius:999px;background:#172844;color:#fff;font-weight:900;font-size:14px;padding:11px 16px;box-shadow:0 4px 14px rgba(0,0,0,.25);cursor:pointer}",
    "html.mk-land .mk-landbtn{left:auto;right:10px;top:6px;bottom:auto;padding:7px 12px;font-size:12.5px;background:#E95721}",
    /* 가로 배치 */
    "html.mk-land .mkst{max-width:none!important}",
    "html.mk-land .mkst .card.hero{display:none}",
    "html.mk-land .mkst .qhead{margin-bottom:2px}",
    "html.mk-land .mkst div:has(>#lc-time){margin:2px 0 6px!important}",
    "html.mk-land .mkst .twocol{display:grid;gap:10px}",
    "html.mk-land .mkst .twocol.set{grid-template-columns:24% 1fr;align-items:start}",
    "html.mk-land .mkst .twocol.set>div:first-child{position:sticky;top:6px}",
    "html.mk-land .mkst .twocol.set .lcimg,html.mk-land .mkst .twocol .lcimg{max-height:72vh;width:100%;object-fit:contain}",
    "html.mk-land .mkst .twocol>.card.mk-lq{display:grid;grid-template-columns:repeat(var(--mkq,3),minmax(0,1fr));gap:8px;padding:8px;align-items:start}",
    "html.mk-land .mkst .twocol>.card.mk-lq>*:not(.qb){grid-column:1/-1;order:2}",
    "html.mk-land .mkst .twocol>.card.mk-lq>.qb{order:1}",
    "html.mk-land .mkst .twocol>.card.mk-lq>.qb{margin-top:0;font-size:13px;line-height:1.3}",
    "html.mk-land .mkst .twocol>.card.mk-lq .opts{gap:4px;margin-top:5px}",
    "html.mk-land .mkst .twocol>.card.mk-lq .opt{padding:4px 7px;font-size:12.5px;gap:6px;border-radius:8px;line-height:1.25}",
    "html.mk-land .mkst .twocol>.card.mk-lq .opt .k{min-width:20px;height:20px;font-size:12px}",
    "html.mk-land .mkst .sticky{position:static}",
    "html.mk-land #ex-page.mk-lq{column-count:var(--mkq,3);column-gap:14px}",
    "html.mk-land #ex-page.mk-lq .lcimg{column-span:all;max-height:60vh;width:auto;display:block;margin:0 auto 8px}",
    "html.mk-land #ex-page.mk-lq ol{break-inside:avoid;margin-top:4px;font-size:13.5px}",
    "html.mk-land #ex-page.mk-lq p.qt{break-after:avoid;font-size:14px}",
    /* 폰을 세로로 든 채 가로 화면: 학습실 전체를 90° 돌림 */
    "html.mk-rot,html.mk-rot body{overflow:hidden!important;height:100%}",
    "html.mk-land header.mk-top,html.mk-land #mk-fab{display:none!important}",
    "html.mk-land .mkst .mkw.tm{padding:4px 6px;margin:0 0 6px;display:flex;align-items:center;gap:6px}",
    "html.mk-land .mkst .mkw.tm canvas{flex:1;min-width:0}",
    "html.mk-land .mkst .mkw.tm .r{margin:0!important;flex:none;flex-wrap:nowrap}",
    "html.mk-land .mkst .mkw button{padding:4px 9px;font-size:12px}",
    "html.mk-land .mkst div:has(>#lc-time)>*{font-size:14px!important;padding:3px 12px!important;min-height:0!important}",
    "html.mk-land .mkst .topbar{margin-bottom:2px}",
    "html.mk-land .mkst .mkw canvas{height:28px!important}",
    "html.mk-land .mkst .mkw .r{margin-top:4px}",
    "html.mk-land .mkst .mkw .r b,html.mk-land .mkst .mkw .r small{display:none}",
    "html.mk-land .mkst #lc-time{font-size:15px!important;padding:4px 12px!important}",
    "html.mk-land .mkst #lc-time,html.mk-land .mkst .bar{margin-top:0}",
    "html.mk-rot .mkst{position:fixed!important;top:0;left:0;margin:0!important;transform-origin:0 0;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;background:#F4F6FA;z-index:900;padding:6px 10px 10px!important;box-sizing:border-box;max-width:none!important}"
  ].join("\n");
  document.head.appendChild(css);

  var on = false, rot = false, routeAt = "", btn = null, H = document.documentElement;
  function host() { return document.querySelector(".mkst") || document.getElementById("mk-host") || document.body; }
  function setCard() {
    var cards = [].slice.call(document.querySelectorAll(".mkst .twocol>.card"));
    var hit = false;
    cards.forEach(function (c) { var n = c.querySelectorAll(":scope>.qb").length; if (n >= 2) { c.classList.add("mk-lq"); c.style.setProperty("--mkq", Math.min(n, 4)); hit = true; } });
    var ex = document.getElementById("ex-page");
    if (ex) { var m = ex.querySelectorAll("p.qt").length; if (m >= 2) { ex.classList.add("mk-lq"); ex.style.setProperty("--mkq", Math.min(m, 4)); hit = true; } else ex.classList.remove("mk-lq"); }
    return hit;
  }
  function isLc() {
    var q = document.querySelector(".mkst .qhead"), t = q ? q.textContent : "";
    if (document.getElementById("lc-time") || document.getElementById("ex-page")) return true;
    if (/LC|PART\s*[34]\b|Part\s*[34]\b/.test(t)) return true;
    return !!document.querySelector(".mkst .twocol .lcimg");
  }
  function qualifies() { return isLc() && setCard(); }
  function sizeRot() {
    var h = host(), W = window.innerWidth, Hh = window.innerHeight;
    h.style.width = Hh + "px"; h.style.height = W + "px";
    h.style.transform = "translateX(" + W + "px) rotate(90deg)";
  }
  function clearRot() { var h = host(); h.style.width = h.style.height = h.style.transform = ""; H.classList.remove("mk-rot"); rot = false; }
  function natural() { return window.innerWidth > window.innerHeight && window.innerHeight < 700; }
  function apply() { H.classList.toggle("mk-land", on || natural()); if (rot) sizeRot(); label(); }
  function label() { if (btn) btn.textContent = (on || natural()) ? "↺ 세로 화면" : "📱 가로 화면"; }
  function enter() {
    on = true; routeAt = location.hash.split("?")[0];
    var el = document.documentElement, fs = el.requestFullscreen || el.webkitRequestFullscreen;
    var p = null;
    try { p = fs ? fs.call(el, { navigationUI: "hide" }) : null; } catch (e) { p = null; }
    function rotFallback() { if (window.innerWidth < window.innerHeight) { rot = true; H.classList.add("mk-rot"); } apply(); }
    Promise.resolve(p).then(function () {
      if (screen.orientation && screen.orientation.lock) return screen.orientation.lock("landscape").then(function () { apply(); }, rotFallback);
      rotFallback();
    }, rotFallback);
    apply();
  }
  function leave() {
    on = false; clearRot();
    try { if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock(); } catch (e) { }
    try { var d = document; if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d); } catch (e) { }
    apply();
  }
  function tick() {
    var ok = !!document.querySelector(".mkst") && qualifies();
    if (on && location.hash.split("?")[0] !== routeAt) leave();
    if (ok && !btn) {
      btn = document.createElement("button"); btn.className = "mk-landbtn"; btn.type = "button";
      btn.onclick = function (e) { e.preventDefault(); e.stopPropagation(); if (on) leave(); else if (natural()) { alert("휴대폰을 세로로 돌리면 세로 화면이 돼요."); } else enter(); };
    }
    if (btn) {
      var par = rot ? host() : document.body;
      if (ok && btn.parentNode !== par) par.appendChild(btn);
      if (!ok && btn.parentNode) btn.parentNode.removeChild(btn);
    }
    H.classList.toggle("mk-land", ok && (on || natural()));
    if (!ok && rot) clearRot();
    label();
  }
  window.addEventListener("resize", function () { if (rot) sizeRot(); tick(); });
  window.addEventListener("hashchange", function () { setTimeout(tick, 50); });
  document.addEventListener("fullscreenchange", function () { if (on && !document.fullscreenElement && !rot) { on = false; apply(); } });
  setInterval(tick, 400);
})();
