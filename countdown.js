/* maketoeic.com 첫 화면 최대조기할인 마감 카운트다운 (2026-12-23) — .com 관리자 환경설정 '추가 메타태그'에서 불러옴
   - 한국 시간 매월 1일~24일에만 보이고, 24일 밤 12시(25일 0시)에 저절로 사라짐. 다음 달 1일에 다시 나옴
   - 가격이 바뀌면 아래 ROWS(이름, 정가, [구분, 24일까지, 25일부터] …)만 고치면 됨 */
(function () {
  if (window.MK_CD || !/(^|\.)maketoeic\.com$/.test(location.hostname) || !/^\/(index\.php)?$/.test(location.pathname)) return;
  window.MK_CD = 1;
  var ROWS = [["정규강의", "35만 원", [["1인", "26만 원", "29만 원"], ["2인 동반", "23만 원", "25만 원"], ["3인 동반", "22만 원", "24만 원"]], "동반할인은 1인당 금액입니다"],
    ["풀패키지", "43만 원", [["1인", "32만 원", "35만 원"]], ""]],
    LINK = "/shop/list.php?ca_id=10", H9 = 324e5, timer;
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
      "#mk-cd .p{padding:14px 16px;border-bottom:1px solid #DDE2EB}#mk-cd .h{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:9px;font-size:17px;font-weight:800}#mk-cd .h span{font-size:14px;font-weight:700}#mk-cd .h s{font-size:16px;font-weight:800}" +
      "#mk-cd .g{display:flex;gap:7px}#mk-cd .g div{flex:1 1 0;min-width:0;border:1px solid #C9D1DE;border-radius:12px;overflow:hidden;text-align:center;font-weight:700}" +
      "#mk-cd .g em,#mk-cd .g small,#mk-cd .g b,#mk-cd .g span{display:block;font-style:normal;color:#14264A;white-space:nowrap}#mk-cd .g em{padding:6px 2px;background:#EEF1F7;font-size:14px;font-weight:800}" +
      "#mk-cd .g small{margin-top:7px;font-size:12.5px;font-weight:700}#mk-cd .g b{margin-bottom:7px;font-size:21px;line-height:1.25;font-weight:800;color:#D9441B}#mk-cd .g span{padding:7px 2px;border-top:1px dashed #B9C3D3;font-size:12.5px}#mk-cd .g span strong{display:block;font-size:16px;font-weight:800}" +
      "#mk-cd .n{margin:8px 0 0;font-size:13px;font-weight:600;color:#14264A}" +
      "#mk-cd a{display:block;margin:16px 18px 18px;padding:15px;border-radius:12px;background:#D9441B;color:#fff;text-align:center;font-size:16px;font-weight:800;line-height:1.3;text-decoration:none}" +
      "@media(max-width:680px){#mk-cd{margin:16px}}";
    document.head.appendChild(s);
  }
  function tick() {
    var b = document.getElementById("mk-cd"), left = info().left;
    if (!b) return;
    if (left <= 0) { clearInterval(timer); b.parentNode.removeChild(b); return; }
    var s = Math.floor(left / 1000), z = function (n) { return ("0" + n).slice(-2); }, d = Math.floor(s / 86400);
    b.querySelector(".t b").textContent = (d ? d + "일 " : "") + z(Math.floor(s / 3600) % 24) + ":" + z(Math.floor(s / 60) % 60) + ":" + z(s % 60) + " 남음";
  }
  function put() {
    var at = document.querySelector(".mk-social-home");
    if (!at) return false;
    var i = info(), b = document.createElement("div");
    b.id = "mk-cd";
    b.innerHTML = '<div class="t"><span>' + i.next + '월 최대조기할인 마감</span><b role="timer"></b></div>' +
      ROWS.map(function (r) {
        return '<div class="p"><div class="h">' + i.next + "월 " + r[0] + "<span>정가 <s>" + r[1] + '</s></span></div><div class="g">' + r[2].map(function (c) {
          return "<div><em>" + c[0] + "</em><small>24일까지</small><b>" + c[1] + "</b><span>25일부터<strong>" + c[2] + "</strong></span></div>";
        }).join("") + "</div>" + (r[3] ? '<p class="n">' + r[3] + "</p>" : "") + "</div>";
      }).join("") + '<a href="' + LINK + '">조기할인 수강신청</a>';
    at.insertBefore(b, at.firstChild); tick(); timer = setInterval(tick, 1000); return true;
  }
  if (info().left <= 0) return;
  css(); var n = 0; (function go() { if (!put() && n++ < 40) setTimeout(go, 250); })();
})();
