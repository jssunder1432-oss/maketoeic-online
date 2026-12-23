/* maketoeic.com 첫 화면 조기할인 마감 카운트다운 (2026-12-23) — .com 관리자 환경설정 '추가 메타태그'에서 불러옴
   - 한국 시간 매월 1일~24일에만 보이고, 24일 밤 12시(25일 0시)에 저절로 사라짐. 다음 달 1일에 다시 나옴
   - 가격이 바뀌면 아래 ROWS · AFTER만 고치면 됨 */
(function () {
  if (window.MK_CD || !/(^|\.)maketoeic\.com$/.test(location.hostname) || !/^\/(index\.php)?$/.test(location.pathname)) return;
  window.MK_CD = 1;
  var ROWS = [["정규강의", "35만 원", "26만 원"], ["풀패키지", "43만 원", "32만 원"]],
    AFTER = "25일부터 정규강의 29만 원 · 풀패키지 35만 원", LINK = "/shop/list.php?ca_id=10", H9 = 324e5, timer;
  function info() {
    var k = new Date(Date.now() + H9), y = k.getUTCFullYear(), m = k.getUTCMonth();
    return { left: Date.UTC(y, m, 25) - H9 - Date.now(), m: m + 1, next: (m + 1) % 12 + 1 };
  }
  function css() {
    var s = document.createElement("style");
    s.textContent = "#mk-cd,#mk-cd *{box-sizing:border-box}" +
      "#mk-cd{max-width:640px;margin:20px auto;border:2px solid #14264A;border-radius:18px;overflow:hidden;background:#fff;color:#14264A;font-family:inherit;text-align:left;line-height:1.4;word-break:keep-all;letter-spacing:-.02em}" +
      "#mk-cd .t{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:2px 12px;background:#14264A;color:#fff;padding:14px 18px;font-size:16px;font-weight:800}" +
      "#mk-cd .t b{font-size:20px;font-weight:800;color:#fff;white-space:nowrap;font-variant-numeric:tabular-nums}" +
      "#mk-cd .p{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:13px 18px;border-bottom:1px solid #DDE2EB;font-size:16px;font-weight:800}" +
      "#mk-cd .p s{margin-right:8px;font-size:14px;font-weight:600;color:#14264A}#mk-cd .p b{font-size:23px;font-weight:800;color:#D9441B;white-space:nowrap}" +
      "#mk-cd .n{display:block;padding:12px 18px 0;font-size:14px;font-weight:600;color:#14264A}" +
      "#mk-cd a{display:block;margin:12px 18px 18px;padding:15px;border-radius:12px;background:#D9441B;color:#fff;text-align:center;font-size:16px;font-weight:800;line-height:1.3;text-decoration:none}" +
      "@media(max-width:680px){#mk-cd{margin:16px}}";
    document.head.appendChild(s);
  }
  function tick() {
    var b = document.getElementById("mk-cd"), left = info().left;
    if (!b) return;
    if (left <= 0) { clearInterval(timer); b.parentNode.removeChild(b); return; }
    var s = Math.floor(left / 1000), z = function (n) { return ("0" + n).slice(-2); }, d = Math.floor(s / 86400);
    b.querySelector(".t b").textContent = (d ? d + "일 " : "") + z(Math.floor(s / 3600) % 24) + ":" + z(Math.floor(s / 60) % 60) + ":" + z(s % 60);
  }
  function put() {
    var at = document.querySelector(".mk-social-home");
    if (!at) return false;
    var i = info(), b = document.createElement("div");
    b.id = "mk-cd";
    b.innerHTML = '<div class="t"><span>' + i.m + '월 24일 조기할인 마감</span><b role="timer"></b></div>' +
      ROWS.map(function (r) { return '<div class="p"><span>' + i.next + "월 " + r[0] + "</span><span><s>" + r[1] + "</s><b>" + r[2] + "</b></span></div>"; }).join("") +
      '<span class="n">' + AFTER + '</span><a href="' + LINK + '">조기할인 수강신청</a>';
    at.insertBefore(b, at.firstChild); tick(); timer = setInterval(tick, 1000); return true;
  }
  if (info().left <= 0) return;
  css(); var n = 0; (function go() { if (!put() && n++ < 40) setTimeout(go, 250); })();
})();
