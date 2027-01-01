/* 상단 '문의' 버튼 → 등록된 실명이 자동으로 들어간 질문 양식을 복사하고 카카오톡 질문방 열기 (2026-12-22)
   - 캡처 화면은 서버에 올리지 않음: 이름·문제·질문을 사진 위쪽에 함께 그려 넣고 휴대폰 공유창(카카오톡)으로 보냄
   - 이름은 로그인한 학생의 등록 이름을 그대로 쓰고, 여기서 고칠 수 없음
   - 로그인 전에는 지금처럼 바로 질문방으로 연결 (로그인·결제 문의용) */
(function () {
if (window.__mkQask) return; window.__mkQask = 1;
var URL_ = "https://open.kakao.com/o/su9VbJTi";
var KIT = '// 질문하기 — study/qask.js\n' +
  'window.MK_QNAME = function () { return S.catalog ? String((S.profile || {}).name || "").trim() : ""; };\n' +
  // 캡처 기능을 그대로 쓰되, 질문용일 때는 필기 노트 대신 질문 창으로 받음
  'if (typeof ebNotePut === "function") { var mkqPut = ebNotePut; ebNotePut = function (o) { var f = window.MK_QCAP; if (f) { window.MK_QCAP = null; f(o); return new Promise(function () { }); } return mkqPut(o); }; }\n' +
  'function topbar(t) {';
window.MKST_PATCHES = (window.MKST_PATCHES || []).concat([["function topbar(t) {", KIT]]);
var st = document.createElement("style");
st.textContent = [
  "#mk-qask{position:fixed;inset:0;z-index:2147483100;display:flex;align-items:flex-end;justify-content:center;font-family:'Pretendard Variable',Pretendard,sans-serif;color:#172844}",
  "#mk-qask .bg{position:absolute;inset:0;background:rgba(15,25,45,.45)}",
  "#mk-qask .pn{position:relative;box-sizing:border-box;width:100%;max-width:560px;max-height:88vh;overflow:auto;background:#fff;border-radius:20px 20px 0 0;padding:18px 18px calc(20px + env(safe-area-inset-bottom))}",
  "#mk-qask .hd{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}#mk-qask .hd b{font-size:19px}",
  "#mk-qask .x{border:0;background:#EEF2F8;color:#172844;font-size:14px;font-weight:800;font-family:inherit;border-radius:10px;padding:10px 13px}",
  "#mk-qask .rn{background:#FFF0E8;border:1.5px solid #E95721;color:#B23A0E;border-radius:12px;padding:11px 13px;font-size:16px;font-weight:800;text-align:center}",
  "#mk-qask label{display:block;font-size:14px;font-weight:800;margin:12px 0 6px}",
  "#mk-qask .nm{background:#EEF2F8;border-radius:12px;padding:13px;font-size:17px;font-weight:800}",
  "#mk-qask input,#mk-qask textarea{box-sizing:border-box;width:100%;border:1.5px solid #C9D3E3;border-radius:12px;padding:12px;font-size:16px;line-height:1.5;font-family:inherit;color:#172844;background:#fff}",
  "#mk-qask textarea{min-height:92px;resize:vertical}",
  "#mk-qask .ph{display:flex;gap:8px;flex-wrap:wrap}#mk-qask .ph>button{flex:1 1 0;min-width:130px;border:1.5px solid #172844;background:#fff;color:#172844;font-family:inherit;font-size:15px;font-weight:800;border-radius:12px;padding:13px 8px}",
  "#mk-qask .ths{display:flex;gap:10px;flex-wrap:wrap}#mk-qask .th{position:relative;margin-bottom:10px}#mk-qask .th img{display:block;height:96px;max-width:200px;object-fit:cover;object-position:top left;border:1.5px solid #C9D3E3;border-radius:10px;background:#fff}#mk-qask .th button{position:absolute;right:-6px;top:-6px;width:30px;height:30px;border-radius:50%;border:2px solid #fff;background:#172844;color:#fff;font-size:14px;font-weight:900;padding:0}",
  "#mk-qask .go2{display:block;box-sizing:border-box;width:100%;margin-top:8px;border:1.5px solid #172844;background:#fff;color:#172844;text-align:center;font-size:15px;font-weight:800;text-decoration:none;border-radius:14px;padding:13px}#mk-qask .go2[hidden]{display:none}",
  "#mk-qask .ms{color:#B42318;font-weight:700;margin:8px 0 0;font-size:14px}#mk-qask .ms:empty{display:none}",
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
function load(src) { return new Promise(function (res, rej) { var im = new Image(); im.onload = function () { res(im); }; im.onerror = rej; im.src = src; }); }
// 사진 위에 이름·문제·질문을 적어 한 장으로
function card(im, rows) {
  var W = Math.min(1600, Math.max(1080, im.naturalWidth)), k = Math.min(W / im.naturalWidth, 2400 / im.naturalHeight), iw = Math.round(im.naturalWidth * k), ih = Math.round(im.naturalHeight * k);
  var c = document.createElement("canvas"), x = c.getContext("2d"), fs = Math.round(W / 30), P = Math.round(W / 36), F = fs + 'px "Pretendard Variable",Pretendard,sans-serif', L = [];
  function font(b) { x.font = (b ? "800 " : "600 ") + F; }
  rows.forEach(function (r) {
    if (!r[1]) return; font(true); var ind = x.measureText(r[0] + "  ").width; font(false); var first = true;
    r[1].split("\n").forEach(function (para) { var ln = ""; Array.from(para).forEach(function (ch) { if (x.measureText(ln + ch).width > W - P * 2 - ind) { L.push([first ? r[0] : "", ln, ind]); first = false; ln = ""; } ln += ch; }); L.push([first ? r[0] : "", ln, ind]); first = false; });
  });
  var lh = Math.round(fs * 1.5), hh = P * 2 + lh * L.length;
  c.width = W; c.height = hh + ih; x.fillStyle = "#fff"; x.fillRect(0, 0, W, c.height); x.fillStyle = "#172844"; x.fillRect(0, 0, W, hh); x.textBaseline = "middle";
  L.forEach(function (l, i) { var y = P + lh * (i + 0.5); font(true); x.fillStyle = "#FFB08F"; x.fillText(l[0], P, y); font(false); x.fillStyle = "#fff"; x.fillText(l[1], P + l[2], y); });
  x.drawImage(im, Math.round((W - iw) / 2), hh, iw, ih);
  return new Promise(function (res, rej) { c.toBlob(function (b) { b ? res(b) : rej(); }, "image/jpeg", 0.88); });
}
function capBtn() { return (window.MK_currentCapture ? window.MK_currentCapture() : document.querySelector(".mkst .eb-camf")) || document.querySelector(".mkst #eb-cap"); }
function open_(name, auto) {
  var old = document.getElementById("mk-qask"); if (old) old.remove();
  var d = document.createElement("div"); d.id = "mk-qask";
  d.innerHTML = '<div class="bg"></div><div class="pn" role="dialog" aria-label="카카오톡 질문하기"><div class="hd"><b>카카오톡 질문하기</b><button type="button" class="x">닫기</button></div><div class="rn">실명 이름으로만 질문 가능합니다</div>' +
    '<label>이름</label><div class="nm"></div>' +
    '<label for="mk-q1">문제</label><input id="mk-q1" placeholder="예: Season 2 · 교재 45쪽 · 12번" autocomplete="off">' +
    '<label for="mk-q2">질문 내용</label><textarea id="mk-q2" placeholder="예: 왜 (B)가 답인가요?"></textarea>' +
    '<label>캡처 화면 (3장까지)</label><div class="ths"></div><div class="ph"><button type="button" data-c="cap">📸 지금 화면 넣기</button><button type="button" data-c="pick">🖼 사진 고르기</button></div><input type="file" accept="image/*" multiple hidden><div class="ms" role="status"></div>' +
    '<a class="go" target="_blank" rel="noopener">복사하고 질문방 열기</a><a class="go2" target="_blank" rel="noopener" hidden>사진 저장하고 질문방 열기</a><p class="tip"></p></div>';
  d.querySelector(".nm").textContent = name;
  var go = d.querySelector(".go"), ms = d.querySelector(".ms"), q1 = d.querySelector("#mk-q1"), q2 = d.querySelector("#mk-q2"), fi = d.querySelector("input[type=file]"), cb = d.querySelector("[data-c=cap]");
  var g2 = d.querySelector(".go2"), tip = d.querySelector(".tip"), imgs = []; go.href = g2.href = URL_;
  var canShare = false; try { canShare = !!(navigator.canShare && navigator.canShare({ files: [new File([new Blob(["x"], { type: "image/jpeg" })], "a.jpg", { type: "image/jpeg" })] })); } catch (e) { }
  if (!capBtn()) cb.style.display = "none";
  function close() { window.MK_QCAP = null; d.remove(); }
  function rows() { return [["이름", name], ["문제", q1.value.trim()], ["질문", q2.value.trim()]]; }
  function text() { return "[메이크토익 질문]\n■ 이름: " + name + "\n■ 문제: " + q1.value.trim() + "\n■ 질문: " + q2.value.trim(); }
  function files() { return Promise.all(imgs.map(function (im, i) { return card(im, rows()).then(function (b) { return new File([b], "메이크토익_질문_" + (i + 1) + ".jpg", { type: "image/jpeg" }); }); })); }
  function draw() {
    var t = d.querySelector(".ths"), n = imgs.length; t.textContent = "";
    imgs.forEach(function (im, i) { var e = document.createElement("div"); e.className = "th"; im.alt = "캡처 화면 " + (i + 1); var b = document.createElement("button"); b.type = "button"; b.textContent = "✕"; b.setAttribute("aria-label", "사진 빼기"); b.onclick = function () { imgs.splice(i, 1); draw(); }; e.appendChild(im); e.appendChild(b); t.appendChild(e); });
    d.querySelector(".ph").style.display = n >= 3 ? "none" : "";
    var sh = n && canShare; g2.hidden = !sh;
    go.textContent = sh ? "카카오톡으로 보내기" : n ? "사진 저장하고 질문방 열기" : "복사하고 질문방 열기";
    tip.innerHTML = sh ? "<b>카카오톡 → 메이크토익 질문방</b>을 고르면 이름·질문이 적힌 사진이 바로 보내져요. 질문방이 처음이면 아래 버튼으로 먼저 들어가 주세요." :
      n ? "질문방에서 <b>붙여넣기</b>로 질문을 보내고, + 버튼으로 저장된 사진을 첨부해 주세요." : "질문방이 열리면 채팅창을 길게 눌러 <b>붙여넣기</b> 후 보내 주세요.";
  }
  function add(list) {
    return Promise.all(list.map(function (s) { return load(s).catch(function () { return null; }); })).then(function (L) {
      var ok = L.filter(Boolean); ms.textContent = ok.length < L.length ? "열 수 없는 사진이 있어 뺐어요." : ""; imgs = imgs.concat(ok).slice(0, 3); draw();
    });
  }
  function cap() {
    var b = capBtn(); if (!b) return; cb.disabled = true; cb.textContent = "📸 캡처하는 중…";
    function end() { cb.disabled = false; cb.textContent = "📸 지금 화면 넣기"; }
    var f = function (o) { clearTimeout(tm); end(); if (!d.isConnected) return; if (!q1.value) q1.value = (/학습실/.test(o.b) ? o.b : "전자책 " + o.b) + " · " + (typeof o.p === "number" ? "화면 " + o.p + "쪽" : o.p); add([o.img]); };
    var tm = setTimeout(function () { if (window.MK_QCAP === f) window.MK_QCAP = null; end(); ms.textContent = "캡처하지 못했어요. ‘사진 고르기’로 넣어 주세요."; }, 12000);
    window.MK_QCAP = f; b.click();
  }
  cb.onclick = function () { var a = document.activeElement; if (a && a.blur) a.blur(); setTimeout(cap, a === q1 || a === q2 ? 400 : 0); };
  d.querySelector("[data-c=pick]").onclick = function () { fi.click(); };
  fi.onchange = function () { var U = [].slice.call(fi.files, 0, 3 - imgs.length).map(function (f) { return URL.createObjectURL(f); }); fi.value = ""; if (U.length) add(U); };
  d.querySelector(".bg").onclick = close; d.querySelector(".x").onclick = close;
  window.addEventListener("hashchange", close, { once: true });
  function saveOpen() { // 링크(질문방 열기)는 그대로 두고 글 복사 + 사진 저장
    copy(text()); if (!imgs.length) return void setTimeout(close, 600);
    files().then(function (F) { F.forEach(function (f, i) { setTimeout(function () { var a = document.createElement("a"), u = URL.createObjectURL(f); a.href = u; a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 60000); }, i * 400); }); }).catch(function () { ms.textContent = "사진을 저장하지 못했어요. 다시 눌러 주세요."; });
  }
  g2.addEventListener("click", saveOpen);
  go.addEventListener("click", function (e) {
    if (!imgs.length || !canShare) return saveOpen();
    e.preventDefault(); copy(text());
    files().then(function (F) { return navigator.share({ files: F }); }).then(close).catch(function (x) { if (x && x.name === "AbortError") return; ms.textContent = "공유창을 열지 못했어요. 아래 ‘사진 저장하고 질문방 열기’를 눌러 주세요."; });
  });
  draw();
  document.body.appendChild(d);
  if (auto && capBtn()) cap();
}
// 도구 버튼·전체화면 도구 줄에서 부름: 지금 화면을 바로 찍어 질문 창에 넣음
window.MK_ASK = function () { var n = ""; try { n = window.MK_QNAME ? window.MK_QNAME() : ""; } catch (x) { } if (n) open_(n, true); };
document.addEventListener("click", function (e) {
  var b = e.target.closest && e.target.closest('.mk-top a.q[href*="open.kakao.com"]'); if (!b) return;
  var n = ""; try { n = window.MK_QNAME ? window.MK_QNAME() : ""; } catch (x) { }
  if (!n) return;
  e.preventDefault(); e.stopPropagation(); open_(n);
}, true);
})();
