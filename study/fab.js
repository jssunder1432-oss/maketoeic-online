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
    "#mk-fab-sh{position:fixed;inset:0;z-index:2147483000}#mk-fab-sh .bg{position:absolute;inset:0;background:rgba(15,25,45,.35)}",
    "#mk-fab-sh .pn{position:absolute;left:0;right:0;bottom:0;max-height:70vh;overflow:auto;background:#fff;border-radius:20px 20px 0 0;padding:14px 14px calc(18px + env(safe-area-inset-bottom));box-shadow:0 -8px 24px rgba(0,0,0,.18)}",
    "#mk-fab-sh .hd{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px}#mk-fab-sh .hd b{font-size:17px;color:#172844}#mk-fab-sh .x{border:0;background:#EEF2F8;color:#172844;font-weight:900;border-radius:10px;padding:8px 12px;font-family:inherit}",
    "#mk-fab-sh .ls{display:grid;gap:8px}#mk-fab-sh .ls button{display:flex;align-items:center;gap:10px;width:100%;text-align:left;border:1.5px solid #D9E1EE;background:#fff;border-radius:14px;padding:12px;font-family:inherit;font-size:15px;color:#172844}",
    "#mk-fab-sh .tg{flex:none;background:#172844;color:#fff;border-radius:8px;padding:3px 8px;font-size:12.5px;font-weight:900}#mk-fab-sh strong{flex:1}#mk-fab-sh .pl{flex:none;width:30px;height:30px;border-radius:50%;background:#FFF0E8;color:#CD4017;display:flex;align-items:center;justify-content:center;font-size:13px}",

    ".mk-fab-dim{position:fixed;inset:0;z-index:2147482970;background:transparent}",
    ".mk-fab-px{position:fixed;left:16px;z-index:2147482995;width:58px;height:58px;border-radius:50%;border:2px solid #fff;background:#172844;color:#fff;box-shadow:0 6px 18px rgba(20,38,74,.3);padding:0;display:flex;align-items:center;justify-content:center;overflow:hidden;font-family:inherit;cursor:pointer}",
    ".mk-fab-px .ic{display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:20px;line-height:1;color:#fff;pointer-events:none}.mk-fab-px .ic small{display:none}.mk-fab-px .ic svg{width:24px;height:24px;stroke:#fff}",
    ".mk-fab-item{transition:transform .15s ease,opacity .15s ease}",
    ".mk-fab-lb{position:fixed;z-index:2147482995;left:84px;background:#172844;color:#fff;font-size:12.5px;font-weight:900;padding:4px 9px;border-radius:8px;pointer-events:none;box-shadow:0 2px 8px rgba(0,0,0,.2)}"
  ].join("\n");
  document.head.appendChild(css);
  var fab = null, dim = null, open = false, items = [], busy = false;
  function vis(b) { return b.isConnected && !(b.classList.contains("mk-landbtn") && document.documentElement.classList.contains("mk-land")); }
  function label(b) { var s = b.querySelector("small"); return (s ? s.textContent : b.getAttribute("aria-label") || b.textContent || "").replace(/\s+/g, " ").trim().slice(0, 12); }
  // Keep all source controls hidden, but offer a single action per tool.
  function kind(b) {
    if (b.classList.contains("eb-camf")) return "capture";
    if (b.classList.contains("eb-inkf")) return "ink";
    return b;
  }
  function tools(buttons) {
    var byKind = new Map(), study = document.querySelector(".mkst .st-ink");
    buttons.forEach(function (b) {
      if (!vis(b) || b.disabled || b.closest("[hidden],[inert]")) return;
      var k = kind(b), prev = byKind.get(k);
      // The most recent study handler owns the current question canvas.
      if (study && prev && prev.classList.contains("st-f") && !b.classList.contains("st-f")) return;
      byKind.set(k, b);
    });
    return byKind;
  }
  function current(k) { return tools(document.querySelectorAll(SEL)).get(k); }
  window.MK_currentCapture = function () { return current("capture"); };
  // 실제 버튼은 숨겨 두고, 펼칠 때는 body에 '대리 버튼'을 만들어 누르면 실제 버튼을 눌러 줌
  // (앱 화면 안의 fixed 버튼은 부모 transform 때문에 화면 밖으로 나갈 수 있어서)
  function clearProx() { document.querySelectorAll(".mk-fab-px,.mk-fab-lb").forEach(function (x) { x.remove(); }); }
  function clearLabels() { clearProx(); }
  function glyph(path){return '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+path+'"/></svg>';}
  function icon(b) {
    var sv = b.querySelector("svg"); if (sv) return sv.outerHTML;
    var t = (b.textContent || "").trim(), m = t.match(/\p{Extended_Pictographic}/u);
    return "<b>" + (m ? m[0] : t.slice(0, 1)) + "</b>";
  }
  function lecEl() { return document.querySelector(".mkst .ql-folder"); }
  function hap() { try { if (navigator.vibrate) navigator.vibrate(12); } catch (_) {} }
  // 해설강의: 이 쪽에 걸린 강의 버튼들을 아래 창에 바로 보여 줌
  function openLec() {
    var f = lecEl(); if (!f) return;
    var its = [].slice.call(f.querySelectorAll(".ql-list > button"));
    if (!its.length) { var t = f.querySelector(".ql-toggle"), p = f.querySelector(".ql-panel-body"); if (t && p && p.hidden) t.click(); f.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
    var old = document.getElementById("mk-fab-sh"); if (old) old.remove();
    var sh = document.createElement("div"); sh.id = "mk-fab-sh";
    sh.innerHTML = '<div class="bg"></div><div class="pn"><div class="hd"><b>🎬 이 쪽 해설강의 · ' + its.length + '개</b><button type="button" class="x">닫기</button></div><div class="ls"></div></div>';
    var ls = sh.querySelector(".ls");
    its.forEach(function (b) {
      var tag = b.querySelector("span"), cap = b.querySelector("strong");
      var px = document.createElement("button"); px.type = "button";
      px.innerHTML = (tag ? '<span class="tg">' + tag.textContent + "</span>" : "") + "<strong>" + (cap ? cap.textContent : b.textContent) + '</strong><span class="pl">▶</span>';
      px.onclick = function () { hap(); sh.remove(); b.click(); };
      ls.appendChild(px);
    });
    function cl() { hap(); sh.remove(); }
    sh.querySelector(".bg").onclick = cl; sh.querySelector(".x").onclick = cl;
    document.body.appendChild(sh);
  }
  function layout() {
    busy = true;
    clearProx();
    items.forEach(function (b) { b.classList.add("mk-fab-hide"); });
    if (open) {
      var base = fab.getBoundingClientRect(), gap = 10, y = window.innerHeight - base.top + gap;
      var list = [];
      tools(items).forEach(function (b, k) {
        list.push({ html: icon(b), lb: label(b), act: function () {
          var target = current(k);
          if (!target) return;
          var hidden = target.classList.contains("mk-fab-hide");
          target.classList.remove("mk-fab-hide");
          try { target.click(); } finally { if (hidden && target.isConnected) target.classList.add("mk-fab-hide"); }
        } });
      });
      if (window.MK_ASK && window.MK_QNAME && window.MK_QNAME()) list.unshift({ html: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4a8.5 7.5 0 1 1-4.6 13.8L3.5 19l1.2-3.6A7.5 7.5 0 0 1 12 4z"/><path d="M9.8 9.6a2.2 2.2 0 1 1 3.2 2c-.7.4-1 .8-1 1.5M12 15.6v.1"/></svg>', lb: "질문", act: window.MK_ASK });
      if (lecEl()) list.unshift({ html: glyph("M2 4h20v16H2zM10 8l6 4-6 4z"), lb: "해설강의", act: openLec });
      list.forEach(function (it) {
        var px = document.createElement("button"); px.type = "button"; px.className = "mk-fab-px";
        px.setAttribute("aria-label", it.lb);
        px.innerHTML = '<span class="ic">' + it.html + "</span>";
        px.style.bottom = y + "px";
        px.onclick = function (e) { e.preventDefault(); e.stopPropagation(); hap(); setOpen(false); setTimeout(it.act, 30); };
        document.body.appendChild(px);
        var lb = document.createElement("div"); lb.className = "mk-fab-lb"; lb.textContent = it.lb; lb.style.bottom = (y + 17) + "px"; lb.style.left = "84px"; document.body.appendChild(lb);
        y += 58 + gap;
      });
    }
    setTimeout(function () { busy = false; }, 0);
  }
  function setOpen(v) {
    open = v; if (!fab) return;
    fab.classList.toggle("open", open);
    fab.setAttribute("aria-expanded", String(open)); fab.setAttribute("aria-label", open ? "도구 닫기" : "도구 열기");
    fab.innerHTML = open ? glyph("M6 6l12 12M18 6L6 18")+"<small>닫기</small>" : glyph("M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z")+"<small>도구</small>";
    if (open && !dim) { dim = document.createElement("div"); dim.className = "mk-fab-dim"; dim.onclick = function () { hap(); setOpen(false); }; document.body.appendChild(dim); }
    if (!open && dim) { dim.remove(); dim = null; }
    layout();
  }
  function release(b) {
    b.classList.remove("mk-fab-hide", "mk-fab-item");
    ["position", "left", "right", "top", "bottom", "z-index"].forEach(function (p) { b.style.removeProperty(p); });
  }
  function scan() {
    if (busy) { requestAnimationFrame(scan); return; }
    var now = [].slice.call(document.querySelectorAll(SEL)).filter(vis);
    items.filter(function (b) { return now.indexOf(b) < 0; }).forEach(release);
    if (now.length + (lecEl() ? 1 : 0) < 2) {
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
      fab.onclick = function (e) { e.preventDefault(); e.stopPropagation(); hap(); setOpen(!open); };
      document.body.appendChild(fab); setOpen(false); return;
    }
    if (changed) layout();
  }
  // 버튼 누를 때 짧은 진동(햅틱) — 안드로이드 폰에서 동작
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".mkst button,.mkst a.row,.mkst a.btn,.mkst .opt,.mk-top a,.mk-landbtn,.mk-fab,.mk-fab-px,#mk-fab-sh button,#mk-fab");
    if (b && !b.disabled) hap();
  }, true);
  var q = 0;
  new MutationObserver(function () { if (q) return; q = requestAnimationFrame(function () { q = 0; scan(); }); }).observe(document.body, { childList: true, subtree: true });
  window.addEventListener("hashchange", function () { setOpen(false); });
  window.addEventListener("resize", function () { if (open) layout(); });
  scan();
})();
