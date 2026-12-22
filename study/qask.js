/* 상단 '문의' 버튼 → 등록된 실명이 자동으로 들어간 질문 양식을 복사하고 카카오톡 질문방 열기 (2026-12-22)
   - 이름은 로그인한 학생의 등록 이름을 그대로 쓰고, 여기서 고칠 수 없음
   - 로그인 전에는 지금처럼 바로 질문방으로 연결 (로그인·결제 문의용) */
(function () {
if (window.__mkQask) return; window.__mkQask = 1;
var URL_ = "https://open.kakao.com/o/su9VbJTi";
window.MKST_PATCHES = (window.MKST_PATCHES || []).concat([["function topbar(t) {", '// 문의 양식용 이름 — study/qask.js\nwindow.MK_QNAME = function () { return String((S.profile || {}).name || "").trim(); };\nfunction topbar(t) {']]);
var st = document.createElement("style");
st.textContent = [
  "#mk-qask{position:fixed;inset:0;z-index:2147483100;display:flex;align-items:flex-end;justify-content:center;font-family:'Pretendard Variable',Pretendard,sans-serif;color:#172844}",
  "#mk-qask .bg{position:absolute;inset:0;background:rgba(15,25,45,.45)}",
  "#mk-qask .pn{position:relative;box-sizing:border-box;width:100%;max-width:560px;max-height:88vh;overflow:auto;background:#fff;border-radius:20px 20px 0 0;padding:18px 18px calc(20px + env(safe-area-inset-bottom))}",
  "#mk-qask .hd{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}#mk-qask .hd b{font-size:19px}",
  "#mk-qask .x{border:0;background:#EEF2F8;color:#172844;font-size:14px;font-weight:800;font-family:inherit;border-radius:10px;padding:10px 13px}",
  "#mk-qask label{display:block;font-size:14px;font-weight:800;margin:12px 0 6px}",
  "#mk-qask .nm{background:#EEF2F8;border-radius:12px;padding:13px;font-size:17px;font-weight:800}",
  "#mk-qask input,#mk-qask textarea{box-sizing:border-box;width:100%;border:1.5px solid #C9D3E3;border-radius:12px;padding:12px;font-size:16px;line-height:1.5;font-family:inherit;color:#172844;background:#fff}",
  "#mk-qask textarea{min-height:92px;resize:vertical}",
  "#mk-qask .go{display:block;margin-top:16px;background:#FEE500;color:#191919;text-align:center;font-size:17px;font-weight:800;text-decoration:none;border-radius:14px;padding:16px}",
  "#mk-qask p{margin:10px 0 0;font-size:14px;line-height:1.55;color:#172844}"
].join("\n");
document.head.appendChild(st);
function copy(t) {
  var a = document.createElement("textarea"), ok = false;
  a.value = t; a.setAttribute("readonly", ""); a.style.cssText = "position:fixed;top:0;left:0;opacity:0;font-size:16px";
  document.body.appendChild(a); a.select(); a.setSelectionRange(0, t.length);
  try { ok = document.execCommand("copy"); } catch (e) { }
  a.remove();
  if (!ok) try { navigator.clipboard.writeText(t).catch(function () { }); } catch (e) { }
}
function open_(name) {
  var old = document.getElementById("mk-qask"); if (old) old.remove();
  var d = document.createElement("div"); d.id = "mk-qask";
  d.innerHTML = '<div class="bg"></div><div class="pn" role="dialog" aria-label="카카오톡 질문하기"><div class="hd"><b>카카오톡 질문하기</b><button type="button" class="x">닫기</button></div>' +
    '<label>이름</label><div class="nm"></div>' +
    '<label for="mk-q1">문제</label><input id="mk-q1" placeholder="예: Season 2 · 교재 45쪽 · 12번" autocomplete="off">' +
    '<label for="mk-q2">질문 내용</label><textarea id="mk-q2" placeholder="예: 왜 (B)가 답인가요?"></textarea>' +
    '<a class="go" target="_blank" rel="noopener">복사하고 질문방 열기</a>' +
    '<p>질문방이 열리면 채팅창을 길게 눌러 <b>붙여넣기</b> 후 보내 주세요. 사진은 + 버튼으로 첨부하면 돼요.</p></div>';
  d.querySelector(".nm").textContent = name;
  var go = d.querySelector(".go"); go.href = URL_;
  function close() { d.remove(); }
  d.querySelector(".bg").onclick = close; d.querySelector(".x").onclick = close;
  go.addEventListener("click", function () {
    copy("[메이크토익 질문]\n■ 이름: " + name + "\n■ 문제: " + d.querySelector("#mk-q1").value.trim() + "\n■ 질문: " + d.querySelector("#mk-q2").value.trim());
    setTimeout(close, 600);
  });
  document.body.appendChild(d);
}
document.addEventListener("click", function (e) {
  var b = e.target.closest && e.target.closest('.mk-top a.q[href*="open.kakao.com"]'); if (!b) return;
  var n = ""; try { n = window.MK_QNAME ? window.MK_QNAME() : ""; } catch (x) { }
  if (!n) return;
  e.preventDefault(); e.stopPropagation(); open_(n);
}, true);
})();
