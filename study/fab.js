/* 떠 있는 버튼(캡처·필기·음원·가로 화면 등) 하나로 묶기 (2026-12-20)
   - 화면에 떠 있는 버튼이 2개 이상이면 왼쪽 아래에 '☰ 도구' 버튼 하나만 보이고,
     누르면 위로 펼쳐짐(퀵 버튼). 하나를 누르면 다시 접힘.
   - 앱 코드 패치 없이 화면(DOM)만 보고 동작 */
(function () {
  if (window.__mkFab) return; window.__mkFab = 1;
  var SEL = ".mkst .eb-camf,.mkst .eb-audf,.mkst .eb-inkf,.mkst .eb-posf,.mk-landbtn";
  var css = document.createElement("style");
  css.textContent = [
    ".mk-fab{position:fixed;left:14px;bottom:calc(96px + env(safe-area-inset-bottom));z-index:2147482990;width:58px;height:58px;border-radius:50%;border:2px solid #fff;background:#172844;color:#fff;font-weight:900;display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:0 6px 18px rgba(20,38,74,.35);cursor:pointer;padding:0;font-family:inherit}",
    ".mk-fab b{font-size:22px;line-height:1}.mk-fab small{font-size:10.5px;margin-top:2px}",
    ".mk-fab.open{background:#E95721}",
    ".mk-fab-hide{display:none!important}",
    ".mk-fab-dim{position:fixed;inset:0;z-index:2147482970;background:rgba(15,25,45,.18)}",
    ".mk-fab-item{transition:transform .15s ease,opacity .15s ease}",
    ".mk-fab-lb{position:fixed;z-index:2147482995;left:84px;background:#172844;color:#fff;font-size:12.5px;font-weight:900;padding:4px 9px;border-radius:8px;pointer-events:none;box-shadow:0 2px 8px rgba(0,0,0,.2)}"
  ].join("\n");
  document.head.appendChild(css);
  var fab = null, dim = null, open = false, items = [], busy = false;
  function vis(b) { return b.isConnected && !(b.classList.contains("mk-landbtn") && document.documentElement.classList.contains("mk-land")); }
  function label(b) { var s = b.querySelector("small"); return (s ? s.textContent : b.getAttribute("aria-label") || b.textContent || "").replace(/\s+/g, " ").trim().slice(0, 12); }
  function clearLabels() { document.querySelectorAll(".mk-fab-lb").forEach(function (x) { x.remove(); }); }
  function layout() {
    busy = true;
    clearLabels();
    var base = fab.getBoundingClientRect(), gap = 10;
    var y = window.innerHeight - base.top + gap; // 펼친 버튼의 bottom 값(px)
    items.forEach(function (b) {
      b.classList.add("mk-fab-item");
      if (!open) { b.classList.add("mk-fab-hide"); return; }
      b.classList.remove("mk-fab-hide");
      b.style.setProperty("position", "fixed", "important");
      b.style.setProperty("z-index", "2147482985", "important");
      b.style.setProperty("left", "16px", "important");
      b.style.setProperty("right", "auto", "important");
      b.style.setProperty("top", "auto", "important");
      b.style.setProperty("bottom", y + "px", "important");
      var h = b.getBoundingClientRect().height || 56;
      var t = label(b);
      if (t) { var lb = document.createElement("div"); lb.className = "mk-fab-lb"; lb.textContent = t; lb.style.bottom = (y + h / 2 - 12) + "px"; lb.style.left = (b.getBoundingClientRect().right + 10) + "px"; document.body.appendChild(lb); }
      y += h + gap;
    });
    setTimeout(function () { busy = false; }, 0);
  }
  function setOpen(v) {
    open = v; if (!fab) return;
    fab.classList.toggle("open", open);
    fab.innerHTML = open ? "<b>✕</b><small>닫기</small>" : "<b>☰</b><small>도구</small>";
    if (open && !dim) { dim = document.createElement("div"); dim.className = "mk-fab-dim"; dim.onclick = function () { setOpen(false); }; document.body.appendChild(dim); }
    if (!open && dim) { dim.remove(); dim = null; }
    layout();
  }
  function release(b) {
    b.classList.remove("mk-fab-hide", "mk-fab-item");
    ["position", "left", "right", "top", "bottom", "z-index"].forEach(function (p) { b.style.removeProperty(p); });
  }
  function scan() {
    if (busy) return;
    var now = [].slice.call(document.querySelectorAll(SEL)).filter(vis);
    items.filter(function (b) { return now.indexOf(b) < 0; }).forEach(release);
    if (now.length < 2) {
      items.forEach(release); items = [];
      if (fab) { fab.remove(); fab = null; } if (dim) { dim.remove(); dim = null; } clearLabels(); open = false; return;
    }
    var changed = now.length !== items.length || now.some(function (b, i) { return items[i] !== b; });
    items = now;
    items.forEach(function (b) {
      if (b.__mkFab) return; b.__mkFab = 1;
      b.addEventListener("click", function () { if (open) setTimeout(function () { setOpen(false); }, 60); });
    });
    if (!fab) {
      fab = document.createElement("button"); fab.type = "button"; fab.className = "mk-fab"; fab.setAttribute("aria-label", "도구 열기");
      fab.onclick = function (e) { e.preventDefault(); e.stopPropagation(); setOpen(!open); };
      document.body.appendChild(fab); setOpen(false); return;
    }
    if (changed) layout();
  }
  var q = 0;
  new MutationObserver(function () { if (q) return; q = requestAnimationFrame(function () { q = 0; scan(); }); }).observe(document.body, { childList: true, subtree: true });
  window.addEventListener("hashchange", function () { setOpen(false); });
  window.addEventListener("resize", function () { if (open) layout(); });
  scan();
})();
