/* 기간 끝난 수강생 (2026-12-03): 로그인하면 '기간 끝남 + 카카오톡 문의' 대신 바로 결제 화면
   - 학습실 내용은 계속 잠겨 있음(서버가 기간으로 막음) → 결제 확인 후 관리자에서 재등록하면 열림
   - 결제 화면·상품·가격은 수업 결제(spay.js)와 같은 것 — 해시 이동 없이 이 화면 안에서 상품 선택 */
(function () {
function T(f) { var s = f.toString(); return s.slice(s.indexOf("/*") + 2, s.lastIndexOf("*/")); }
var FN = T(function () {/*function viewExpired() { return exPay(""); }
function exHead() {
  var p = S.profile || {};
  return '<div class="card hero"><span class="kicker">MAKE TOEIC · 학습실</span><h1>' + esc(p.name || "") + '님, 이용 기간이 끝났어요</h1>' +
    '<p>이용 기간: ' + esc(p.start_date || "") + ' ~ ' + esc(p.end_date || "") + '</p>' +
    '<p style="margin-top:6px;font-weight:700">결제하시면 다시 이용할 수 있어요. 그동안 푼 기록은 그대로 남아 있습니다.</p></div>';
}
function exPay(id) {
  stopPlay && stopPlay();
  var tb = topbar("💳 수업 결제"), body = id ? spPage(id) : spBox();
  render(exHead() + body.split(tb).join("") +
    '<p style="font-size:13.5px;color:#33404F;font-weight:700;margin:4px 4px 12px;line-height:1.6">결제가 확인되면 학습실이 열려요. 열리면 앱을 껐다 켜거나 다시 로그인해 주세요.</p>' +
    '<button class="btn ghost" id="mkst-out">다른 이름으로 로그인</button>');
  spBind();
  app.querySelectorAll("[data-spk]").forEach(function (b) {
    b.onclick = function () { var x = spList()[+b.dataset.spk]; if (x) exPay(x.id); };
  });
  var bk = app.querySelector("[data-spback]"); if (bk) bk.onclick = function () { exPay(""); };
  var o = document.getElementById("mkst-out"); if (o) o.onclick = logout;
  window.scrollTo(0, 0);
  // 관리자에서 정한 상품·가격 받아 오기 (못 받으면 기본 상품으로) — load()는 쓰지 않음(기간 끝남이면 이 화면을 다시 불러 무한 반복)
  if (!S.exFresh && S.token) {
    S.exFresh = 1;
    api("get_content", { p_token: S.token, p_key: "videos" }).then(function (r) {
      if (r && r.data && r.data.spay) { S.videos = r.data; if (app.querySelector("[data-spbox]")) exPay(id); }
    }).catch(function () { });
  }
}
function viewExpiredOld() {
*/});
window.MKST_PATCHES = (window.MKST_PATCHES || []).concat([
["function viewExpired() {\n", FN + "\n"]
]);
})();
