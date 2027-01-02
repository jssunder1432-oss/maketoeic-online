/* maketoeic.com 첫 화면(수강신청 버튼 위치 · 학습 방법 펼침) + 수강신청 페이지(shop/list.php?ca_id=10) 하단 '온라인 수업' 섹션
   - .com 관리자 '추가 스크립트'에서 <script src="https://maketoeic.kr/com/online.js" defer></script> 로 불러옴
   - 가격은 maketoeic.kr 결제 설정(pay_cfg)에서 받아 와 admin 가격과 자동으로 맞춤 */
(function () {
  // .com 첫 화면: '수강생 학습실 입장' 배너 숨김 + 수강신청 버튼을 '수업 안내' 위로 + 학습 방법(maketoeic.kr/guide/) 내용을 첫 화면에 그대로 펼침 + 수업 설명 영상은 맨 아래로 (2026-11-22)
  // .com 첫 화면 (2026-12-16): '수강생 학습실' 버튼·링크 모두 숨김 + 수강신청 아래 '강의 설명'을 평생 무료 기초강의 · 앱 활용법 상세페이지(maketoeic.kr/appguide/)로
  (function home() {
    function go() {
      if (!document.getElementById("mk-home-css")) {
        var st = document.createElement("style"); st.id = "mk-home-css";
        st.textContent = "a.mk-study-banner{display:none!important}" +
          "#mk-free{display:block;text-decoration:none;color:#101828;background:#fff;border:2px solid #1F3864;border-radius:14px;padding:18px 18px 16px;margin:0;font-family:inherit}" +
          "#mk-free .k{font-size:13px;font-weight:800;color:#F0562A;letter-spacing:.04em}#mk-free h3{font-size:20px;margin:4px 0 10px;color:#14264A;font-weight:800}" +
          "#mk-free ul{list-style:none;margin:0 0 12px;padding:0}#mk-free li{padding:8px 0;border-top:1px solid #E3E7EF;font-size:15.5px;font-weight:700;color:#101828}#mk-free li:first-child{border-top:0}" +
          "#mk-free li b{display:inline-block;background:#1E8E5A;color:#fff;font-size:12px;border-radius:999px;padding:2px 8px;margin-right:6px;vertical-align:1px}" +
          "#mk-free p{font-size:14.5px;line-height:1.6;margin:0 0 12px;color:#101828}#mk-free .go{display:block;text-align:center;background:#F0562A;color:#fff;border-radius:10px;padding:12px;font-weight:800;font-size:15.5px}";
        document.head.appendChild(st);
      }
      // 푸터 등 '수강생 학습실' 링크 숨김
      [].forEach.call(document.querySelectorAll("a"), function (a) { if (a.textContent.trim() === "수강생 학습실" || /mk-study-banner/.test(a.className)) { a.style.display = "none"; var sp = a.previousSibling; if (sp && sp.nodeType === 3 && /·\s*$/.test(sp.textContent)) sp.textContent = sp.textContent.replace(/·\s*$/, ""); } });
      var col = document.querySelector(".mk-home-course-column");
      if (!col) return false;
      if (!document.getElementById("mk-free")) {
        col.innerHTML = '<a id="mk-free" href="https://maketoeic.kr/appguide/">' +
          '<span class="k">강의 설명 · 수강생 혜택</span><h3>수강생은 기초강의 평생 무료</h3>' +
          '<ul><li><b>평생</b>PART 2 기초강의</li><li><b>평생</b>LC 모의고사 5회 강의</li><li><b>평생</b>기초 RC 강의</li></ul>' +
          '<p>확실한 수업을 위한 도구, 메이크토익 학습 앱 — 교재 전자책 · 수업 다시보기 · 매일 과제 · 오답 분석까지</p>' +
          '<span class="go">기초강의 · 앱 활용법 자세히 보기 →</span></a>';
      }
      return true;
    }
    var tries = 0; (function loop() { if (!go() && tries++ < 40) setTimeout(loop, 250); })();
  })();
  /* .com 결제 → maketoeic.kr 학습실 자동 등록 (2026-12-17)
     - 영카트 주문 확인 화면(shop/orderinquiryview.php?od_id=...)이 열리면 주문자 이름·핸드폰·상품·결제 여부를 읽어 .kr로 보냄
     - 카드결제 완료(미결제액 0)면 .kr 관리자에 '결제 확인 필요'로 올리고, 관리자가 확인해야 학습실 등록·연장(2027-01-02). 무통장 미입금이면 .kr 관리자 '결제 기록'에 '입금 대기'로 남김
     - 같은 주문은 한 번만 처리(주문번호 기준), 처음 들어온 이름·번호로만 등록 */
  (function comOrderSync() {
    if (!/orderinquiryview\.php/.test(location.pathname)) return;
    var od = (new URLSearchParams(location.search).get("od_id") || "").replace(/\D/g, "");
    if (!/^\d{16}$/.test(od)) return;
    function T(e) { return e ? (e.textContent || "").replace(/\s+/g, " ").trim() : ""; }
    function fieldOf(label) {
      var ths = document.querySelectorAll("th, dt, li > strong, .tit");
      for (var i = 0; i < ths.length; i++) {
        if (T(ths[i]).replace(/\s/g, "") !== label) continue;
        var v = ths[i].nextElementSibling; if (v && T(v)) return T(v);
      }
      return "";
    }
    function run() {
      var name = fieldOf("이름"), hp = fieldOf("핸드폰") || fieldOf("휴대폰") || fieldOf("연락처");
      var seen = {}, items = [];
      document.querySelectorAll('.sod_name a, .li_name a, .sod_fin_list a[href*="item"], #sod_fin_list a[href*="item"], #sod_list a[href*="item"], td a[href*="it_id="]').forEach(function (a) {
        var n = T(a); if (!n || n.length > 120 || seen[n]) return; seen[n] = 1;
        var row = a.closest("li, tr") || a.parentNode, st = row ? (row.querySelector(".prqty_stat, .td_mngsmall, .td_stat") || {}) : {};
        items.push({ name: n, status: T(st.nodeType ? st : null) });
      });
      if (!name || !hp || !items.length) return;
      var body = T(document.body);
      var unpaidM = /미결제액\s*([\d,]+)\s*원/.exec(body), unpaid = unpaidM ? +unpaidM[1].replace(/,/g, "") : 0;
      var paid = !unpaid && (/완불/.test(body) || /결제액\s*[1-9][\d,]*\s*원/.test(body));
      var totM = /총\s*구매액\s*([\d,]+)\s*원/.exec(body) || /결제금액\s*([\d,]+)\s*원/.exec(body);
      var meth = (/(신용카드|간편결제|가상계좌|계좌이체|휴대폰|무통장)/.exec(fieldOf("결제방식") || body) || [""])[0];
      var key = "mkcom:" + od + ":" + (paid ? 1 : 0);
      try { if (localStorage.getItem(key)) return; } catch (e) { }
      fetch("https://hrlldteviatcatxyzrrz.supabase.co/rest/v1/rpc/com_order_push", {
        method: "POST", headers: { apikey: "sb_publishable_YT1A99HvH7VoMz76xq7Tvg__Imr0_qy", "Content-Type": "application/json" },
        body: JSON.stringify({ p: { od_id: od, name: name, hp: hp, items: items, paid: paid, amount: totM ? totM[1] : "", method: meth } })
      }).then(function (r) { return r.json(); }).then(function (r) {
        if (!r || !/^(ok|wait|sched|check)$/.test(r.status)) return;
        try { localStorage.setItem(key, "1"); } catch (e) { }
        if (r.status === "check") {
          var cb = document.createElement("div");
          cb.style.cssText = "max-width:760px;margin:12px auto;background:#E9F8EE;border:2px solid #03C75A;border-radius:14px;padding:14px 16px;font-family:inherit;text-align:left";
          cb.innerHTML = '<b style="font-size:16px;color:#0B6B33">✅ 주문이 접수됐어요</b><p style="margin:6px 0 0;font-size:14px;line-height:1.6;color:#1F2937">선생님이 결제를 확인하면 학습 앱(maketoeic.kr)이 열려요. 다음 달 수업은 확인 뒤 수업 시작일에 열려요. 이름 + 휴대폰 뒤 4자리로 로그인하세요.</p>';
          var ca = document.querySelector("#sod_fin, #sod_v, #container") || document.body;
          ca.insertBefore(cb, ca.firstChild); return;
        }
        if ((r.status !== "ok" && r.status !== "sched") || !r.name) return;
        var sch = r.status === "sched" && r.open_on ? r.open_on.split("-") : null;
        var box = document.createElement("div");
        box.style.cssText = "max-width:760px;margin:12px auto;background:#E9F8EE;border:2px solid #03C75A;border-radius:14px;padding:14px 16px;font-family:inherit;text-align:left";
        box.innerHTML = (sch ? '<b style="font-size:16px;color:#0B6B33">✅ 결제 완료 · ' + (+sch[1]) + '월 ' + (+sch[2]) + '일 수업 시작일에 학습 앱이 열려요</b>' : '<b style="font-size:16px;color:#0B6B33">✅ 메이크토익 학습 앱이 열렸어요</b>') + '<p style="margin:6px 0 10px;font-size:14px;line-height:1.6;color:#1F2937">' + r.name.replace(/[<>&]/g, "") + (sch ? '님, 수업 시작일부터 학습 앱(maketoeic.kr)에 이름 + 휴대폰 뒤 4자리로 로그인할 수 있어요.</p>' : '님, 학습 앱(maketoeic.kr)에 등록됐어요. 이름 + 휴대폰 뒤 4자리로 로그인하세요.</p>') + '<a href="https://maketoeic.kr/study/" style="display:inline-block;background:#1D2C4D;color:#fff;text-decoration:none;font-weight:800;border-radius:10px;padding:9px 14px">학습 앱 열기</a>';
        var at = document.querySelector("#sod_fin, #sod_v, #container") || document.body;
        at.insertBefore(box, at.firstChild);
      }).catch(function () { });
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run); else run();
  })();
  // 2026-12-01: 수강신청 페이지 하단 '온라인 수업' 섹션 삭제 요청 — 더 이상 붙이지 않음
  return;
  if (!/\/shop\/list\.php$/.test(location.pathname)) return;
  if (!/(^|[?&])ca_id=10(&|$)/.test(location.search)) return;
  function run() {
    if (document.getElementById("mk-onl")) return;
    var anchor = document.getElementById("sct");
    if (!anchor) return;
    var css = document.createElement("style");
    css.textContent =
      "#mk-onl{margin:48px 0 36px;font-family:inherit;color:#1F2937}" +
      "#mk-onl *{box-sizing:border-box}" +
      "#mk-onl .h{border-left:5px solid #FF581F;background:#FFF5EF;border-radius:12px;padding:16px 18px;margin-bottom:16px}" +
      "#mk-onl .h b{display:block;font-size:22px;color:#172844;letter-spacing:-.02em}" +
      "#mk-onl .h span{display:block;font-size:14.5px;margin-top:4px;color:#33404F}" +
      "#mk-onl .g{display:grid;gap:14px;grid-template-columns:1fr}" +
      "@media(min-width:760px){#mk-onl .g{grid-template-columns:repeat(3,1fr)}}" +
      "#mk-onl .c{border:1px solid #E3E7EF;border-radius:16px;overflow:hidden;background:#fff;display:flex;flex-direction:column}" +
      "#mk-onl .mkonl-hd{position:static!important;top:auto!important;left:auto!important;right:auto!important;width:auto!important;height:auto!important;z-index:auto!important;box-shadow:none!important;background:linear-gradient(135deg,#14233E,#233C5C);color:#fff;padding:18px 18px 16px}" +
      "#mk-onl .mkonl-hd small{display:inline-block;font-size:12px;font-weight:800;color:#FFB08F;border:1px solid rgba(255,176,143,.6);border-radius:999px;padding:3px 9px}" +
      "#mk-onl .mkonl-hd strong{display:block;font-size:20px;margin-top:10px;color:#fff;letter-spacing:-.01em}" +
      "#mk-onl .bd{padding:14px 18px 18px;display:flex;flex-direction:column;gap:8px;flex:1}" +
      "#mk-onl .bd p{margin:0;font-size:14.5px;line-height:1.6;color:#1F2937}" +
      "#mk-onl .pr{margin-top:auto;font-size:14px;font-weight:700;color:#172844}" +
      "#mk-onl .pr b{font-size:21px;color:#FF581F}" +
      "#mk-onl a.bt{display:block;text-align:center;text-decoration:none;font-weight:800;font-size:15.5px;border-radius:10px;padding:13px 10px;background:#FF581F;color:#fff;margin-top:6px}" +
      "#mk-onl a.bt.nv{background:#172844}" +
      "#mk-onl .bk{margin-top:12px;font-size:14px;font-weight:700;color:#172844;text-align:center}" +
      "#mk-onl a.more{display:block;text-align:center;text-decoration:none;font-weight:800;font-size:16px;border:2px solid #172844;color:#172844;border-radius:12px;padding:14px;margin-top:16px;background:#fff}";
    document.head.appendChild(css);
    var box = document.createElement("div");
    box.id = "mk-onl";
    box.innerHTML =
      '<div class="h"><b>온라인 수업</b><span>학원 수업 그대로, 휴대폰에서 이어서 · maketoeic.kr</span></div>' +
      '<div class="g">' +
      '<div class="c"><div class="mkonl-hd"><small>현장 수강생</small><strong>수강생 학습실</strong></div><div class="bd">' +
      "<p>수업 듣는 달에는 LC 실전 모의고사 · RC 문제 · A급 과제 해설강의 · VOCA를 휴대폰으로 무료 이용해요.</p>" +
      '<div class="pr">수업 달 <b>무료</b><br><span data-mkp="m">수업 끝난 뒤 수강생가로 계속</span></div>' +
      '<a class="bt nv" href="https://maketoeic.kr/study/">학습실 입장</a></div></div>' +
      '<div class="c"><div class="mkonl-hd"><small>현장에 오기 어려운 분</small><strong>온라인 only 정규반</strong></div><div class="bd">' +
      "<p>정규강의(기초이론 설명 + 문제풀이) 수업 녹화 강의와 학습 앱으로 1개월 수강해요.</p>" +
      '<div class="pr"><b>220,000원</b> / 1개월</div>' +
      '<a class="bt" href="https://maketoeic.kr/class/">자세히 보기</a></div></div>' +
      '<div class="c"><div class="mkonl-hd"><small>RC 모의고사 강의까지</small><strong>온라인 풀패키지</strong></div><div class="bd">' +
      "<p>온라인 only 정규반 + 기출 RC 모의고사 10회 해설강의(수강기간 50일)</p>" +
      '<div class="pr"><b>280,000원</b> / 1개월</div>' +
      '<a class="bt" href="https://maketoeic.kr/class/#full">자세히 보기</a></div></div>' +
      "</div>" +
      '<p class="bk">※ 온라인 수강 교재비는 별도 · 택배 배송 시 착불 · 문의 요망 (010-4845-1432)</p>' +
      '<a class="more" href="https://maketoeic.kr/online/">온라인 수업 자세히 보기 →</a>';
    anchor.parentNode.insertBefore(box, anchor.nextSibling);
    fetch("https://hrlldteviatcatxyzrrz.supabase.co/rest/v1/rpc/pay_cfg", { method: "POST", headers: { apikey: "sb_publishable_YT1A99HvH7VoMz76xq7Tvg__Imr0_qy", "Content-Type": "application/json" }, body: "{}" })
      .then(function (r) { return r.json(); }).then(function (c) {
        if (!c) return;
        function w(n) { return (+n).toLocaleString() + "원"; }
        c.lc_price = 30000; if (c.lc_price) box.querySelectorAll('[data-mkp="lc"]').forEach(function (e) { e.textContent = w(c.lc_price); });
      }).catch(function () { });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run); else run();
})();
