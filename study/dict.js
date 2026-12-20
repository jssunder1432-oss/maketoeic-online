/* ✍️ LC 딕테이션관 (2026-12-17)
   - LC 학습실 첫 화면 '🎧 LC 문제 · 해설강의' 박스 맨 아래에 '✍️ 딕테이션관' 버튼 → #/dict
   - 자료: ① 교재 PART 2 예문(질문 + 정답) · 교재 PART 3·4 정답 근거 문장 (dict-data.js, 시즌별)
           ② LC 실전 모의고사 PART 2(질문 + 정답) · PART 3·4(정답 근거 문장) — 학습실에 있는 모의고사 데이터에서 바로 만듦
   - 화면: 지문이 보이고 '이 말이 나오면 정답' 표현 자리가 빈칸 → 원음을 듣고 타자로 받아쓰기 → 채점(맞은 칸 초록 · 틀린 칸 빨강 + 정답)
   - 모드: 핵심 표현만 빈칸 / 문장 전체 받아쓰기
   - 🎤 따라 읽기: 원음 한 번 듣고 → 3번 녹음(자동으로 끝남) → 내 녹음 3개와 원음을 비교해서 듣기
   - 진도(맞힌 문제)는 이 기기에 저장 */
(function () {
function T(f) { var s = f.toString(); return s.slice(s.indexOf("/*") + 2, s.lastIndexOf("*" + "/")); }
var FN = T(function () {/*// LC 딕테이션관 — study/dict.js
var DC = { au: null, run: 0, rec: null, stream: null, cache: {} };
var DC_FN = ["a","an","the","to","of","in","on","at","for","with","by","from","and","or","but","is","are","was","were","be","been","am","do","does","did","have","has","had","i","you","he","she","it","we","they","me","him","her","us","them","my","your","his","its","our","their","this","that","these","those","will","would","can","could","should","shall","may","might","must","not","no","yes","there","here","so","just","very","oh","well","sure","ok","okay","actually","um","uh","if","as","about","up","out","into","than","then","what","when","where","who","why","how","which","all","some","any","one","i'm","i'll","i'd","i've","it's","that's","there's","you're","we're","they're","let's"];
var DC_WH = ["who","who's","whose","whom","where","where's","when","when's","why","how","how's","what","what's","which"];
var DC_AUX = ["is","are","was","were","do","does","did","can","could","will","would","should","shall","has","have","had","may","might","must","isn't","aren't","wasn't","weren't","don't","doesn't","didn't","can't","couldn't","won't","wouldn't","shouldn't","hasn't","haven't","hadn't"];
var DC_NUM = { "0": "zero", "1": "one", "2": "two", "3": "three", "4": "four", "5": "five", "6": "six", "7": "seven", "8": "eight", "9": "nine", "10": "ten", "11": "eleven", "12": "twelve", "13": "thirteen", "14": "fourteen", "15": "fifteen", "16": "sixteen", "17": "seventeen", "18": "eighteen", "19": "nineteen", "20": "twenty", "30": "thirty", "40": "forty", "50": "fifty", "60": "sixty", "100": "hundred", "1st": "first", "2nd": "second", "3rd": "third" };
function dcW(t) { return String(t || "").toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9'%$]/g, ""); }
function dcToks(s) { return String(s || "").split(/\s+/).filter(Boolean); }
function dcNorm(s) {
  return dcToks(String(s || "").replace(/[—–-]/g, " ")).map(function (t) { var w = dcW(t).replace(/^'+|'+$/g, ""); return DC_NUM[w] || w; }).filter(Boolean).join(" ");
}
function dcIsFn(w) { return DC_FN.indexOf(dcW(w)) >= 0; }
// 문장 안에서 표현(구)의 토큰 위치 [시작, 끝] 찾기 (대소문자·문장부호 무시)
function dcFind(text, frag) {
  var T = dcToks(text).map(dcW), F = dcToks(String(frag || "").replace(/[—–]/g, " ")).map(dcW).filter(Boolean);
  if (!F.length) return null;
  for (var i = 0; i + F.length <= T.length; i++) { var ok = true; for (var j = 0; j < F.length; j++) if (T[i + j] !== F[j]) { ok = false; break; } if (ok) return [i, i + F.length - 1]; }
  return null;
}
// 질문 빈칸: 의문사(+조동사) / 조동사 의문문 첫 두 단어 / 평서문은 빈칸 없음
function dcQBlank(text) {
  var T = dcToks(text), w0 = dcW(T[0]), w1 = dcW(T[1]);
  if (!T.length) return [];
  if (DC_WH.indexOf(w0) >= 0) {
    if (/'s$/.test(w0)) return [[0, 0]];
    if (T.length > 2 && (DC_AUX.indexOf(w1) >= 0 || ["many", "much", "long", "often", "far", "soon", "about", "time", "kind", "type"].indexOf(w1) >= 0)) return [[0, 1]];
    return [[0, 0]];
  }
  if (DC_AUX.indexOf(w0) >= 0 && T.length > 2) return [[0, 1]];
  if (w0 === "why" || w0 === "would" || w0 === "could") return [[0, 1]];
  return [];
}
// 정답 빈칸(자동): 앞의 맞장구(Yes, Actually, Well…)를 빼고 첫 내용어부터 최대 4단어
function dcABlank(text) {
  var T = dcToks(text), lead = ["yes", "no", "sure", "actually", "well", "oh", "ok", "okay", "sorry", "thanks", "thank", "certainly", "of", "course", "absolutely", "unfortunately", "probably", "maybe", "right", "great", "fine"], i = 0;
  while (i < T.length - 1 && (lead.indexOf(dcW(T[i])) >= 0 || /,$/.test(T[i]) && T.length > 3 && i < 2)) i++;
  var s = -1;
  for (var k = i; k < T.length; k++) if (!dcIsFn(T[k])) { s = k; break; }
  if (s < 0) return T.length ? [[i, Math.min(T.length - 1, i + 3)]] : [];
  if (s > i && s - i <= 2 && T.length - i <= 5) s = i;   // 짧은 답이면 처음부터 통째로
  var e = s; while (e + 1 < T.length && e - s < 3) e++;
  while (e > s && dcIsFn(T[e])) e--;
  return [[s, e]];
}
// 해설 문장에서 따옴표로 묶은 영어 표현 / 영어 덩어리 뽑기
function dcFrags(t) {
  var out = [], s = String(t || "");
  s.replace(/['‘"“]([A-Za-z0-9][^'’"”]{1,80}?)['’"”](?=[^A-Za-z]|$)/g, function (m, a) { out.push(a); return m; });
  s.replace(/[A-Za-z0-9$][A-Za-z0-9$',.%’\- ]{6,}/g, function (m) { if (dcToks(m).length >= 2) out.push(m.replace(/[ ,.]+$/, "")); return m; });
  return out;
}
function dcPickFrag(text, frags) {
  var best = null;
  frags.forEach(function (f) { f = f.replace(/^\(?[A-D]\)\s{0,4}/, ""); var r = dcFind(text, f); if (r && (!best || r[1] - r[0] > best[1] - best[0])) best = r; });
  return best;
}
function dcStem(w) { return dcW(w).replace(/'s$/, "").replace(/(ing|ed|es|s|ly)$/, ""); }
// 모의고사 PART 3·4: 정답 근거 문장 찾기 (해설의 영어 표현 → 없으면 정답 선택지와 겹치는 단어)
function dcEvidence(set, q) {
  var lines = (set.script || []).filter(function (l) { return l && l.en; }), ans = (q.options || [])[q.answer] || "";
  var frags = dcFrags(q.explain);
  for (var i = 0; i < lines.length; i++) { var r = dcPickFrag(lines[i].en, frags); if (r && r[1] - r[0] >= 1) return { li: i, bl: [dcCap(lines[i].en, r)] }; }
  var A = dcToks(ans).filter(function (w) { return !dcIsFn(w) && dcW(w).length > 2; }).map(dcStem), bi = -1, bs = 0, bh = [];
  lines.forEach(function (l, i) {
    var hit = [];
    dcToks(l.en).forEach(function (w, k) { if (!dcIsFn(w) && A.indexOf(dcStem(w)) >= 0) hit.push(k); });
    if (hit.length > bs) { bs = hit.length; bi = i; bh = hit; }
  });
  if (bi < 0) return null;
  var spans = []; bh.forEach(function (k) { var l = spans[spans.length - 1]; if (l && k - l[1] <= 2) l[1] = k; else spans.push([k, k]); });
  return { li: bi, bl: spans.slice(0, 3) };
}
function dcCap(text, r) { // 너무 긴 근거는 앞의 내용어부터 6단어
  if (r[1] - r[0] <= 7) return r;
  var T = dcToks(text), s = r[0]; while (s < r[1] && dcIsFn(T[s])) s++;
  return [s, Math.min(r[1], s + 5)];
}
function dcSer() { return curSer(); }
// ---------- 자료 모으기 ----------
function dcTbGroups(ser, part) {
  var D = ((window.MKST_DICT || {})[ser] || {})[part === 2 ? "p2" : "p34"] || [], G = [], idx = {};
  D.forEach(function (x, i) { var g = x.g || "기타"; if (!(g in idx)) { idx[g] = G.length; G.push({ t: g, l: [] }); } G[idx[g]].l.push(dcTbItem(x, part, ser + ":" + (part === 2 ? "p2" : "p34") + ":" + (x.id || i))); });
  return G;
}
// 정답 포인트 분석 (2026-12-19): 해설 Key point(예: "pick up Pablo → pick him up (Who → A driver)")의 영어 표현을
// 질문·정답 문장에서 찾아 그 자리를 빈칸으로 — 질문은 의문사 + 포인트 표현, 정답은 포인트 표현(여러 칸 가능)
function dcKeyFrags(key) {
  var out = [];
  String(key || "").replace(/[A-Za-z0-9$][A-Za-z0-9$'’.\-]{0,}(?:\s+[A-Za-z0-9$'’.\-]+){0,}/g, function (m) {
    m = m.replace(/[.\s]+$/, ""); if (m && !/^(VP|[A-D])$/.test(m)) out.push(m); return m;
  });
  return out;
}
function dcKeyBlanks(text, key, base) {
  var T = dcToks(text), R = (base || []).slice();
  function hit(r) { return R.some(function (o) { return !(r[1] < o[0] || r[0] > o[1]); }); }
  dcKeyFrags(key).sort(function (a, b) { return dcToks(b).length - dcToks(a).length; }).forEach(function (f) {
    var r = dcFind(text, f); if (!r) return;
    if (dcToks(f).every(dcIsFn)) return;   // for·to 같은 기능어만 있는 표현은 빈칸으로 안 만듦
    var a = r[0], b = r[1]; while (a < b && dcIsFn(T[a]) && b - a >= 2) a++;   // 앞 기능어 정리(짧은 표현은 그대로)
    r = dcCap(text, [a, b]); if (!hit(r)) R.push(r);
  });
  R.sort(function (a, b) { return a[0] - b[0]; });
  R = R.reduce(function (o, r) { var l = o[o.length - 1]; if (l && r[0] <= l[1] + 1) l[1] = Math.max(l[1], r[1]); else o.push(r.slice()); return o; }, []);   // 붙은 칸은 한 칸으로
  // 문장이 거의 다 빈칸이 되지 않게: 빈칸 단어가 70%를 넘으면 뒤쪽 칸부터 뺌(첫 칸은 남김)
  function cnt() { return R.reduce(function (n, r) { return n + r[1] - r[0] + 1; }, 0); }
  while (R.length > 1 && T.length > 3 && cnt() / T.length > 0.7) R.pop();
  return R;
}
function dcTbItem(x, part, id) {
  if (part === 2) {
    var qb = dcKeyBlanks(x.q, x.key, dcQBlank(x.q)), ab0 = x.kb ? [x.kb] : [], ab = dcKeyBlanks(x.a, x.key, ab0);
    if (!ab.length) ab = dcABlank(x.a);
    return { id: "tb" + id, part: 2, lab: x.lab, lines: [{ spk: "Q", t: x.q, k: x.qk, au: x.qa, bl: qb }, { spk: "A", t: x.a, k: x.ak, au: x.aa, bl: ab }], note: x.key };
  }
  var qp = String(x.qt || "").split(" → ");
  var b34 = dcKeyBlanks(x.t, x.note, x.kb ? [x.kb] : []); if (!b34.length) b34 = dcABlank(x.t);
  return { id: "tb" + id, part: 34, lab: x.lab, ask: qp[0], ans: qp.slice(1).join(" → "), lines: [{ spk: x.spk || "", t: x.t, k: x.k, au: x.au, bl: b34 }], note: x.note, ctx: x.ctx };
}
function dcMockGroups(ser, part) {
  var gs = typeof fullGroups === "function" ? fullGroups(ser) : [];
  return gs.map(function (g) { return { t: g.replace(/^LC 실전 모의고사\s{0,4}/, "").trim() || g, g: g, l: null }; });
}
// 모의고사 1~30회 모두: 통음원에서 그 문장 구간 [주소, 시작초, 끝초]을 잘라 들려줌 (lcseg-data.js, 2026-12-19)
function dcSeg(audio, idx) {
  var seg = (window.MKST_LCSEG || {})[String(audio || "").replace("__AUDIO_BASE__/", "").replace(/\.mp3$/, "")], r = seg && seg[idx];
  return r ? [audio, r[0], r[1]] : null;
}
function dcMockLoad(ser, gname, part) {
  var ck = ser + "|" + gname + "|" + part;
  if (DC.cache[ck]) return Promise.resolve(DC.cache[ck]);
  var secs = fullSecs(ser, gname);
  return Promise.all(secs.map(function (m) { return load("sec:" + m.id).catch(function () { return null; }); })).then(function (full) {
    var out = [], sets = [];
    full.forEach(function (sec) {
      if (!sec) return;
      itemsOf(sec).forEach(function (x) {
        var q = x.q || {};
        if (part === 2 && !x.set) {
          var sc = q.script || [], ql = null, al = null, want = "(" + L[q.answer] + ")";
          sc.forEach(function (l) { if (l && l.spk === "Q") ql = l; if (l && l.spk === want) al = l; });
          if (!ql || !al || !ql.en || !al.en) return;
          var frags = dcFrags(q.explain), kb = dcPickFrag(al.en, frags);
          var qa = ql.audio || (typeof sAu === "function" ? sAu(q, -1) : ""), aa = al.audio || (typeof sAu === "function" ? sAu(q, q.answer) : "");
          var qau = dcSeg(q.audio, sc.indexOf(ql)) || (qa ? [qa] : null), aau = dcSeg(q.audio, sc.indexOf(al)) || (aa ? [aa] : null);   // 1~30회 모두 통음원 구간 우선
          out.push({ id: "mk" + x.key, part: 2, lab: (q.no ? q.no + "번" : ""), lines: [{ spk: "Q", t: ql.en, k: ql.ko, au: qau, bl: dcQBlank(ql.en) }, { spk: "A", t: al.en.replace(/^\([A-D]\)\s{0,4}/, ""), k: al.ko, au: aau, bl: kb ? [dcCap(al.en, kb)] : dcABlank(al.en.replace(/^\([A-D]\)\s{0,4}/, "")) }] });
        } else if (part === 34 && x.set && q.options && q.options.length === 4) {
          var ev = dcEvidence(x.set, q); if (!ev) return;
          var G = sets.filter(function (z) { return z.set === x.set; })[0];
          if (!G) { G = { set: x.set, key: x.key, qs: [] }; sets.push(G); }
          G.qs.push({ q: q, ev: ev });
        }
      });
    });
    sets.forEach(function (G) {
      var st = G.set, lines = (st.script || []).filter(function (l) { return l && l.en; }), by = {};
      G.qs.forEach(function (o) { (by[o.ev.li] = by[o.ev.li] || []).push.apply(by[o.ev.li], o.ev.bl); });
      var cis = Object.keys(by).map(Number).sort(function (a, b) { return a - b; }), map = {};
      var evl = cis.map(function (ci, j) {
        map[ci] = j; var sp = by[ci].slice().sort(function (a, b) { return a[0] - b[0]; }), m = [];
        sp.forEach(function (r) { var l = m[m.length - 1]; if (l && r[0] <= l[1] + 1) l[1] = Math.max(l[1], r[1]); else m.push([r[0], r[1]]); });
        var ln = lines[ci];
        return { spk: ln.spk || "", t: ln.en, k: ln.ko, au: dcSeg(st.audio, st.script.indexOf(ln)) || (ln.audio ? [ln.audio] : null), bl: m };
      });
      var ns = G.qs.map(function (o) { return o.q.no; }).filter(function (n) { return n != null; });
      out.push({ id: "mk" + G.key + "set", part: 34, lab: ns.length ? (ns[0] + (ns.length > 1 ? "~" + ns[ns.length - 1] : "") + "번") : "",
        asks: G.qs.map(function (o) { return { n: o.q.no, q: o.q.q, ans: "(" + L[o.q.answer] + ") " + (o.q.options[o.q.answer] || "") }; }),
        lines: evl, cmap: map,
        ctx: lines.map(function (l) { return { spk: l.spk || "", t: l.en, au: dcSeg(st.audio, st.script.indexOf(l)) || (l.audio ? [l.audio] : null) }; }) });
    });
    out.sort(function (a, b) { return (parseInt(a.lab) || 0) - (parseInt(b.lab) || 0); });
    DC.cache[ck] = out; return out;
  });
}
// ---------- 오디오 (구간 재생 지원: [주소, 시작, 끝]) ----------
function dcAuUrl(a) { var u = a && a[0]; if (!u) return ""; return /^__AUDIO_BASE__/.test(u) ? audioUrl(u) : u; }
function dcPlay(a, rate) {
  return new Promise(function (res) {
    var u = dcAuUrl(a); if (!u) return res(0);
    if (!DC.au) DC.au = new Audio();
    var au = DC.au, r = ++DC.run, st = +a[1] || 0, en = +a[2] || 0, t0 = Date.now(), done = false;
    function fin() { if (done) return; done = true; au.ontimeupdate = au.onended = au.onerror = null; res((Date.now() - t0) / 1000); }
    au.pause(); au.ontimeupdate = function () { if (r !== DC.run) return fin(); if (en && au.currentTime >= en) { au.pause(); fin(); } };
    au.onended = au.onerror = fin;
    au.playbackRate = rate || 1;
    function go() { try { au.currentTime = st; } catch (e) { } au.playbackRate = rate || 1; var p = au.play(); if (p && p.catch) p.catch(fin); }
    if (au.dataset.src !== u) { au.dataset.src = u; au.src = u; au.preload = "auto"; if (st) { au.onloadedmetadata = function () { au.onloadedmetadata = null; go(); }; au.load(); } else go(); }
    else go();
    DC.stopCur = fin;
  });
}
function dcStop() { DC.run++; DC.seq = (DC.seq || 0) + 1; DC.shSeq = (DC.shSeq || 0) + 1; if (DC.au) DC.au.pause(); if (DC.stopCur) DC.stopCur(); dcRecStop(true); }
function dcRelease() { dcStop(); if (DC.stream) { try { DC.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) { } DC.stream = null; } }
window.addEventListener("hashchange", function () { if (!/^#\/?dict/.test(location.hash)) dcRelease(); });
function dcPlayLines(lines, rate) {
  var r = DC.seq = (DC.seq || 0) + 1, i = 0;
  return new Promise(function (res) { (function nx() { if (DC.seq !== r || i >= lines.length) return res(); var l = lines[i++]; if (!l.au) return nx(); dcPlay(l.au, rate).then(function () { setTimeout(nx, 350); }); })(); });
}
// ---------- 따라 읽기 녹음 ----------
function dcMime() { var c = ["audio/webm;codecs=opus", "audio/mp4", "audio/webm", "audio/ogg"]; for (var i = 0; i < c.length; i++) if (window.MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(c[i])) return c[i]; return ""; }
function dcMic() {
  if (DC.stream && DC.stream.active) return Promise.resolve(DC.stream);
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) return Promise.reject(new Error("nomic"));
  return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }).then(function (s) { DC.stream = s; return s; });
}
function dcRecOnce(sec) {
  return new Promise(function (res) {
    var mt = dcMime(), rec = mt ? new MediaRecorder(DC.stream, { mimeType: mt }) : new MediaRecorder(DC.stream), ch = [];
    DC.rec = rec; rec.ondataavailable = function (e) { if (e.data && e.data.size) ch.push(e.data); };
    rec.onstop = function () { DC.rec = null; clearTimeout(DC.recT); res(ch.length ? URL.createObjectURL(new Blob(ch, { type: rec.mimeType || mt || "audio/webm" })) : ""); };
    rec.start(); DC.recT = setTimeout(function () { if (rec.state !== "inactive") rec.stop(); }, sec * 1000);
  });
}
function dcRecStop(all) { if (DC.rec && DC.rec.state !== "inactive") { if (all) DC.recAbort = true; DC.rec.stop(); } }
function dcBeep() { try { var C = window.AudioContext || window.webkitAudioContext; if (!C) return; DC.ac = DC.ac || new C(); var o = DC.ac.createOscillator(), g = DC.ac.createGain(); o.frequency.value = 880; g.gain.value = 0.12; o.connect(g); g.connect(DC.ac.destination); o.start(); o.stop(DC.ac.currentTime + 0.15); } catch (e) { } }
function dcShadow(it, box) {
  var lines = it.lines.filter(function (l) { return l.au; }); if (!lines.length) { alert("이 문제는 음원이 없어요."); return; }
  dcStop(); DC.recAbort = false;
  var st = box.querySelector(".dc-shst"), list = box.querySelector(".dc-shl"), btn = box.querySelector("[data-dcsh]"), urls = [], seq = DC.shSeq;
  function say(h) { st.innerHTML = h; }
  btn.disabled = true; list.innerHTML = ""; DC.shOn = true; DCT.act = Date.now();
  dcMic().then(function () {
    say("🎧 <b>원음 듣기</b> · 잘 듣고 따라 할 준비!");
    var t0 = Date.now();
    return dcPlayLines(lines, 1).then(function () { return (Date.now() - t0) / 1000; });
  }).then(function (dur) {
    var sec = Math.min(30, Math.max(3, dur * 1.4 + 1.2)), n = 0;
    return new Promise(function (res) {
      (function nx() {
        if (DC.shSeq !== seq || DC.recAbort) return res();
        if (n >= 3) return res();
        n++; dcBeep();
        say('<span class="dc-rdot"></span><b>따라 하기 ' + n + ' / 3</b> · 지금 말하세요 <button class="dc-mini" data-dcrs>■ 끝</button><div class="dc-bar"><i style="animation-duration:' + sec + 's"></i></div>');
        var b = st.querySelector("[data-dcrs]"); if (b) b.onclick = function () { dcRecStop(false); };
        dcRecOnce(sec).then(function (u) { if (u) { DCT.ns++; urls.push(u); dcShList(list, urls, lines); } setTimeout(nx, 700); });
      })();
    });
  }).then(function () {
    DC.shOn = false; DCT.act = Date.now();
    btn.disabled = false;
    if (DC.shSeq === seq) say(urls.length ? "✅ 따라 읽기 끝! 아래에서 <b>원음</b>과 <b>내 녹음</b>을 번갈아 들어 보세요." : "녹음이 되지 않았어요. 다시 해 볼까요?");
  }).catch(function (e) {
    DC.shOn = false;
    btn.disabled = false;
    say(e && e.message === "nomic" ? "이 브라우저는 녹음을 지원하지 않아요. 크롬(아이폰은 사파리) 최신 버전에서 해 주세요." : "🎤 마이크 사용을 허용해 주세요. (주소창 옆 자물쇠 → 마이크 허용)");
  });
}
function dcShList(list, urls, lines) {
  list.innerHTML = '<button class="dc-mini o" data-dcorg>▶ 원음</button>' + urls.map(function (u, i) { return '<button class="dc-mini" data-dcmy="' + i + '">▶ 내 녹음 ' + (i + 1) + "</button>"; }).join("");
  list.querySelector("[data-dcorg]").onclick = function () { dcStop(); dcPlayLines(lines, 1); };
  list.querySelectorAll("[data-dcmy]").forEach(function (b) { b.onclick = function () { dcStop(); if (!DC.au) DC.au = new Audio(); DC.au.dataset.src = ""; DC.au.src = urls[+b.dataset.dcmy]; DC.au.playbackRate = 1; DC.au.play().catch(function () { }); }; });
}
// ---------- 화면 ----------
function dcCss() {
  if (document.getElementById("dc-css")) return;
  var s = document.createElement("style"); s.id = "dc-css";
  s.textContent = [
    ".mkst .dc-psg{padding:12px 12px 4px;margin:0 0 10px}.mkst .dc-pt{font-weight:800;font-size:13px;color:#5B6573;margin:0 0 8px}",
    ".mkst .dc-pl{font-size:15px;line-height:1.7;color:#33404F;padding:5px 4px;border-radius:8px;cursor:pointer}.mkst .dc-pl:active{background:#F3F5F9}",
    ".mkst .dc-evl .dc-ln{border:2px solid #E95721;background:#FFF8F2;margin:6px 0}",
    ".mkst .dc-tabs{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 12px}",
    ".mkst .dc-tab{border:1.5px solid #E7EAF0;background:#fff;border-radius:14px;padding:11px 8px;font-weight:800;font-size:14.5px;text-align:center}",
    ".mkst .dc-tab.on{background:#172844;border-color:#172844;color:#fff}",
    ".mkst .dc-mode{display:flex;gap:6px;margin:0 0 12px}.mkst .dc-mode button{flex:1;border:1.5px solid #E7EAF0;background:#fff;border-radius:999px;padding:8px 6px;font-weight:800;font-size:13.5px}.mkst .dc-mode button.on{border-color:#FF581F;background:#FFF3EC;color:#E95721}",
    ".mkst .dc-ln{background:#fff;border:1px solid #E7EAF0;border-radius:14px;padding:12px 14px;margin:0 0 10px;font-size:17px;line-height:2.1;color:#172844}",
    ".mkst .dc-ln .spk{display:inline-block;min-width:30px;font-size:12px;font-weight:900;color:#fff;background:#172844;border-radius:7px;padding:1px 7px;margin-right:6px;line-height:1.6;vertical-align:2px}",
    ".mkst .dc-ln .spk.a{background:#E95721}",
    ".mkst .dc-in{font:inherit;font-size:16.5px;font-weight:700;color:#E95721;border:0;border-bottom:2.5px solid #FF581F;background:#FFF6F0;border-radius:6px 6px 0 0;padding:0 6px;margin:0 2px;min-width:60px;outline:none;text-align:center}",
    ".mkst .dc-in:focus{background:#FFE8DA}",
    ".mkst .dc-in.ok{color:#1E8E5A;border-color:#1E8E5A;background:#EAF6EF}.mkst .dc-in.no{color:#D2453B;border-color:#D2453B;background:#FBECEA}",
    ".mkst .dc-fix{display:inline-block;font-size:13.5px;font-weight:800;color:#1E8E5A;margin:0 4px 0 1px}",
    ".mkst .dc-full{display:block;width:100%;font:inherit;font-size:16px;border:2px solid #FFC9AE;border-radius:12px;padding:10px 12px;margin-top:6px;min-height:52px;resize:vertical;outline:none}",
    ".mkst .dc-full:focus{border-color:#FF581F}",
    ".mkst .dc-diff{margin-top:8px;font-size:15.5px;line-height:1.9}.mkst .dc-diff .o{color:#1E8E5A;font-weight:700}.mkst .dc-diff .x{color:#D2453B;font-weight:800;text-decoration:underline}",
    ".mkst .dc-ko{display:none;font-size:14px;color:#33404F;line-height:1.6;margin-top:4px}.mkst .dc-show .dc-ko{display:block}",
    ".mkst .dc-pb{border:0;border-radius:999px;background:#172844;color:#fff;font-weight:900;font-size:13px;padding:5px 12px;margin-left:6px;vertical-align:2px}",
    ".mkst .dc-row{display:flex;gap:8px;flex-wrap:wrap;margin:6px 0 12px}.mkst .dc-row .btn{flex:1;min-width:120px;margin:0}",
    ".mkst .dc-ask{background:#F3F6FB;border-radius:12px;padding:10px 12px;margin:0 0 10px;font-size:14.5px;font-weight:700;color:#172844;line-height:1.55}",
    ".mkst .dc-note{display:none;background:#FFF9F5;border:1px solid #F3DACD;border-radius:12px;padding:10px 12px;margin:0 0 10px;font-size:14px;line-height:1.65;color:#33404F}.mkst .dc-show .dc-note{display:block}",
    ".mkst .dc-sh{border:2px solid #172844;border-radius:16px;padding:12px;background:#fff;margin:4px 0 12px}",
    ".mkst .dc-shst{font-size:14.5px;color:#172844;margin:8px 0 4px;line-height:1.6}",
    ".mkst .dc-shl{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}",
    ".mkst .dc-mini{border:0;border-radius:999px;background:#172844;color:#fff;font-weight:800;font-size:13px;padding:7px 12px}.mkst .dc-mini.o{background:#E95721}",
    ".mkst .dc-rdot{display:inline-block;width:10px;height:10px;border-radius:50%;background:#E0322B;margin-right:6px;animation:dcp 1s ease-in-out infinite}@keyframes dcp{50%{opacity:.2}}",
    ".mkst .dc-bar{height:6px;border-radius:9px;background:#EEF1F6;overflow:hidden;margin-top:6px}.mkst .dc-bar i{display:block;height:100%;width:0;background:#E95721;animation:dcb linear forwards}@keyframes dcb{to{width:100%}}",
    ".mkst .dc-ctx{display:none;margin:0 0 10px}.mkst .dc-ctx.on{display:block}.mkst .dc-ctx .l{font-size:14.5px;padding:6px 2px;border-bottom:1px dashed #E7EAF0;cursor:pointer}.mkst .dc-ctx .l.ev{background:#FFF3EC;font-weight:700}",
    ".mkst .dc-nav{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px}",
    ".mkst .dc-score{font-weight:900;font-size:15px;margin:0 0 10px;padding:9px 12px;border-radius:12px}.mkst .dc-score.ok{background:#EAF6EF;color:#1E6B45}.mkst .dc-score.no{background:#FBECEA;color:#A8322A}"
  ].join("\n");
  document.head.appendChild(s);
}
function dcDone(id) { return ls("dc:" + id) === "1"; }
function dcMode() { return ls("dcmode") === "full" ? "full" : "key"; }
var DC_SRC = { mk2: ["LC 모의고사", 2], mk34: ["LC 모의고사", 34], tb2: ["교재", 2] };
function dcSrcName(k) { return DC_SRC[k][0] + " PART " + (DC_SRC[k][1] === 2 ? "2" : "3·4"); }
function viewDict(src) {
  dcCss(); dcStop();
  var ser = dcSer(); src = DC_SRC[src] ? src : (DC_SRC[ls("dcsrc")] ? ls("dcsrc") : "mk2"); ls("dcsrc", src);
  var tb = src.indexOf("tb") === 0, part = DC_SRC[src][1];
  var G = tb ? dcTbGroups(ser, part) : dcMockGroups(ser, part);
  var tabs = Object.keys(DC_SRC).map(function (k) { return '<button class="dc-tab' + (k === src ? " on" : "") + '" data-dcsrc="' + k + '">' + (DC_SRC[k][0] === "교재" ? "📘 " : "🎯 ") + dcSrcName(k) + "</button>"; }).join("");
  var rows = G.map(function (g, i) {
    var sub = tb ? g.l.length + "문제 · 맞힘 " + g.l.filter(function (x) { return dcDone(x.id); }).length : (part === 2 ? "질문 + 정답 문장" : "정답 근거 문장");
    return roomRow("#/dict/" + src + "/" + i, tb ? (part === 2 ? "P2" : "P3·4") : "회차", "✍️ " + esc(g.t), sub, "");
  }).join("");
  render(topbar("딕테이션관") +
    `<div class="card hero"><span class="kicker">SEASON ${ser} · 🎧 LC 학습실</span><h1>✍️ 딕테이션관</h1><p>정답 지문을 원음으로 듣고 <b>'이 말이 나오면 정답'</b> 표현을 빈칸에 타자로 받아써요. 🎤 따라 읽기는 한 번 듣고 3번 따라 하기!</p></div>` +
    `<div class="dc-tabs">${tabs}</div>` +
    `<div class="dc-mode"><button data-dcmode="key" class="${dcMode() === "key" ? "on" : ""}">핵심 표현만 빈칸</button><button data-dcmode="full" class="${dcMode() === "full" ? "on" : ""}">문장 전체 받아쓰기</button></div>` +
    (rows || '<div class="empty">이 Season에는 아직 준비 중이에요.</div>'));
  bindCommon();
  app.querySelectorAll("[data-dcsrc]").forEach(function (b) { b.onclick = function () { ls("dcsrc", b.dataset.dcsrc); go("#/dict/" + b.dataset.dcsrc); }; });
  app.querySelectorAll("[data-dcmode]").forEach(function (b) { b.onclick = function () { ls("dcmode", b.dataset.dcmode); viewDict(src); }; });
}
function viewDictRun(src, gi, n) {
  dcCss(); dcStop();
  var ser = dcSer(), tb = src.indexOf("tb") === 0, part = (DC_SRC[src] || [])[1];
  if (!part) return go("#/dict");
  gi = +gi || 0;
  var G = tb ? dcTbGroups(ser, part) : dcMockGroups(ser, part), g = G[gi];
  if (!g) return go("#/dict/" + src);
  var p = tb ? Promise.resolve(g.l) : (render(topbar("딕테이션관") + '<div class="empty">모의고사 지문을 불러오는 중…</div>'), bindCommon(), dcMockLoad(ser, g.g, part));
  p.then(function (list) {
    if (!list.length) { render(topbar("딕테이션관") + '<div class="empty">이 회차에는 받아쓸 문장이 없어요.</div>'); bindCommon(); return; }
    var k = n == null ? +(ls("dcpos:" + src + ":" + ser + ":" + gi) || 0) : +n;
    if (!(k >= 0 && k < list.length)) k = 0;
    ls("dcpos:" + src + ":" + ser + ":" + gi, k);
    dcItem(src, gi, g, list, k);
  }).catch(function () { render(topbar("딕테이션관") + '<div class="empty">불러오지 못했어요. 다시 시도해 주세요.</div>'); bindCommon(); });
}
function dcLineHtml(l, li, mode) {
  var T = dcToks(l.t), bl = (mode === "full" ? [[0, T.length - 1]] : (l.bl || [])), h = "", i = 0;
  var spk = '<span class="spk' + (l.spk === "A" ? " a" : "") + '">' + esc(l.spk || "▶") + "</span>";
  var pb = l.au ? '<button class="dc-pb" data-dcpl="' + li + '">▶ 듣기</button>' : "";
  if (mode === "full") return '<div class="dc-ln" data-li="' + li + '">' + spk + pb + '<textarea class="dc-full" data-full="' + li + '" placeholder="들리는 문장을 그대로 타자로 쳐 보세요" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false"></textarea><div class="dc-diff" data-diff="' + li + '"></div><div class="dc-ko">' + esc(l.k || "") + "</div></div>";
  var parts = [];
  while (i < T.length) {
    var b = null; bl.forEach(function (r) { if (r[0] === i) b = r; });
    if (b) {
      var ans = T.slice(b[0], b[1] + 1).join(" "), core0 = ans.replace(/^[^A-Za-z0-9$']+|[^A-Za-z0-9%']+$/g, "");
      if (!core0) { parts.push(esc(ans)); i = b[1] + 1; continue; }
      var core = ans.replace(/^[^A-Za-z0-9$']+|[^A-Za-z0-9%']+$/g, ""), tail = ans.slice(ans.indexOf(core) + core.length), lead = ans.slice(0, ans.indexOf(core));
      parts.push(esc(lead) + '<input class="dc-in" data-ans="' + esc(core) + '" style="width:' + Math.max(4, Math.min(22, core.length * 0.62 + 1.6)) + 'em" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done">' + esc(tail));
      i = b[1] + 1;
    } else { parts.push(esc(T[i])); i++; }
  }
  h = parts.join(" ");
  return '<div class="dc-ln" data-li="' + li + '">' + spk + h + pb + '<div class="dc-ko">' + esc(l.k || "") + "</div></div>";
}
function dcItem(src, gi, g, list, k) {
  var it = list[k], mode = dcMode(), tb = src.indexOf("tb") === 0;
  var ask = it.asks ? '<div class="dc-ask">' + it.asks.map(function (a) { return '<div style="margin:0 0 6px">Q' + (a.n != null ? a.n : "") + ". " + esc(a.q) + '<div class="dc-ko" style="color:#1E6B45;font-weight:800">정답 ' + esc(a.ans) + "</div></div>"; }).join("") + "</div>" : it.ask ? '<div class="dc-ask">Q. ' + esc(it.ask) + (it.ans ? '<div class="dc-ko" style="color:#1E6B45;font-weight:800">정답 ' + esc(it.ans) + "</div>" : "") + "</div>" : "";
  var psg = "";
  if (it.ctx && it.cmap) {
    var pl2 = function (c, i) { return '<div class="dc-pl" data-dccl="' + i + '">' + (c.au ? '<span style="color:#E95721">▶</span> ' : "") + '<b style="font-size:12px;color:#E95721">' + esc(c.spk || "") + "</b> " + esc(c.t) + "</div>"; };
    psg = '<div class="dc-psg card"><div class="dc-pt">📜 지문 · 문제 ' + it.asks.length + '개 정답 표현을 받아써요</div>' + it.ctx.map(function (c, i) { var j = it.cmap[i]; return j != null ? '<div class="dc-evl">' + dcLineHtml(it.lines[j], j, mode) + "</div>" : pl2(c, i); }).join("") + "</div>";
  } else if (it.ctx && it.ctx.length > 1 && it.ci != null) {
    var pl = function (c, i) { return '<div class="dc-pl" data-dccl="' + i + '">' + (c.au ? '<span style="color:#E95721">▶</span> ' : "") + '<b style="font-size:12px;color:#E95721">' + esc(c.spk || "") + "</b> " + esc(c.t) + "</div>"; };
    psg = '<div class="dc-psg card"><div class="dc-pt">📜 지문 · 정답 표현 부분을 받아써요</div>' + it.ctx.map(function (c, i) { return i === it.ci ? '<div class="dc-evl">' + it.lines.map(function (l, j) { return dcLineHtml(l, j, mode); }).join("") + "</div>" : pl(c, i); }).join("") + "</div>";
  }
  var ctx = !psg && it.ctx && it.ctx.length > 1 ? '<button class="btn ghost sm" data-dcctx style="margin:0 0 8px">📜 지문 전체 보기</button><div class="dc-ctx card">' + it.ctx.map(function (c, i) { return '<div class="l' + (i === it.ci ? " ev" : "") + '" data-dccl="' + i + '">' + (c.au ? '<span style="color:#E95721">▶</span> ' : "") + '<b style="font-size:12px;color:#E95721">' + esc(c.spk || "") + "</b> " + (i === it.ci ? "(받아쓰는 문장)" : esc(c.t)) + "</div>"; }).join("") + "</div>" : "";
  render(topbar(dcSrcName(src) + " · " + g.t) +
    `<div class="qhead" style="display:flex;justify-content:space-between;align-items:center;margin:0 2px 8px"><b style="font-size:15px">✍️ ${esc(g.t)} · ${esc(it.lab || "")}</b><small style="color:#5B6573;font-weight:700">${k + 1} / ${list.length}${dcDone(it.id) ? " · ✔" : ""}</small></div>` +
    `<div id="dc-box">${ask}<div data-dcsc></div>${psg ? psg : it.lines.map(function (l, i) { return dcLineHtml(l, i, mode); }).join("")}` +
    (it.note ? '<div class="dc-note"><b style="color:#E95721">정답 포인트</b> ' + esc(String(it.note).replace(/^\[Key point\]\s{0,4}/, "")) + "</div>" : "") + ctx +
    `<div class="dc-row"><button class="btn navy" data-dcall>🔊 전체 듣기</button><button class="btn" data-dcslow style="background:#5B6573">🐢 천천히 0.8배</button></div>
     <div class="dc-row"><button class="btn" data-dcchk style="background:#E95721">✔ 채점하기</button><button class="btn ghost" data-dchint>💡 첫 글자 힌트</button><button class="btn ghost" data-dcans>정답 보기</button></div>
     <div class="dc-sh"><b style="font-size:16px">🎤 따라 읽기</b><small style="display:block;color:#33404F;font-size:13px;margin-top:2px">원음을 한 번 듣고 → 삐 소리 후 3번 따라 말해요. 녹음은 자동으로 끝나요.</small><button class="btn navy" data-dcsh style="margin:8px 0 0">🎤 한 번 듣고 3번 따라 하기</button><div class="dc-shst"></div><div class="dc-shl"></div></div>
     <div class="dc-nav"><button class="btn ghost" data-dcprev ${k ? "" : "disabled"}>‹ 이전 문장</button><button class="btn navy" data-dcnext>${k + 1 < list.length ? "다음 문장 ›" : "목록으로"}</button></div></div>`);
  bindCommon();
  var box = document.getElementById("dc-box");
  box.querySelectorAll("[data-dcpl]").forEach(function (b) { b.onclick = function () { dcStop(); dcPlay(it.lines[+b.dataset.dcpl].au, 1); }; });
  box.querySelector("[data-dcall]").onclick = function () { dcStop(); dcPlayLines(it.lines, 1); };
  box.querySelector("[data-dcslow]").onclick = function () { dcStop(); dcPlayLines(it.lines, 0.8); };
  box.querySelector("[data-dcsh]").onclick = function () { dcShadow(it, box); };
  var cb = box.querySelector("[data-dcctx]"); if (cb) cb.onclick = function () { box.querySelector(".dc-ctx").classList.toggle("on"); };
  box.querySelectorAll("[data-dccl]").forEach(function (d) { d.onclick = function () { var c = it.ctx[+d.dataset.dccl]; if (c && c.au) { dcStop(); dcPlay(c.au, 1); } }; });
  var ins = [].slice.call(box.querySelectorAll(".dc-in"));
  ins.forEach(function (x, i) { x.setAttribute("type", "text"); x.setAttribute("inputmode", "text"); x.readOnly = false; x.disabled = false; x.addEventListener("pointerup", function (e) { e.stopPropagation(); if (document.activeElement !== x) { try { x.focus({ preventScroll: true }); } catch (er) { x.focus(); } } }); x.addEventListener("click", function (e) { e.stopPropagation(); }); });
  ins.forEach(function (x, i) { x.onkeydown = function (e) { if (e.key === "Enter") { e.preventDefault(); if (ins[i + 1]) ins[i + 1].focus(); else dcCheck(it, box); } }; });
  box.querySelector("[data-dcchk]").onclick = function () { dcCheck(it, box); };
  box.querySelector("[data-dchint]").onclick = function () {
    ins.forEach(function (x) { if (!x.value) x.placeholder = dcToks(x.dataset.ans).map(function (w) { return w.charAt(0) + "…"; }).join(" "); });
    box.querySelectorAll("[data-full]").forEach(function (x) { if (!x.value) x.placeholder = dcToks(it.lines[+x.dataset.full].t).map(function (w) { return w.charAt(0); }).join(" "); });
  };
  box.querySelector("[data-dcans]").onclick = function () { dcCheck(it, box, true); };
  box.querySelector("[data-dcprev]").onclick = function () { if (k > 0) dcGo(src, gi, k - 1); };
  box.querySelector("[data-dcnext]").onclick = function () { if (k + 1 < list.length) dcGo(src, gi, k + 1); else go("#/dict/" + src); };
  // 처음 들어오면 한 번 들려주기
  setTimeout(function () { if (document.getElementById("dc-box") === box) dcPlayLines(it.lines, 1); }, 350);
}
function dcGo(src, gi, k) { ls("dcpos:" + src + ":" + dcSer() + ":" + gi, k); viewDictRun(src, gi, k); scrollTop(); }
function dcCheck(it, box, reveal) {
  if (!reveal) DCT.nd++;
  var tot = 0, ok = 0;
  box.querySelectorAll(".dc-in").forEach(function (x) {
    tot++; var good = dcNorm(x.value) === dcNorm(x.dataset.ans);
    var nx = x.nextElementSibling; if (nx && nx.classList.contains("dc-fix")) nx.remove();
    if (reveal && !good) { x.value = x.dataset.ans; good = true; x.classList.remove("no"); x.classList.add("ok"); ok++; return; }
    x.classList.toggle("ok", good); x.classList.toggle("no", !good);
    if (good) ok++; else x.insertAdjacentHTML("afterend", '<span class="dc-fix">→ ' + esc(x.dataset.ans) + "</span>");
  });
  box.querySelectorAll("[data-full]").forEach(function (x) {
    var li = +x.dataset.full, A = dcToks(it.lines[li].t), U = dcNorm(x.value).split(" "), d = box.querySelector('[data-diff="' + li + '"]'), j = 0, good = 0;
    if (reveal) x.value = it.lines[li].t;
    U = dcNorm(x.value).split(" ");
    d.innerHTML = A.map(function (w) { var n = dcNorm(w), hit = false; for (var t = j; t < Math.min(U.length, j + 4); t++) if (U[t] === n) { hit = true; j = t + 1; break; } if (hit) good++; return '<span class="' + (hit ? "o" : "x") + '">' + esc(w) + "</span>"; }).join(" ");
    tot += A.length; ok += good;
  });
  box.classList.add("dc-show");
  var sc = box.querySelector("[data-dcsc]"), all = tot && ok === tot;
  sc.innerHTML = reveal ? "" : '<div class="dc-score ' + (all ? "ok" : "no") + '">' + (all ? "🎉 다 맞았어요! 🎤 따라 읽기로 입에 붙여 보세요." : "맞힌 칸 " + ok + " / " + tot + " · 빨간 칸은 다시 듣고 고쳐 보세요.") + "</div>";
  if (all && !reveal) ls("dc:" + it.id, "1");
}
// ---------- 공부 시간 기록 (2026-12-20): 받아쓰기 · 따라 읽기를 몇 분 했는지 → dict_time (관리자 🎧 딕테이션 시간) ----------
// 받아쓰기 화면이 켜져 있고 1분 안에 누르거나 치거나 듣고 있을 때만 5초씩 셈 (켜 두고 딴짓한 시간은 빠짐)
var DCT = { dict: 0, shadow: 0, nd: 0, ns: 0, act: 0 };
["pointerdown", "keydown", "input", "touchstart"].forEach(function (t) { document.addEventListener(t, function () { if (/^#\/?dict/.test(location.hash)) DCT.act = Date.now(); }, { passive: true, capture: true }); });
function dcTimeFlush() {
  try {
    if (!S || !S.token) return;
    [["dict", "nd"], ["shadow", "ns"]].forEach(function (k) {
      var sec = DCT[k[0]], n = DCT[k[1]]; if (!sec && !n) return;
      DCT[k[0]] = 0; DCT[k[1]] = 0;
      api("log_dict_time", { p_token: S.token, p_kind: k[0], p_secs: sec, p_cnt: n }).catch(function () { DCT[k[0]] += sec; DCT[k[1]] += n; });
    });
  } catch (e) { }
}
setInterval(function () {
  if (document.hidden || !document.getElementById("dc-box")) return;
  var playing = DC.au && !DC.au.paused, rec = DC.rec && DC.rec.state === "recording";
  if (DC.shOn || rec) { DCT.shadow += 5; return; }
  if (playing || Date.now() - DCT.act < 60000) DCT.dict += 5;
}, 5000);
setInterval(dcTimeFlush, 30000);
document.addEventListener("visibilitychange", function () { if (document.hidden) dcTimeFlush(); });
window.addEventListener("pagehide", dcTimeFlush);
window.addEventListener("hashchange", function () { if (!/^#\/?dict/.test(location.hash)) dcTimeFlush(); });
function dcRow() {
  return roomRow("#/dict", "받아쓰기", "✍️ 딕테이션관 · 받아쓰기 + 따라 읽기", "교재 · 모의고사 PART 2 정답 지문 · PART 3·4 정답 근거 문장 · 한 번 듣고 3번 따라 하기", "linear-gradient(125deg,#5B2A86,#8E44C9)");
}
function viewLectures(id) {
*/});
window.MKST_PATCHES = (window.MKST_PATCHES || []).concat([
["function viewLectures(id) {\n", FN + "\n"],
["      (\"lcrow\", \"\"))", "      dcRow() + (\"lcrow\", \"\"))"],
["  if (h[0] === \"live\") return viewLive();\n", "  if (h[0] === \"live\") return viewLive();\n  if (h[0] === \"dict\" && h[1] && h[2] != null && h[2] !== \"\") return viewDictRun(h[1], h[2]);\n  if (h[0] === \"dict\") return viewDict(h[1] || \"\");\n"]
]);
})();
