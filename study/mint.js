/* 메이크토익 학습실 민트 디자인 (2026-12-18)
   - 기능 코드는 건드리지 않고 화면 색만 바꿉니다: 앱·패치가 만드는 <style>과 인라인 색(주황 계열)을 민트 계열로 바꿔 줍니다.
   - 화면 전환: 주소(#)가 바뀔 때만 본문을 살짝 올려 보여 줍니다(투명도 변화 없음 → 깜빡임 없음).
     같은 화면에서 버튼을 눌러 다시 그릴 때는 움직이지 않습니다.
   - 팝업: 어두운 배경 팝업이 뜨면 배경이 부드럽게 들어오고 뒤 화면이 살짝 올라갑니다.
   - 이 파일과 mint.css를 빼면 예전 디자인으로 돌아갑니다. */
(function () {
  if (window.MKST_MINT) return; window.MKST_MINT = 1;
  var MAP = {
    "E95721": "00796B", "FF581F": "00897B", "F26B1D": "00897B", "FF8A3D": "26A69A", "E8702A": "00796B", "F28C28": "26A69A",
    "C2410C": "00695C", "FF713E": "2BB39B", "FF9A6B": "4DB6A5", "FFB27A": "80CBC0", "7A2A0C": "0B4F45",
    "FFF4EC": "EBFAF4", "FF8257": "90F6D9", "FFF1E6": "ECFAF5", "FFF9F5": "F2FBF8", "FFF8F3": "F2FBF8", "FFF8F2": "F2FBF8", "FFF3EC": "ECFAF5", "FFF1E3": "ECFAF5",
    "FFFBF7": "F5FCFA", "FFF6F0": "EEFAF6", "FFF6EF": "EEFAF6", "FFF3EA": "ECFAF5", "FFF5EF": "EEFAF6", "FFF0E8": "E9F8F3", "FFF2EA": "ECFAF5",
    "FFE3D6": "D7F5EA", "FFE9DC": "D7F5EA", "FFE8DA": "D7F5EA",
    "FFD2B8": "BFE9DC", "FFD3BC": "BFE9DC", "FFC9AE": "BFE9DC", "F6D3BC": "BFE9DC", "F3DACD": "BFE9DC", "FFD6C7": "BFE9DC"
  };
  var RGBA = { "233,87,33": "0,121,107", "255,88,31": "0,137,123", "255,145,60": "38,166,154", "242,107,29": "0,137,123" };
  var HEX = new RegExp("#(" + Object.keys(MAP).join("|") + ")\\b", "gi");
  var RG = /rgba?\(\s*(233\s*,\s*87\s*,\s*33|255\s*,\s*88\s*,\s*31|255\s*,\s*145\s*,\s*60|242\s*,\s*107\s*,\s*29)/g;
  function swap(s) {
    if (!s) return s;
    return s.replace(HEX, function (m, h) { return "#" + MAP[h.toUpperCase()]; })
            .replace(RG, function (m, c) { return m.slice(0, m.indexOf("(") + 1) + RGBA[c.replace(/\s+/g, "")]; });
  }
  function hit(s) { HEX.lastIndex = 0; RG.lastIndex = 0; var r = !!s && (HEX.test(s) || RG.test(s)); HEX.lastIndex = 0; RG.lastIndex = 0; return r; }
  function fixStyleEl(st) { if (st.dataset && st.dataset.mint) return; var t = st.textContent; if (hit(t)) st.textContent = swap(t); if (st.dataset) st.dataset.mint = "1"; }
  function fixEl(el) {
    if (el.nodeType !== 1) return;
    if (el.tagName === "STYLE") return fixStyleEl(el);
    var list = [el];
    if (el.querySelectorAll) list = list.concat([].slice.call(el.querySelectorAll("[style],[fill],[stroke],style")));
    list.forEach(function (n) {
      if (n.tagName === "STYLE") return fixStyleEl(n);
      var s = n.getAttribute("style"); if (hit(s)) n.setAttribute("style", swap(s));
      ["fill", "stroke"].forEach(function (a) { var v = n.getAttribute(a); if (hit(v)) n.setAttribute(a, swap(v)); });
    });
  }
  document.documentElement.classList.add("mint");
  [].forEach.call(document.querySelectorAll("style"), fixStyleEl);
  var FX = '.eb-camf,.eb-posf,.eb-inkf,.eb-inkbar,.eb-audf,.eb-auds,.eb-toast,.eb-pop,.eb-side,.ebv-md,[style*="fixed"],video,iframe';
  function fixedish(c) { return getComputedStyle(c).position === "fixed" || !!(c.querySelector && c.querySelector(FX)); }
  /* ---------- 화면 전환(주소가 바뀔 때만) ---------- */
  var lastHash = null, reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function enter(wrap) {
    var h = location.hash || "#";
    if (h === lastHash) return;
    var first = lastHash === null; lastHash = h;
    if (first || reduce || !wrap.animate) return;
    [].forEach.call(wrap.children, function (c) {
      if (fixedish(c)) { c.classList.add("mt-fx"); return; }
      try { c.animate([{ translate: "0 10px" }, { translate: "0 0" }], { duration: 220, easing: "cubic-bezier(.2,.7,.25,1)" }); } catch (e) { }
    });
  }
  /* ---------- 전자책 진행 막대 (몇 쪽 / 전체) ---------- */
  function ebProg(w) { var s = w.querySelector && w.querySelector("#eb-sel"); if (s && s.options.length) w.style.setProperty("--ebp", ((s.selectedIndex + 1) / s.options.length * 100).toFixed(1) + "%"); }
  /* ---------- 팝업 배경 ---------- */
  function isOverlay(el) {
    if (el.nodeType !== 1 || el.closest && el.closest(".mt-ov")) return false;
    var cs = getComputedStyle(el); if (cs.position !== "fixed") return false;
    var full = el.offsetWidth >= innerWidth - 2 && el.offsetHeight >= innerHeight - 2;
    var m = /rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?/.exec(cs.backgroundColor || "");
    return full && m && m[4] != null && +m[4] > 0.12 && +m[4] < 0.95 && (+m[1] + +m[2] + +m[3]) < 300;
  }
  function popState() {
    var w = document.querySelector(".mkst .wrap"); if (w) [].forEach.call(w.children, function (c) { if (!c.classList.contains("mt-fx") && fixedish(c)) c.classList.add("mt-fx"); }); document.documentElement.classList.toggle("mt-pop", !!document.querySelector(".mt-ov")); }
  function markOverlay(el) { if (isOverlay(el)) { el.classList.add("mt-ov"); popState(); } }
  var mo = new MutationObserver(function (muts) {
    var wrapChanged = null, removed = false;
    muts.forEach(function (m) {
      if (m.type === "attributes") { var s = m.target.getAttribute("style"); if (hit(s)) m.target.setAttribute("style", swap(s)); return; }
      if (m.removedNodes.length) removed = true;
      [].forEach.call(m.addedNodes, function (n) {
        if (n.nodeType === 3 && m.target.tagName === "STYLE") return fixStyleEl(m.target);
        fixEl(n);
        if (n.nodeType === 1 && (n.parentNode === document.body || (n.parentNode && n.parentNode.classList && n.parentNode.classList.contains("mkst")) || /position:\s*fixed/.test(n.getAttribute("style") || ""))) markOverlay(n);
      });
      if (m.target.classList && m.target.classList.contains("wrap") && m.target.parentNode && m.target.parentNode.classList.contains("mkst")) wrapChanged = m.target;
    });
    if (wrapChanged) { ebProg(wrapChanged); [].forEach.call(wrapChanged.children, function (c) { if (fixedish(c)) c.classList.add("mt-fx"); if (/fixed/.test(c.getAttribute("style") || "")) markOverlay(c); }); enter(wrapChanged); }
    if (removed) popState();
  });
  mo.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["style"] });
})();
