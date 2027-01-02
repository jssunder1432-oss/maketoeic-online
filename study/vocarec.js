/* 🎤 VOCA 따라 읽기 녹음 숙제 (2027-01-02)
   - 학습실 VOCA → 회차별 '따라 읽기': 단어 카드가 넘어가며 성우 음성 1번 → 3번 따라 읽기(자동 녹음) → 저장 → 다음 단어
   - 목소리가 들린 녹음만 인정. 말이 끝나면 바로 다음으로 넘어가 빠르게 읽을 수 있음
   - 서버(voca_rec)에는 음파 모양(32칸 × 3번)만 저장. 목소리 파일은 학생 휴대폰에서 화면을 나갈 때까지만 들을 수 있음
   - 관리자 '🎤 녹음 숙제' 탭에서 단어마다 음파가 있는지 확인
   vocaroom.js 다음에 불러온다. 음원 번호는 vocarec-data.js */
(function () {
function T(f) { var s = f.toString(); return s.slice(s.indexOf("/*") + 2, s.lastIndexOf("*/")); }
var FN = T(function () {/*// VOCA 따라 읽기 녹음 숙제 — study/vocarec.js
// 묶음 n: 1~30 = VOCA 회차 / 101~111 = PART 2 연습문제 유형(질문·정답 문장, 번호 = 문제 순서×2 + 정답이면 1)
function vrecP2(n) { return (window.MKST_P2R || {})[n]; }
function vrecW(n) { return n > 100 ? (S.vrP2 || {})[n] || [] : vtypW(n); }
function vrecIdx(n) { var o = []; vrecW(n).forEach(function (w, i) { if (w) o.push(i); }); return o; }
function vrecTot(n) { return n > 100 ? (vrecP2(n) || {}).n || 0 : vtypW(n).length; }
function vrecNm(n) { return n > 100 ? "PART 2 " + vrecP2(n).t : "VOCA " + n + "회"; }
function vrecCut(t, a) { // "질문 / (A) … (B) … (C) …"에서 질문과 정답만
  var p = String(t || "").split(/\(([ABC])\)/), r = ""; for (var i = 1; i < p.length; i += 2) if (p[i] === a) r = p[i + 1] || "";
  return [p[0], r].map(function (x) { return x.replace(/^[\s\/]+|[\s\/]+$/g, ""); });
}
function vrecDeck(n) {
  if (n <= 100 || vrecW(n).length) return Promise.resolve();
  return load("sec:" + vrecP2(n).id).then(function (sec) {
    var W = [];
    ((sec || {}).items || []).forEach(function (q, i) {
      var a = L[q.answer], q0 = sAu(q, -1), a0 = sAu(q, q.answer); if (!q.q || !a0 || !q0) { W.push(null, null); return; }
      var p = vrecCut(q.pron, a), k = vrecCut(q.translation, a), no = q.no != null ? q.no : i + 1;
      W.push([q.q, k[0], p[0], no + "번 질문", audioUrl(q0)], [q.options[q.answer], k[1], p[1], no + "번 정답 (" + a + ")", audioUrl(a0), q.q]);
    });
    if (!W.length) throw new Error("empty"); S.vrP2 = S.vrP2 || {}; S.vrP2[n] = W;
  });
}
function vrecAu(n, i) { if (n > 100) return vrecW(n)[i][4]; return vocBase() + "a/" + n + "/c" + String(((window.MKST_VREC || {})[n] || [])[i]).padStart(3, "0") + ".mp3"; }
function vrecPr(n, i) { if (n > 100) return vrecW(n)[i][2]; return ((window.MKST_VPR || {})[n] || [])[i] || ""; }
function vrecWho() { return "vrq:" + ((S.profile || {}).name || ""); }
function vrecQ(v) { if (v) { ls(vrecWho(), v.length ? JSON.stringify(v) : null); return v; } try { return JSON.parse(ls(vrecWho()) || "[]"); } catch (e) { return []; } }
// 저장 못 한 녹음은 기기에 두었다가 다시 보냄
function vrecFlush() {
  if (vrecFlush.p) return vrecFlush.p;
  function one() {
    var q = vrecQ(); if (!q.length || !S.token) return Promise.resolve();
    var x = q[0];
    return api("voca_rec_save", { p_token: S.token, p_day: x.n, p_w: x.w, p_word: x.t, p_waves: x.v }).then(function (r) {
      if (!r || (!r.ok && r.e !== "bad")) throw new Error("save");
      vrecQ(vrecQ().filter(function (y) { return !(y.n === x.n && y.w === x.w && y.at === x.at); })); return one();
    });
  }
  vrecFlush.p = one().catch(function () { }).then(function () { vrecFlush.p = null; });
  return vrecFlush.p;
}
function vrecSave(n, w, t, v) {
  var q = vrecQ().filter(function (y) { return !(y.n === n && y.w === w); }); q.push({ n: n, w: w, t: t, v: v, at: Date.now() }); vrecQ(q);
  return (vrecFlush.p || Promise.resolve()).then(vrecFlush);
}
function vrecLoad(n) {
  return vrecFlush().then(function () { return api("voca_rec_get", { p_token: S.token, p_day: n }); }).then(function (r) {
    r = r || {}; vrecQ().forEach(function (y) { if (y.n === n) r[y.w] = y.v; }); return r;
  });
}
function vrecCounts() {
  if (!S.token) return;
  vrecFlush().then(function () { return api("voca_rec_get", { p_token: S.token }); }).then(function (r) {
    app.querySelectorAll("[data-vrn]").forEach(function (e) {
      var n = e.dataset.vrn, c = +(r || {})[n] || 0, t = vrecTot(n); if (!c) return;
      e.innerHTML = c >= t ? ' · <b style="color:#1F7A4D">✔ 녹음 완료</b>' : ' · <b style="color:#C2410C">녹음 ' + c + "/" + t + "</b>";
    });
  }).catch(function () { });
}
// 음파 그림: 32글자(0~z) → 막대
function vrecSvg(w, on) {
  var s = ""; for (var i = 0; i < 32; i++) { var h = Math.max(1.6, (parseInt((w || "")[i], 36) || 0) / 35 * 26); s += '<rect x="' + (i * 3 + 0.5) + '" y="' + ((28 - h) / 2).toFixed(1) + '" width="2" height="' + h.toFixed(1) + '" rx="1"/>'; }
  return '<svg class="vr-w" viewBox="0 0 96 28" preserveAspectRatio="none" fill="' + (on ? "#E95721" : w ? "#1D4E89" : "#C9D3E2") + '" aria-hidden="true">' + s + "</svg>";
}
function vrecPack(a) {
  var o = "", n = a.length; if (!n) return "0".repeat(32);
  for (var i = 0; i < 32; i++) { var f = Math.floor(i * n / 32), t = Math.max(f + 1, Math.floor((i + 1) * n / 32)), m = 0; for (var j = f; j < t && j < n; j++) m = Math.max(m, a[j]); o += Math.round(Math.min(1, Math.sqrt(m / 0.25)) * 35).toString(36); }
  return o;
}
function vrecCss() {
  if (document.getElementById("vr-css")) return;
  var s = document.createElement("style"); s.id = "vr-css";
  s.textContent = [
    ".mkst .vr-w{display:block;width:100%;height:28px}",
    ".mkst .vr-list{display:grid;gap:8px}",
    ".mkst .vr-it{background:#fff;border:1px solid #DCE3EE;border-radius:14px;padding:10px 12px}",
    ".mkst .vr-it .h{display:flex;align-items:baseline;gap:8px}.mkst .vr-it .h b{font-size:17px;color:#172844}.mkst .vr-it .h span{flex:1;font-size:14px;color:#33404F;text-align:right;word-break:keep-all}",
    ".mkst .vr-it .ws{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:6px}",
    ".mkst .vr-it .no{margin-top:4px;font-size:13px;font-weight:700;color:#8A4B2A}",
    ".mkst .vr-it .bs{display:flex;gap:6px;margin-top:8px}.mkst .vr-it .bs .btn{flex:1;margin:0;padding:8px 4px;font-size:13.5px;white-space:nowrap}",
    ".mkst .vr-prog{display:flex;justify-content:space-between;font-weight:800;font-size:15px;color:#172844;margin:2px 2px 6px;font-variant-numeric:tabular-nums}",
    ".mkst .vr-card{background:#fff;border:2px solid #172844;border-radius:22px;padding:26px 16px 18px;text-align:center;margin:10px 0}",
    ".mkst .vr-card.in{animation:vrin .22s ease-out}@keyframes vrin{from{transform:translateX(28px);opacity:0}}",
    "@media (prefers-reduced-motion:reduce){.mkst .vr-card.in{animation:none}}",
    ".mkst .vr-en{font-size:clamp(30px,10vw,46px);font-weight:900;color:#172844;line-height:1.15;overflow-wrap:anywhere}",
    ".mkst .vr-pr{font-size:clamp(23px,7.4vw,32px);font-weight:850;color:#C2410C;line-height:1.25;margin-top:8px;word-break:keep-all}",
    ".mkst .vr-it .h{flex-wrap:wrap}.mkst .vr-p0{font-style:normal;font-weight:800;font-size:15px;color:#C2410C}",
    ".mkst .vr-tag{display:inline-block;background:#DEEBFF;color:#1157B5;font-weight:850;font-size:13px;border-radius:8px;padding:3px 9px}",
    ".mkst .vr-it.p2 .h{display:block;margin-top:6px}.mkst .vr-it.p2 .h b{display:block;line-height:1.4}.mkst .vr-it.p2 .h em{display:block;margin:3px 0;line-height:1.45;word-break:keep-all}.mkst .vr-it.p2 .h span{display:block;text-align:left}",
    ".mkst .vr-card.p2{padding:18px 14px 16px}.mkst .vr-card.p2 .vr-en{font-size:clamp(21px,6.2vw,28px);font-weight:850;line-height:1.35;margin-top:10px;overflow-wrap:normal}.mkst .vr-card.p2 .vr-pr{font-size:clamp(18px,5.3vw,23px);line-height:1.45}.mkst .vr-card.p2 .vr-ko{font-size:16px;line-height:1.45}.mkst .vr-q{font-size:14.5px;font-weight:700;color:#33404F;margin-top:8px;line-height:1.4}",
    ".mkst .vr-ko{font-size:19px;font-weight:700;color:#33404F;margin-top:8px;word-break:keep-all}",
    ".mkst .vr-st{min-height:58px;margin:16px 0 12px;display:flex;align-items:center;justify-content:center;border-radius:14px;padding:8px 12px;font-weight:850;font-size:20px;background:#EEF3FB;color:#1D4E89;word-break:keep-all}",
    ".mkst .vr-st.rec{background:#E95721;color:#fff}.mkst .vr-st.ok{background:#E3F4EA;color:#1E6B45}.mkst .vr-st.er{background:#FFF1EC;color:#A33A12;font-size:16px;line-height:1.45}",
    ".mkst .vr-sl{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}",
    ".mkst .vr-s{border:1.5px solid #DCE3EE;border-radius:12px;padding:8px 8px 6px;font-size:13px;font-weight:800;color:#33404F}",
    ".mkst .vr-s.on{border-color:#E95721;background:#FFF6F1}.mkst .vr-s.ok{border-color:#1D4E89}",
    ".mkst .vr-ct{display:grid;grid-template-columns:1fr 1.5fr 1fr;gap:8px}.mkst .vr-ct .btn{margin:0;padding:13px 4px;font-size:16px}",
    "body:has(.vr-card) :is(.mk-fab,.mk-fab-px){display:none!important}"
  ].join("\n");
  document.head.appendChild(s);
}
var VRB = {};   // 이 화면에서 녹음한 내 목소리 (주소만, 서버로 보내지 않음)
var VRA = null;
function vrecHear(src) { if (VRA) VRA.pause(); VRA = VRA || new Audio(); VRA.src = src; VRA.play().catch(function () { }); }
function vrecItem(n, w, i, v) {
  return '<div class="vr-it' + (n > 100 ? " p2" : "") + '">' + (w[3] ? '<span class="vr-tag">' + esc(w[3]) + "</span>" : "") + '<div class="h"><b>' + esc(w[0]) + '</b><em class="vr-p0">' + esc(vrecPr(n, i)) + "</em><span>" + esc(w[1]) + "</span></div>" +
    (v ? '<div class="ws">' + v.map(function (x) { return vrecSvg(x); }).join("") + "</div>" : '<div class="no">아직 녹음 안 함</div>') +
    '<div class="bs"><button class="btn ghost sm" data-vrh="' + i + '">▶ 원음</button>' + (VRB[n + ":" + i] ? '<button class="btn ghost sm" data-vrm="' + i + '">▶ 내 녹음</button>' : "") + '<button class="btn ghost sm" data-vrg="' + i + '">🎤 ' + (v ? "다시" : "녹음") + "</button></div></div>";
}
// 무료강의 폴더 · VOCA 단어 안의 버튼
function vrecRow() { return vocL().length ? '<button class="row" data-vrgo="1"><span class="pill" style="background:#1D4E89;color:#fff">녹음</span><span class="t"><b>🎤 VOCA 따라 읽기 녹음 숙제</b><small>한 번 듣고 한글 발음 보며 3번 따라 읽기 · 1~30회</small></span>›</button>' : ""; }
function vrecList() {
  S.vrL = 1;
  render(vocTop("🎤 VOCA 따라 읽기", "__ex") +
    '<div class="card hero"><span class="kicker">MAKE TOEIC · VOCA · 숙제</span><h1>따라 읽기 녹음 숙제</h1><p>회차를 고르면 성우 발음을 한 번 듣고 <b>한글 발음</b>을 보며 <b>3번 따라 읽어요.</b> 단어마다 내 목소리 음파가 저장돼요.</p></div>' +
    vocL().map(function (x) { return '<button class="row" data-vocgo="r/' + x.n + '"><span class="pill" style="background:#1D4E89;color:#fff">' + x.n + '회</span><span class="t"><b>' + esc(x.t) + "</b><small>단어 " + vtypW(x.n).length + '개<span data-vrn="' + x.n + '"></span></small></span>›</button>'; }).join(""));
  vtypBind(); vrecCounts(); window.scrollTo(0, 0);
}
function vrecTop(t, n) { return n > 100 ? '<div class="top"><button class="back" data-vr2="">‹ 뒤로</button><div class="tt">' + esc(t) + "</div></div>" : vocTop(t, S.vrL ? "r" : "__list"); }
// PART 2 연습문제 따라 읽기
function vrec2Of(id) { var R = window.MKST_P2R || {}; return +Object.keys(R).filter(function (k) { return R[k].id === id; })[0] || 0; }
function vrec2Btn(s) { var n = vrec2Of(s.id); return n ? '<button class="btn navy p2a-open" data-vr2="' + n + '" style="margin:-4px 0 14px;padding:13px 8px;font-size:16px">🎤 질문 · 정답 따라 읽기 녹음</button>' : ""; }
function vrec2Row() { return '<button class="row" data-vr2=""><span class="pill" style="background:#1D4E89;color:#fff">녹음</span><span class="t"><b>🎤 PART 2 따라 읽기 녹음 숙제</b><small>질문 · 정답 문장을 한글 발음 보며 3번씩 따라 읽기</small></span>›</button>'; }
function vrec2List() {
  var R = window.MKST_P2R || {};
  render(topbar("🎤 PART 2 따라 읽기") +
    '<div class="card hero"><span class="kicker">PART 2 연습문제 · 숙제</span><h1>질문 · 정답 따라 읽기</h1><p>유형을 고르면 <b>질문</b>을 한 번 듣고 3번, 이어서 <b>정답</b>을 한 번 듣고 3번 따라 읽어요. 문장마다 내 목소리 음파가 저장돼요. 문제를 먼저 풀고 하세요. 정답이 보여요.</p></div>' +
    Object.keys(R).map(function (n) { return '<button class="row" data-vr2="' + n + '"><span class="pill" style="background:#1D4E89;color:#fff">P2</span><span class="t"><b>' + esc(R[n].t) + "</b><small>" + R[n].n / 2 + "문제 · 문장 " + R[n].n + '개<span data-vrn="' + n + '"></span></small></span>›</button>'; }).join(""));
  bindCommon(); vrecCounts(); window.scrollTo(0, 0);
}
function vrecView(n) {
  vrecCss(); if (VRA) VRA.pause();
  var p2 = n > 100, x = p2 ? vrecP2(n) : vocL().filter(function (y) { return y.n === n; })[0], h0 = location.hash, U = p2 ? "문장" : "단어";
  if (!x || (!p2 && !vtypW(n).length)) { render(vrecTop("따라 읽기") + '<div class="empty">단어를 찾지 못했어요.</div>'); return vtypBind(); }
  render(vrecTop("🎤 " + vrecNm(n) + " 따라 읽기", n) + '<div id="vr-home"><div class="empty">불러오는 중…</div></div>'); vtypBind();
  vrecDeck(n).then(function () { return vrecLoad(n); }).then(function (R) { draw(R); }).catch(function () { draw(null); });
  function draw(R) {
    var el = document.getElementById("vr-home"); if (!el || location.hash !== h0) return;
    if (!R) { el.innerHTML = '<div class="empty">녹음 기록을 불러오지 못했어요. 인터넷 연결을 확인해 주세요.</div><button class="btn" id="vr-re" style="width:100%">다시 불러오기</button>'; document.getElementById("vr-re").onclick = function () { vrecView(n); }; return; }
    var W = vrecW(n), I = vrecIdx(n), N = I.length, c = I.filter(function (i) { return R[i]; }).length, all = c >= N, left = vrecQ().length;
    el.innerHTML = '<div class="card hero"><span class="kicker">' + (p2 ? "PART 2 연습문제 · " : "VOCA " + n + "회 · ") + esc(x.t) + ' · 숙제</span><h1>' + (all ? "✔ 녹음 숙제 완료" : "한 번 듣고 3번 따라 읽기") + '</h1><p>' + (p2 ? "질문과 정답이 번갈아 나와요. " : "") + '성우 발음이 한 번 나오면 카드의 <b>한글 발음</b>을 보면서 <b>3번 따라 읽으세요.</b> 말이 끝나면 저절로 다음으로 넘어가요. ' + U + '마다 내 목소리 음파가 저장되고, 선생님이 숙제로 확인해요.</p></div>' +
      '<div class="card"><div class="vr-prog"><span>녹음한 ' + U + '</span><span>' + c + " / " + N + '</span></div><div class="bar"><i style="width:' + (c / N * 100) + '%"></i></div>' +
      (left ? '<p style="font-weight:700;color:#A33A12;margin:10px 0 0">아직 전송되지 않은 녹음이 ' + left + '개 있어요. 인터넷이 연결되면 이 화면을 다시 열어 주세요.</p>' : "") +
      '<button class="btn" id="vr-go" style="display:block;width:100%;margin-top:12px;font-size:18px;padding:14px">🎤 ' + (all ? "처음부터 다시 읽기" : c ? "이어서 읽기 · " + (N - c) + "개 남음" : "시작하기") + '</button>' +
      '<p style="font-size:13.5px;color:#33404F;margin:10px 0 0;line-height:1.55">처음 시작할 때 마이크를 허용해 주세요. 선생님께는 음파 모양만 저장되고 목소리 파일은 저장되지 않아요.</p></div>' +
      '<div class="vr-list">' + I.map(function (i) { return vrecItem(n, W[i], i, R[i]); }).join("") + "</div>";
    document.getElementById("vr-go").onclick = function () {
      vrecPlay(n, all ? I : I.filter(function (i) { return !R[i]; }), R);
    };
    el.querySelectorAll("[data-vrh]").forEach(function (b) { b.onclick = function () { vrecHear(vrecAu(n, +b.dataset.vrh)); }; });
    el.querySelectorAll("[data-vrm]").forEach(function (b) { b.onclick = function () { vrecHear(VRB[n + ":" + b.dataset.vrm]); }; });
    el.querySelectorAll("[data-vrg]").forEach(function (b) { b.onclick = function () { vrecPlay(n, [+b.dataset.vrg], R); }; });
  }
}
function vrecPlay(n, L, R) {
  if (typeof mkSub === "function") mkSub(function () { vrecView(n); });
  if (VRA) VRA.pause(); stopPlay();
  var W = vrecW(n), N = vrecIdx(n).length, p2 = n > 100, quiet = p2 ? 1000 : 450, k = 0, run = 0, on = false, st = null, ac = null, an = null, buf = null, lv = 0, floor = 0.01, tk = null, take = null, mr = null, lock = null, over = false;
  var au = new Audio(); au.preload = "auto"; au.src = vrecAu(n, L[0]);
  render('<div class="top"><button class="back" id="vr-x">‹ 그만하기</button><div class="tt">🎤 ' + esc(vrecNm(n)) + ' 따라 읽기</div></div><div id="vr-run"><div class="vr-prog"><span id="vr-n"></span><span id="vr-t"></span></div><div class="bar"><i id="vr-b" style="width:0"></i></div><div id="vr-c"></div>' +
    '<div class="vr-ct"><button class="btn ghost" id="vr-p">‹ 이전</button><button class="btn navy" id="vr-pp">❚❚ 멈춤</button><button class="btn ghost" id="vr-f">다음 ›</button></div></div>');
  window.scrollTo(0, 0);
  var root = document.getElementById("vr-run"), $ = function (q) { return root.querySelector(q); };
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function say(t, c) { var e = $(".vr-st"); if (e) { e.className = "vr-st" + (c ? " " + c : ""); e.innerHTML = t; } }
  function btn() { $("#vr-pp").textContent = on ? "❚❚ 멈춤" : "▶ 이어서"; }
  function card() {
    var i = L[k], w = W[i];
    $("#vr-n").textContent = (k + 1) + " / " + L.length; $("#vr-t").textContent = "녹음 " + W.filter(function (z, j) { return z && R[j]; }).length + " / " + N;
    $("#vr-b").style.width = (k / L.length * 100) + "%"; $("#vr-p").disabled = k === 0; $("#vr-f").textContent = k === L.length - 1 ? "마치기" : "다음 ›";
    $("#vr-c").innerHTML = '<div class="vr-card in' + (p2 ? " p2" : "") + '">' + (w[3] ? '<span class="vr-tag">' + esc(w[3]) + "</span>" : "") + (w[5] ? '<div class="vr-q">' + esc(w[5]) + "</div>" : "") + '<div class="vr-en">' + esc(w[0]) + '</div><div class="vr-pr">' + esc(vrecPr(n, i)) + '</div><div class="vr-ko">' + esc(w[1]) + '</div><div class="vr-st" aria-live="polite">준비…</div><div class="vr-sl">' + [1, 2, 3].map(function (t) { return '<div class="vr-s" data-s="' + t + '">' + vrecSvg("") + "<span>" + t + "번</span></div>"; }).join("") + "</div></div>";
  }
  function slot(t, c, w, o) { var e = $('[data-s="' + t + '"]'); if (!e) return; e.className = "vr-s" + (c ? " " + c : ""); e.querySelector("svg").outerHTML = vrecSvg(w, o); }
  function stopRec(keep) { var m = mr; mr = null; if (!m) return; m._keep = keep; try { if (m.state !== "inactive") m.stop(); } catch (e) { } }
  function pause(msg) { if (over) return; run++; on = false; take = null; au.pause(); stopRec(false); btn(); say(msg || "멈췄어요. ‘이어서’를 누르면 이 " + (p2 ? "문장" : "단어") + "부터 다시 해요.", "er"); }
  function kill() {
    if (over) return; over = true; run++; take = null; clearInterval(tk); au.pause(); stopRec(false);
    if (st) st.getTracks().forEach(function (t) { t.onended = null; t.stop(); }); if (ac) ac.close().catch(function () { });
    try { if (navigator.audioSession) navigator.audioSession.type = "auto"; } catch (e) { }
    try { if (lock) lock.release(); } catch (e) { } document.removeEventListener("visibilitychange", vis);
  }
  function vis() { if (document.hidden && on) pause(); }
  document.addEventListener("visibilitychange", vis);
  // 소리 크기 재기 (0.025초마다): 말이 시작되고 잠깐(단어 0.45초 · 문장 1초) 조용해지면 한 번 끝
  function tick() {
    if (!root.isConnected) return kill();
    if (!an) return;
    an.getFloatTimeDomainData(buf); var s = 0; for (var i = 0; i < buf.length; i++) s += buf[i] * buf[i]; lv = Math.sqrt(s / buf.length);
    floor = Math.min(0.02, Math.max(0.0005, Math.min(lv, floor * 1.01)));
    if (!take) return;
    var now = performance.now(), thr = Math.max(0.012, floor * 3);
    take.a.push(lv);
    if (lv > thr) { if (take.v0 < 0) take.v0 = take.a.length - 1; take.v1 = take.a.length; take.ms += now - take.p; take.q = now; }
    take.p = now;
    if (take.a.length % 3 === 0) slot(take.t, "on", vrecPack(take.a), 1);
    var said = take.ms >= take.min;
    if ((said && now - take.q > quiet) || now - take.t0 > take.max) { var T0 = take; take = null; T0.res(said ? vrecPack(T0.a.slice(Math.max(0, T0.v0 - 3), T0.v1 + 3)) : ""); }
  }
  function listen(t, max, min) { return new Promise(function (res) { var p = performance.now(); take = { t: t, a: [], v0: -1, v1: 0, ms: 0, q: p, p: p, t0: p, max: max, min: min, res: res }; }); }
  function play(src) {
    return new Promise(function (res, rej) {
      au.onended = function () { res(au.duration || 1); }; au.onerror = function () { rej(new Error("audio")); };
      if (au.src !== src) au.src = src; else try { au.currentTime = 0; } catch (e) { }
      au.onpause = function () { if (!au.ended) res(0); };
      au.play().catch(function (e) { if (e && e.name === "AbortError") return; rej(e); });
    });
  }
  function record(i) {
    if (!window.MediaRecorder) return;
    try {
      var mt = ["audio/webm;codecs=opus", "audio/mp4", "audio/webm"].filter(function (m) { return MediaRecorder.isTypeSupported(m); })[0], m = new MediaRecorder(st, mt ? { mimeType: mt } : undefined), ch = [];
      m.ondataavailable = function (e) { if (e.data && e.data.size) ch.push(e.data); };
      m.onstop = function () { if (!m._keep || !ch.length) return; var key = n + ":" + i; if (VRB[key]) URL.revokeObjectURL(VRB[key]); VRB[key] = URL.createObjectURL(new Blob(ch, { type: m.mimeType })); };
      m.start(); mr = m;
    } catch (e) { mr = null; }
  }
  function word() {
    var r = ++run, i = L[k], w = W[i], got = [];
    function live() { return r === run && !over; }
    take = null; stopRec(false); card(); on = true; btn(); say("🔊 잘 들으세요");
    if (L[k + 1] != null) { var nx = new Audio(); nx.preload = "auto"; nx.src = vrecAu(n, L[k + 1]); }
    play(vrecAu(n, i)).then(function (d) {
      if (!live()) return;
      var max = p2 ? Math.min(20000, d * 2500 + 3500) : Math.min(6000, Math.max(2600, d * 1600 + 1500)), min = p2 ? Math.max(300, d * 300) : 140, miss = 0;
      return wait(160).then(function () {
        if (!live()) return; record(i);
        function one(t) {
          if (!live()) return;
          slot(t, "on", "", 1); say("🎤 따라 읽기 " + t + " / 3", "rec");
          return listen(t, max, min).then(function (v) {
            if (!live()) return;
            if (!v) { slot(t, "", ""); if (++miss >= 2) { pause((p2 ? "문장이 끝까지 안 들려요." : "목소리가 안 들려요.") + " 휴대폰에 조금 더 가까이, 크게 읽어 주세요.<br>‘이어서’를 누르면 다시 해요."); return; } say(p2 ? "끝까지 안 들렸어요. 한 번 더!" : "목소리가 안 들렸어요. 한 번 더!", "er"); return wait(700).then(function () { return one(t); }); }
            got.push(v); slot(t, "ok", v);
            return t < 3 ? wait(120).then(function () { return one(t + 1); }) : true;
          });
        }
        return one(1);
      }).then(function (ok) {
        if (!ok || !live()) return;
        stopRec(true); R[i] = got; vrecSave(n, i, w[0], got); say("✔ 저장", "ok");
        return wait(380).then(function () { if (live()) next(); });
      });
    }).catch(function (e) { if (live()) pause(e && e.name === "NotAllowedError" ? "‘이어서’를 누르면 소리가 나와요." : "음원을 불러오지 못했어요. 인터넷 연결을 확인하고 ‘이어서’를 눌러 주세요."); });
  }
  function next() { if (k + 1 >= L.length) return finish(); k++; word(); }
  function finish() {
    kill(); root.innerHTML = '<div class="empty">녹음을 저장하는 중…</div>';
    (vrecFlush.p || Promise.resolve()).then(vrecFlush).then(function () { if (!root.isConnected) return; if (MKB.cur && MKB.cur.sub) history.back(); else vrecView(n); });
  }
  $("#vr-p").onclick = function () { if (k > 0) { k--; if (st) word(); else card(); } };
  $("#vr-f").onclick = function () { if (k + 1 >= L.length) finish(); else { k++; if (st) word(); else card(); } };
  $("#vr-pp").onclick = function () { if (on) pause(); else if (!st || !st.active) mic(); else { if (ac) ac.resume(); word(); } };
  document.getElementById("vr-x").onclick = finish;
  function mic() {
    say("🎤 마이크를 허용해 주세요");
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { say("이 브라우저는 녹음을 지원하지 않아요. 크롬(아이폰은 사파리)에서 maketoeic.kr을 열어 주세요.", "er"); return; }
    try { if (navigator.audioSession) navigator.audioSession.type = "play-and-record"; } catch (e) { }
    var C = window.AudioContext || window.webkitAudioContext; if (!ac) ac = new C(); ac.resume().catch(function () { });
    navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }).then(function (s) {
      if (over || !root.isConnected) { s.getTracks().forEach(function (t) { t.stop(); }); kill(); return; }
      st = s; s.getTracks()[0].onended = function () { st = null; pause("마이크가 끊겼어요. ‘이어서’를 눌러 주세요."); };
      an = ac.createAnalyser(); an.fftSize = 1024; buf = new Float32Array(1024); ac.createMediaStreamSource(s).connect(an);
      if (!tk) tk = setInterval(tick, 25);
      try { if (navigator.wakeLock) navigator.wakeLock.request("screen").then(function (l) { if (over) l.release(); else lock = l; }).catch(function () { }); } catch (e) { }
      word();
    }).catch(function () { on = false; btn(); say("마이크가 막혀 있어요. 주소창 왼쪽 자물쇠(아이폰은 설정 → Safari → 마이크)에서 허용한 뒤 ‘이어서’를 눌러 주세요.", "er"); });
  }
  card(); btn(); mic();
}
function viewLectures(id) {
*/});
window.MKST_PATCHES = (window.MKST_PATCHES || []).concat([["function viewLectures(id) {\n", FN + "\n"],
['  if (h[0] === "voca") return vocView(', '  if (h[0] === "p2r") return h[1] && vrecP2(+h[1]) ? vrecView(+h[1]) : vrec2List();\n  if (h[0] === "voca") return vocView(']]);
document.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest(".mkst [data-vr2]"); if (!b) return; e.preventDefault(); var h = "#/p2r" + (b.dataset.vr2 ? "/" + b.dataset.vr2 : ""); if (typeof go === "function") go(h); else location.hash = h; }, true);
document.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest(".mkst [data-vrgo]"); if (!b) return; e.preventDefault(); if (typeof go === "function") go("#/voca/r"); else location.hash = "#/voca/r"; }, true);
})();
