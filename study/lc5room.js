/* 🎧 LC 모의고사 1~5회 해설강의 (2026-12-14)
   - 학습실 첫 화면: VOCA 단어 해설강의 바로 아래 'LC 모의고사 해설강의' 폴더
   - 회차(1~5회) → 문제별 해설영상 (PART 2 7~31 · PART 3 32~70 · PART 4 71~100), 영상 끝나면 다음 문제로
   - 영상 lc5/{회}/P{파트}_{번호}.mp4 (R2) · 목록은 lc5-data.js
   - vocaroom.js 다음에 불러와야 한다(그 파일이 넣은 코드를 앵커로 쓴다). */
(function () {
function T(f) { var s = f.toString(); return s.slice(s.indexOf("/*") + 2, s.lastIndexOf("*/")); }
var FN = T(function () {/*// LC 모의고사 해설강의 — study/lc5room.js
function lc5L() { return window.MKST_LC5 || []; }
function lc5Base() { return ((window.MKST_CONFIG || {}).audioBase || "").replace(/\/$/, "") + "/lc5/"; }
function lc5Q(x) { return String(x.q).indexOf("-") < 0 ? (+x.q < 10 ? "0" : "") + x.q : x.q; }
var LC5G2 = { "1_P3_50-52": 1, "2_P3_47-49": 1, "5_P3_50-52": 1, "5_P3_53-55": 1, "5_P4_95-97": 1 }; // 빈 소리 구간을 잘라 낸 영상(2026-12-22) — tb2/
function lc5Src(r, x) { var k = r + "_P" + x.p + "_" + x.q; if (LC5G2[k]) return "https://pub-461f2400791f4f4ea5c7a14ea96c96cf.r2.dev/tb2/lc5_" + k + "_g2.mp4"; return lc5Base() + r + "/P" + x.p + "_" + lc5Q(x) + ".mp4"; }
function lc5Nm(x) { return "PART " + x.p + " · " + x.q + "번"; }
function lc5Min(L) { var s = 0; L.forEach(function (x) { s += x.d || 0; }); return Math.max(1, Math.round(s / 60)) + "분"; }
function lc5Box() {
  var L = lc5L(); if (!L.length) return "";
  var n = 0; L.forEach(function (r) { n += r.l.length; });
  return '<button class="row" data-go="#/lc5" style="padding:24px 20px;background:linear-gradient(125deg,#5B2A86,#8E4FC4);color:#fff;border:0"><span class="pill" style="background:#fff;color:#5B2A86;font-size:15px;padding:6px 14px">LC</span><span class="t"><b style="color:#fff;font-size:20px">🎧 LC 5회 실전문제 + 해설강의</b><small style="color:#fff">' + '45분 실전 모의고사 ' + L.length + '회 · 문제별 해설영상 ' + n + '개 · 정답·해설 전자책</small></span><span style="font-size:22px;color:#fff">›</span></button>';
}
function lc5View(p) {
  stopPlay && stopPlay();
  var L = lc5L(), a = String(p || "").split("/").filter(Boolean);
  var R = a[0] ? L.filter(function (r) { return r.r === +a[0]; })[0] : null;
  if (!R) {
    render(topbar("LC 5회 실전문제 + 해설강의") +
      '<div class="card hero"><span class="kicker">MAKE TOEIC · LC 모의고사</span><h1>🎧 LC 5회 실전문제 + 해설강의</h1><p>45분 실전 모의고사를 먼저 풀고, 틀린 문제부터 해설영상을 보세요. 문제마다 <b>설명 → 정답 → 빠른 반복 청취</b> 순서로 나와요.</p></div>' +
      L.map(function (r) { var E = ((window.MKST_LC5EB || {}).r || {})[r.r]; return '<div class="grp">' + r.r + '회</div><button class="row" data-go="#/lc5/' + r.r + '"><span class="pill" style="background:#5B2A86;color:#fff">🎬</span><span class="t"><b>LC 모의고사 ' + r.r + '회 해설강의</b><small>문제 ' + r.l.length + '개 · 모두 ' + lc5Min(r.l) + '</small></span>›</button>' +
        ((window.MKST_LC7 || {})[r.r] ? (function () { var S = lctS(r.r); return '<button class="row" data-go="#/lct/' + r.r + '" style="border:2px solid #E95721;background:#FFF4EC"><span class="pill" style="background:#E95721;color:#fff">45분</span><span class="t"><b>⏱ LC 실전 모의고사 ' + r.r + '회 풀기</b><small>' + (S ? S.s === "done" ? "점수 " + S.ok + " / 100 · 결과 보기" : "푸는 중 · 남은 시간 " + lctMs(lctTot(r.r) - (S.t || 0)) : "PART 1~4 · 100문항 · 시험처럼 처음부터 끝까지") + '</small></span>›</button>'; })() : "") +
        (E ? '<button class="row" data-go="#/eb/l5/' + E.s + '" style="border:2px solid #5B2A86;background:#F6F0FC"><span class="pill" style="background:#5B2A86;color:#fff">전자책</span><span class="t"><b>📖 LC 모의고사 ' + r.r + '회 전자책</b><small>정답·해설 · 단어 누르면 품사·뜻 · 문장 누르면 원본 음원</small></span>›</button>' +
          '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin:-2px 0 12px">' + ["PART 2", "PART 3", "PART 4"].map(function (t, k) { return '<button class="btn sm ghost" data-go="#/eb/l5/' + E.p[k] + '" style="color:#5B2A86;border-color:#5B2A86">📖 ' + t + '</button>'; }).join("") + '</div>' : ""); }).join(""));
    bindCommon(); window.scrollTo(0, 0); return;
  }
  var i = a[1] ? +a[1] : -1, ls_ = "lc5:" + R.r;
  if (i < 0) { try { i = +(localStorage.getItem(ls_) || 0); } catch (e) { i = 0; } }
  if (!(i >= 0 && i < R.l.length)) i = 0;
  var x = R.l[i], grp = "";
  render(topbar("LC 모의고사 " + R.r + "회 해설강의") +
    '<div style="position:sticky;top:0;z-index:5;border-radius:14px;overflow:hidden;background:#000;margin-bottom:8px"><video id="lc5-v" src="' + esc(lc5Src(R.r, x)) + '" controls playsinline autoplay preload="metadata" style="display:block;width:100%;aspect-ratio:16/9;background:#000"></video></div>' +
    '<div class="card" style="margin-bottom:8px"><b style="font-size:17px;color:#172844">' + R.r + '회 · ' + esc(lc5Nm(x)) + '</b><small style="display:block;color:#33404F;font-weight:600;margin-top:2px">영상이 끝나면 다음 문제로 넘어가요</small>' +
    '<div style="display:flex;gap:8px;margin-top:8px">' + (i > 0 ? '<button class="btn ghost sm" data-go="#/lc5/' + R.r + '/' + (i - 1) + '" style="flex:1">◀ ' + esc(R.l[i - 1].q) + '번</button>' : "") + (i < R.l.length - 1 ? '<button class="btn sm" data-go="#/lc5/' + R.r + '/' + (i + 1) + '" style="flex:1">' + esc(R.l[i + 1].q) + '번 ▶</button>' : "") + '</div>' +
    (function () { var pg = (((window.MKST_LC5EB || {}).qp || {})[R.r] || {})[i]; return pg ? '<button class="btn sm ghost" data-go="#/eb/l5/' + pg + '" style="width:100%;margin-top:8px;color:#5B2A86;border-color:#5B2A86">📖 이 문제 전자책(정답·해설) 쪽 보기</button>' : ""; })() +
    '<div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap">' + L.map(function (r) { return '<button class="btn sm ' + (r.r === R.r ? "" : "ghost") + '" data-go="#/lc5/' + r.r + '" style="flex:1;padding:6px 4px' + (r.r === R.r ? ';background:#5B2A86' : '') + '">' + r.r + '회</button>'; }).join("") + '</div></div>' +
    R.l.map(function (y, j) {
      var g = y.p !== grp ? '<div class="grp">PART ' + y.p + '</div>' : ""; grp = y.p;
      return g + '<button class="row" data-go="#/lc5/' + R.r + '/' + j + '"' + (j === i ? ' style="border-color:#5B2A86;background:#F3ECFA"' : "") + '><span class="pill" style="background:' + (j === i ? "#F26B1D" : "#5B2A86") + ';color:#fff">' + esc(y.q) + '번</span><span class="t"><b>' + esc(lc5Nm(y)) + '</b><small>' + Math.max(1, Math.round((y.d || 0) / 60)) + '분</small></span>' + (j === i ? "♪" : "▶") + "</button>";
    }).join(""));
  try { localStorage.setItem(ls_, String(i)); } catch (e) { }
  bindCommon();
  var v = document.getElementById("lc5-v");
  if (v) v.addEventListener("ended", function () { if (i < R.l.length - 1) go("#/lc5/" + R.r + "/" + (i + 1)); });
  window.scrollTo(0, 0);
}
function viewLectures(id) {
*/});
window.MKST_PATCHES = (window.MKST_PATCHES || []).concat([
["function viewLectures(id) {\n", FN + "\n"],
['  if (h[0] === "voca") return vocView(', '  if (h[0] === "lct") return viewLct(h.slice(1).join("/"));\n  if (h[0] === "lc5") return lc5View(h.slice(1).join("/"));\n  if (h[0] === "voca") return vocView('],
['${vocaBox()}', '${vocaBox()}${lc5Box()}']
]);
})();
