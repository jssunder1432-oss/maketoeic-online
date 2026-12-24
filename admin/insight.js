/* 🧠 학습 심리 · 이용 분석 (2026-12-24) — 관리자 전용
   - 자료: admin_insight RPC (usage_log 이용 기록 + progress 문제 풀이 기록). 읽기만 함
   - '심리'는 성격 · 정신건강 진단이 아니라 최근 학습 행동에서 보이는 신호(의욕 · 부담 · 이탈). 기준은 judge()에 모두 있음
   - window.mkInsight(ctx, days, filter) — admin/index.html 의 '심리·이용 분석' 탭에서 호출 */
(function () {
"use strict";
var DAY = 864e5;
var ST = {
  away: ["🔴", "이탈 위험", "#FBE7E5", "#A61B12"],
  drop: ["🟠", "의욕 저하 신호", "#FFEDE3", "#B23C08"],
  hard: ["🟡", "어려워함", "#FFF1D6", "#7A4A00"],
  tired: ["🟣", "무리하는 중", "#EFE7FB", "#5B2A86"],
  low: ["🟤", "참여 적음", "#F3EAE0", "#6B4218"],
  good: ["🟢", "꾸준함", "#E3F4EB", "#14633C"],
  calm: ["🔵", "보통", "#E6EEFF", "#2347A8"],
  neu: ["⚪", "기록 부족", "#EEF1F5", "#172844"]
};
var ORDER = ["away", "drop", "hard", "tired", "low", "neu", "calm", "good"];
var NOTQ = /^(ot|att|dg:start|hw|hw:test|ebs:.*)$/;            // 문제 풀이가 아닌 기록 (OT는 아래 otOf()에서 따로 분석)
var QN = { "lc-p": "LC 유형별 문제", "lcm": "LC 실전 모의고사", "rc-p": "RC 교재 문제", "a": "A급 과제", "a-r": "A급 과제", "voca": "VOCA 단어", "k": "교재 문제", "v": "교재 문제", "tp": "틀린 유형 추가문제", "gx": "기출 추가문제", "eb:b": "전자책 문제", "eb:r": "RC 모의고사 전자책" };
var PN = { rec: "수업 녹화", eb: "교재 전자책", ebv: "수업영상 골라보기", basicrc: "파트5 기초 해설강의", rcb: "기초 RC 입문", lcv: "LC 모의고사 해설강의", lc5: "LC 모의고사 5회 강의", rcm: "RC 모의고사", voca: "VOCA 단어강의", tbl: "교재 강의", alec: "A급 과제 해설강의", a: "A급 과제", dg: "매일 과제", ot: "OT 오답노트", full: "실전 모의고사 풀기", fq: "실전 모의고사 풀기", mock: "실전 테스트", lcf: "LC 폴더", lcx: "LC 문제 고르기", bk: "RC 교재 문제", s: "유형별 문제", ex: "채점표", wrong: "오답노트", weak: "약점 보기", stats: "실력 분석", bm: "저장한 문제", dict: "딕테이션 · 따라 읽기", free: "무료강의 폴더", mk: "모의고사 풀패키지", game: "단어 게임", race: "단어 게임", rank: "랭킹", rrank: "랭킹", spay: "수업 결제", live: "실시간 수업", v: "VOCA 단어장" };
var SKIP = { home: 1, room: 1, learn: 1, pick: 1 };          // 거쳐 가는 화면은 순위에서 뺌

function label(k, r) {
  if (k === "q") return NOTQ.test(r) ? null : (QN[r] || r);
  var h = String(r || "").split("/")[0];
  return SKIP[h] ? null : (PN[h] || h);
}
function area(r) { return /^lc/.test(r) ? "LC" : r === "voca" ? "VOCA" : /^(ot|dg|gx|tp)/.test(r) ? "" : "RC"; }
function sum(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
function gap(a, b) { return Math.round((Date.parse(a) - Date.parse(b)) / DAY); }
function pct(a, b) { return b ? Math.round(a / b * 100) : null; }

/* OT(정기토익 RC 100문제) 채점: 한 학생의 답 → 파트별 점수 · 안 푼 문제 · 많이 틀린 유형 */
function otOf(test, secs, prog) {
  var K = window.MKONOTE, r = { title: test.title, p: {}, ok: 0, tot: 0, blank: 0, weak: {}, last: "" };
  secs.forEach(function (sec) {
    if (!sec) return; var its = K.itemsOf(sec), k = 0;
    its.forEach(function (it) {
      var a = prog[it.key]; if (!a) { r.blank++; return; }
      if (String(a[2] || "") > r.last) r.last = String(a[2] || "");
      if (a[0] == null || a[0] < 0) { r.blank++; return; }
      if (a[1]) { k++; return; }
      var t = "PART " + sec.part + " " + String(it.q.qtype || K.guess(it.q, it.set, sec.part)).replace(/^PART \d · /, ""); r.weak[t] = (r.weak[t] || 0) + 1;
    });
    r.p[sec.part] = { k: k, n: its.length }; r.ok += k; r.tot += its.length;
  });
  r.top = Object.keys(r.weak).sort(function (a, b) { return r.weak[b] - r.weak[a]; });
  return r.tot && r.blank < r.tot * 0.9 ? r : null;       // 거의 빈 답안은 시험 본 것으로 치지 않음
}
var OT_CUT = 15;                                           // PART 5 기초 부족 기준 (OT 진단 탭과 같음)

/* 학생 한 명 판단 — 숫자 기준을 바꾸려면 여기만 */
function judge(s, rows, T, ots) {
  var o = { s: s, q7: 0, p7: 0, d14: {}, items: {}, ar: { LC: 0, RC: 0, VOCA: 0 }, day: {}, last: null, review: 0, why: [], tags: [] };
  rows.forEach(function (x) {
    var g = gap(T, x.d); if (g < 0) return;
    if (!o.last || x.d > o.last) o.last = x.d;
    if (g < 14) o.d14[x.d] = 1;
    if (x.k === "q" && !NOTQ.test(x.r)) {
      if (g < 7) o.q7 += x.n; else if (g < 14) o.p7 += x.n;
      if (g < 14) { o.day[x.d] = (o.day[x.d] || 0) + x.n; var a = area(x.r); if (a) o.ar[a] += x.n; }
    }
    if (x.k === "page" && /^(wrong|weak)/.test(x.r) && g < 14) o.review++;
    var L = label(x.k, x.r); if (L && g < 14) { var key = L; (o.items[key] = o.items[key] || {})[x.d] = 1; }
  });
  o.days = Object.keys(o.d14).length; o.q14 = o.q7 + o.p7;
  o.top = Object.keys(o.items).map(function (k) { return [k, Object.keys(o.items[k]).length]; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 4);
  o.acc = pct(s.ok1, s.n1); o.acc0 = pct(s.ok0, s.n0);
  o.idle = o.last ? gap(T, o.last) : null;
  var age = gap(T, s.start), night = pct(s.night, s.n1), mx = Math.max.apply(null, [0].concat(Object.keys(o.day).map(function (d) { return o.day[d]; })));
  var W = o.why, st;
  if (age < 5 && o.days < 3) { st = "neu"; W.push("수업 시작 " + Math.max(0, age) + "일째라 아직 판단하기 일러요"); }
  else if (o.idle === null || o.idle >= 7) { st = "away"; W.push(o.idle === null ? "최근 4주 동안 앱을 쓴 기록이 없어요" : o.idle + "일째 앱에 들어오지 않았어요"); }
  else if (o.p7 >= 20 && o.q7 < o.p7 * 0.5) { st = "drop"; W.push("푼 문제가 지난주 " + o.p7 + "개 → 이번 주 " + o.q7 + "개로 줄었어요"); }
  else if (o.idle >= 4) { st = "drop"; W.push(o.idle + "일째 앱에 들어오지 않았어요"); }
  else if (s.n1 >= 30 && o.acc < 50) { st = "hard"; W.push("최근 2주 정답률이 " + o.acc + "%예요 (" + s.n1 + "문제)"); }
  else if (s.n1 >= 30 && s.n0 >= 30 && o.acc0 - o.acc >= 15) { st = "hard"; W.push("정답률이 " + o.acc0 + "% → " + o.acc + "%로 떨어졌어요"); }
  else if (s.n1 >= 40 && night >= 40) { st = "tired"; W.push("푼 문제의 " + night + "%가 새벽 1~5시예요"); }
  else if (o.days <= 2) { st = "low"; W.push("2주 중 " + o.days + "일만 들어왔어요"); }
  else if (o.days >= 8 && o.q14 >= 20) { st = "good"; W.push("2주 중 " + o.days + "일 들어와 " + o.q14 + "문제를 풀었어요"); }
  else if (o.q14 < 10) { st = "low"; W.push("2주 중 " + o.days + "일 들어왔지만 푼 문제는 " + o.q14 + "개예요"); }
  else { st = "calm"; W.push("2주 중 " + o.days + "일 들어왔고 뚜렷한 변화는 없어요"); }
  o.ot = (ots || []).slice().sort(function (a, b) { return a.last < b.last ? -1 : 1; });
  var ot = o.ot[o.ot.length - 1];
  if (ot) {
    o.low5 = ot.p[5] && ot.p[5].k < OT_CUT;
    if (st === "calm" && o.low5) { st = "hard"; W.push("OT PART 5가 " + ot.p[5].k + "개라 문제가 어렵게 느껴질 수 있어요"); }
    if (o.low5) o.tags.push("OT 기초 부족");
    if (ot.blank >= 10) o.tags.push("OT에서 " + ot.blank + "문제 못 풂 · 시간 부족 가능");
    if (s.rcn >= 30) o.after = pct(s.rcok, s.rcn);
  }
  o.st = st;
  if (o.q14 >= 40 && mx >= o.q14 * 0.6) o.tags.push("몰아서 푸는 편");
  if (o.review >= 2) o.tags.push("오답 챙겨 보는 편");
  if (o.acc !== null && s.n1 >= 30 && o.acc >= 80) o.tags.push("정답률 높음 · 더 어려운 문제 가능");
  var A = o.ar, t = A.LC + A.RC;
  if (t >= 40 && A.LC / t >= 0.85) o.tags.push("LC만 하고 RC 부족"); if (t >= 40 && A.RC / t >= 0.85) o.tags.push("RC만 하고 LC 부족");
  return o;
}
var TIP = {
  away: "공부 얘기보다 안부를 먼저 물어보세요. 과제는 5분짜리 하나만 주는 게 좋아요.",
  drop: "양을 줄여서 다시 시작하게 해 주세요. 무슨 일이 있었는지 가볍게 물어보세요.",
  hard: "새 문제를 더 주기보다 틀린 유형 하나만 골라 같이 풀어 주세요.",
  tired: "열심히 하는 점을 먼저 칭찬하고, 하루 양을 정해 주세요.",
  low: "부담 없는 양부터 정해 주세요. 하루 5문제처럼 바로 끝낼 수 있는 과제가 좋아요.",
  good: "잘하고 있다고 구체적으로 칭찬해 주세요. 한 단계 어려운 문제를 줘도 좋아요.",
  calm: "지금 흐름을 지키게 해 주세요. 다음 목표를 하나 정해 주면 좋아요.",
  neu: "앱 사용법과 첫 과제를 한 번 안내해 주세요."
};
function msg(o) {
  var n = o.s.name + "님, 메이크토익입니다. ", top = o.top[0] && o.top[0][0];
  return n + ({
    away: "요즘 많이 바쁘시죠? 오늘은 PART 2 다섯 문제만 가볍게 풀어 보세요. 어려운 점 있으면 편하게 말씀해 주세요.",
    drop: "이번 주 많이 바쁘셨나요? 오늘은 딱 10분만 해 보시고, 막히는 부분 있으면 바로 알려 주세요.",
    hard: "문제가 어렵게 느껴질 수 있는데, 지금은 자연스러운 과정이에요. 헷갈리는 유형 하나만 알려 주시면 수업 때 같이 정리해 드릴게요.",
    tired: "정말 열심히 하고 계시네요! 오래 가려면 쉬는 것도 중요해요. 오늘은 일찍 쉬시고 내일 이어서 해요.",
    low: "오늘은 매일 과제에서 5문제만 풀어 보세요. 짧게라도 매일 하는 게 점수에 가장 도움이 돼요!",
    good: "꾸준히 하고 계셔서 정말 좋습니다." + (top ? " 지금처럼 이어 가시면 돼요." : "") + " 이번 주도 화이팅입니다!",
    calm: "잘 따라오고 계세요. 이번 주는 하루 10문제씩만 꾸준히 해 봐요!",
    neu: "학습실 앱은 잘 열리시나요? 첫 화면의 매일 과제부터 시작해 보세요. 안 되는 것 있으면 알려 주세요."
  })[o.st];
}
window.mkInsightJudge = judge;
function otBox(o) {
  if (!o.ot.length) return '<div class="info"><b>OT</b> 기록 없음</div>';
  var ot = o.ot[o.ot.length - 1], P = function (n) { return "P" + n + " " + ot.p[n].k + "/" + ot.p[n].n; };
  return '<div style="border:1.5px solid var(--line);border-radius:10px;padding:9px 12px;margin-top:8px;font-size:14px;line-height:1.6;color:var(--navy)"><b>📝 OT ' + ot.ok + " / " + ot.tot + "</b> · " + [5, 6, 7].filter(function (n) { return ot.p[n]; }).map(P).join(" · ") +
    (o.ot.length > 1 ? "<br>이전 OT " + o.ot.slice(0, -1).map(function (x) { return x.ok + " / " + x.tot; }).join(", ") : "") +
    (ot.top.length ? "<br><b>많이 틀린 유형</b> " + ot.top.slice(0, 3).map(function (t) { return esc0(t) + " " + ot.weak[t] + "개"; }).join(", ") : "") +
    (o.after != null ? "<br><b>OT 이후 RC</b> 정답률 " + pct(ot.ok, ot.tot) + "% → " + o.after + "% (" + o.s.rcn + "문제)" : "<br><b>OT 이후 RC</b> 푼 문제가 " + (o.s.rcn || 0) + "개라 아직 비교하기 일러요") + "</div>";
}
function esc0(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

/* ---------- 파트별 유형 분석: 어떤 유형을 몰라서(약점) · 헷갈려서 · 실수로 틀리나 ----------
   자료: admin_insight_types (지금까지 푼 문제 전체 + OT). 유형 이름: 문항 qtype → rctypes.json → 질문 모양 추정 */
var RT = null, SAME = { "주제/목적": "주제·목적", "추론·암시": "추론", "사실 관계 확인": "사실 확인", "동의어 찾기": "동의어" };
function lcType(p, s) {                                    // study/lcpdf.js lcxType 와 같은 기준
  s = String(s || "").trim();
  if (p === 1) return "사진 묘사";
  if (p === 2) {
    var wh = s.match(/^(Who|Whose|Whom|What|Which|When|Where|Why|How)\b/i);
    if (/\bor\b/i.test(s) && /\?$/.test(s) && !wh) return "선택 의문문";
    if (/^(Would you|Could you|Can you|Will you|Why don't|Let's|How about|Shall|Do you want|Would you like)/i.test(s)) return "제안·요청 의문문";
    if (/^(Don't|Doesn't|Didn't|Isn't|Aren't|Wasn't|Weren't|Haven't|Hasn't|Won't|Can't|Shouldn't|Wouldn't)\b/i.test(s)) return "부정 의문문";
    if (/,\s*(isn't|aren't|don't|doesn't|didn't|won't|haven't|hasn't|can't|wasn't|weren't|right|correct)\b[^,]*\?$/i.test(s)) return "부가 의문문";
    if (wh) { var w = wh[1].toLowerCase(); return ({ whose: "Who", whom: "Who", which: "What" }[w] || w.charAt(0).toUpperCase() + w.slice(1)) + " 의문문"; }
    if (/^(Is|Are|Was|Were|Do|Does|Did|Have|Has|Will|Can|Should|Would|Could|May)\b/i.test(s)) return "일반(Yes/No) 의문문";
    return /\?$/.test(s) ? "기타 의문문" : "평서문";
  }
  if (/mean when|imply when|say(s)?,?\s*["“]|says?\s*["“]/i.test(s)) return "화자 의도";
  if (/graphic/i.test(s)) return "시각 정보";
  if (/(main(ly)?\s+(topic|discuss|about|purpose))|purpose of|What is the (talk|announcement|message|conversation|broadcast|report|speech|meeting|call) (mainly )?about|Why is the (man|woman|speaker) (calling|speaking)|What are the speakers (mainly )?discussing|What is being (advertised|announced)/i.test(s)) return "주제·목적";
  if (/(Who|Where)\b.*(most likely|probably)|Who (is|are) the (speaker|listener|man|woman)|What (is|are) .* (job|occupation|profession)|What (industry|field|kind of business|type of business)|work (for|in|at)\b/i.test(s)) return "화자·장소";
  if (/(do|happen) next|will .* (probably|most likely) do|What will .* do\b|plan(s)? to do/i.test(s)) return "다음 행동";
  if (/\b(ask(ed|s)?|request|suggest|recommend|offer|advise|invite|remind|encourage|instruct)\b/i.test(s)) return "요청·제안";
  if (/problem|concern|worried|issue|complain|wrong|mistake|delay/i.test(s)) return "문제점";
  return "세부 사항";
}
function typeOf(k, it) {
  var p = +it[0], t = it[1];
  if (p <= 4) t = lcType(p, it[2]);
  else { t = t || RT[k]; if (!t) { try { t = window.MKONOTE.guess({ q: it[2], options: it[3] || [] }, null, p); } catch (e) { t = "기타"; } } t = String(t).replace(/^PART \d · /, ""); t = SAME[t] || t; }
  return [p, t];
}
var KD = { weak: ["약점", "#FBE7E5", "#A61B12"], mix: ["헷갈림", "#FFF1D6", "#7A4A00"], slip: ["실수", "#E6EEFF", "#2347A8"], ok: ["잘함", "#E3F4EB", "#14633C"], few: ["기록 적음", "#EEF1F5", "#172844"] };
function kind(o) { if (o.n < 5) return "few"; var a = o.ok / o.n; return a < 0.5 ? "weak" : a < 0.7 ? "mix" : o.ok < o.n ? "slip" : "ok"; }
function ktag(k) { return '<span class="tag" style="background:' + KD[k][1] + ";color:" + KD[k][2] + '">' + KD[k][0] + "</span>"; }
/* rows: [학생, 문항, 맞음, 시도, 고른 답] → { 파트: { n, ok, blank, t: { 유형: {n, ok, w, re, u} } } } */
function typeAgg(rows, items) {
  var P = {};
  rows.forEach(function (r) {
    var it = items[r[1]]; if (!it || !(+it[0])) return;
    var x = it._ || (it._ = typeOf(r[1], it)), p = P[x[0]] = P[x[0]] || { n: 0, ok: 0, blank: 0, t: {} };
    if (r[4] < 0 && !r[2]) { p.blank++; return; }          // 안 고른 문제는 유형 정답률에서 뺌
    var t = p.t[x[1]] = p.t[x[1]] || { t: x[1], n: 0, ok: 0, w: 0, re: 0, u: {} };
    p.n++; t.n++; if (r[2]) { p.ok++; t.ok++; } else { t.w++; t.u[r[0]] = 1; if (r[3] > 1) t.re++; }
  });
  return P;
}
function typeRows(p) { var R = { weak: 0, mix: 1, slip: 2, few: 3, ok: 4 }; return Object.keys(p.t).map(function (k) { var t = p.t[k]; t.k = kind(t); return t; }).filter(function (t) { return t.w; }).sort(function (a, b) { return R[a.k] - R[b.k] || b.w - a.w; }); }
function typeHtml(P, all) {
  var ps = Object.keys(P).sort(); if (!ps.length) return '<div class="note">아직 푼 문제가 없어요.</div>';
  var adv = (window.MKONOTE || {}).adv || {};
  return ps.map(function (n) {
    var p = P[n], L = typeRows(p), top = L.filter(function (t) { return t.k === "weak" || t.k === "mix"; })[0], a = top && (adv["PART " + n + " · " + top.t] || (+n >= 5 && adv[top.t]));
    return '<div class="grp" style="margin-top:14px">PART ' + n + ' <span style="font-weight:700;font-size:14px">정답률 ' + (p.n ? pct(p.ok, p.n) + "% (" + p.ok + "/" + p.n + ")" : "-") + (p.blank ? " · 안 푼 문제 " + p.blank + "개" : "") + "</span></div>" +
      (L.length ? L.slice(0, all ? 8 : 5).map(function (t) { return '<div style="display:flex;gap:8px;align-items:center;border-bottom:1px solid var(--line);padding:7px 0;font-size:14px;color:var(--navy)"><b style="flex:1;min-width:0">' + esc0(t.t) + (t.re ? ' <small style="font-weight:700;color:var(--bad)">다시 풀어도 틀림 ' + t.re + "</small>" : "") + '</b><span style="white-space:nowrap;font-weight:700">' + t.n + "개 중 " + t.w + "개 틀림" + (all ? " · " + Object.keys(t.u).length + "명" : "") + "</span>" + ktag(t.k) + "</div>"; }).join("") : '<div class="note">틀린 문제가 없어요.</div>') +
      (a && a[1] ? '<div style="font-size:14px;line-height:1.55;color:var(--navy);margin-top:6px"><b>' + esc0(top.t) + " 고치기</b> " + esc0(a[1]) + "</div>" : "");
  }).join("");
}
function tyNote() { return '<p class="note" style="margin:0">지금까지 푼 문제와 OT를 모두 합쳤어요. 같은 유형을 5문제 이상 풀었을 때 정답률로 나눠요.<br>' + ktag("weak") + " 50% 미만 · 잘 모르는 유형<br>" + ktag("mix") + " 50~69% · 알 듯 말 듯한 유형<br>" + ktag("slip") + ' 70% 이상 · 알지만 가끔 틀리는 유형</p>'; }
function typeSum(P) {                                      // 카드에 바로 보이는 한 줄: 약점 · 실수
  var w = [], sl = []; Object.keys(P).forEach(function (n) { typeRows(P[n]).forEach(function (t) { (t.k === "weak" ? w : t.k === "slip" ? sl : []).push([n, t]); }); });
  function j(a) { return a.sort(function (x, y) { return y[1].w - x[1].w; }).slice(0, 3).map(function (x) { return "P" + x[0] + " " + esc0(x[1].t); }).join(", "); }
  return (w.length ? "<div class=\"info\"><b>약한 유형</b> " + j(w) + "</div>" : "") + (sl.length ? "<div class=\"info\"><b>실수하는 유형</b> " + j(sl) + "</div>" : "");
}
function tip(o) { var ot = o.ot[o.ot.length - 1], a = ot && ot.top.filter(function (t) { return /^PART 5/.test(t); })[0]; return TIP[o.st] + (o.low5 && a ? " 시작은 OT에서 많이 틀린 '" + a.replace("PART 5 ", "") + "' 유형이 좋아요." : ""); }

window.mkInsight = function (C, days, fil) {
  days = days || 14; fil = fil || "all"; var esc = C.esc;
  C.render(C.head() + '<div class="card">분석하는 중…</div>'); C.bindHead();
  Promise.all([C.rpc("admin_insight", { p_days: days }), C.ot(), C.rpc("admin_insight_types"),
    RT || fetch("/study/rctypes.json").then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; })]).then(function (X) {
    var R = X[0], OT = X[1], TY = X[2] || {}; RT = X[3] || {}; var tyI = TY.items || {}, tyR = TY.rows || [];
    if (!C.on()) return;
    var T = R.today, S = (R.students || []).filter(function (s) { return s.name.replace(/\s/g, "") !== "김정수"; }), by = {}, inS = {};
    S.forEach(function (s) { inS[s.id] = 1; by[s.id] = []; });
    var rows = (R.rows || []).filter(function (x) { return inS[x.s]; }); rows.forEach(function (x) { by[x.s].push(x); });
    var L = S.map(function (s) { return judge(s, by[s.id], T, OT.map(function (t) { return t.all[s.id] ? otOf(t.o, t.secs, t.all[s.id]) : null; }).filter(Boolean)); }).sort(function (a, b) { return ORDER.indexOf(a.st) - ORDER.indexOf(b.st) || a.s.name.localeCompare(b.s.name, "ko"); });
    L.forEach(function (o) { o.ty = typeAgg(tyR.filter(function (r) { return r[0] === o.s.id; }), tyI); });
    var tyA = typeAgg(tyR.filter(function (r) { return inS[r[0]]; }), tyI);
    var cnt = {}; L.forEach(function (o) { cnt[o.st] = (cnt[o.st] || 0) + 1; });

    /* OT 전체: 학생마다 가장 최근 OT 1개 */
    var oL = L.filter(function (o) { return o.ot.length; }).map(function (o) { return o.ot[o.ot.length - 1]; }), oW = {}, oU = {};
    oL.forEach(function (x) { x.top.forEach(function (t) { oW[t] = (oW[t] || 0) + x.weak[t]; oU[t] = (oU[t] || 0) + 1; }); });
    var oT = Object.keys(oW).sort(function (a, b) { return oW[b] - oW[a]; }).slice(0, 8);
    function oAvg(n) { return (sum(oL.map(function (x) { return x.p[n] ? x.p[n].k : 0; })) / oL.length).toFixed(1); }

    /* 많이 쓰는 것: 학생 1명이 하루 쓰면 1회 */
    var G = { q: {}, vid: {}, page: {} }, wd = [0, 0, 0, 0, 0, 0, 0], seen = {};
    rows.forEach(function (x) {
      if (gap(T, x.d) >= days) return;
      var k = x.s + x.d; if (!seen[k]) { seen[k] = 1; wd[new Date(x.d + "T00:00:00Z").getUTCDay()]++; }
      var l = label(x.k, x.r); if (!l || !G[x.k]) return;
      var o = G[x.k][l] = G[x.k][l] || { l: l, u: {}, s: {}, n: 0 }; o.u[k] = 1; o.s[x.s] = 1; o.n += x.n;
    });
    function bars(g, unit) {
      var A = Object.keys(G[g]).map(function (k) { var o = G[g][k]; return { l: o.l, u: Object.keys(o.u).length, s: Object.keys(o.s).length, n: o.n }; }).sort(function (a, b) { return b.u - a.u || b.n - a.n; }).slice(0, 8), m = A[0] ? A[0].u : 1;
      return A.length ? A.map(function (o, i) { return '<div style="margin-top:9px"><div style="display:flex;justify-content:space-between;gap:8px;font-size:14.5px"><b>' + (i + 1) + ". " + esc(o.l) + '</b><span style="white-space:nowrap;font-weight:700">' + o.s + "명 · " + (unit ? o.n + unit : o.u + "회") + '</span></div><div class="bar" style="margin-top:4px"><i style="width:' + Math.round(o.u / m * 100) + '%"></i></div></div>'; }).join("") : '<div class="note">아직 기록이 없어요.</div>';
    }
    function cols(a, labs, hot) { var m = Math.max.apply(null, a.concat([1])); return '<div class="days" style="height:80px">' + a.map(function (v, i) { return '<div class="' + (v ? "" : "z") + '" title="' + esc(labs[i]) + " " + v + '" style="height:' + Math.max(3, Math.round(v / m * 100)) + "%" + (i === hot ? ";background:var(--navy)" : "") + '"></div>'; }).join("") + "</div>"; }
    var hr = []; for (var i = 0; i < 24; i++) hr.push(0);
    S.forEach(function (s) { (s.hours || []).forEach(function (v, i) { hr[i] += v; }); });
    var hTop = hr.indexOf(Math.max.apply(null, hr)), WD = ["일", "월", "화", "수", "목", "금", "토"], wo = [1, 2, 3, 4, 5, 6, 0], wa = wo.map(function (i) { return wd[i]; }), wTop = wa.indexOf(Math.max.apply(null, wa));
    function hn(h) { return h === 0 ? "밤 12시" : h < 6 ? "새벽 " + h + "시" : h < 12 ? "오전 " + h + "시" : h === 12 ? "낮 12시" : "오후 " + (h - 12) + "시"; }
    function badge(k) { var x = ST[k]; return '<span class="tag" style="background:' + x[2] + ";color:" + x[3] + '">' + x[0] + " " + x[1] + "</span>"; }
    var box = "background:var(--bg);border-radius:10px;padding:9px 12px;margin-top:8px;font-size:14px;line-height:1.55;color:var(--navy)";

    C.render(C.head() + `
    <div class="card"><div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center"><b style="font-size:17px">🧠 학습 심리 · 이용 분석</b><span style="flex:1"></span>${[7, 14, 30].map(function (n) { return '<button class="btn ' + (n === days ? "" : "ghost ") + 'sm" data-in-d="' + n + '">' + n + "일</button>"; }).join("")}</div>
      <p class="note" style="margin:8px 0 0">이용 중인 수강생 ${S.length}명. 앱 기록으로 본 <b>학습 신호</b>이며 성격이나 정신 상태 진단이 아니에요. 종이 교재로만 공부하는 학생은 실제보다 낮게 나올 수 있으니 수업 때 모습과 같이 봐 주세요.</p>
      <div class="chips"><button data-in-j="stu">🧠 학생별</button><button data-in-j="ot">📝 OT</button><button data-in-j="ty">🔎 파트별 유형</button><button data-in-j="use">📊 많이 쓰는 것</button></div>
      <details style="margin-top:8px;font-size:14px"><summary style="font-weight:800;cursor:pointer;color:var(--navy)">판단 기준 보기</summary><div style="${box}">🔴 7일 이상 앱에 안 들어옴<br>🟠 이번 주 푼 문제가 지난주의 절반 미만(지난주 20개 이상), 또는 4~6일 안 들어옴<br>🟡 최근 2주 정답률 50% 미만이거나 15%p 이상 하락(30문제 이상), 또는 OT PART 5가 15개 미만인데 다른 신호가 없음<br>🟣 새벽 1~5시에 푼 문제가 40% 이상(40문제 이상)<br>🟤 2주 중 2일 이하로 들어왔거나 푼 문제가 10개 미만<br>🟢 2주 중 8일 이상 들어오고 20문제 이상 풂<br>🔵 위에 해당 없음<br>⚪ 수업 시작 5일 미만<br>학생별 판단은 위에서 고른 기간과 상관없이 최근 2주 기준이에요. OT는 날짜와 상관없이 가장 최근 것을 쓰고, 2주 문제 수와 정답률에는 넣지 않아요.</div></details></div>
    <div class="card" data-in-sec="stu"><p class="sec">학생별 신호 · 먼저 챙길 순서</p>
      <div class="chips"><button class="${fil === "all" ? "on" : ""}" data-in-f="all">전체 ${L.length}</button>${ORDER.filter(function (k) { return cnt[k]; }).map(function (k) { return '<button class="' + (fil === k ? "on" : "") + '" data-in-f="' + k + '">' + ST[k][0] + " " + ST[k][1] + " " + cnt[k] + "</button>"; }).join("")}</div>
      ${L.map(function (o, i) { return '<div class="st" data-in-s="' + o.st + '"' + (fil !== "all" && fil !== o.st ? ' style="display:none"' : "") + '><div class="top"><span class="nm">' + esc(o.s.name) + "</span>" + badge(o.st) + '</div><div class="info" style="font-weight:700">' + esc(o.why.join(" · ")) + '</div><div class="prog"><span>2주 접속 ' + o.days + "일</span><span>출석 도장 " + (o.s.att || 0) + "일</span><span>푼 문제 " + o.q14 + "개</span>" + (o.acc !== null && o.s.n1 >= 10 ? "<span>정답률 " + o.acc + "%</span>" : "") + "</div>" + (o.top.length ? '<div class="info"><b>많이 하는 것</b> ' + o.top.map(function (t) { return esc(t[0]) + " " + t[1] + "일"; }).join(", ") + "</div>" : "") + otBox(o) + typeSum(o.ty) + (o.tags.length ? '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">' + o.tags.map(function (t) { return '<span class="tag full" style="white-space:normal">' + esc(t) + "</span>"; }).join("") + "</div>" : "") + '<div style="' + box + '"><b>이렇게 해 보세요</b><br>' + esc(tip(o)) + '</div><div class="acts"><button class="btn ghost sm" data-in-m="' + i + '">💬 보낼 문구 보기</button><button class="btn navy sm" data-in-t="' + i + '">🔎 파트별 유형 분석</button></div></div>'; }).join("") || '<div class="note">이용 중인 수강생이 없어요.</div>'}</div>
    <div class="card" data-in-sec="ot"><p class="sec">📝 OT 결과 전체</p>${oL.length ? '<div class="stat"><div><b>' + oL.length + "명</b>응시</div><div><b>" + oAvg(5) + "</b>P5 / 30</div><div><b>" + oAvg(6) + "</b>P6 / 16</div><div><b>" + oAvg(7) + '</b>P7 / 54</div></div><p class="note" style="margin:10px 0 0">PART 5 기초 부족(' + OT_CUT + "개 미만) <b>" + L.filter(function (o) { return o.low5; }).length + "명</b> · OT 기록 없음 <b>" + (L.length - oL.length) + '명</b></p><div class="grp">많이 틀린 유형</div>' + oT.map(function (t, i) { return '<div style="margin-top:9px"><div style="display:flex;justify-content:space-between;gap:8px;font-size:14.5px"><b>' + (i + 1) + ". " + esc(t) + '</b><span style="white-space:nowrap;font-weight:700">' + oU[t] + "명 · " + oW[t] + '개</span></div><div class="bar" style="margin-top:4px"><i style="width:' + Math.round(oW[t] / oW[oT[0]] * 100) + '%"></i></div></div>'; }).join("") + '<p class="note" style="margin:10px 0 0">학생마다 가장 최근 OT 1개로 계산했어요. 안 푼 문제는 유형에서 뺐어요.</p>' : '<div class="note">OT를 본 수강생이 없어요.</div>'}</div>
    <div class="card" data-in-sec="ty"><p class="sec">🔎 파트별 · 어떤 유형을 틀리나 (전체)</p>${tyNote()}${typeHtml(tyA, true)}</div>
    <div class="card" data-in-sec="use"><p class="sec">✏️ 많이 푸는 문제 · 최근 ${days}일</p>${bars("q", "문제")}</div>
    <div class="card"><p class="sec">🎬 많이 보는 영상</p>${bars("vid")}</div>
    <div class="card"><p class="sec">📱 많이 여는 메뉴</p>${bars("page")}<p class="note" style="margin:10px 0 0">1회는 학생 한 명이 하루에 한 번 이상 쓴 것이에요.</p></div>
    <div class="card"><p class="sec">⏰ 언제 공부하나</p>${sum(hr) ? "<p class=\"note\" style=\"margin:0\">문제를 가장 많이 푸는 시간은 <b>" + hn(hTop) + "대</b>예요.</p>" + cols(hr, hr.map(function (v, i) { return hn(i); }), hTop) + '<div class="dlab"><span>0시</span><span>6시</span><span>12시</span><span>18시</span><span>23시</span></div>' : '<div class="note">아직 기록이 없어요.</div>'}
      ${sum(wa) ? '<p class="note" style="margin:16px 0 0">가장 많이 들어오는 요일은 <b>' + WD[wo[wTop]] + "요일</b>이에요.</p>" + cols(wa, wo.map(function (i) { return WD[i]; }), wTop) + '<div style="display:flex;gap:3px;margin-top:4px;font-size:12px;font-weight:700;color:var(--navy);text-align:center">' + wo.map(function (i) { return '<span style="flex:1">' + WD[i] + "</span>"; }).join("") + "</div>" : ""}</div>`);
    C.bindHead();
    var app = C.app;
    app.querySelectorAll("[data-in-d]").forEach(function (b) { b.onclick = function () { window.mkInsight(C, +b.dataset.inD, fil); }; });
    app.querySelectorAll("[data-in-f]").forEach(function (b) { b.onclick = function () { fil = b.dataset.inF; app.querySelectorAll("[data-in-f]").forEach(function (x) { x.classList.toggle("on", x === b); }); app.querySelectorAll("[data-in-s]").forEach(function (x) { x.style.display = fil === "all" || x.dataset.inS === fil ? "" : "none"; }); }; });
    app.querySelectorAll("[data-in-j]").forEach(function (b) { b.onclick = function () { app.querySelector('[data-in-sec="' + b.dataset.inJ + '"]').scrollIntoView({ behavior: "smooth", block: "start" }); }; });
    app.querySelectorAll("[data-in-t]").forEach(function (b) { b.onclick = function () {
      var o = L[+b.dataset.inT], m = C.modal("<h2>" + esc(o.s.name) + '님 파트별 유형 분석</h2>' + tyNote() + typeHtml(o.ty) + '<button class="btn ghost" data-x="z" style="width:100%;margin-top:14px">닫기</button>');
      m.querySelector("[data-x=z]").onclick = function () { m.remove(); };
    }; });
    app.querySelectorAll("[data-in-m]").forEach(function (b) { b.onclick = function () {
      var o = L[+b.dataset.inM], m = C.modal("<h2>" + esc(o.s.name) + '님께 보낼 문구</h2><p class="note">고쳐서 복사한 뒤 문자나 카톡에 붙여 넣으세요. 자동으로 보내지 않아요.</p><textarea class="in" rows="5" style="line-height:1.6"></textarea><div style="display:flex;gap:8px;margin-top:12px"><button class="btn" data-x="c">복사</button><button class="btn ghost" data-x="z">닫기</button></div>'), t = m.querySelector("textarea"); t.value = msg(o);
      m.querySelector("[data-x=z]").onclick = function () { m.remove(); };
      m.querySelector("[data-x=c]").onclick = function () { var c = this; function ok() { c.textContent = "복사했어요"; } function old() { t.select(); if (document.execCommand("copy")) ok(); } navigator.clipboard ? navigator.clipboard.writeText(t.value).then(ok, old) : old(); };
    }; });
  }).catch(function (e) { if (!C.on()) return; C.render(C.head() + '<div class="msg err">' + esc(e.message || e) + "</div>"); C.bindHead(); });
};
})();
