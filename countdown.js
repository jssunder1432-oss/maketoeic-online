/* maketoeic.com 첫 화면 조기할인 카운트다운 (2026-12-25 매달 규칙으로 변경) — .com 관리자 환경설정 '추가 메타태그'에서 불러옴
   - 수업 달(X월)마다 두 단계: ① 전달 24일 밤 12시까지 'X월 최대조기할인 시작 · 24일까지'(24일까지 가격)
     ② 전달 25일 ~ X월 3일 밤 12시까지 'X월 조기할인 모집중'(25일부터 가격). X월 4일 0시에 그 달 카드는 사라짐
   - 아직 안 끝난 수업 달 중 가까운 두 달을 한 칸 안에 좌우로 나란히 보여 줌 (예: 12/25~1/3은 1월·2월, 1/4부터는 2월·3월)
   - 가격이 바뀌면 아래 ROWS(이름, 정가, [구분, 24일까지, 25일부터] …)만 고치면 됨 */
(function () {
  if (window.MK_CD || !/(^|\.)maketoeic\.com$/.test(location.hostname) || !/^\/(index\.php)?$/.test(location.pathname)) return;
  window.MK_CD = 1;
  var ROWS = [["정규강의", "35만 원", [["1인", "26만 원", "29만 원"], ["2인 동반", "23만 원", "25만 원"], ["3인 동반", "22만 원", "24만 원"]], "동반할인은 1인당 금액입니다"],
    ["풀패키지", "43만 원", [["1인", "32만 원", "35만 원"]], "", "정규강의 + RC 모의고사 인강 10회"]],
    LINK = "/shop/list.php?ca_id=10", H9 = 324e5, timer;
  function at(y, m, d) { return Date.UTC(y, m, d) - H9; } // 한국 시간 y년 (m+1)월 d일 0시
  function cards() {
    var now = Date.now(), k = new Date(now + H9), y = k.getUTCFullYear(), m = k.getUTCMonth(), out = [];
    for (var a = 0; a < 4 && out.length < 2; a++) {
      var cm = m + a, cy = y + Math.floor(cm / 12), mm = ((cm % 12) + 12) % 12; // 수업 달 (0~11)
      var cut = at(cy, mm - 1, 25), end = at(cy, mm, 4);
      if (now >= end) continue;
      out.push(now < cut ? { m: mm + 1, max: 1, left: cut - now } : { m: mm + 1, max: 0, left: end - now });
    }
    return out;
  }
  function css() {
    var s = document.createElement("style");
    s.textContent = "#mk-cd,#mk-cd *{box-sizing:border-box}#mk-cd{max-width:720px;margin:20px auto}" +
      "#mk-cd .cd{border:2px solid #14264A;border-radius:18px;overflow:hidden;background:#fff;color:#14264A;font-family:inherit;text-align:left;line-height:1.35;word-break:keep-all;letter-spacing:-.03em}" +
      "#mk-cd .row{display:grid;grid-template-columns:1fr 1fr}#mk-cd .mo{min-width:0}#mk-cd .mo+.mo{border-left:2px solid #14264A}" +
      "#mk-cd .t{min-height:92px;background:#14264A;color:#fff;padding:11px 10px;font-size:14px;font-weight:800}#mk-cd .mo+.mo .t{border-left:1px solid #2E4470}" +
      "#mk-cd .t span{display:block}#mk-cd .t b{display:block;margin-top:5px;white-space:nowrap;font-size:15px;font-weight:800;color:#FFB08F;font-variant-numeric:tabular-nums}" +
      "#mk-cd .p{padding:10px 9px;border-bottom:1px solid #DDE2EB}#mk-cd .h{margin-bottom:7px;font-size:15px;font-weight:800}#mk-cd .h em{display:block;font-style:normal;font-size:11.5px;font-weight:700;color:#C23A14}#mk-cd .h span{display:block;font-size:12.5px;font-weight:700}#mk-cd .h s{font-weight:800}" +
      "#mk-cd .g div{margin-bottom:6px;padding:6px 7px;border:1px solid #C9D1DE;border-radius:10px;font-weight:700}#mk-cd .g div:last-child{margin-bottom:0}" +
      "#mk-cd .g em,#mk-cd .g small,#mk-cd .g b,#mk-cd .g span{font-style:normal;color:#14264A;white-space:nowrap}#mk-cd .g em{float:left;font-size:13px;font-weight:800;line-height:26px}" +
      "#mk-cd .g b{display:block;text-align:right;font-size:18px;line-height:26px;font-weight:800;color:#D9441B}#mk-cd .g small{display:block;clear:both;font-size:11.5px;font-weight:700}" +
      "#mk-cd .g span{display:block;margin-top:3px;padding-top:3px;border-top:1px dashed #B9C3D3;font-size:11.5px}#mk-cd .g span strong{float:right;font-size:13.5px;font-weight:800}" +
      "#mk-cd .n{margin:6px 0 0;font-size:11.5px;font-weight:600;color:#14264A}" +
      "#mk-cd a{display:block;margin:14px 14px 16px;padding:15px;border-radius:12px;background:#D9441B;color:#fff;text-align:center;font-size:16px;font-weight:800;line-height:1.3;text-decoration:none}" +
      "@media(max-width:760px){#mk-cd{margin:16px}}@media(min-width:560px){#mk-cd .t{padding:14px 16px;font-size:16px}#mk-cd .t b{font-size:18px}#mk-cd .p{padding:14px 16px}}";
    document.head.appendChild(s);
  }
  function card(c) {
    var pm = (c.m + 10) % 12 + 1, title = c.max ? c.m + "월 최대조기할인 시작<br>" + pm + "월 24일까지" : c.m + "월 조기할인 모집중<br>" + c.m + "월 3일까지";
    return '<div class="mo"><div class="t"><span>' + title + '</span><b role="timer"></b></div>' +
      ROWS.map(function (r) {
        return '<div class="p"><div class="h">' + c.m + "월 " + r[0] + (r[4] ? "<em>" + r[4] + "</em>" : "") + "<span>정가 <s>" + r[1] + '</s></span></div><div class="g">' + r[2].map(function (x) {
          return c.max ? "<div><em>" + x[0] + "</em><b>" + x[1] + "</b><small>" + pm + "월 24일까지</small><span>" + pm + "월 25일부터<strong>" + x[2] + "</strong></span></div>"
            : "<div><em>" + x[0] + "</em><b>" + x[2] + "</b><small>" + c.m + "월 3일까지</small></div>";
        }).join("") + "</div>" + (r[3] ? '<p class="n">' + r[3] + "</p>" : "") + "</div>";
      }).join("") + "</div>";
  }
  function fmt(ms) {
    var s = Math.floor(ms / 1000), z = function (n) { return ("0" + n).slice(-2); }, d = Math.floor(s / 86400);
    return (d ? d + "일 " : "") + z(Math.floor(s / 3600) % 24) + ":" + z(Math.floor(s / 60) % 60) + ":" + z(s % 60) + " 남음";
  }
  function tick() {
    var b = document.getElementById("mk-cd");
    if (!b) return;
    var C = cards(), key = C.map(function (c) { return c.m + "-" + c.max; }).join();
    if (b.getAttribute("data-k") !== key) { b.setAttribute("data-k", key); b.innerHTML = '<div class="cd"><div class="row">' + C.map(card).join("") + '</div><a href="' + LINK + '">조기할인 수강신청</a></div>'; } // 단계가 바뀌면 바로 새 카드로
    if (!C.length) { clearInterval(timer); b.parentNode.removeChild(b); return; }
    [].forEach.call(b.querySelectorAll(".mo"), function (e, n) { e.querySelector(".t b").textContent = fmt(C[n].left); });
  }
  function put() {
    var at = document.querySelector(".mk-social-home");
    if (!at) return false;
    var b = document.createElement("div");
    b.id = "mk-cd";
    var act = at.querySelector(".mk-home-actions"); // 인스타·블로그 버튼과 수강신청 버튼 사이에
    at.insertBefore(b, act && act.parentNode === at ? act : at.firstChild); tick(); timer = setInterval(tick, 1000); return true;
  }
  if (!cards().length) return;
  css(); var n = 0; (function go() { if (!put() && n++ < 40) setTimeout(go, 250); })();
})();
/* maketoeic.com 첫 화면: 인스타그램·블로그·수업상담 등 버튼 줄을 맨 위로 (2026-12-25) */
(function () {
  if (!/(^|\.)maketoeic\.com$/.test(location.hostname) || !/^\/(index\.php)?$/.test(location.pathname)) return;
  var n = 0;
  (function go() {
    var h = document.querySelector(".mk-social-home"), nav = h && h.querySelector(".mk-social-nav");
    if (nav && nav.parentNode === h) { if (h.firstElementChild !== nav) h.insertBefore(nav, h.firstChild); return; }
    if (n++ < 40) setTimeout(go, 250);
  })();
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
      set(r.querySelector(".sct_a"), m + "월 온라인강의 등록");
      var a = r.querySelector(".mk-time-art");
      if (a) { set(a.querySelector("small"), m + "월 온라인 수강"); set(a.querySelector("strong"), "온라인"); set(a.querySelector("span"), "온라인강의 등록"); a.setAttribute("aria-label", m + "월 온라인강의 등록"); }
      var pk = [].filter.call(r.parentNode.querySelectorAll("li.sct_li"), function (x) {
        return x !== r && x.getAttribute("data-make-course-month") === m && !x.getAttribute("data-mk-onpkg") && /풀패키지/.test(x.textContent);
      }), last = pk[pk.length - 1];
      if (!last) return;
      var h = r.parentNode.querySelector('.mk-onpkg-heading[data-m="' + m + '"]');
      if (!h) {
        h = document.createElement("li"); h.className = "mk-month-heading mk-onpkg-heading"; h.setAttribute("data-m", m);
        h.innerHTML = '<div class="mk-month-bar"><strong>' + m + "월 온라인강의 등록</strong><small>현장에 오기 어려운 분 · 정규강의 또는 풀패키지를 골라 결제해요.</small></div>";
      }
      if (last.nextElementSibling !== h) r.parentNode.insertBefore(h, last.nextSibling);
      if (h.nextElementSibling !== r) r.parentNode.insertBefore(r, h.nextSibling);
    });
  }
  function run() { [350, 700, 1300, 2000, 3100, 5000].forEach(function (t) { setTimeout(fx, t); }); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run); else run();
  window.addEventListener("load", run);
})();
/* maketoeic.com 수강신청 목록: 한국 시간 매월 20일 0시부터 그달 시간표(정규강의·풀패키지·온라인)를 목록에서 숨김 (2026-12-23) */
(function () {
  if (!/(^|\.)maketoeic\.com$/.test(location.hostname) || !/\/shop\/list\.php$/.test(location.pathname)) return;
  function fx() {
    var k = new Date(Date.now() + 324e5), m = String(k.getUTCMonth() + 1);
    if (k.getUTCDate() < 20) return;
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
/* maketoeic.com 온라인강의 등록 (2026-12-23): 목록 표기(PC·휴대폰) + 결제 화면에서 과정·본교재·모의고사 교재를 따로 고르게.
   금액은 상품의 추가옵션(과정 · 교재비)에 저장된 값 — 여기서는 고르는 화면만 바꾸고, 안 불러와져도 원래 선택 상자로 결제 가능 */
(function () {
  if (!/(^|\.)maketoeic\.com$/.test(location.hostname)) return;
  var won = function (n) { return String(n).replace(/\B(?=(\d{3})+$)/g, ",") + "원"; };
  var set = function (e, t) { if (e && e.textContent !== t) e.textContent = t; };
  function list() {
    [].forEach.call(document.querySelectorAll("tr.sct_li,li.sct_li"), function (r) {
      var t = r.textContent, m = r.getAttribute("data-make-course-month");
      if (!m || !(r.hasAttribute("data-mk-onpkg") || /온라인 수강 \(수업 녹화 강의/.test(t))) return;
      set(r.querySelector(".mk-card-title,.sct_a"), m + "월 온라인강의 등록");
      set(r.querySelector(".mk-time-art span"), "온라인강의 등록");
      [].forEach.call(r.querySelectorAll("div"), function (d) {
        if (/^정규강의: 기초이론/.test(d.textContent.trim())) return d.style.setProperty("display", "none", "important"); // 상품 기본설명은 결제 화면에서 보여 줌
        if (!d.children.length && d.textContent.trim() === "220,000원") d.innerHTML = "정규강의 220,000원<br>풀패키지 280,000원<br>본교재 28,000원 별도(필수)";
      });
    });
    [].forEach.call(document.querySelectorAll(".mk-onpkg-heading"), function (h) {
      var b = h.querySelector("strong"), k = b && b.textContent.match(/^(\d+)월/);
      if (!k) return;
      set(b, k[1] + "월 온라인강의 등록");
      set(h.querySelector("small"), "현장에 오기 어려운 분 · 정규강의 또는 풀패키지를 골라 결제해요.");
    });
  }
  /* 결제 화면: 교재비 선택 상자 하나를 [과정(온라인만)] · [본교재] · [모의고사 교재] 칸으로 나눔 — 현장 정규강의·풀패키지·온라인 공통.
     온라인은 본교재 필수, 현장은 본교재를 안 고르면 현장 결제. 고른 조합을 원래 선택 상자에 그대로 넣어 금액은 상품 설정값으로 계산됨 */
  function item() {
    var f = document.querySelector("form[name=fitem]"), s = f && f.querySelector("select.it_supply");
    if (!s || document.getElementById("mk-on-pick")) return;
    var pe = document.getElementById("it_price"), base = pe ? +pe.value : 0, O = {}, on = false; // "과정|본교재|모의고사" → [순서, 추가 금액]
    if (!base) return;
    [].forEach.call(s.options, function (o, i) {
      var v = o.value.split(","), n = v[0], k = n.match(/^(정규강의|풀패키지)(?: \+ (.+))?$/), c = "";
      if (!n) return;
      if (k) { on = true; c = k[1]; n = k[2] || ""; }
      O[c + "|" + (/^교재/.test(n) ? 1 : 0) + "|" + (/모의고사 교재/.test(n) ? 1 : 0)] = [i, +v[1]];
    });
    O[(on ? "정규강의" : "") + "|0|0"] = [0, 0];
    var C = on ? ["정규강의", "풀패키지"] : [""];
    if (!C.every(function (c) { return ["|0|0", "|1|0", "|0|1", "|1|1"].every(function (k) { return O[c + k]; }); })) return; // 2개월 등록 등 구성이 다르면 원래 화면 그대로
    var cur = C[0], A = on ? 1 : 0, M = 0, box = s.closest("section"), w = document.createElement("div");
    var amt = function (a, m) { return O[cur + "|" + a + "|" + m][1]; };
    w.id = "mk-on-pick";
    w.innerHTML = '<style>#sit_sel_option' + (on ? ",#sit_desc" : "") + '{display:none!important}#mk-on-pick{box-sizing:border-box;max-width:100%;margin:18px 0;padding:22px 18px;border:1px solid #e5e8ee;border-radius:16px;background:#fff;color:#15233f;text-align:left;word-break:keep-all}'
      + '#mk-on-pick h3{margin:0 0 12px;font-size:20px;font-weight:800;color:#15233f}#mk-on-pick label+h3{margin-top:24px}'
      + '#mk-on-pick label{display:flex;align-items:center;gap:12px;margin:0 0 10px;padding:14px;border:2px solid #dfe3ea;border-radius:12px;cursor:pointer;font-size:16px;line-height:1.45;background:#fff}'
      + '#mk-on-pick label.on{border-color:#ff5a1f;background:#fff6f1}#mk-on-pick input{flex:none;width:22px;height:22px;margin:0;accent-color:#ff5a1f}'
      + '#mk-on-pick span{flex:1;min-width:0}#mk-on-pick span b{display:block;font-weight:800}#mk-on-pick small{display:block;font-size:14px;color:#33415c}'
      + '#mk-on-pick em{flex:none;font-style:normal;font-weight:800;white-space:nowrap}</style>'
      + (on ? '<h3>과정 선택</h3>'
        + '<label><input type="radio" name="mk_on_c" value="정규강의"><span><b>정규강의</b><small>녹화 강의 + 학습 앱</small></span><em>' + won(base) + '</em></label>'
        + '<label><input type="radio" name="mk_on_c" value="풀패키지"><span><b>풀패키지</b><small>정규강의 +<br>RC 모의고사 10회</small></span><em>' + won(base + O["풀패키지|0|0"][1]) + '</em></label>' : "")
      + '<h3>본교재</h3><label><input type="checkbox" data-k="a"' + (on ? " disabled" : "") + '><span><b>본교재 구매</b><small>' + (on ? "필수 · 수업에 꼭 필요해요" : "선택 안 하면 현장에서 결제해요") + '</small></span><em></em></label>'
      + '<h3>모의고사 교재</h3><label><input type="checkbox" data-k="m"><span><b>모의고사 교재 구매</b><small>RC 모의고사 10회<br>문제 + 해설지</small></span><em></em></label>';
    box.parentNode.insertBefore(w, box);
    box.style.setProperty("display", "none", "important");
    function want() { return O[cur + "|" + A + "|" + M][0]; }
    function has() { return [].some.call(f.querySelectorAll("#sit_opt_added input"), function (i) { return /^io_id/.test(i.name) && i.value; }); }
    function fire() { s.selectedIndex = want(); s.dispatchEvent(new Event("change", { bubbles: true })); }
    function sure() { if (want() ? !has() : has()) fire(); }
    function draw() {
      [].forEach.call(w.querySelectorAll("input"), function (i) {
        var k = i.getAttribute("data-k"), l = i.closest("label");
        i.checked = k === "a" ? !!A : k === "m" ? !!M : i.value === cur;
        l.classList.toggle("on", i.checked);
        if (k) set(l.querySelector("em"), "+" + won(k === "a" ? amt(1, 0) - amt(0, 0) : amt(0, 1) - amt(0, 0)));
      });
    }
    function card() {
      var fee = f.querySelector(".mk-fee-section");
      if (!fee) return;
      [].forEach.call(fee.querySelectorAll("*"), function (e) {
        var x = e.textContent.trim();
        if (on && e.parentNode === fee && /^(온라인 only 정규반|기초이론|정규강의)/.test(x))
          return set(e, cur === "풀패키지" ? "정규강의 수업 녹화 강의 + 학습 앱(수강하는 달 말일까지) + 기출 RC 모의고사 10회 해설강의(수강기간 50일)" : "기초이론 + 문제풀이 정규강의 수업 녹화 강의 + 학습 앱(수강하는 달 말일까지)");
        if (e.children.length) return;
        if (/^교재비는 아래에서/.test(x)) return set(e, on ? "본교재 28,000원 별도(필수) · 과정과 교재를 아래에서 골라 주세요." : "본교재와 모의고사 교재를 아래에서 각각 고를 수 있어요.");
        if (!on) return;
        var t = x.match(/^(\d+월) .*(온라인|풀패키지)/);
        if (t) return set(e, t[1] + " 온라인강의 등록 · " + cur);
        if (/^\d{3},000원$/.test(x)) set(e, won(base + amt(0, 0)));
      });
    }
    function put() { if (s.selectedIndex !== want()) fire(); draw(); card(); }
    w.addEventListener("change", function (e) {
      e.stopPropagation();
      var k = e.target.getAttribute("data-k"), v = e.target.checked ? 1 : 0;
      if (k === "a") A = on ? 1 : v; else if (k === "m") M = v; else cur = e.target.value;
      put();
    });
    f.addEventListener("submit", function (e) {
      sure();
      if (want() && !has()) { e.preventDefault(); e.stopImmediatePropagation(); alert("교재를 다시 선택해 주세요."); }
    }, true);
    put(); [700, 1800, 3500].forEach(function (t) { setTimeout(function () { sure(); card(); }, t); });
    window.addEventListener("pageshow", function (e) { if (e.persisted) { put(); sure(); } });
  }
  var P = location.pathname, go = /\/shop\/list\.php$/.test(P) ? list : /\/shop\/item\.php$/.test(P) ? item : null;
  if (!go) return;
  function run() { [50, 380, 760, 1360, 2060, 3160, 5060].forEach(function (t) { setTimeout(go, t); }); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run); else run();
  window.addEventListener("load", run);
})();
/* maketoeic.com 수강신청 목록(PC·휴대폰): 제목 칸마다 강의 설명 + 접기/펼치기 (2026-12-23)
   - 맨 위 묶음만 펼친 채로 시작. 누른 상태는 그 방문 동안 기억
   - 설명 문구는 아래 D만 고치면 됨 (제목에 앞의 단어가 들어 있으면 그 설명을 씀) */
(function () {
  if (!/(^|\.)maketoeic\.com$/.test(location.hostname) || !/\/shop\/list\.php$/.test(location.pathname)) return;
  var D = [
    ["온라인", ["수업 녹화 강의로 집에서 듣는 과정", "학습 앱으로 문제풀이와 복습까지", "정규강의·풀패키지 중 결제할 때 선택"]],
    ["풀패키지", ["정규강의 전 과정 포함", "기출 RC 모의고사 10회 해설강의 (50일 수강)", "LC 실전 모의고사도 50일 동안 이용"]],
    ["정규강의", ["기초이론 설명 + 문제풀이를 한 번에", "월~금 주 5일, 한 달 18일 현장 수업", "학습 앱·수업 다시보기는 수강하는 달까지", "기초강의는 수업이 끝나도 평생 무료"]]
  ], KEY = "mk_fold", S = {}, busy;
  try { S = JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch (e) {}
  function css() {
    if (document.getElementById("mk-fold-css")) return;
    var s = document.createElement("style"); s.id = "mk-fold-css";
    s.textContent = ".sct_li.mk-folded{display:none!important}.mk-month-heading .mk-month-bar{display:block!important;height:auto!important;max-height:none!important;cursor:pointer}.mk-month-heading .mk-month-bar>strong,.mk-month-heading .mk-month-bar>small{display:block!important}" +
      ".mk-month-bar ul.mk-fold-d{list-style:none;margin:14px 0 0;padding:0;text-align:left}" +
      ".mk-month-bar ul.mk-fold-d li{position:relative;float:none;width:auto;height:auto;margin:0 0 7px;padding:0 0 0 22px;border:0;background:none;color:#fff;font-size:15px;font-weight:600;line-height:1.5;word-break:keep-all}" +
      ".mk-month-bar ul.mk-fold-d li:before{content:'✓';position:absolute;left:0;top:0;color:#FF8A5C;font-weight:800}" +
      ".mk-month-bar button.mk-fold-b{display:block;box-sizing:border-box;width:100%;min-height:46px;margin:14px 0 0;padding:10px;border:1px solid rgba(255,255,255,.65);border-radius:10px;background:transparent;color:#fff;font:inherit;font-size:16px;font-weight:800;line-height:1.4;text-align:center;cursor:pointer}" +
      ".mk-month-bar button.mk-fold-b:focus-visible{outline:3px solid #FF8A5C;outline-offset:2px}";
    document.head.appendChild(s);
  }
  function fx() {
    var first = true;
    [].forEach.call(document.querySelectorAll(".mk-month-heading"), function (h) {
      var bar = h.querySelector(".mk-month-bar"), st = bar && bar.querySelector("strong");
      if (!st) return;
      var rows = [], n = h.nextElementSibling;
      for (; n && !n.classList.contains("mk-month-heading"); n = n.nextElementSibling) if (n.classList.contains("sct_li")) rows.push(n);
      if (!rows.length || h.style.display === "none") return;
      var t = st.textContent.trim(), d = D.filter(function (x) { return t.indexOf(x[0]) >= 0; })[0];
      // 이름이 나중에 바뀌는 제목(온라인)도 같은 묶음으로 기억
      var k = (t.match(/^\d+월/) || [""])[0] + (d ? d[0] : t), open = k in S ? !!S[k] : first;
      first = false;
      var ul = bar.querySelector(".mk-fold-d");
      if (ul && (!d || ul.getAttribute("data-k") !== d[0])) { ul.parentNode.removeChild(ul); ul = null; }
      var b = bar.querySelector(".mk-fold-b");
      if (!b) { b = document.createElement("button"); b.type = "button"; b.className = "mk-fold-b"; bar.appendChild(b); }
      if (d && !ul) {
        ul = document.createElement("ul"); ul.className = "mk-fold-d"; ul.setAttribute("data-k", d[0]);
        d[1].forEach(function (x) { var l = document.createElement("li"); l.textContent = x; ul.appendChild(l); });
        bar.insertBefore(ul, b);
      }
      var tx = open ? "접기 ▲" : "수강신청 펼치기 ▼";
      if (b.textContent !== tx) b.textContent = tx;
      b.setAttribute("aria-expanded", open); b.setAttribute("aria-label", t + " " + (open ? "접기" : "펼치기"));
      bar.setAttribute("data-fold", k);
      rows.forEach(function (r) { if (r.classList.contains("mk-folded") === open) r.classList.toggle("mk-folded", !open); });
    });
  }
  function go() {
    css(); fx();
    if (busy) return;
    var r = document.querySelector(".mk-month-heading");
    if (!r || !window.MutationObserver) return;
    busy = 1; // 다른 코드가 묶음을 옮기거나 새로 만들면 바로 다시 맞춤
    new MutationObserver(fx).observe(r.parentNode, { childList: true });
  }
  document.addEventListener("click", function (e) {
    var bar = e.target.closest && e.target.closest(".mk-month-bar[data-fold]");
    if (!bar || e.target.closest("a")) return;
    S[bar.getAttribute("data-fold")] = bar.querySelector(".mk-fold-b").getAttribute("aria-expanded") === "true" ? 0 : 1;
    try { sessionStorage.setItem(KEY, JSON.stringify(S)); } catch (x) {}
    fx();
  });
  function run() { [0, 110, 400, 780, 1380, 2080, 3180, 5080].forEach(function (t) { setTimeout(go, t); }); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run); else run();
  window.addEventListener("load", run);
})();
/* maketoeic.com 수강신청 목록: '기타 등록 · 상담' 제목 칸도 다른 칸과 같은 남색으로 (2026-12-23) */
(function () {
  if (!/(^|\.)maketoeic\.com$/.test(location.hostname) || !/\/shop\/list\.php$/.test(location.pathname)) return;
  function fx() {
    var p = function (e, k, v) { if (e) e.style.setProperty(k, v, "important"); };
    var ref = document.querySelector("tr.mk-month-heading .mk-month-bar"); // PC: 온라인 칸은 제목 칸 모양이 빠져 있어 다른 칸 모양을 그대로 씀
    if (ref) [].forEach.call(document.querySelectorAll("tr.mk-onpkg-heading .mk-month-bar"), function (b) {
      p(b.closest("tr"), "grid-column", "1 / -1"); p(b.closest("tr"), "margin", getComputedStyle(ref.closest("tr")).margin);
      [[ref, b], [ref.querySelector("strong"), b.querySelector("strong")], [ref.querySelector("small"), b.querySelector("small")], [ref.closest("td,th"), b.closest("td,th")]].forEach(function (x) {
        if (!x[0] || !x[1]) return;
        var c = getComputedStyle(x[0]);
        ["display", "padding", "margin", "background-color", "border", "border-radius", "color", "font-size", "font-weight", "line-height", "letter-spacing", "text-align", "box-shadow"].forEach(function (k) { p(x[1], k, c.getPropertyValue(k)); });
      });
    });
    [].forEach.call(document.querySelectorAll(".mk-month-heading .mk-month-bar"), function (b) {
      if (!/^기타 등록/.test(b.textContent.trim())) return;
      p(b, "background", "#152541"); p(b.querySelector("strong"), "color", "#fff"); p(b.querySelector("small"), "color", "#dce4f0");
    });
  }
  function run() { [30, 360, 720, 1320, 2020, 3120, 5020].forEach(function (t) { setTimeout(fx, t); }); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run); else run();
  window.addEventListener("load", run);
})();
