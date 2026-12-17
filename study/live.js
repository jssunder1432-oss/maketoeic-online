/* 🔴 실시간 수업 (2026-12-17): 관리자가 '📡 실시간 수업'에서 유튜브 라이브(일부 공개) 주소를 넣고 [수업 시작]을 누르면
   - 학습실 앱 첫 화면 맨 위에 빨간 'LIVE 실시간 수업 중' 카드 → 누르면 #/live 에서 앱 안에서 바로 시청
   - 저장: videos.live = { on, id(유튜브 11자리), t(제목), s(Season, 비우면 모든 Season), at(시작 시각) }
   - 입장 코드(videos.live.c): 넣어 두면 학생은 코드를 맞게 입력해야 영상이 열림(기기에 기억, 라이브가 바뀌면 다시 입력)
   - 대상: 수강 기간 안의 수강생(비회원 30일권·기간 끝난 학생 제외) · 원장 계정은 늘 보임
   - 첫 화면·라이브 화면에 있는 동안 45초마다 다시 확인 → 수업이 시작되면 카드가 뜨고, 끝나면 '수업이 끝났어요'
   - 라이브에 입장하면 오늘이 수업일이고 아직 출석 도장이 없을 때 지금 시각에 가장 가까운 수업 시각으로 출석 도장 자동 */
(function () {
function T(f) { var s = f.toString(); return s.slice(s.indexOf("/*") + 2, s.lastIndexOf("*/")); }
var FN = T(function () {/*// 실시간 수업 — study/live.js
function lvCan() {
  // 이번 달 수업 등록생만: 기간 시작~수업 종료일 안 · 앱 일부만 결제(30일권 등)·기간 끝난 연장 이용(ex) 제외 · 풀패키지는 수업 종료일까지
  if (typeof isOwner === "function" && isOwner()) return true;
  if (typeof payPart === "function" && payPart()) return false;
  var p = S.profile || {}, t = mkToday();
  if (p.ex || p.active === false || p.full === false) return false;
  if (!p.start_date || String(p.start_date) > t) return false;
  var cend = (typeof pkInfo === "function" && pkInfo()) ? pkInfo().c : p.end_date;
  return !!cend && t <= String(cend);
}
function lvCur() {
  var L = (S.videos || {}).live;
  if (!L || !L.on || !(L.z || L.id) || !lvCan()) return null;
  if (L.s && !(typeof isOwner === "function" && isOwner()) && allowedSeries().indexOf(+L.s) < 0) return null;
  return L;
}
function lvAgo(at) { var m = Math.max(0, Math.round((Date.now() - (+at || Date.now())) / 60000)); return m < 1 ? "방금 시작" : m < 60 ? m + "분째 진행 중" : Math.floor(m / 60) + "시간 " + (m % 60) + "분째 진행 중"; }
function lvCard() {
  var L = lvCur();
  if (!L) return lvCan() ? '<button data-lvgo="1" data-lv="1" style="all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;gap:12px;width:100%;margin:0 0 14px;padding:15px 16px;border-radius:16px;background:#fff;border:1.5px solid #E7EAF0;color:#172844"><span style="flex:none;background:#F1F3F7;color:#5B6573;font-size:13px;font-weight:900;border-radius:999px;padding:5px 11px">LIVE</span><span style="flex:1;min-width:0"><b style="display:block;font-size:17px">📡 실시간 수업</b><small style="display:block;font-size:13px;font-weight:700;color:#33404F;margin-top:2px">지금은 진행 중인 수업이 없어요 · 시작하면 여기가 빨갛게 바뀌어요</small></span><span style="font-size:22px;font-weight:900">›</span></button>' : "";
  return '<button data-lvgo="1" data-lv="1" style="all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;gap:14px;width:100%;margin:0 0 14px;padding:20px 18px;border-radius:18px;background:linear-gradient(125deg,#C81E1E,#F04438);color:#fff;box-shadow:0 8px 22px rgba(200,30,30,.28)">' +
    '<span style="flex:none;background:#fff;color:#C81E1E;font-size:14px;font-weight:900;border-radius:999px;padding:6px 12px"><span class="lv-dot"></span>LIVE</span>' +
    '<span style="flex:1;min-width:0"><b style="display:block;font-size:19px;line-height:1.35">실시간 수업 중 · 줌으로 입장하기</b><small style="display:block;font-size:14px;font-weight:700;margin-top:3px;opacity:.95">' + esc(L.t || "MAKE TOEIC 실시간 수업") + " · " + lvAgo(L.at) + '</small></span><span style="font-size:24px;font-weight:900">›</span></button>';
}
function lvCss() {
  if (document.getElementById("lv-css")) return;
  var s = document.createElement("style"); s.id = "lv-css";
  s.textContent = ".lv-dot{display:inline-block;width:9px;height:9px;border-radius:50%;background:#E0322B;margin-right:6px;vertical-align:1px;animation:lvp 1.2s ease-in-out infinite}@keyframes lvp{0%,100%{opacity:1}50%{opacity:.25}}";
  document.head.appendChild(s);
  // 앱을 다시 켜면(화면으로 돌아오면) 바로 한 번 확인
  document.addEventListener("visibilitychange", function () { if (!document.hidden && S.token) lvPoll(300); });
}
// 최신 videos를 받아 와서 화면을 맞춘다 (첫 화면 · 라이브 화면에 있는 동안만)
function lvPoll(ms) {
  clearTimeout(S.lvT);
  var h = location.hash.replace(/^#\/?/, "");
  var onHome = !!app.querySelector("[data-nt]") || !!app.querySelector("[data-lv]") || /시즌을 선택하세요|어느 학습실로 들어갈까요/.test(app.textContent || "");
  if (h !== "live" && !onHome) return;
  S.lvT = setTimeout(function () {
    if (document.hidden) return lvPoll();
    api("get_content", { p_token: S.token, p_key: "videos" }).then(function (r) {
      if (!r || !r.data) return;
      var was = lvCur(); S.videos = r.data; if (S.cache) S.cache.videos = r.data; var now = lvCur();
      var hh = location.hash.replace(/^#\/?/, "");
      if (hh === "live") { if (!now || !was || now.id !== was.id) viewLive(); }
      else {
        var c = app.querySelector("[data-lv]");
        if (c) { var n = lvCard(); if (n) c.outerHTML = n; else c.remove(); lvBind(); }
        else if (now) { var at = app.querySelector(".hero"); if (at) { at.insertAdjacentHTML("afterend", lvCard()); lvBind(); } }
      }
    }).catch(function () { }).then(lvPoll);
  }, ms == null ? 45000 : ms);
}
function lvBind() { app.querySelectorAll("[data-lvgo]").forEach(function (b) { b.onclick = function () { go("#/live"); }; }); }
function lvInject(html) {
  if (!S.token || app.querySelector("[data-lv]")) return;
  if (location.hash.replace(/^#\/?/, "") === "live") return;
  if (!/시즌을 선택하세요/.test(html) && !(/어느 학습실로 들어갈까요/.test(html) && !S.picked)) return;
  lvCss();
  var at = app.querySelector(".hero"); if (!at) return;
  var c = lvCard(); if (c) { at.insertAdjacentHTML("afterend", c); lvBind(); }
  if (lvCan()) lvPoll();
}
// 라이브 입장 → 출석 도장 자동 (att.js의 수업일·수업 시각 기준)
function lvAtt() {
  try {
    if (typeof attDays !== "function" || typeof ATT_HOURS === "undefined") return;
    var now = new Date(), d = attYmd(now), P = S.prog || {};
    if (attDays(now).indexOf(d) < 0 || P["att:" + d]) return;
    var m = now.getHours() * 60 + now.getMinutes(), best = ATT_HOURS[0], bd = 1e9;
    ATT_HOURS.forEach(function (v) { var t = (v >= 100 ? Math.floor(v / 100) * 60 + v % 100 : v * 60), x = Math.abs(t - m); if (x < bd) { bd = x; best = v; } });
    api("save_progress", { p_token: S.token, p_item: "att:" + d, p_chosen: best, p_correct: true }).then(function () { S.prog["att:" + d] = [best, true, 1]; var t = app.querySelector("[data-lvatt]"); if (t) t.style.display = "block"; }).catch(function () { });
  } catch (e) { }
}
function viewLive() {
  lvCss();
  var L = lvCur();
  if (!L) {
    render(topbar("실시간 수업") + '<div class="card hero"><span class="kicker">MAKE TOEIC · LIVE</span><h1>📡 실시간 수업</h1><p>' + (lvCan() ? "지금은 진행 중인 실시간 수업이 없어요.<br>수업이 시작되면 학습실 첫 화면 맨 위에 빨간 LIVE 카드가 떠요." : "실시간 수업은 이번 달 수업에 등록한 수강생만 볼 수 있어요.") + '</p></div>' +
      '<button class="btn" data-go="#/">학습실 첫 화면으로</button>');
    bindCommon(); if (lvCan()) lvPoll(); return;
  }
  if (L.z) {
    render(topbar("실시간 수업") +
      '<div class="card hero"><span class="kicker">MAKE TOEIC · LIVE</span><h1>🔴 줌 실시간 수업 중</h1><p>' + esc(L.t || "MAKE TOEIC 실시간 수업") + " · " + lvAgo(L.at) + '</p>' +
      (L.zp ? '<div style="margin-top:12px;padding:14px;border-radius:14px;background:#fff;color:#172844;text-align:center"><small style="display:block;font-size:13px;font-weight:800;color:#5B6573">줌 회의 암호</small><b style="display:block;font-size:34px;font-weight:900;letter-spacing:8px;color:#C81E1E">' + esc(String(L.zp)) + '</b></div>' : "") + '</div>' +
      '<a class="btn" id="lv-zj" href="' + esc(L.z) + '" target="_blank" rel="noopener" style="display:block;text-align:center;text-decoration:none;background:#2D8CFF;font-size:18px;padding:16px">🎥 줌 수업 입장하기</a>' +
      '<div data-lvatt style="display:none;margin:10px 0;padding:10px 12px;border-radius:12px;background:#E9F7EF;color:#1E6B45;font-weight:800;font-size:14px">✔ 오늘 출석 도장이 자동으로 찍혔어요</div>' +
      '<div class="card"><b style="font-size:16px">📌 입장 안내</b><p style="margin:8px 0 0;line-height:1.65;color:#1F2937;font-weight:600">· 휴대폰에 <b>Zoom 앱</b>이 없으면 먼저 설치해 주세요.<br>· 줌에서 이름은 <b>실명</b>으로 넣어 주세요. 선생님이 확인 후 입장시켜 드려요.<br>' + (L.zp ? "· 암호를 물으면 위 숫자를 넣어 주세요.<br>" : "") + '· 수업 중 질문은 줌 채팅이나 손들기로 해 주세요.</p></div>' +
      '<button class="btn ghost" data-go="#/">학습실 첫 화면으로</button>');
    bindCommon(); lvAtt(); lvPoll(); return;
  }
  var own = typeof isOwner === "function" && isOwner(), ck = "lvok:" + L.id;
  if (L.c && !own && (function () { try { return localStorage.getItem(ck) !== String(L.c); } catch (e) { return S[ck] !== String(L.c); } })()) {
    render(topbar("실시간 수업") + '<div class="card hero"><span class="kicker">MAKE TOEIC · LIVE</span><h1>🔒 입장 코드</h1><p>아래 오늘의 입장 코드를 넣고 입장하세요.</p><div style="margin-top:12px;padding:14px;border-radius:14px;background:#fff;color:#172844;text-align:center"><small style="display:block;font-size:13px;font-weight:800;color:#5B6573">오늘의 입장 코드</small><b style="display:block;font-size:34px;font-weight:900;letter-spacing:10px;color:#C81E1E">' + esc(String(L.c)) + '</b></div></div>' +
      '<div class="card"><input id="lv-code" inputmode="numeric" autocomplete="off" placeholder="입장 코드" style="box-sizing:border-box;width:100%;padding:15px;font-size:22px;font-weight:900;text-align:center;letter-spacing:6px;border:2px solid #D5DAE3;border-radius:12px">' +
      '<button class="btn" id="lv-ok" style="margin-top:12px;background:#C81E1E">입장하기</button><div id="lv-cm" style="margin-top:8px;color:#C81E1E;font-weight:800;font-size:14px"></div></div>' +
      '<button class="btn ghost" data-go="#/">학습실 첫 화면으로</button>');
    bindCommon();
    var ok = function () { var v = (document.getElementById("lv-code").value || "").replace(/\s/g, ""); if (v === String(L.c)) { try { localStorage.setItem(ck, v); } catch (e) { S[ck] = v; } viewLive(); } else document.getElementById("lv-cm").textContent = "코드가 맞지 않아요. 다시 확인해 주세요."; };
    document.getElementById("lv-ok").onclick = ok;
    document.getElementById("lv-code").onkeydown = function (e) { if (e.key === "Enter") ok(); };
    lvPoll(); return;
  }
  render(topbar("실시간 수업") +
    '<div style="display:flex;align-items:center;gap:8px;margin:0 0 8px"><span style="background:#E0322B;color:#fff;font-weight:900;font-size:13px;border-radius:6px;padding:3px 8px"><span class="lv-dot" style="background:#fff"></span>LIVE</span><b style="font-size:17px;color:#172844;flex:1;min-width:0">' + esc(L.t || "MAKE TOEIC 실시간 수업") + '</b></div>' +
    '<div id="lv-wrap" style="position:relative;width:100%;aspect-ratio:16/9;border-radius:14px;overflow:hidden;background:#000;margin-bottom:10px"><iframe id="lv-yt" src="https://www.youtube.com/embed/' + esc(L.id) + '?autoplay=1&playsinline=1&rel=0&modestbranding=1" style="position:absolute;inset:0;width:100%;height:100%;border:0" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>' +
    '<div data-lvatt style="display:none;margin:0 0 10px;padding:10px 12px;border-radius:12px;background:#E9F7EF;color:#1E6B45;font-weight:800;font-size:14px">✔ 오늘 출석 도장이 자동으로 찍혔어요</div>' +
    '<div class="card"><b style="font-size:16px">📌 시청 안내</b><p style="margin:8px 0 0;line-height:1.65;color:#1F2937;font-weight:600">· 소리가 안 나오면 화면을 한 번 눌러 주세요.<br>· 가로로 크게 보려면 영상 오른쪽 아래 전체화면 버튼을 누르세요.<br>· 화면이 멈추면 아래 [다시 연결]을 눌러 주세요.<br>· ' + lvAgo(L.at) + '</p>' +
    '<button class="btn" id="lv-re" style="margin-top:12px;background:#172844">🔄 다시 연결</button></div>' +
    '<button class="btn ghost" data-go="#/">학습실 첫 화면으로</button>');
  bindCommon();
  var re = document.getElementById("lv-re"); if (re) re.onclick = function () { var f = document.getElementById("lv-yt"); if (f) { var s = f.getAttribute("src"); f.setAttribute("src", "about:blank"); setTimeout(function () { f.setAttribute("src", s); }, 150); } };
  lvAtt(); lvPoll();
}
function viewLectures(id) {
*/});
window.MKST_PATCHES = (window.MKST_PATCHES || []).concat([
["function viewLectures(id) {\n", FN + "\n"],
["attInject(html); ntInject(html); spInject(html); }", "attInject(html); ntInject(html); spInject(html); lvInject(html); }"],
["  if (h[0] === \"spay\") return viewSpay(h[1] || \"\");\n", "  if (h[0] === \"spay\") return viewSpay(h[1] || \"\");\n  if (h[0] === \"live\") return viewLive();\n"]
]);
})();
