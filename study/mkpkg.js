/* LC · RC 실전 모의고사 풀패키지 폴더 (2026-12-16)
   - 학습실 첫 화면에 '📂 LC · RC 실전 모의고사 풀패키지' 폴더(#/mk) → LC 폴더(#/lcf/mock) · RC 폴더(#/rcm: 모의고사 전자책 + 해설강의)
   - LC 학습실의 '실전 모의고사' 줄, RC 학습실의 '풀패키지 RC 모의고사 해설강의' 줄, 교재 전자책의 '풀패키지 RC 모의고사 전자책' 탭·줄은 뺌
   - RC 모의고사 전자책은 RC 폴더에서만 (#/eb/all/<Season>/rm)
   - 열람: LC 모의고사 = 수업 등록 기간 동안 / 풀패키지(rcmock) 등록생은 LC·RC 모의고사 50일
           RC 모의고사 = 풀패키지(rcmock)·RC 모의고사만(rcmockonly) 등록생, 50일
   - 50일 기준: 관리자가 저장한 카테고리 표시 "pk:풀패키지 시작일:수업 종료일" (시작일 포함 50일 = 시작일+49일까지)
     관리자는 계정 종료일을 max(수업 종료일, 풀패키지 50일째)로 저장 → 수업 종료일이 지나면 모의고사 폴더만 열림 */
(function () {
function T(f) { var s = f.toString(); return s.slice(s.indexOf("/*") + 2, s.lastIndexOf("*/")); }
var FN = T(function () {/*// LC · RC 실전 모의고사 풀패키지 — study/mkpkg.js
function mkDay(s, n) { var p = String(s).split("-"), d = new Date(+p[0], +p[1] - 1, +p[2] + (n || 0)); return ymdLocal(d); }
function mkToday() { return ymdLocal(new Date()); }
function pkInfo() {
  var c = (S.profile || {}).cats || [];
  for (var i = 0; i < c.length; i++) { var m = /^pk:(\d{4}-\d{2}-\d{2}):(\d{4}-\d{2}-\d{2})$/.exec(c[i]); if (m) return { s: m[1], c: m[2], e: mkDay(m[1], 49) }; }
  return null;
}
function pkRaw() { var c = (S.profile || {}).cats || []; return c.indexOf("rcmock") >= 0 || c.indexOf("rcmockonly") >= 0; }
function pkPast() { if (isOwner()) return false; var p = pkInfo(); return !!p && pkRaw() && mkToday() > p.c; }
function lcMockOk() {
  if (isOwner()) return true;
  var p = pkInfo(), t = mkToday(), c = (S.profile || {}).cats || [];
  if (p && c.indexOf("rcmock") >= 0 && t <= p.e) return true;
  if (p && pkRaw() && t > p.c) return false;
  return hasCat("lcmock");
}
function mkMd(s) { var p = String(s || "").split("-"); return p.length === 3 ? +p[1] + "월 " + +p[2] + "일" : ""; }
function mkBox() {
  if (typeof payPart === "function" && payPart() && !hasCat("lcmock")) return "";
  var lok = lcMockOk(), rok = hasRcm(), p = pkInfo();
  return '<button class="row" data-go="#/mk" style="padding:24px 20px;background:linear-gradient(125deg,#14233E,#233C5C 55%,#E95721);color:#fff;border:0"><span class="pill" style="background:#fff;color:#E95721;font-size:15px;padding:6px 14px">모의고사</span><span class="t"><b style="color:#fff;font-size:20px">📂 LC · RC 실전 모의고사 풀패키지</b><small style="color:#fff">LC 모의고사' + (lok ? "" : " 🔒") + ' · RC 모의고사 전자책 · 해설강의' + (rok ? "" : " 🔒") + (p && rok ? " · " + mkMd(p.e) + "까지" : "") + '</small></span><span style="font-size:22px;color:#fff">›</span></button>';
}
function mkFulls(ser) { return fullGroups(ser); }
function viewMk() {
  var ser = curSer(), lok = lcMockOk(), rok = hasRcm(), p = pkInfo(), fulls = mkFulls(ser);
  var R = (window.MKST_RCM || {})[ser] || {}, rn = Object.keys(R).length || 10;
  render(topbar("실전 모의고사 풀패키지") +
    `<div class="card hero"><span class="kicker">MAKE TOEIC · SEASON ${ser}</span><h1>📂 LC · RC 실전 모의고사 풀패키지</h1><p>LC 모의고사는 수업 등록 기간 동안 볼 수 있어요. RC 모의고사는 풀패키지 등록 학생 전용이에요. 풀패키지는 등록일부터 <b>50일 동안</b> LC · RC 모의고사를 모두 볼 수 있어요.</p>` +
    (p && pkRaw() ? `<span class="dday">내 풀패키지 이용 기간 ${esc(p.s)} ~ ${esc(p.e)}</span>` : "") + `</div>` +
    `<button class="row" data-mkgo="LC" style="padding:24px 20px;background:linear-gradient(125deg,#14233E,#233C5C);color:#fff;border:0;${lok ? "" : "opacity:.8"}"><span class="pill" style="background:#fff;color:#172844;font-size:15px;padding:6px 14px">${lok ? "LC" : "🔒"}</span><span class="t"><b style="color:#fff;font-size:20px">📂 LC 실전 모의고사</b><small style="color:#fff">${lok ? "회차 풀기 · 해설강의 · 실전 테스트 · 오답노트 · 실력 분석" + (fulls.length ? " · " + fulls.length + "회" : "") : "수업 등록 기간 · 풀패키지 등록 학생 50일 · 누르면 안내"}</small></span>›</button>` +
    `<button class="row" data-mkgo="RC" style="padding:24px 20px;background:linear-gradient(125deg,#E95721,#FF8A3D);color:#fff;border:0;${rok ? "" : "opacity:.8"}"><span class="pill" style="background:#fff;color:#E95721;font-size:15px;padding:6px 14px">${rok ? "RC" : "🔒"}</span><span class="t"><b style="color:#fff;font-size:20px">📂 RC 실전 모의고사</b><small style="color:#fff">${rok ? "모의고사 전자책 · 해설강의 · RC 기출모의고사 시즌" + ser + " · " + rn + "회" : "풀패키지 등록 학생 전용 · 누르면 안내"}</small></span>›</button>` +
    `<button class="btn ghost" data-go="#/room">학습실 홈으로</button>`);
  bindCommon();
  app.querySelectorAll("[data-mkgo]").forEach(function (b) {
    b.onclick = function () { var a = b.dataset.mkgo; S.area = a; ls("area", a); S.roomPicked = true; go(a === "LC" ? "#/lcf/mock" : "#/rcm"); };
  });
}
function viewMkLock() {
  render(topbar("LC 실전 모의고사") + `<div class="card hero"><span class="kicker">MAKE TOEIC · 실전 모의고사 풀패키지</span><h1>🔒 LC 실전 모의고사</h1><p>LC 실전 모의고사는 수업 등록 기간에 볼 수 있어요. 풀패키지 등록 학생은 등록일부터 50일 동안 볼 수 있어요. 등록은 카카오톡 고객 문의로 알려 주세요.</p></div>` +
    `<button class="btn" data-go="#/mk">📂 실전 모의고사 풀패키지로</button><button class="btn ghost" data-go="#/room" style="margin-top:8px">학습실 홈으로</button>`);
  bindCommon();
}
function viewPkOnly() {
  var p = pkInfo() || {};
  render(topbar("수업 기간 끝남") + `<div class="card hero"><span class="kicker">MAKE TOEIC · 학습실</span><h1>수업 기간이 끝났어요</h1><p>풀패키지 <b>LC · RC 실전 모의고사</b>는 <b>${esc(p.e || "")}</b>까지 볼 수 있어요.<br>수업 다시보기 · 교재 · A급 과제 등 다른 메뉴는 수업 기간(${esc(p.c || "")}까지) 동안 이용할 수 있었어요.</p></div>` +
    `<button class="btn" data-go="#/mk">📂 실전 모의고사 풀패키지로</button><button class="btn ghost" data-go="#/spay" style="margin-top:8px">💳 수업 결제</button><button class="btn ghost" data-go="#/room" style="margin-top:8px">학습실 홈으로</button>`);
  bindCommon();
}
function pkGuard(h) {
  var r = h[0] || "";
  var lcm = r === "full" || r === "fq" || r === "lcv" || r === "lcx" || r === "bk" || (r === "lcf" && h[1] === "mock") || (S.area === "LC" && ["mock", "weak", "wrong", "bm", "stats"].indexOf(r) >= 0);
  var rcm = r === "rcm" || (r === "eb" && (/^r\d/.test(h[1] || "") || (h[1] === "all" && h[3] === "rm")));
  if (lcm && !lcMockOk()) return viewMkLock;
  if (rcm && !hasRcm()) return function () { rcmLocked(); };
  if (pkPast() && !lcm && !rcm && ["", "room", "pick", "mk", "free", "lc5", "voca", "rcb", "spay", "lock"].indexOf(r) < 0 && !(r === "eb" && (h[1] === "voc" || h[1] === "note"))) return viewPkOnly;
  return null;
}
function regOpen() {
  return '<div style="border:2.5px solid #172844;border-radius:22px;padding:14px 12px 4px;margin:0 0 14px;background:linear-gradient(180deg,#EEF2F8,#FFFFFF 120px)"><div style="display:flex;align-items:center;gap:10px;margin:2px 4px 12px"><span class="pill" style="background:#172844;color:#fff;font-size:13px;padding:5px 10px">S' + curSer() + '</span><span><b style="font-size:19px;color:#172844;display:block">📂 MAKE TOEIC Season ' + curSer() + ' 정규과정</b><small style="color:#33404F;font-size:13px;font-weight:700">교재 전자책 · LC 학습실 · RC 학습실</small></span></div>';
}
function viewLcFolder(k) {
*/});
window.MKST_PATCHES = (window.MKST_PATCHES || []).concat([
 // 함수 추가
 ["function viewLcFolder(k) {\n", FN + "\n"],
 // 50일 · 표시(pk:)는 카테고리에서 제외
 ["var c = ((S.profile || {}).cats || []).filter(function (k) { return k !== \"rcmock\"; }); return c.length ? c : null; }",
  "var c = ((S.profile || {}).cats || []).filter(function (k) { return k !== \"rcmock\" && !/^pk:/.test(k); }); if ([\"lcmock\", \"lcp2\", \"rcbook\", \"agrade\", \"voca\"].every(function (k) { return c.indexOf(k) >= 0; })) return null; return c.length ? c : null; }"],
 ["function hasRcm() { if (isOwner()) return true; var c = (S.profile || {}).cats || []; return c.indexOf(\"rcmock\") >= 0 || c.indexOf(\"rcmockonly\") >= 0; }",
  "function hasRcm() { if (isOwner()) return true; var c = (S.profile || {}).cats || []; if (!(c.indexOf(\"rcmock\") >= 0 || c.indexOf(\"rcmockonly\") >= 0)) return false; var p = pkInfo(); return !p || mkToday() <= p.e; }"],
 // Season은 수업 기간 기준 (풀패키지로 늘어난 종료일 때문에 다음 Season이 열리지 않게)
 ["en = String(p.end_date || \"\").split(\"-\")", "en = String((pkInfo() && pkRaw() ? pkInfo().c : p.end_date) || \"\").split(\"-\")"],
 // 카테고리를 전부 체크한 학생 = 제한 없는 학생 (전자책·딕테이션 등 카테고리에 없는 메뉴가 잠기던 문제, 2026-12-22)
 // 카테고리 제한 계정에서도 풀패키지 폴더·RC 모의고사 전자책·무료강의·결제는 열림
 ["  if (r === \"rcb\") return true;", "  if ([\"mk\", \"free\", \"lct\", \"lc5\", \"voca\", \"spay\"].indexOf(r) >= 0) return true;\n  if (r === \"eb\" && (/^r\\d/.test(h[1] || \"\") || (h[1] === \"all\" && h[3] === \"rm\"))) return hasRcm();\n  if (r === \"eb\" && (h[1] === \"bb\" || /^l\\d/.test(h[1] || \"\"))) return true;\n  if ([\"lcx\", \"bk\", \"fq\"].indexOf(r) >= 0) return lcMockOk();\n  if (r === \"rcb\") return true;"],
 // 라우트
 ["  else if (h[0] === \"lock\" || payLocked(h)) return viewLocked();\n",
  "  else if (h[0] === \"lock\" || payLocked(h)) return viewLocked();\n  var _pg = pkGuard(h); if (_pg) return _pg();\n  if (h[0] === \"mk\") return viewMk();\n"],
 ["if (h[0] === \"eb\" && h[1] === \"all\") { if (h[2] && allowedSeries().indexOf(+h[2]) >= 0) ls(\"ser\", h[2]); return viewEb(true); }",
  "if (h[0] === \"eb\" && h[1] === \"all\") { if (h[2] && allowedSeries().indexOf(+h[2]) >= 0) ls(\"ser\", h[2]); if (h[3] === \"rm\") ls(\"ebtab\", \"2\"); return viewEb(true); }"],
 // 첫 화면: 교재 전자책 아래에 풀패키지 폴더 · 수업 기간이 끝난 풀패키지 학생은 교재 전자책 숨김
 ["${freeBox()}${ebFreePdf()}${ebRoomBox()}", "${freeBox()}${ebFreePdf()}${pkPast() ? \"\" : regOpen()}${pkPast() ? \"\" : ebRoomBox()}"],
 ["<small style=\"color:#fff\">읽기 · PART 5~7 · A급 과제</small></span>›</button>", "<small style=\"color:#fff\">읽기 · PART 5~7 · A급 과제</small></span>›</button>${pkPast() ? \"\" : mkBox() + \"</div>\"}\n    ${pkPast() ? mkBox() : \"\"}"],
 ["  if (!S.roomPicked) return viewRoom();\n", "  if (!S.roomPicked) return viewRoom();\n  if (pkPast()) return viewPkOnly();\n"],
 // LC 학습실에서 실전 모의고사 줄 빼기
 ["      roomRow(\"#/lcf/mock\", \"모의고사\", \"📂 실전 모의고사\", \"회차 풀기 · 해설강의 · 실전 테스트 · 오답노트 · 실력 분석\" + (fulls.length ? \" · \" + fulls.length + \"회\" : \"\"), \"linear-gradient(125deg,#E95721,#FF8A3D)\") +\n", ""],
 // RC 학습실에서 풀패키지 RC 모의고사 해설강의 줄 빼기
 ["\"1~15회 · PART 5·6·7 과제 · 해설 · 해설강의\", \"\") + rcmRow(ser));", "\"1~15회 · PART 5·6·7 과제 · 해설 · 해설강의\", \"\"));"],
 // 교재 전자책: 풀패키지 RC 모의고사 줄·탭 빼기 (RC 폴더에서 #/eb/all/<Season>/rm 으로만)
 ["ebBooks(n).filter(function (b) { return b.id !== \"bb\"; })", "ebBooks(n).filter(function (b) { return b.id !== \"bb\" && !/^r\\d/.test(b.id); })"],
 ["  if (ls(\"ebtab\") === \"2\" && !(typeof hasRcm === \"function\" && hasRcm())) ls(\"ebtab\", \"0\");\n",
  "  if (ls(\"ebtab\") === \"2\" && (!(typeof hasRcm === \"function\" && hasRcm()) || !/\\/rm$/.test(location.hash))) ls(\"ebtab\", \"0\");\n"],
 ["(B.length > 1 ? `<div class=\"eb-tabs\">${B.map(function (b, i) { if (bk.id === \"bb\" && b.id !== \"bb\") return \"\";",
  "(B.length > 1 && !rmk ? `<div class=\"eb-tabs\">${B.map(function (b, i) { if (/^r\\d/.test(b.id)) return \"\"; if (bk.id === \"bb\" && b.id !== \"bb\") return \"\";"],
 ["go(/^l\\d/.test(id) ? \"#/lc5\" : ls(\"eball\") === \"1\" ? \"#/eb/all/\" + ser : \"#/eb\");",
  "go(/^l\\d/.test(id) ? \"#/lc5\" : /^r\\d/.test(id) ? \"#/eb/all/\" + ser + \"/rm\" : ls(\"eball\") === \"1\" ? \"#/eb/all/\" + ser : \"#/eb\");"],
 // 수업 결제에서 '학습실 앱 이용 연장' 상품 지움 (2026-12-16)
 ["return (L && L.length ? L : SP_DEF).filter(function (x) { return x && x.t && !x.hide; }); }", "return (L && L.length ? L : SP_DEF).filter(function (x) { return x && x.t && !x.hide && x.id !== \"app\" && !/학습실 앱 이용/.test(x.t); }); }"],
 // 첫 화면 LC 학습실 설명 · RC 모의고사 전자책 머리말
 ["<small style=\"color:#fff\">듣기 · PART 1~4 · 실전 모의고사 · 해설강의</small>", "<small style=\"color:#fff\">듣기 · PART 1~4 · 교재 강의</small>"],
 ["<span class=\"kicker\">SEASON ${ser} · ${all ? \"LC · RC\" : lc ? \"🎧 LC\" : \"📖 RC\"} 교재</span>", "<span class=\"kicker\">SEASON ${ser} · ${rmk ? \"📂 RC 실전 모의고사\" : all ? \"LC · RC\" : lc ? \"🎧 LC\" : \"📖 RC\"}${rmk ? \"\" : \" 교재\"}</span>"],
 ["ls(\"ebtab\", \"2\"); go(\"#/eb/all/\" + ser); }", "go(\"#/eb/all/\" + ser + \"/rm\"); }"]
]);
})();
