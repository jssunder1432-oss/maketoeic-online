/* 상단 내비 한 곳에만 Liquid Glass (2026-12-20)
   - 라이브러리: dashersw/liquid-glass-js (container.js, 커밋 78cb6cc 고정) + html2canvas 1.4.1 — assets/vendor/ 에 복사해 둠 (외부 CDN 안 씀)
   - 적용 대상: index.html 의 header.top 하나. 다른 화면·버튼에는 안 씀.
   - 이 라이브러리는 페이지를 '한 번' 캡처한 정지 이미지를 굴절시킴 → 정적인 메인 페이지에만 맞고, 늦게 그려지는 학습실(/study/)에는 쓰지 않는다.
   - 아래 중 하나라도 해당하면 아무것도 하지 않고 기존 반투명 배경(CSS)을 그대로 쓴다:
     · prefers-reduced-motion: reduce / prefers-reduced-transparency: reduce  (켜진 뒤에 바뀌어도 바로 끔)
     · WebGL2 없음, 또는 페이지 높이가 GPU 텍스처 한계를 넘음
     · 캡처 실패 · 20초 안에 준비 안 됨 · 그려진 결과가 비어 있음 · 가로 폭이 바뀜(회전·창 크기) → 캡처가 어긋나므로 끔
   - 준비가 끝난 뒤에야 header 에 mk-glass-on 을 붙여 기존 배경을 걷는다 (그 전에는 기존 모양 그대로). */
(function () {
  "use strict";
  var HEAD = "header.top", BASE = "/assets/vendor/", TINT = 0.6, TIMEOUT = 20000;
  var mm = window.matchMedia ? function (q) { return window.matchMedia(q); } : function () { return { matches: false }; };
  var RM = mm("(prefers-reduced-motion: reduce)"), RT = mm("(prefers-reduced-transparency: reduce)");
  var st = null; // { head, c, w, resize }

  function off() { return RM.matches || RT.matches; }

  function gpuOk() {
    try {
      var gl = document.createElement("canvas").getContext("webgl2");
      if (!gl) return false;
      var max = gl.getParameter(gl.MAX_TEXTURE_SIZE), x = gl.getExtension("WEBGL_lose_context");
      var h = Math.max(document.body.scrollHeight, document.documentElement.scrollHeight);
      if (x) x.loseContext();
      return h <= max && document.documentElement.clientWidth <= max;
    } catch (e) { return false; }
  }

  function load(src) {
    return new Promise(function (ok, no) {
      var s = document.createElement("script");
      s.src = src; s.onload = ok; s.onerror = function () { no(new Error(src)); };
      document.head.appendChild(s);
    });
  }

  /* 캡처에 헤더 자신(글자·배경)이 찍히면 진짜 글자 밑에 흐린 복사본이 겹쳐 보인다 → 복제본에서만 헤더를 투명하게. 실제 화면은 안 건드림 */
  function wrapCapture() {
    if (window.__mkH2C) return; window.__mkH2C = 1;
    var orig = window.html2canvas;
    window.html2canvas = function (el, o) {
      return orig(el, Object.assign({}, o, {
        logging: false,
        onclone: function (doc) {
          var h = doc.querySelector(HEAD);
          if (h) { h.style.visibility = "hidden"; h.style.background = "none"; h.style.boxShadow = "none"; h.style.setProperty("backdrop-filter", "none"); }
        }
      }));
    };
  }

  function blank(c) { // 첫 화면이 비었으면(검정·투명) 실패로 본다
    try {
      var gl = c.gl_refs && c.gl_refs.gl, w = c.canvas.width, h = c.canvas.height; if (!gl || !w || !h) return true;
      if (gl.getError() !== 0) return true; // 텍스처 업로드 실패 등 GL 오류가 남아 있으면 실패 (실패한 텍스처도 틴트 때문에 회색으로 보여 픽셀 검사만으론 못 거름)
      var px = new Uint8Array(4), ok = 0;
      [0.2, 0.5, 0.8].forEach(function (f) { gl.readPixels(Math.floor(w * f), Math.floor(h / 2), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); if (px[3] > 0 && px[0] + px[1] + px[2] > 30) ok++; });
      return ok === 0;
    } catch (e) { return true; }
  }

  function destroy() {
    var s = st; if (!s) return; st = null;
    s.head.classList.remove("mk-glass-on");
    window.removeEventListener("resize", s.resize);
    try { var x = s.c.gl && s.c.gl.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); } catch (e) { }
    s.c.gl_refs = {}; // 라이브러리가 남긴 scroll 리스너는 gl_refs.gl 이 없으면 바로 끝남
    if (s.c.element && s.c.element.parentNode) s.c.element.parentNode.removeChild(s.c.element);
    Container.instances.length = 0; Container.pageSnapshot = null; Container.isCapturing = false; Container.waitingForSnapshot = [];
  }

  function build(head) {
    wrapCapture();
    var c = new Container({ type: "rounded", borderRadius: 1, tintOpacity: TINT }), t0 = Date.now(), w0 = document.documentElement.clientWidth, timer = 0;
    c.element.setAttribute("aria-hidden", "true");
    head.insertBefore(c.element, head.firstChild);
    st = { head: head, c: c, w: w0, resize: function () {
      clearTimeout(timer);
      timer = setTimeout(function () { if (document.documentElement.clientWidth !== w0) destroy(); }, 250);
    } };
    window.addEventListener("resize", st.resize);
    (function wait() {
      if (!st) return;
      if (c.webglInitialized && c.render) {
        requestAnimationFrame(function () { requestAnimationFrame(function () {
          if (!st) return;
          c.render();
          if (blank(c)) return destroy();
          head.classList.add("mk-glass-on");
        }); });
        return;
      }
      var failed = !Container.isCapturing && !Container.pageSnapshot;       // html2canvas 가 실패해 멈춘 경우
      if (failed || Date.now() - t0 > TIMEOUT) return destroy();
      setTimeout(wait, 150);
    })();
  }

  function start() {
    var head = document.querySelector(HEAD);
    if (!head || st || off() || !gpuOk()) return;
    load(BASE + "html2canvas/html2canvas.min.js")
      .then(function () { return load(BASE + "liquid-glass/container.js"); })
      .then(function () { if (!off()) build(head); })
      .catch(function () { });
  }

  function onPref() { if (off()) destroy(); }
  [RM, RT].forEach(function (m) { if (m.addEventListener) m.addEventListener("change", onPref); else if (m.addListener) m.addListener(onPref); });

  // 첫 화면 그리기를 막지 않게: 로드·글꼴이 끝난 뒤 한가할 때 시작
  function later() { (window.requestIdleCallback || function (f) { setTimeout(f, 600); })(start, { timeout: 3000 }); }
  function ready() { (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(later, later); }
  if (document.readyState === "complete") ready(); else window.addEventListener("load", ready);
})();
