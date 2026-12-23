/* maketoeic.com 첫 화면 최대조기할인 마감 카운트다운 (2026-12-23) — .com 관리자 환경설정 '추가 메타태그'에서 불러옴
   - 한국 시간 매월 1일~24일에만 보이고, 24일 밤 12시(25일 0시)에 저절로 사라짐. 다음 달 1일에 다시 나옴
   - 가격이 바뀌면 아래 ROWS(이름, 정가, [구분, 24일까지, 25일부터] …)만 고치면 됨 */
(function () {
  if (window.MK_CD || !/(^|\.)maketoeic\.com$/.test(location.hostname) || !/^\/(index\.php)?$/.test(location.pathname)) return;
  window.MK_CD = 1;
  var ROWS = [["정규강의", "35만 원", [["1인", "26만 원", "29만 원"], ["2인 동반", "23만 원", "25만 원"], ["3인 동반", "22만 원", "24만 원"]], "동반할인은 1인당 금액입니다"],
    ["풀패키지", "43만 원", [["1인", "32만 원", "35만 원"]], "", "정규강의 + RC 모의고사 인강 10회"]],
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
      "#mk-cd .p{padding:14px 16px;border-bottom:1px solid #DDE2EB}#mk-cd .h{display:flex;flex-wrap:wrap;gap:3px 8px;align-items:baseline;margin-bottom:9px;font-size:17px;font-weight:800}#mk-cd .h em{font-style:normal;font-size:13px;font-weight:700;letter-spacing:-.04em;color:#C23A14;white-space:nowrap}#mk-cd .h span{margin-left:auto;font-size:14px;font-weight:700}#mk-cd .h s{font-size:16px;font-weight:800}" +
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
    var s = Math.floor(left / 1000), z = function (n) { return ("0" + n).slice(-2); };
    b.querySelector(".t b").textContent = Math.floor(s / 3600) + "시간 " + z(Math.floor(s / 60) % 60) + "분 " + z(s % 60) + "초 남음";
  }
  function put() {
    var at = document.querySelector(".mk-social-home");
    if (!at) return false;
    var i = info(), b = document.createElement("div");
    b.id = "mk-cd";
    b.innerHTML = '<div class="t"><span>' + i.next + '월 최대조기할인 마감</span><b role="timer"></b></div>' +
      ROWS.map(function (r) {
        return '<div class="p"><div class="h">' + i.next + "월 " + r[0] + (r[4] ? "<em>" + r[4] + "</em>" : "") + "<span>정가 <s>" + r[1] + '</s></span></div><div class="g">' + r[2].map(function (c) {
          return "<div><em>" + c[0] + "</em><small>24일까지</small><b>" + c[1] + "</b><span>25일부터<strong>" + c[2] + "</strong></span></div>";
        }).join("") + "</div>" + (r[3] ? '<p class="n">' + r[3] + "</p>" : "") + "</div>";
      }).join("") + '<a href="' + LINK + '">조기할인 수강신청</a>';
    at.insertBefore(b, at.firstChild); tick(); timer = setInterval(tick, 1000); return true;
  }
  if (info().left <= 0) return;
  css(); var n = 0; (function go() { if (!put() && n++ < 40) setTimeout(go, 250); })();
})();
/* maketoeic.com '강의 설명' 페이지(bbs/content.php?co_id=make_course)에 앱 화면 설명 3개 추가 (2026-12-23)
   - 01 기초강의 다음에 02 평생 제공 · 03 단어 암기장 · 04 단어 해설강의를 넣고, 원래 02~04는 05~07로 */
(function () {
  if (!/(^|\.)maketoeic\.com$/.test(location.hostname) || !/\/bbs\/content\.php$/.test(location.pathname) || !/(^|[?&])co_id=make_course(&|$)/.test(location.search)) return;
  var B = [["기초강의 평생 제공", "수업이 끝나도 기초강의는 평생.", "메이크토익 수강생은 앱의 무료강의 폴더에서 기초강의를 기간 제한 없이 다시 볼 수 있습니다. 기초가 흔들릴 때 언제든 열어 보세요.", ["기초 RC 입문 전자책 + 해설강의", "PART 2 기초강의 · LC 모의고사 5회 강의", "VOCA 단어 암기장 + 해설강의"], "free", "메이크토익 앱의 평생 무료강의 화면"],
    ["단어 암기장 앱", "단어를 누르면 바로 소리가 납니다.", "토익 단어를 주제별 30회로 정리했습니다. 단어 암기장의 모든 단어와 예문에 음성이 들어 있어, 누르기만 하면 발음을 듣고 뜻을 함께 외울 수 있습니다.", ["모든 단어 · 예문 음성 지원", "파생어와 관련 표현, 뜻까지 한 화면에", "휴대폰으로 언제 어디서나 반복"], "voca-word", "단어를 누르면 음성이 나오는 메이크토익 단어 암기장 화면"],
    ["단어 해설강의", "외우기 어려운 단어는 강의로.", "30회 전 회차에 단어 해설강의를 제공합니다. 뜻만 외우지 않고 시험에 자주 나오는 동의어와 쓰임까지 함께 정리합니다.", ["30회 전 회차 해설강의 제공", "배속 · 10초 이동 · 전체화면", "단어 타자 게임으로 암기 확인"], "voca-lecture", "메이크토익 앱의 VOCA 단어 해설강의 재생 화면"]];
  function put() {
    var S = document.querySelectorAll(".mk-course-page .mk-course-section");
    if (S.length < 2 || document.querySelector(".mk-app-sec")) return;
    for (var i = 1; i < S.length; i++) { var e = S[i].querySelector(".mk-course-eyebrow"); if (e) e.textContent = e.textContent.replace(/^\s*\d+/, ("0" + (i + 4)).slice(-2)); }
    B.forEach(function (b, k) {
      var d = document.createElement("div"); d.className = "mk-course-section mk-app-sec";
      d.innerHTML = '<div class="mk-course-detail"><p class="mk-course-eyebrow">0' + (k + 2) + " / " + b[0] + "</p><h2>" + b[1] + "</h2><p>" + b[2] + "</p><ul>" + b[3].map(function (x) { return "<li>" + x + "</li>"; }).join("") + '</ul></div><div class="mk-course-figure"><img src="https://maketoeic.kr/assets/app/' + b[4] + '-panel.webp" alt="' + b[5] + '" width="1000" height="1356" loading="lazy" style="display:block;width:100%;max-width:460px;height:auto;margin:0 auto"></div>';
      S[1].parentNode.insertBefore(d, S[1]);
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", put); else put();
})();
/* maketoeic.com 모든 페이지 하단: 링크·사업자 정보가 단어 중간에서 줄바꿈되지 않게 정렬 (2026-12-23) */
(function () {
  if (!/(^|\.)maketoeic\.com$/.test(location.hostname)) return;
  function links(p) {
    if (!p || p.getAttribute("data-mk-line")) return;
    p.setAttribute("data-mk-line", "1");
    [].slice.call(p.childNodes).forEach(function (n) {
      if (n.nodeType === 3) {
        var t = n.nodeValue.replace(/[·\s]+/g, " ").trim();
        if (t) { var h = document.createElement("strong"); h.className = "mk-line-h"; h.textContent = t; p.insertBefore(h, n); }
        p.removeChild(n);
      } else if (n.tagName === "A") n.classList.add("mk-line-a");
    });
  }
  function info(p) {
    if (!p || p.getAttribute("data-mk-line") || !/사업자/.test(p.textContent)) return;
    p.setAttribute("data-mk-line", "1");
    [].forEach.call(p.children, function (n) { if (n.tagName === "SPAN" && n.querySelector("b")) n.classList.add("mk-line-i"); });
  }
  function css() {
    var s = document.createElement("style");
    s.textContent = "#ft .mk-line-h{display:block;font-weight:700}#ft a.mk-line-a{display:table;margin:0 auto!important;white-space:nowrap;font-size:14px;line-height:2.1;letter-spacing:-.02em}" +
      "#ft .mk-line-i{display:inline-block;max-width:100%;margin:0 5px;word-break:keep-all}#ft .mk-footer-blogs,#ft .mk-footer-online{padding:12px 0!important}" +
      "@media(max-width:340px){#ft a.mk-line-a{font-size:12.5px}}";
    document.head.appendChild(s);
  }
  function run() {
    css(); var n = 0;
    (function go() {
      var f = document.getElementById("ft");
      if (f) { [].forEach.call(f.querySelectorAll("p"), info); links(f.querySelector(".mk-footer-blogs")); links(f.querySelector(".mk-footer-online")); }
      if (n++ < 12) setTimeout(go, 250);
    })();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run); else run();
})();
/* maketoeic.com 수강신청 목록(휴대폰 화면): 온라인 풀패키지를 현장 풀패키지 아래 별도 칸으로 분리 (2026-12-23)
   - PC 화면(tr)은 관리자 '추가 메타태그'의 2026-12-10 코드가 처리하고, 여기서는 휴대폰 화면(li)만 맡음 */
(function () {
  if (!/(^|\.)maketoeic\.com$/.test(location.hostname) || !/\/shop\/list\.php$/.test(location.pathname)) return;
  function set(e, t) { if (e && e.textContent !== t) e.textContent = t; }
  function fx() {
    [].forEach.call(document.querySelectorAll("li.sct_li"), function (r) {
      if (!/온라인 수강 \(수업 녹화 강의/.test(r.textContent)) return;
      var m = r.getAttribute("data-make-course-month"); if (!m) return;
      r.setAttribute("data-mk-onpkg", "1"); r.removeAttribute("data-mk-pkg");
      set(r.querySelector(".sct_a"), m + "월 온라인 풀패키지");
      var a = r.querySelector(".mk-time-art");
      if (a) { set(a.querySelector("small"), m + "월 온라인 수강"); set(a.querySelector("strong"), "온라인"); set(a.querySelector("span"), "온라인 풀패키지"); a.setAttribute("aria-label", m + "월 온라인 풀패키지"); }
      var pk = [].filter.call(r.parentNode.querySelectorAll("li.sct_li"), function (x) {
        return x !== r && x.getAttribute("data-make-course-month") === m && !x.getAttribute("data-mk-onpkg") && /풀패키지/.test(x.textContent);
      }), last = pk[pk.length - 1];
      if (!last) return;
      var h = r.parentNode.querySelector('.mk-onpkg-heading[data-m="' + m + '"]');
      if (!h) {
        h = document.createElement("li"); h.className = "mk-month-heading mk-onpkg-heading"; h.setAttribute("data-m", m);
        h.innerHTML = '<div class="mk-month-bar"><strong>' + m + "월 온라인 풀패키지</strong><small>현장에 오기 어려운 분 · 수업 녹화 강의 + 학습 앱 + 기출 RC 모의고사 10회 해설강의(수강기간 50일)</small></div>";
      }
      if (last.nextElementSibling !== h) r.parentNode.insertBefore(h, last.nextSibling);
      if (h.nextElementSibling !== r) r.parentNode.insertBefore(r, h.nextSibling);
    });
  }
  function run() { [350, 700, 1300, 2000, 3100, 5000].forEach(function (t) { setTimeout(fx, t); }); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run); else run();
  window.addEventListener("load", run);
})();
/* maketoeic.com 수강신청 목록: 한국 시간 매월 20일이 지나면(21일 0시부터) 그달 시간표(정규강의·풀패키지·온라인)를 목록에서 숨김 (2026-12-23) */
(function () {
  if (!/(^|\.)maketoeic\.com$/.test(location.hostname) || !/\/shop\/list\.php$/.test(location.pathname)) return;
  function fx() {
    var k = new Date(Date.now() + 324e5), m = String(k.getUTCMonth() + 1);
    if (k.getUTCDate() <= 20) return;
    var R = [].slice.call(document.querySelectorAll(".sct_li[data-make-course-month]"));
    if (!R.some(function (r) { return r.getAttribute("data-make-course-month") !== m; })) return; // 다음 달 상품이 없으면 그대로 둠
    R.forEach(function (r) { if (r.getAttribute("data-make-course-month") === m) r.style.setProperty("display", "none", "important"); });
    [].forEach.call(document.querySelectorAll(".mk-month-heading,.mk-onpkg-heading"), function (h) {
      if (h.textContent.trim().indexOf(m + "월 ") === 0) h.style.setProperty("display", "none", "important");
    });
  }
  function run() { [100, 360, 720, 1320, 2020, 3120, 5020].forEach(function (t) { setTimeout(fx, t); }); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run); else run();
  window.addEventListener("load", run);
})();
