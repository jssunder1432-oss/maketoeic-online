/* 아이패드·아이폰 PDF 받기 (2026-12-22)
   홈 화면에 추가한 앱에서는 일반 다운로드가 동작하지 않아서, PDF를 먼저 받아 두고
   버튼을 한 번 더 누르면 아이패드 공유창(파일에 저장 · 굿노트 · 카톡 · 프린트)을 연다. */
(function () {
  var ios = /iPhone|iPad|iPod/i.test(navigator.userAgent || "") || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (!ios || window.MK_PDF_SHEET) return;
  var AP = HTMLAnchorElement.prototype, rawShare = navigator.share ? navigator.share.bind(navigator) : null, box = null, ctl = null;

  function css() {
    if (document.getElementById("mk-ipdf-css")) return;
    var s = document.createElement("style"); s.id = "mk-ipdf-css";
    s.textContent = "#mk-ipdf{position:fixed;inset:0;z-index:2147483600;display:flex;align-items:flex-end;justify-content:center;background:rgba(14,28,51,.5);font-family:inherit}" +
      "#mk-ipdf .bx{box-sizing:border-box;width:min(100%,520px);background:#fff;color:#14264a;border-radius:20px 20px 0 0;padding:20px 18px calc(18px + env(safe-area-inset-bottom,0px))}" +
      "@media(min-width:600px){#mk-ipdf{align-items:center}#mk-ipdf .bx{border-radius:20px;padding-bottom:18px}}" +
      "#mk-ipdf b{display:block;font-size:17px;word-break:break-all}#mk-ipdf p{margin:8px 0 0;font-size:14.5px;line-height:1.5;color:#1F2937}" +
      "#mk-ipdf .pg{height:8px;border-radius:9px;background:#E7EAF0;overflow:hidden;margin-top:12px}#mk-ipdf .pg i{display:block;height:100%;width:0;background:#E95721}" +
      "#mk-ipdf .go,#mk-ipdf .op,#mk-ipdf .no{display:block;box-sizing:border-box;width:100%;min-height:50px;margin-top:12px;border:0;border-radius:14px;font:inherit;font-size:16px;font-weight:800;text-align:center;line-height:50px;text-decoration:none;padding:0;cursor:pointer}" +
      "#mk-ipdf .go{background:#E95721;color:#fff}#mk-ipdf .op{background:#172844;color:#fff}#mk-ipdf .no{background:#EDF2FB;color:#14264a}#mk-ipdf [hidden]{display:none!important}";
    document.head.appendChild(s);
  }
  function close() { if (ctl) { try { ctl.abort(); } catch (e) { } ctl = null; } if (box) { box.remove(); box = null; } }
  function pdfName(n) { n = String(n || "").trim() || "메이크토익.pdf"; return /\.pdf$/i.test(n) ? n : n + ".pdf"; }

  // src: Blob 또는 주소
  function sheet(src, name) {
    css(); close(); name = pdfName(name);
    var me = box = document.createElement("div"), url = typeof src === "string" && !/^blob:/.test(src) ? src : "";
    me.id = "mk-ipdf"; me.setAttribute("role", "dialog"); me.setAttribute("aria-label", "PDF 받기");
    me.innerHTML = '<div class="bx"><b></b><p>PDF를 준비하고 있어요…</p><div class="pg"><i></i></div><button type="button" class="go" hidden>저장 · 공유하기</button><a class="op" data-mkraw="1" target="_blank" rel="noopener" hidden>새 창에서 PDF 열기</a><button type="button" class="no">닫기</button></div>';
    var q = function (s) { return me.querySelector(s); }, tx = q("p"), pg = q(".pg"), go = q(".go"), op = q(".op");
    q("b").textContent = name; q(".no").onclick = close; me.onclick = function (e) { e.stopPropagation(); if (e.target === me) close(); };
    if (url) op.href = url;
    (document.fullscreenElement || document.body).appendChild(me);
    function fail() { if (box !== me) return; pg.hidden = true; go.hidden = true; op.hidden = !url; tx.textContent = url ? "바로 저장이 안 돼요. 새 창에서 연 뒤 공유 버튼 → ‘파일에 저장’을 눌러 주세요." : "PDF를 준비하지 못했어요. 닫고 다시 눌러 주세요."; }
    function ready(blob) {
      if (box !== me) return;
      var f = null, ok = false;
      try { f = new File([blob], name, { type: "application/pdf" }); ok = !!(rawShare && navigator.canShare && navigator.canShare({ files: [f] })); } catch (e) { }
      if (!ok) return fail();
      pg.hidden = true; go.hidden = false; op.hidden = !url;
      tx.textContent = "준비됐어요. 아래 버튼을 누르고 ‘파일에 저장’이나 굿노트를 고르세요.";
      go.onclick = function () {
        rawShare({ files: [f] }).then(close, function (x) { if (x && x.name === "AbortError") return; fail(); });
      };
    }
    if (typeof src !== "string") return ready(src);
    ctl = window.AbortController ? new AbortController() : null;
    fetch(src, ctl ? { signal: ctl.signal } : undefined).then(function (r) {
      if (!r.ok) throw 0;
      var all = +r.headers.get("content-length") || 0;
      if (!r.body || !r.body.getReader || !all) return r.blob();
      var rd = r.body.getReader(), ch = [], n = 0;
      return (function step() { return rd.read().then(function (d) {
        if (d.done) return new Blob(ch, { type: "application/pdf" });
        ch.push(d.value); n += d.value.length; var pc = Math.min(100, Math.round(n / all * 100));
        q(".pg i").style.width = pc + "%"; tx.textContent = "PDF를 받고 있어요… " + pc + "%"; return step();
      }); })();
    }).then(ready).catch(fail);
  }
  window.MK_PDF_SHEET = sheet;

  function hit(a) {
    if (!a || a.dataset.mkraw || !a.href) return null;
    var dl = a.getAttribute("download"), path = a.href.split(/[?#]/)[0];
    if (/^blob:/.test(a.href)) return /\.pdf$/i.test(dl || "") ? dl : null;
    if (!/^https?:/.test(a.href) || !/\.pdf$/i.test(path)) return null;
    var base = path.split("/").pop(); try { base = decodeURIComponent(base); } catch (e) { }
    return dl || base;
  }
  // 1) 화면의 PDF 링크
  window.addEventListener("click", function (e) {
    var a = e.target && e.target.closest && e.target.closest("a[href]"), n = hit(a); if (!n) return;
    e.preventDefault(); e.stopImmediatePropagation(); sheet(a.href, n);
  }, true);
  // 2) 코드가 만들어 누르는 PDF (화면에 붙지 않은 링크 포함)
  var rawClick = AP.click, rawDisp = AP.dispatchEvent;
  AP.click = function () { var n = hit(this); if (n) { sheet(this.href, n); return; } return rawClick.apply(this, arguments); };
  AP.dispatchEvent = function (ev) { if (ev && ev.type === "click") { var n = hit(this); if (n) { sheet(this.href, n); return false; } } return rawDisp.apply(this, arguments); };
  // 3) ‘보내기’ 버튼: PDF를 만드는 동안 누른 효력이 끝나 공유창이 안 열리면 버튼을 다시 보여 준다
  if (rawShare) try {
    navigator.share = function (d) {
      var f = d && d.files && d.files[0];
      return rawShare(d).catch(function (x) { if (f && f.type === "application/pdf" && x && x.name === "NotAllowedError") { sheet(f, f.name); return; } throw x; });
    };
  } catch (e) { }
})();
