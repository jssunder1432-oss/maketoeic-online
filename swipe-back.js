/* 메이크토익(maketoeic.kr) 화면 스와이프 뒤로가기 (2026-12-17)
   - 화면 왼쪽 끝에서 오른쪽으로 밀면 뒤로가기 (화살표 표시가 손가락을 따라 나옴)
   - 아이폰 사파리 '브라우저'는 원래 이 기능이 있어서 겹치지 않게 끔 → 홈 화면 앱(설치한 앱)·안드로이드·그 외에서 동작
   - 전자책 쪽 넘김 스와이프와 겹치지 않게, 왼쪽 끝에서 시작한 밀기만 뒤로가기로 씀 */
(function () {
  if (document.currentScript && document.currentScript.hasAttribute("data-bounce-only")) return;
  if (window.__mkSwipeBack) return; window.__mkSwipeBack = 1;
  var ua = navigator.userAgent || "";
  var ios = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var standalone = (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
  if (ios && !standalone) return; // 아이폰 사파리 기본 제스처와 중복 방지
  var EDGE = 28, GO = 80, MAX = 110;
  var on = false, done = false, x0 = 0, y0 = 0, dx = 0, el = null;
  function bar() {
    if (el) return el;
    el = document.createElement("div"); el.id = "mk-swb";
    el.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
    el.style.cssText = "position:fixed;left:-48px;top:50%;width:44px;height:44px;margin-top:-22px;border-radius:50%;background:#1D2C4D;display:flex;align-items:center;justify-content:center;z-index:2147483647;box-shadow:0 6px 18px rgba(0,0,0,.28);pointer-events:none;opacity:0;transition:none";
    document.body.appendChild(el); return el;
  }
  function draw(d) {
    var b = bar(), p = Math.min(d, MAX);
    b.style.transition = "none";
    b.style.transform = "translateX(" + (p * 0.75) + "px) scale(" + (d >= GO ? 1.08 : 0.9) + ")";
    b.style.opacity = String(Math.min(1, d / GO));
    b.style.background = d >= GO ? "#FF581F" : "#1D2C4D";
  }
  function hide() {
    if (!el) return;
    el.style.transition = "transform 180ms ease, opacity 180ms ease";
    el.style.transform = "translateX(0)"; el.style.opacity = "0";
  }
  function back() {
    if (history.length > 1) { history.back(); return; }
    if (location.hash) { location.href = location.pathname; return; }
    if (location.pathname !== "/") location.href = "/";
  }
  window.addEventListener("touchstart", function (e) {
    on = false; done = false; dx = 0;
    if (e.touches.length !== 1) return;
    var t = e.touches[0];
    if (t.clientX > EDGE) return;
    var fs = document.fullscreenElement || document.webkitFullscreenElement;
    if (document.querySelector(".gn-sc.dr,.mkst .eb-ink.on:not(.hand)")) return; // 단어장 노트·교재에 필기 중엔 안 씀
    if (fs) return; // 전체화면 영상 재생 중엔 안 씀
    on = true; x0 = t.clientX; y0 = t.clientY;
  }, { capture: true, passive: true });
  window.addEventListener("touchmove", function (e) {
    if (!on) return;
    var t = e.touches[0], ddx = t.clientX - x0, ddy = Math.abs(t.clientY - y0);
    if (ddy > 40 && ddy > ddx) { on = false; hide(); return; } // 세로 스크롤이면 취소
    dx = Math.max(0, ddx);
    if (dx > 8) { draw(dx); if (e.cancelable) e.preventDefault(); }
  }, { capture: true, passive: false });
  window.addEventListener("touchend", function (e) {
    if (!on) return; on = false;
    if (dx >= GO) { done = true; e.stopPropagation(); hide(); setTimeout(back, 60); setTimeout(function () { done = false; }, 400); }
    else hide();
  }, { capture: true, passive: true });
  window.addEventListener("touchcancel", function () { on = false; hide(); }, { capture: true, passive: true });
  // 뒤로가기로 넘어간 손동작이 아래 화면의 클릭으로 이어지지 않게
  window.addEventListener("click", function (e) { if (done) { done = false; e.stopPropagation(); e.preventDefault(); } }, true);
})();

/* Shared theme and press feedback, including dynamically rendered controls. */
(function mkButtonBounce() {
  'use strict';
  var script = document.currentScript;
  var theme = /^\/(study|class|pay|lc|online|app|appguide|guide|pin|admin)(\/|$)/.test(location.pathname) || !!(script && script.hasAttribute('data-bounce-only'));
  if (theme) {
    document.documentElement.classList.add('mk-theme');
    if (!document.getElementById('mk-control-theme')) {
      var skin = document.createElement('link'); skin.id = 'mk-control-theme'; skin.rel = 'stylesheet';
      skin.href = new URL('/study/control-theme.css?v=20270101-allui1', script && script.src || location.href).href; document.head.appendChild(skin);
    }
  }
  if (window.__mkButtonBounce) return;
  window.__mkButtonBounce = true;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var runs = new WeakMap();
  var selector = 'button,summary,a[href],select,input[type="button"],input[type="submit"],input[type="reset"],[role="button"],[role="tab"],[role="menuitem"],[role="radio"],[role="checkbox"],[data-go],.btn,.mt-btn,.mkp-b,.eb-fold-hd,.splay,.eb-ft,.script .ln[data-au],.eb-w,.gw,.dc-pl,.dc-ctx .l,.fxr [data-ti]';
  var words = '.eb-w,.gw,.script .ln[data-au],.dc-pl,.dc-ctx .l,.fxr [data-ti]';
  function control(event) {
    var path = event.composedPath ? event.composedPath() : [event.target.closest && event.target.closest(selector)];
    for (var i = 0; i < path.length; i++) {
      var item = path[i]; if (!item || !item.matches) continue;
      if (item.matches(':disabled,[aria-disabled="true"],[inert]') || item.closest('[inert],[aria-disabled="true"]')) return null;
      if (item.matches(selector)) return item;
    }
    return null;
  }
  function animate(el, release) {
    if (!el || !el.animate || !el.isConnected) return;
    var style = getComputedStyle(el), old = runs.get(el);
    if (old) { old.animation.cancel(); }
    if (style.display === 'contents') return;
    var frames, large = el.offsetWidth > 185 || el.offsetHeight > 86;
    if (el.matches(words) || reduce.matches || style.display === 'inline' && !el.matches('input,button,select')) {
      // Inline words retain their exact position over the question paper.
      frames = [{backgroundColor:'rgba(38,119,241,.24)'},{backgroundColor:style.backgroundColor}];
    } else {
      var base = style.transform === 'none' ? '' : style.transform;
      var scale = 'scale' in el.style;
      var frame = function (factor, offset) { return scale ? {scale:String(factor),offset:offset} : {transform:base + ' scale(' + factor + ')',offset:offset}; };
      frames = release ? [frame(large ? .95 : .87,0),frame(large ? 1.016 : 1.04,.45),frame(large ? .993 : .98,.75),frame(1,1)] :
        [frame(1,0),frame(large ? .95 : .87,.30),frame(large ? 1.016 : 1.04,.65),frame(large ? .993 : .98,.85),frame(1,1)];
    }
    var animation = el.animate(frames,{duration:reduce.matches ? 140 : release ? 430 : 620,easing:'ease-out'});
    var record = {animation:animation,time:performance.now()}; runs.set(el,record);
    animation.onfinish = animation.oncancel = function () { if (runs.get(el) === record) runs.delete(el); };
  }
  function identity(el) {
    var attrs = [];
    // IDs and data attributes survive the app replacing an entire question view.
    if (el.id) attrs.push(['id',el.id]);
    else Array.prototype.forEach.call(el.attributes,function (a) { if (/^data-/.test(a.name) && !/^data-(mint|mk-|ui-)/.test(a.name)) attrs.push([a.name,a.value]); });
    if (!attrs.length && el.getAttribute('aria-label')) attrs.push(['aria-label',el.getAttribute('aria-label')]);
    var root = el.getRootNode(), tag = el.tagName;
    return function () {
      if (!attrs.length || !root.querySelectorAll) return null;
      var candidates = Array.prototype.filter.call(root.querySelectorAll(tag),function (n) {
        return attrs.every(function (a) { return n.getAttribute(a[0]) === a[1]; }) && n.getClientRects().length;
      });
      return candidates.length === 1 ? candidates[0] : null;
    };
  }
  function press(e) {
    if (e.button > 0 || e.isPrimary === false || e.repeat || e.type === 'click' && !e.isTrusted) return;
    if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
    var el = control(e); if (!el) return;
    if (e.type !== 'click') { animate(el,false); return; }
    var prior = runs.get(el), replacement = identity(el), time = performance.now();
    if (!prior && !e.detail && e.isTrusted) animate(el,false);
    requestAnimationFrame(function () {
      if (el.isConnected || performance.now() - time > 750) return;
      var next = replacement(); if (next) animate(next,true);
    });
  }
  var options = {capture:true,passive:true};
  window.addEventListener('pointerdown',press,options);
  window.addEventListener('keydown',press,options);
  window.addEventListener('click',press,options);
})();
