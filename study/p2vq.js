/* 📝 PART 2 연습문제(BASIC 유형별 507문항) 문제마다 해설강의 (2026-12-15)
   - 문제 화면 보기 아래 '🎬 이 문제 해설강의' → 그 자리에서 영상 재생 (R2 tb/p2v/{유형}_{번호}.mp4, 내목소리판)
   - 유형 = 단원 이름(WHO·WHERE·…·평서문), 번호 = 문제 번호(q.no) — 영상 번호와 같다
   - tblec-data.js 다음에 불러와야 한다. */
(function () {
function T(f) { var s = f.toString(); return s.slice(s.indexOf("/*") + 2, s.lastIndexOf("*/")); }
var FN = T(function () {/*// PART 2 연습문제 해설강의 — study/p2vq.js
function p2vType(sec) {
  var t = String((sec.group || "") + " " + (sec.title || "")).toUpperCase();
  if (/조동사/.test(t)) return "08";
  if (/부정|부가/.test(t)) return "10";
  if (/평서/.test(t)) return "11";
  if (/BE\s*동사|\bBE\b/.test(t)) return "07";
  if (/DO\s*동사|\bDO\b/.test(t)) return "09";
  if (/WHAT|WHICH/.test(t)) return "05";
  if (/\bWHERE\b/.test(t)) return "02";
  if (/\bWHEN\b/.test(t)) return "03";
  if (/\bWHY\b/.test(t)) return "06";
  if (/\bHOW\b/.test(t)) return "04";
  if (/\bWHO\b/.test(t)) return "01";
  return "";
}
function p2vSet() {
  if (S.p2vSet) return S.p2vSet; var o = {};
  var D = window.MKST_TBL || {}; Object.keys(D).forEach(function (k) { (D[k] || []).forEach(function (c) { if (/^PART 2 유형별 기초강의 \(문제별/.test(c.c)) c.l.forEach(function (l) { (l.qs || []).forEach(function (q) { o[q.k] = q.d || 1; }); }); }); });
  return (S.p2vSet = o);
}
function p2vUrl(sec, q, j) {
  if (!sec || sec.area !== "LC" || seasonOf([sec]) || !q || !q.audio || (q.set)) return "";
  var t = p2vType(sec);
  if (!t) { var w = String(q.q || "").trim().split(/\s+/)[0].toLowerCase().replace(/[^a-z]/g, ""); t = { who: "01", whom: "01", whose: "01", where: "02", when: "03", how: "04", what: "05", which: "05", why: "06" }[w] || ""; }
  if (!t) return "";
  var n = parseInt(String(q.no != null ? q.no : "").replace(/\D/g, ""), 10);
  if (!(n > 0)) { var it = itemsOf(sec), i = it.findIndex(function (x) { return x.q === q; }); n = i >= 0 ? i + 1 : 0; }
  if (!(n > 0)) return "";
  var k = "p2v/" + t + "_" + (n < 10 ? "0" : "") + n; if (!p2vSet()[k]) return "";
  return typeof tbSrc === "function" ? tbSrc(window.MKST_TBL_BASE || "", k) : (window.MKST_TBL_BASE || "") + k + ".mp4";
}
function p2vBtn(sec, q, j) {
  var u = p2vUrl(sec, q, j); if (!u) return "";
  return `<div class="p2vq" style="margin-top:10px"><button class="btn sm" data-p2v="${esc(u)}" style="background:#5B2A86;border-color:#5B2A86;width:100%">🎬 이 문제 해설강의 보기</button></div>`;
}
function bindP2v() {
  app.querySelectorAll("[data-p2v]").forEach(function (b) {
    b.onclick = function (e) {
      e.preventDefault(); e.stopPropagation(); stopPlay();
      var box = b.parentNode, v = box.querySelector("video");
      if (v) { v.pause(); v.remove(); b.textContent = "🎬 이 문제 해설강의 보기"; return; }
      v = document.createElement("video"); v.src = b.dataset.p2v; v.controls = true; v.setAttribute("playsinline", ""); v.autoplay = true;
      v.style.cssText = "display:block;width:100%;aspect-ratio:16/9;background:#000;border-radius:12px;margin-top:8px";
      box.appendChild(v); b.textContent = "■ 해설강의 닫기"; var p = v.play(); if (p && p.catch) p.catch(function () { });
    };
  });
}
function page() {
*/});
window.MKST_PATCHES = (window.MKST_PATCHES || []).concat([
["function page() {\n  var pg = Q.pages[Q.i]", FN + "\n  var pg = Q.pages[Q.i]"],
["        ${hideOpt && S.level === \"중급\" ? '<button class=\"btn ghost sm\" id=\"mkst-show\"", "        ${p2vBtn(Q.sec, q, j)}\n        ${hideOpt && S.level === \"중급\" ? '<button class=\"btn ghost sm\" id=\"mkst-show\""],
["    bindSPlay();\n    var ck = document.getElementById(\"mkst-check\");", "    bindSPlay(); bindP2v();\n    var ck = document.getElementById(\"mkst-check\");"]
]);
})();
