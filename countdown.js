/* 메인페이지 조기할인 마감 카운트다운 (2026-12-23) — maketoeic.kr 첫 화면 + maketoeic.com 첫 화면(com/online.js가 불러옴)
   - 한국 시간 매월 1일~24일에만 보이고, 24일 밤 12시(25일 0시)에 저절로 사라짐. 다음 달 1일에 다시 나옴
   - 가격이 바뀌면 아래 PRICE 문구만 고치면 됨 */
(function () {
  if (window.MK_CD) return; window.MK_CD = 1;
  var PRICE = "정규강의 26만 원 · 풀패키지 32만 원", LINK = "https://maketoeic.com/shop/list.php?ca_id=10", H9 = 324e5;
  var com = /(^|\.)maketoeic\.com$/.test(location.hostname), timer;
  function info() {
    var k = new Date(Date.now() + H9), y = k.getUTCFullYear(), m = k.getUTCMonth();
    return { left: Date.UTC(y, m, 25) - H9 - Date.now(), m: m + 1, next: (m + 1) % 12 + 1 };
  }
  function css() {
    var s = document.createElement("style");
    s.textContent = "#mk-cd,#mk-cd *{box-sizing:border-box}" +
      "#mk-cd{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px 24px;max-width:1040px;margin:20px auto;padding:20px 24px;border-radius:18px;background:#14264A;color:#fff;font-family:inherit;text-align:left;line-height:1.45;word-break:keep-all}" +
      "#mk-cd .t b{display:block;font-size:20px;font-weight:800;color:#fff;letter-spacing:-.02em}#mk-cd .t span{display:block;margin-top:3px;font-size:14.5px;color:#E3E9F4}" +
      "#mk-cd .c{display:flex;gap:8px}#mk-cd .c div{min-width:58px;padding:8px 6px 7px;border-radius:12px;background:#fff;text-align:center;color:#14264A}" +
      "#mk-cd .c b{display:block;font-size:26px;line-height:1.1;font-weight:850;font-variant-numeric:tabular-nums;color:#D9441B}#mk-cd .c small{display:block;margin-top:2px;font-size:12px;font-weight:700;color:#14264A}" +
      "#mk-cd a{display:flex;align-items:center;justify-content:center;min-height:50px;padding:0 24px;border-radius:12px;background:#D9441B;color:#fff;font-size:16px;font-weight:800;text-decoration:none}" +
      "@media(max-width:760px){#mk-cd{margin:16px;padding:18px 16px;gap:14px}#mk-cd .t,#mk-cd .c,#mk-cd a{width:100%}#mk-cd .c div{flex:1;min-width:0}}";
    document.head.appendChild(s);
  }
  function tick() {
    var b = document.getElementById("mk-cd"), left = info().left;
    if (!b) return;
    if (left <= 0) { clearInterval(timer); b.remove(); return; }
    var s = Math.floor(left / 1000), v = [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60];
    [].forEach.call(b.querySelectorAll(".c b"), function (e, i) { e.textContent = i ? ("0" + v[i]).slice(-2) : v[i]; });
  }
  function put() {
    var at = com ? document.querySelector(".mk-social-home") : document.querySelector("main .hero");
    if (!at) return false;
    var i = info(), b = document.createElement("div");
    b.id = "mk-cd"; b.setAttribute("role", "group"); b.setAttribute("aria-label", "조기할인 마감까지 남은 시간");
    b.innerHTML = '<div class="t"><b>' + i.next + '월 수업 조기할인 마감</b><span>' + i.m + '월 24일 밤 12시까지 · ' + PRICE + '</span><span>25일부터 수강료가 올라갑니다</span></div>' +
      '<div class="c" role="timer">' + ["일", "시간", "분", "초"].map(function (x) { return "<div><b>0</b><small>" + x + "</small></div>"; }).join("") + '</div><a href="' + LINK + '">조기할인 수강신청</a>';
    if (com) at.insertBefore(b, at.firstChild); else at.parentNode.insertBefore(b, at);
    tick(); timer = setInterval(tick, 1000); return true;
  }
  if (info().left <= 0) return;
  css(); var n = 0; (function go() { if (!put() && n++ < 40) setTimeout(go, 250); })();
})();
