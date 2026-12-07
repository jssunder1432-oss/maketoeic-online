/* 지난달 수강생 — 버튼별 결제 (2026-12-07)
   - 지난달까지 수강한 학생(이번 달 미등록)은 로그인하면 지난달 Season 학습실에 그대로 들어간다
   - 결제 안 한 메뉴 버튼을 누르면 그 메뉴 결제창(이노페이 카드) → 결제되면 바로 30일 열림 (서버 ex_order · pay_confirm_inno kind 'ex' → ex_unlocks)
   - LC 실전 모의고사 20,000원 / PART 2 문제 풀기 5,000원 / 교재·A급 해설강의 + RC + 수업 녹화(+전자책·VOCA) 100,000원
   - 가격은 서버 shop_cfg(ex_lcmock · ex_lcp2 · ex_pack)가 기준 — 화면 가격은 표시용
   - 문제 내용은 서버가 결제 항목으로 잠금(get_content), 메뉴는 이 파일이 잠금 */
(function () {
function T(f) { var s = f.toString(); return s.slice(s.indexOf("/*") + 2, s.lastIndexOf("*/")); }
var FN = T(function () {/*// 지난달 수강생 버튼별 결제 — study/exlap.js
var EX_ITEMS = {
  lcmock: { t: "LC 실전 모의고사", p: 20000, d: ["실전 모의고사 회차 전체 풀기 · PART별 · 문제별 풀기", "실전 모의고사 해설강의", "정답 입력 채점 · 오답 분석 · 문제 PDF", "LC 실전 테스트 · 약점 · 오답노트 · 실력 분석"] },
  lcp2: { t: "PART 2 문제 풀기", p: 5000, d: ["교재 파트2 추가 유형 연습문제", "문장별 음원 · 정답 · 해설"] },
  pack: { t: "교재·A급 해설강의 + RC + 수업 녹화", p: 100000, d: ["교재 해설강의 · 교재 전자책", "A급 과제 (문제 · 해설강의 · 오답노트)", "RC 문제 · 실전 테스트 · 약점 · 오답노트 · 매일 과제", "당일 수업 녹화 다시보기", "VOCA 단어 암기장 · 단어 게임"] }
};
function exOn() { return !!(S.profile && S.profile.ex); }
function exHas(k) { var a = (S.profile || {}).ex_items || []; return a.indexOf(k) >= 0; }
function exPrep() { var p = S.profile; if (!p || !p.ex) return; S.ex = 1; p.seasons = [p.ex_season]; p.cats = null; p.full = false; p.plan = null; p.days_left = 0; }
function exSecItem(id) {
  var c = (S.catalog && S.catalog.sections) || [];
  for (var i = 0; i < c.length; i++) if (c[i].id === id) { var s = c[i]; return s.area === "LC" ? (/LC 실전 모의고사/.test(s.group || "") ? "lcmock" : "lcp2") : "pack"; }
  return "";
}
function exNeed(h) {
  var r = h[0] || "", lc = S.area === "LC";
  if ((r === "s" || r === "lec" || r === "ex") && h[1]) return exSecItem(decodeURIComponent(h[1]));
  if (["full", "fq", "lcx", "lcv", "bk"].indexOf(r) >= 0) return "lcmock";
  if (["tbl", "ebv", "eb", "a", "alec", "rec", "v", "w", "game", "race", "rank", "rrank", "dg", "ot"].indexOf(r) >= 0) return "pack";
  if (["mock", "weak", "wrong", "bm", "stats"].indexOf(r) >= 0) return lc ? "lcmock" : "pack";
  return "";
}
function exGate(h) {
  if (!exOn()) return false;
  if (h[0] === "exbuy") { viewExBuy(h[1] || "pack"); return true; }
  var k = exNeed(h); if (!k || exHas(k)) return false;
  viewExBuy(k); return true;
}
function exWon(n) { return Number(n).toLocaleString() + "원"; }
function viewExBuy(k) {
  if (!EX_ITEMS[k]) k = "pack";
  var x = EX_ITEMS[k], p = S.profile || {}, nm = p.name || "";
  if (exHas(k)) { go("#/"); return; }
  var others = Object.keys(EX_ITEMS).filter(function (y) { return y !== k && !exHas(y); });
  render(topbar("💳 결제하고 열기") +
    '<div class="card"><div style="background:linear-gradient(125deg,#172844,#2A3F66);color:#fff;border-radius:16px;padding:18px 16px">' +
    '<small style="display:block;font-weight:800;color:#FFB25B;font-size:13px">MAKE TOEIC · Season ' + esc(p.ex_season || "") + ' 학습실</small>' +
    '<b style="display:block;font-size:21px;line-height:1.35;margin-top:4px">🔒 ' + esc(x.t) + '</b>' +
    '<b style="display:block;font-size:24px;color:#FFB25B;margin-top:8px">' + exWon(x.p) + '</b></div>' +
    '<p style="font-size:15px;font-weight:700;color:#172844;margin:12px 2px 0">결제하면 바로 열려요 (30일 이용)</p>' +
    '<ul style="margin:8px 0 0;padding-left:20px;font-size:15px;font-weight:600;color:#1F2937;line-height:1.7">' + x.d.map(function (l) { return "<li>" + esc(l) + "</li>"; }).join("") + '</ul>' +
    '<button class="btn" id="ex-card" style="width:100%;margin-top:14px;padding:15px;font-size:17px">💳 ' + exWon(x.p) + ' 카드결제</button>' +
    '<p data-exm style="font-size:13.5px;color:#33404F;font-weight:600;margin:8px 0 0"></p>' +
    '<p style="font-size:13px;color:#33404F;font-weight:600;margin:10px 2px 0;line-height:1.55">결제 후에는 환불되지 않아요 (결제 오류 · 중복 결제는 돌려 드려요). 계좌이체는 <a href="sms:01048451432" style="color:#172844;font-weight:800">문자로 문의</a>해 주세요.</p></div>' +
    (others.length ? '<div class="card"><b style="font-size:16px;color:#172844">다른 메뉴도 결제할 수 있어요</b>' + others.map(function (y) {
      return '<button data-exk="' + y + '" style="all:unset;box-sizing:border-box;cursor:pointer;display:flex;gap:10px;align-items:center;width:100%;background:#fff;border:1.5px solid #E7EAF0;border-radius:14px;padding:12px 13px;margin-top:8px"><b style="flex:1;font-size:15.5px;color:#172844">🔒 ' + esc(EX_ITEMS[y].t) + '</b><b style="font-size:15.5px;color:#E8702A;white-space:nowrap">' + exWon(EX_ITEMS[y].p) + '</b><span style="font-size:20px;font-weight:900;color:#172844">›</span></button>';
    }).join("") + '</div>' : '') +
    '<button class="btn ghost" data-go="#/" style="margin-top:4px">학습실 홈으로</button>');
  bindCommon(); window.scrollTo(0, 0);
  app.querySelectorAll("[data-exk]").forEach(function (b) { b.onclick = function () { go("#/exbuy/" + b.dataset.exk); }; });
  var cb = document.getElementById("ex-card"), m = app.querySelector("[data-exm]");
  cb.onclick = function () {
    var MID = ""; cb.disabled = true; cb.textContent = "결제창 여는 중…";
    function reset() { cb.disabled = false; cb.textContent = "💳 " + exWon(x.p) + " 카드결제"; }
    api("pay_cfg", {}).then(function (c) {
      MID = (c || {}).mid || ""; if (!MID) throw new Error("카드결제를 준비 중이에요. 문자로 문의해 주세요.");
      return api("ex_order", { p_token: S.token, p_item: k });
    }).then(function (o) {
      if (!o || o.status !== "ok") throw new Error(o && o.status === "login" ? "다시 로그인해 주세요." : o && o.status === "noex" ? "이용 기간이 바뀌었어요. 다시 로그인해 주세요." : "결제를 시작하지 못했어요. 잠시 후 다시 시도해 주세요.");
      return spInno().then(function () {
        reset();
        innopay.goPay({ payMethod: "CARD", mid: MID, moid: o.order_id, goodsName: String(o.order_name).slice(0, 40), amt: o.amount, goodsCnt: 1,
          buyerName: o.name, buyerTel: o.phone, buyerEmail: "js1432@naver.com", returnUrl: location.origin + "/pay/" });
      });
    }).catch(function (e) { reset(); m.innerHTML = '<span style="color:#C8202B;font-weight:800">' + esc(e.message || e) + "</span>"; });
  };
}
function exHashOf(el) {
  if (el.dataset.sec) return ["s", el.dataset.sec];
  var g = el.dataset.go || ""; if (!/^#\//.test(g)) return null;
  return g.replace(/^#\/?/, "").split("/");
}
function exInject(html) {
  if (!exOn() || !S.token) return;
  app.querySelectorAll("[data-go],[data-sec]").forEach(function (el) {
    if (el.querySelector(".exlk")) return;
    var h = exHashOf(el); if (!h) return;
    var k = exNeed(h); if (!k || exHas(k)) return;
    var t = el.querySelector(".t b") || el.querySelector("b") || el;
    t.insertAdjacentHTML("beforeend", ' <span class="exlk" style="display:inline-block;font-size:12px;font-weight:800;background:#FFE8D6;color:#C2410C;border-radius:999px;padding:2px 8px;vertical-align:middle">🔒 ' + exWon(EX_ITEMS[k].p) + '</span>');
  });
  if (!/시즌을 선택하세요|어느 학습실로 들어갈까요|오늘도 한 걸음/.test(html) || app.querySelector("[data-exban]")) return;
  var p = S.profile || {};
  var rows = Object.keys(EX_ITEMS).map(function (k) {
    var on = exHas(k);
    return '<button data-exk="' + k + '" style="all:unset;box-sizing:border-box;cursor:pointer;display:flex;gap:8px;align-items:center;width:100%;background:#fff;border:1.5px solid ' + (on ? "#1E8E5A" : "#F6D3BC") + ';border-radius:12px;padding:10px 12px;margin-top:6px"><b style="flex:1;font-size:15px;color:#172844">' + (on ? "✅ " : "🔒 ") + esc(EX_ITEMS[k].t) + '</b><b style="font-size:14.5px;color:' + (on ? "#1E8E5A" : "#E8702A") + ';white-space:nowrap">' + (on ? "이용 중" : exWon(EX_ITEMS[k].p)) + '</b></button>';
  }).join("");
  app.insertAdjacentHTML("afterbegin", '<div class="card peach" data-exban="1"><b style="font-size:17px;color:#172844">Season ' + esc(p.ex_season || "") + ' 학습실 · 지난달 수업</b><p style="font-size:14px;font-weight:600;margin:6px 0 4px;line-height:1.55">이용 기간이 끝났어요. 필요한 것만 결제하면 바로 열려요 (30일).' + (p.ex_until ? ' 지금 연 메뉴는 <b>' + esc(p.ex_until) + '</b>까지.' : '') + '</p>' + rows + '</div>');
  app.querySelectorAll("[data-exban] [data-exk]").forEach(function (b) { b.onclick = function () { if (exHas(b.dataset.exk)) return; go("#/exbuy/" + b.dataset.exk); }; });
}
document.addEventListener("click", function (e) {
  if (!S.token || !exOn() || exHas("pack")) return;
  var a = e.target.closest && e.target.closest('a[href*="/voca/"],a[href*="/study/eb/files/"]');
  if (!a) return;
  e.preventDefault(); e.stopPropagation(); go("#/exbuy/pack");
}, true);
function viewExpired() { if (exOn()) { S.catalog = null; return boot(); } return exPay(""); }
function viewExpiredExOld() { return exPay(""); }
*/});
window.MKST_PATCHES = (window.MKST_PATCHES || []).concat([
// 기간 끝난 화면: 지난달 학생이면 학습실로 들어감
["function viewExpired() { return exPay(\"\"); }", FN],
// boot: 지난달 학생은 '기간 끝남'이어도 학습실 열기
["    S.profile = r.profile;\n    if (r.status === \"expired\") return viewExpired();\n", "    S.profile = r.profile;\n    if (r.status === \"expired\" && !(r.profile && r.profile.ex)) return viewExpired();\n    if (r.profile && r.profile.ex) exPrep();\n"],
// 메뉴 잠금 → 결제창
["  if (payLc()) { if (allowedSeries().length < 2) S.picked = true;", "  if (exGate(h)) return;\n  if (payLc()) { if (allowedSeries().length < 2) S.picked = true;"],
// 예전 라이브클래스 잠금(A급 · VOCA)은 지난달 학생에겐 쓰지 않음
["function payLocked(h) {\n  if (payFull()) return false;", "function payLocked(h) {\n  if (payFull() || exOn()) return false;"],
["  if (payFull()) return;\n  var a = e.target.closest", "  if (payFull() || exOn()) return;\n  var a = e.target.closest"],
// 화면마다 잠금 표시 · 첫 화면 결제 안내
["attInject(html); ntInject(html); spInject(html); }", "attInject(html); ntInject(html); spInject(html); exInject(html); }"]
]);
})();
