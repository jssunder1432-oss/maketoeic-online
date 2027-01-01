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

/* Shared press feedback, independent of edge swipe support. */
(function mkButtonBounce(){
  'use strict';
  if (window.__mkButtonBounce || !window.Element || !Element.prototype.animate) return;
  window.__mkButtonBounce = true;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const runs = new WeakMap();
  const selector = 'button,summary,a[href],input[type="button"],input[type="submit"],input[type="reset"],[role="button"],[role="tab"],[role="menuitem"],[role="radio"],[data-go],.btn,.mt-btn,.mkp-b,#mk-fab,.eb-fold-hd,.wl .wr,.pick';
  function control(event) {
    const path = event.composedPath ? event.composedPath() : [event.target.closest(selector)];
    for (const item of path) {
      if (!item || !item.matches) continue;
      if (item.matches(':disabled,[aria-disabled="true"],[inert],input[type="range"],textarea,[contenteditable="true"]')) return null;
      if (item.matches(selector)) return item;
    }
    return null;
  }
  function press(e) {
    if (reduce.matches || e.button > 0 || e.isPrimary === false || e.repeat) return;
    if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
    if (e.type === 'click' && (e.detail || !e.isTrusted)) return;
    const el = control(e);
    if (!el || !el.animate) return;
    const prev = runs.get(el);
    if (e.type === 'click' && prev && performance.now()-prev.time < 750) return;
    const style = getComputedStyle(el);
    if (style.display === 'contents') return;
    let inline = prev && prev.inline;
    if (style.display === 'inline' && !el.matches('input,button')) {
      if (el.getClientRects().length !== 1 || !el.matches('[role="button"],.btn,.mt-btn,.pick,[data-go]')) return;
      inline = {value:el.style.display};
      el.style.display = 'inline-block';
    }
    if (prev) prev.animation.cancel();
    const large = el.offsetWidth > 185 || el.offsetHeight > 86;
    const depth = large ? .95 : .87, peak = large ? 1.016 : 1.04;
    const useScale = 'scale' in el.style;
    const base = style.transform === 'none' ? '' : style.transform;
    const frame = (factor, offset) => useScale ?
      {scale:String(factor),offset} : {transform:base+' scale('+factor+')',offset};
    const frames = [frame(1,0),frame(depth,.30),frame(peak,.65),frame(large ? .993 : .98,.85),frame(1,1)];
    const animation = el.animate(frames,{duration:620,easing:'ease-out'});
    runs.set(el,{animation,time:performance.now(),inline});
    animation.onfinish = animation.oncancel = function(){
      if (inline && runs.get(el).animation === animation && el.style.display === 'inline-block') {
        el.style.display = inline.value;
        runs.get(el).inline = null;
      }
    };
  }
  const options = {capture:true,passive:true};
  window.addEventListener('pointerdown',press,options);
  window.addEventListener('keydown',press,options);
  window.addEventListener('click',press,options);
})();
