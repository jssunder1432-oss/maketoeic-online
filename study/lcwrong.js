/* LC 오답노트 · 틀린 문제 음원 (2026-12-16)
   - PART 2 연습문제 등 LC 문제 풀기 결과 화면: 📄 오답노트(오답 분석 PDF) + 🎧 틀린 문제만 듣기 / MP3 받기
   - LC 실전 모의고사: 회차 전체 풀기 결과 · 문제별 풀기(다 풀었을 때)에 오답노트 + 틀린 문제 음원
   - 틀린 문제 음원: PART 1 = 정답 문장, PART 2 = 질문 + 정답 문장, PART 3·4 = 대화·담화(세트당 한 번) + 틀린 문제 질문 */
(function () {
function T(f) { var s = f.toString(); return s.slice(s.indexOf("/*") + 2, s.lastIndexOf("*" + "/")); }
var FN = T(function () {/*// LC 오답노트 · 틀린 문제 음원 — study/lcwrong.js
var LCW = {};
function lcwPart(x) { return x.part || (x.sec && x.sec.part) || 0; }
function lcwSegs(list) {
  var out = [], seen = [];
  list.forEach(function (x) {
    var q = x.q || {}, p = lcwPart(x), a;
    if (x.set) {
      if (seen.indexOf(x.set) < 0) { seen.push(x.set); if (x.set.audio) out.push(x.set.audio); }
      a = sAu(q, -1); if (a) out.push(a);
      return;
    }
    if (p === 1) { a = sAu(q, q.answer); out.push(a || q.audio); return; }
    var qa = sAu(q, -1), aa = sAu(q, q.answer);
    if (qa && aa) out.push(qa, aa); else if (q.audio) out.push(q.audio);
  });
  return out.filter(Boolean);
}
function lcwPut(D) { var id = "w" + Math.random().toString(36).slice(2, 8); LCW[id] = D; return id; }
// D = { ser, g, list(전체 문항, x.sec·x.part), ans? }
function lcwBtns(D, note) {
  var ans = D.ans || lcwAns(D.list), wrong = D.list.filter(function (x) { return ans[x.key] !== x.q.answer; }), id = lcwPut(D);
  return (note ? `<button class="btn" data-lcwnote="${id}">📄 오답노트 받기 · 오답 분석 PDF</button>` : "") +
    (wrong.length ? `<div style="border:2px solid #172844;border-radius:14px;padding:12px;background:#F3F6FB"><b style="font-size:16px;color:#172844">🎧 틀린 문제 ${wrong.length}개 · 문제와 정답만 듣기</b><p style="margin:3px 0 8px;font-size:13px;color:#33404F">PART 2는 질문 + 정답, PART 1은 정답 문장, PART 3·4는 대화 + 틀린 문제 질문만 이어서 들려줘요.</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button class="btn navy" data-lcwplay="${id}" style="padding:12px 6px">▶ 바로 듣기</button><button class="btn" data-lcwdl="${id}" style="padding:12px 6px;background:#1E8E5A">⬇ MP3 받기</button></div></div>` : "");
}
function lcwAns(list) { var a = {}; list.forEach(function (x) { var p = S.prog[x.key]; if (p && p[0] >= 0) a[x.key] = p[0]; }); return a; }
function lcwWrong(D) { var ans = D.ans || lcwAns(D.list); return D.list.filter(function (x) { return ans[x.key] !== x.q.answer; }); }
function lcwNum(D) {
  var nos = D.list.map(function (x) { return +x.q.no; }), uniq = nos.every(function (n, i) { return n > 0 && nos.indexOf(n) === i; });
  D.list.forEach(function (x, i) { x.part = lcwPart(x); x.n = uniq ? +x.q.no : i + 1; });
}
function lcwNote(D) { lcwNum(D); var ans = D.ans || lcwAns(D.list); lcxReportView(D, lcxGrade(D, ans), ans, null); }
var LCW_RUN = 0;
function lcwPlay(D, btn) {
  var segs = lcwSegs(lcwWrong(D)); if (!segs.length) { alert("들을 음원이 없어요."); return; }
  if (btn.dataset.on) { LCW_RUN++; stopPlay(); btn.dataset.on = ""; btn.textContent = "▶ 바로 듣기"; return; }
  stopPlay(); var r = ++LCW_RUN, i = 0, run = PL.run; btn.dataset.on = "1";
  (function nx() {
    if (r !== LCW_RUN) return;
    if (i >= segs.length) { btn.dataset.on = ""; btn.textContent = "▶ 바로 듣기"; return; }
    btn.textContent = "■ 멈춤 (" + (i + 1) + " / " + segs.length + ")";
    playOne(segs[i++], null, PL.run).then(function () { setTimeout(nx, 900); });
  })();
}
function lcwDl(D, btn) {
  var segs = lcwSegs(lcwWrong(D)); if (!segs.length) { alert("받을 음원이 없어요."); return; }
  var old = btn.textContent; btn.disabled = true; btn.textContent = "음원 준비 중…";
  var R = 22050, Ctx = window.OfflineAudioContext || window.webkitOfflineAudioContext, parts = [], i = 0;
  function get(src) {
    return fetch(audioUrl(src)).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).catch(function () { return fetch(sbUrl(src)).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }); })
      .then(function (ab) { var c = new Ctx(1, 1, R); return new Promise(function (res, rej) { var p = c.decodeAudioData(ab, res, rej); if (p && p.then) p.then(res, rej); }); });
  }
  function nx() {
    if (i >= segs.length) return Promise.resolve();
    btn.textContent = "음원 모으는 중 " + (i + 1) + " / " + segs.length;
    return get(segs[i++]).then(function (buf) {
      var ch = buf.getChannelData(0), sr = buf.sampleRate, seg = ch;
      if (sr !== R) { var k = sr / R, n = Math.floor(ch.length / k), o = new Float32Array(n); for (var j = 0; j < n; j++) o[j] = ch[Math.floor(j * k)]; seg = o; }
      parts.push(seg, new Float32Array(Math.round(R * 1.2)));
    }).catch(function () { }).then(nx);
  }
  nx().then(function () {
    var tot = parts.reduce(function (s, p) { return s + p.length; }, 0); if (!tot) throw new Error("none");
    var pcm = new Int16Array(tot), o = 0;
    parts.forEach(function (p) { for (var j = 0; j < p.length; j++) { var v = Math.max(-1, Math.min(1, p[j])); pcm[o++] = v < 0 ? v * 32768 : v * 32767; } });
    btn.textContent = "MP3 만드는 중…";
    return new Promise(function (res) {
      if (window.lamejs) return res(window.lamejs);
      var sc = document.createElement("script"); sc.src = "https://cdnjs.cloudflare.com/ajax/libs/lamejs/1.2.1/lame.min.js"; sc.onload = function () { res(window.lamejs || null); }; sc.onerror = function () { res(null); }; document.head.appendChild(sc);
    }).then(function (lame) {
      var blob, ext;
      if (lame) {
        var enc = new lame.Mp3Encoder(1, R, 64), out = [];
        for (var j = 0; j < pcm.length; j += 1152) { var b = enc.encodeBuffer(pcm.subarray(j, j + 1152)); if (b.length) out.push(new Uint8Array(b)); }
        var e = enc.flush(); if (e.length) out.push(new Uint8Array(e));
        blob = new Blob(out, { type: "audio/mpeg" }); ext = "mp3";
      } else {
        var bf = new ArrayBuffer(44 + pcm.length * 2), v = new DataView(bf);
        function w(o2, t) { for (var q = 0; q < t.length; q++) v.setUint8(o2 + q, t.charCodeAt(q)); }
        w(0, "RIFF"); v.setUint32(4, 36 + pcm.length * 2, true); w(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, R, true); v.setUint32(28, R * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, "data"); v.setUint32(40, pcm.length * 2, true);
        new Int16Array(bf, 44).set(pcm); blob = new Blob([bf], { type: "audio/wav" }); ext = "wav";
      }
      var a = document.createElement("a"); a.href = URL.createObjectURL(blob);
      a.download = "메이크토익_" + String(D.g || "LC").replace(/[^0-9A-Za-z가-힣._ -]/g, "").replace(/\s+/g, "_") + "_틀린문제_음원" + ((S.profile || {}).name ? "_" + S.profile.name : "") + "." + ext;
      document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
      btn.textContent = "✔ 받았어요"; setTimeout(function () { btn.textContent = old; btn.disabled = false; }, 3000);
    });
  }).catch(function () { alert("음원을 받지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요."); btn.textContent = old; btn.disabled = false; });
}
document.addEventListener("click", function (e) {
  var b = e.target.closest && e.target.closest("[data-lcwnote],[data-lcwplay],[data-lcwdl]"); if (!b || b.disabled) return;
  var D = LCW[b.dataset.lcwnote || b.dataset.lcwplay || b.dataset.lcwdl]; if (!D) return;
  e.preventDefault(); e.stopPropagation();
  if (b.dataset.lcwnote) lcwNote(D); else if (b.dataset.lcwplay) lcwPlay(D, b); else lcwDl(D, b);
}, true);
// PART 2 연습문제 등 LC 문제 풀기 결과 화면
function lcwResult() {
  if (!Q.sec || Q.sec.area !== "LC") return "";
  var list = [].concat.apply([], Q.pages || []).filter(function (x) { return S.prog[x.key]; });
  if (!list.length) return "";
  list.forEach(function (x) { x.sec = x.sec || Q.sec; });
  return lcwBtns({ ser: curSer(), g: Q.title || Q.sec.title, secs: [Q.sec], list: list }, true);
}
// 문제별 풀기: 다 풀었을 때만
function lcwFullQ(ser, g, secs, all) {
  var left = all.filter(function (x) { return !S.prog[x.key]; }).length;
  if (left) return `<div class="card" style="margin-top:12px;font-size:14px;text-align:center">📄 오답노트 · 🎧 틀린 문제 음원은 <b>${all.length}문제를 다 풀면</b> 열려요 · 남은 문제 ${left}개</div>`;
  return `<div style="display:grid;gap:8px;margin-top:12px">` + lcwBtns({ ser: ser, g: g, secs: secs, list: all.slice() }, true) + `</div>`;
}
function result() {
*/});
window.MKST_PATCHES = (window.MKST_PATCHES || []).concat([
 ["function result() {\n", FN + "\n"],
 ["<div style=\"display:grid;gap:8px\">${lectureButton(Q.sec, true)}<button class=\"btn\" data-go=\"#/wrong\">오답노트 보기</button>",
  "<div style=\"display:grid;gap:8px\">${lectureButton(Q.sec, true)}${lcwResult()}<button class=\"btn\" data-go=\"#/wrong\">오답노트 보기</button>"],
 ["<div id=\"on-ex\"></div><div style=\"display:grid;gap:8px\">${lectureButton(sec, true)}<button class=\"btn ghost\" id=\"ex-retry\">처음부터 다시 풀기</button></div>",
  "<div id=\"on-ex\"></div><div style=\"display:grid;gap:8px\">${lectureButton(sec, true)}${sec.area === \"LC\" ? lcwBtns({ ser: curSer(), g: sec.title, secs: [sec], list: list.map(function (x) { x.sec = sec; return x; }) }, true) : \"\"}<button class=\"btn ghost\" id=\"ex-retry\">처음부터 다시 풀기</button></div>"],
 ["<button class=\"btn\" id=\"fr-lcx\">📄 오답 분석 리포트 · PDF 저장</button>",
  "<button class=\"btn\" id=\"fr-lcx\">📄 오답노트 받기 · 오답 분석 PDF</button>${lcwBtns({ ser: F.ser, g: F.g, secs: F.secs, list: F.list.slice() }, false)}"],
 ["}).join(\"\") + `<p style=\"color:#5B6573;font-size:13px;margin-top:12px\">초록 = 맞힘 · 빨강 = 틀림 · 흰색 = 아직 안 품</p>`);",
  "}).join(\"\") + `<p style=\"color:#5B6573;font-size:13px;margin-top:12px\">초록 = 맞힘 · 빨강 = 틀림 · 흰색 = 아직 안 품</p>` + lcwFullQ(ser, g, secs, all));"]
]);
})();
