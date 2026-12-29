/* 출석 체크 도장 (2026-11-05): 학습실 첫 화면에 이번 달 수업일 도장판 — 수업한 날을 누르고 몇 시 수업이었는지 고르면 도장
   - 수업일: ATT_MONTHS에 적은 달은 그 기간 주중, 그 밖의 달은 그 달 주중 전체
   - 기록: progress "att:YYYY-MM-DD" (chosen = 수업 시각, 0 = 시간 미선택, correct = true) — 관리자 진도 기록에도 남는다
   - 수강생만(비회원 30일권은 안 보임). 오늘·지난 수업일만 찍을 수 있고 앞으로 올 날은 잠김 */
(function () {
function T(f) { var s = f.toString(); return s.slice(s.indexOf("/*") + 2, s.lastIndexOf("*/")); }
var FN = T(function () {/*// 출석 도장 — study/att.js
var ATT_MONTHS = { "2026-11": ["2026-11-04", "2026-11-27"] };
var ATT_HOURS = [1110, 1730, 1910]; // 이번 달 수업 시각 (HHMM)
function attYmd(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
// 학원 스케줄 (2026-12-21): 월~금 주 5일 · 한 달 18일 과정 — 시작일(ATT_START, 없으면 그 달 첫 평일·1월 1일 제외)부터 공휴일 빼고 평일 18일
var ATT_START = { "2026-11": "2026-11-04" };
var ATT_HOLI = ["2026-12-25", "2027-01-01", "2027-02-08", "2027-02-09", "2027-03-01", "2027-05-05", "2027-05-13", "2027-06-03", "2027-08-16", "2027-09-14", "2027-09-15", "2027-09-16", "2027-10-04", "2027-10-11", "2027-12-27"];
function attDays(d0) {
  var y = d0.getFullYear(), m = d0.getMonth(), key = y + "-" + String(m + 1).padStart(2, "0"), R = ATT_MONTHS[key], out = [];
  if (R) { for (var d = new Date(R[0] + "T00:00:00"), b = new Date(R[1] + "T00:00:00"); d <= b; d.setDate(d.getDate() + 1)) { var w = d.getDay(); if (w > 0 && w < 6 && ATT_HOLI.indexOf(attYmd(d)) < 0) out.push(attYmd(d)); } return out; }
  var s = ATT_START[key] ? new Date(ATT_START[key] + "T00:00:00") : new Date(y, m, 1);
  for (var e = new Date(s), g = 0; out.length < 18 && g < 60; e.setDate(e.getDate() + 1), g++) { var wd = e.getDay(), k = attYmd(e); if (wd > 0 && wd < 6 && ATT_HOLI.indexOf(k) < 0) out.push(k); }
  return out;
}
function attHr(v) { if (!v) return "시간 미선택"; var h = v >= 100 ? Math.floor(v / 100) : v, m = v >= 100 ? v % 100 : 0, t = h < 12 ? "오전 " + h : h === 12 ? "낮 12" : "오후 " + (h - 12); return t + "시" + (m ? " " + m + "분" : ""); }
function attShort(v) { var h = v >= 100 ? Math.floor(v / 100) : v, m = v >= 100 ? v % 100 : 0; return (h < 12 ? "오전 " : "오후 ") + (h > 12 ? h - 12 : h) + ":" + String(m).padStart(2, "0"); }
// +를 누르면 바로 출석. 완료된 ○에서는 기존 시간 변경·취소 기능을 유지한다.
var ATT_SAVING = {};
function attSave(d, v) {
  if (ATT_SAVING[d] || d > attYmd(attNow())) return;
  var P = S.prog || (S.prog = {}), key = "att:" + d, prev = P[key];
  ATT_SAVING[d] = true;
  if (v < 0) delete P[key]; else P[key] = [v, true, 1];
  attRe();
  return api("save_progress", { p_token: S.token, p_item: key, p_chosen: v, p_correct: v >= 0 }).catch(function () {
    if (S.prog !== P) return;
    if (prev) P[key] = prev; else delete P[key];
    window.alert("출석을 저장하지 못했어요. 다시 눌러 주세요.");
  }).then(function () { delete ATT_SAVING[d]; if (S.prog === P) attRe(); });
}
function attNow() {
  var k = new Date(Date.now() + 9 * 3600000);
  return new Date(k.getUTCFullYear(), k.getUTCMonth(), k.getUTCDate());
}
function attMonday(d) {
  return attYmd(new Date(d.getFullYear(), d.getMonth(), d.getDate() - (d.getDay()+6)%7));
}
function attCard(selected) {
  var now = attNow(), today = attYmd(now), D = attDays(now), P = S.prog || {}, n = D.filter(function (d) { return P["att:" + d]; }).length, W = "일월화수목금토";
  var week = attMonday(now), weeks = [week];
  D.forEach(function(d) {
    var key = attMonday(new Date(d + "T00:00:00"));
    if (weeks.indexOf(key) < 0) weeks.push(key);
  });
  weeks.sort();
  var start = weeks.indexOf(selected) >= 0 ? selected : week, idx = weeks.indexOf(start);
  var end = new Date(start + "T00:00:00"); end.setDate(end.getDate()+6);
  var last = attYmd(end), days = D.filter(function(d){return d >= start && d <= last;});
  function md(s) {return Number(s.slice(5,7)) + "/" + Number(s.slice(8));}
  function arrow(key, label, icon) {
    return '<button type="button" class="btn ghost sm" aria-label="'+label+'" data-attweek="'+(key || "")+'"'+(key ? "" : " disabled")+' style="min-width:36px;min-height:36px;padding:0 10px;font-size:21px;line-height:1;opacity:'+(key ? 1 : .35)+'">'+icon+'</button>';
  }
  var nav = '<section aria-label="출석 주 선택" style="display:flex;align-items:center;justify-content:space-between;gap:4px;margin:10px 0;font-weight:700;font-size:14px;color:#234d82">' +
    arrow(weeks[idx-1],"이전 주","‹") + '<span aria-live="polite">' + (start === week ? "이번 주 · " : "") + md(start) + " – " + md(last) + "</span>" + arrow(weeks[idx+1],"다음 주","›") + "</section>";
  return '<div class="card" data-att="1" data-att-start="'+start+'"><div class="att-heading"><b>' + (now.getMonth() + 1) + '월 출석 도장</b><span class="att-count">' + n + ' <small>/ ' + D.length + '회</small></span></div>' +
    nav + (days.length ?
    '<div class="mt-week" style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px">' + days.map(function (d) {
      var p = P["att:" + d], dt = new Date(d + "T00:00:00"), fut = d > today, on = d === today;
      return '<button type="button" class="att-day' + (on ? ' is-today' : '') + (p ? ' is-stamped' : '') + '" data-attd="' + d + '" aria-label="' + (dt.getMonth() + 1) + '월 ' + dt.getDate() + '일 ' + (p ? '출석 완료, 시간 변경 또는 취소' : fut ? '출석 예정' : '출석하기') + '"' + (on ? ' aria-current="date"' : '') + (ATT_SAVING[d] ? ' aria-busy="true"' : '') + (fut || ATT_SAVING[d] ? " disabled" : "") + ' style="aspect-ratio:1;border-radius:50%;border:2px ' + (p ? "solid #E0322B" : on ? "solid #E95721" : "dashed #C9CFDA") + ";background:" + (p ? "#FFF0EE" : "#fff") + ";padding:0;display:flex;flex-direction:column;align-items:center;justify-content:center;opacity:" + (fut ? ".6" : "1") + ";min-width:0;width:100%;box-sizing:border-box" + ';position:relative">' +
        '<span style="font-size:12px;font-weight:800;color:#33404F">' + (dt.getMonth() + 1) + "/" + dt.getDate() + "(" + W[dt.getDay()] + ")</span>" +
        '<span class="att-mark" aria-hidden="true">' + (p ? "○" : fut ? "·" : "+") + '</span>' + (p && +p[0] > 0 ? '<span style="font-size:10.5px;white-space:nowrap">' + attShort(+p[0]) + '</span>' : '') + "</button>";
    }).join("") + "</div>" +
    '<p class="att-help">+를 누르면 출석이 기록돼요. ○를 누르면 시간을 변경하거나 취소할 수 있어요.</p>' : '<p class="att-help" style="text-align:center">이번 주 수업이 없습니다.</p>') + '</div>';
}
function attBind() {
  if (!window.attPopHook) { window.attPopHook = 1; window.addEventListener("hashchange", attPopX); }
  var box = app.querySelector("[data-att]"); if (!box) return;
  box.querySelectorAll("[data-attweek]").forEach(function(b) {
    b.onclick = function() { if (b.dataset.attweek) attRe(b.dataset.attweek); };
  });
  box.querySelectorAll("[data-attd]").forEach(function (b) {
    b.onclick = function () {
      var d = b.dataset.attd, p = S.prog["att:" + d], dt = new Date(d + "T00:00:00");
      if (d > attYmd(attNow()) || ATT_SAVING[d]) return;
      if (!p) { attSave(d, 0); return; }
      attPopX();   // 누른 날짜 바로 옆에 떠 있는 시간 선택 창 (2026-11-08)
      var bg = document.createElement("div"); bg.id = "att-bg"; bg.style.cssText = "position:fixed;inset:0;z-index:9998;background:rgba(23,40,68,.18)"; bg.onclick = attPopX; document.body.appendChild(bg);
      var pk = document.createElement("div"); pk.id = "att-pop";
      pk.style.cssText = "position:fixed;z-index:9999;left:12px;right:12px;max-width:420px;margin:0 auto;background:#fff;border:2px solid #E95721;border-radius:16px;padding:12px;box-shadow:0 10px 30px rgba(23,40,68,.28);visibility:hidden";
      document.body.appendChild(pk);
      pk.innerHTML = '<div style="font-weight:800;margin-bottom:6px">' + (dt.getMonth() + 1) + "월 " + dt.getDate() + "일 몇 시 수업이었나요?" + (p ? ' <small style="color:#1E8E5A">(지금: ' + attHr(+p[0]) + ")</small>" : "") + '</div><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px">' +
        ATT_HOURS.map(function (h) { return '<button class="btn ' + (p && +p[0] === h ? "" : "ghost ") + 'sm" data-atth="' + h + '">' + attHr(h) + "</button>"; }).join("") + "</div>" +
        '<div style="display:flex;gap:6px;margin-top:8px">' + (p ? '<button class="btn ghost sm" data-attx="1" style="flex:1">도장 지우기</button>' : "") + '<button class="btn ghost sm" data-attc="1" style="flex:1">닫기</button></div>';
      pk.querySelectorAll("[data-atth]").forEach(function (h) { h.onclick = function () { attSave(d, +h.dataset.atth); }; });
      var x = pk.querySelector("[data-attx]"); if (x) x.onclick = function () { attSave(d, -1); };
      pk.querySelector("[data-attc]").onclick = attPopX;
      var r = b.getBoundingClientRect(), H = pk.offsetHeight, vh = window.innerHeight, top = r.bottom + 8;
      if (top + H > vh - 8) top = r.top - H - 8;          // 아래 공간 없으면 날짜 위에
      if (top < 8) top = Math.max(8, Math.min(vh - H - 8, r.top + r.height / 2 - H / 2));
      pk.style.top = top + "px"; pk.style.visibility = "visible";
    };
  });
}
function attPopX() { ["att-pop", "att-bg"].forEach(function (id) { var e = document.getElementById(id); if (e) e.remove(); }); }
function attRe(selected) { attPopX(); var box = app.querySelector("[data-att]"); if (!box) return; box.outerHTML = attCard(selected || box.dataset.attStart); attBind(); }
// 첫 화면: 내 단어장 · 필기 노트(캡처) 폴더 바로 가기
function myBox() {
  var nv = typeof ebVoc === "function" ? ebVoc().length : 0;
  return '<div data-mybox="1" style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 14px">' +
    '<button class="row" data-go="#/eb/voc" style="margin:0;flex-direction:column;align-items:flex-start;gap:4px;padding:16px;border:2px solid #E8B500;background:#FFFBEA"><b style="font-size:17px">⭐ 내 단어장</b><small style="color:#33404F;font-weight:700">저장한 단어 ' + nv + '개 · PDF</small></button>' +
    '<button class="row" data-go="#/eb/note" style="margin:0;flex-direction:column;align-items:flex-start;gap:4px;padding:16px;border:2px solid #E95721;background:#FFF4EC"><b style="font-size:17px">📒 필기 노트</b><small style="color:#33404F;font-weight:700" data-mynote>📸 캡처한 화면 모음 · 날짜별 PDF</small></button></div>';
}
function myBind() {
  app.querySelectorAll("[data-mybox] [data-go]").forEach(function (b) { b.onclick = function () { go(b.dataset.go); }; });
  if (typeof ebNotes === "function") ebNotes().then(function (L) { var e = app.querySelector("[data-mynote]"); if (e) e.textContent = "📸 캡처 " + L.length + "장 · 날짜별 PDF"; });
}
function attInject(html) {
  if (!S.token || (typeof payPart === "function" && payPart()) || app.querySelector("[data-att]")) return;
  if (!/시즌을 선택하세요/.test(html) && !(/어느 학습실로 들어갈까요/.test(html) && !S.picked)) return;
  var at = app.querySelector(".hero"); if (!at) return;
  Object.keys(S.prog || {}).forEach(function (k) { if (/^att:/.test(k) && S.prog[k] && !S.prog[k][1]) delete S.prog[k]; });
  at.insertAdjacentHTML("afterend", attCard() + myBox()); attBind(); myBind();
}
function viewLectures(id) {
*/});
// 출석표 축소 (2026-12-21): 칸을 작게, 한 줄에 더 많이
(function () { var st = document.createElement("style"); st.textContent =
  "html.mint .mkst [data-att] .mt-week,.mkst [data-att] .mt-week,.mkst [data-att] div[style*='grid-template-columns:repeat(auto-fill']{grid-template-columns:repeat(auto-fill,minmax(46px,1fr))!important;gap:5px!important}" +
  "html.mint .mkst [data-att] button[data-attd]{min-height:44px!important;aspect-ratio:auto!important;border-radius:10px!important;padding:3px 0!important}" +
  "html.mint .mkst [data-att] button[data-attd] span{font-size:11px!important;line-height:1.15!important}" +
  "html.mint .mkst [data-att] button[data-attd] span:nth-child(2){font-size:12px!important}html.mint .mkst [data-att] button[data-attd] span:nth-child(3){font-size:9.5px!important}" +
  "html.mint body :is(#mk-host,.mkst) [data-att] button.att-day span.att-mark:nth-child(2){font-size:23px!important;line-height:1!important;font-weight:600!important;transform:none!important}" +
  "html.mint body :is(#mk-host,.mkst) [data-att] button.att-day[aria-busy=true]{opacity:1!important;cursor:wait}" +
  "html.mint body :is(#mk-host,.mkst) [data-att] button.att-day:focus-visible{outline:2px solid #df5422;outline-offset:2px}";
  document.head.appendChild(st); })();
window.MKST_PATCHES = (window.MKST_PATCHES || []).concat([
["function viewLectures(id) {\n", FN + "\n"],
["dgInject(html); nmInject(html); }", "dgInject(html); nmInject(html); attInject(html); }"]
]);
})();


