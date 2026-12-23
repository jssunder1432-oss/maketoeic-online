/* 내 단어장 업그레이드 (2026-12-19)
   - 단어를 저장할 때 그 단어가 나온 지문(문장)도 같이 저장 → 단어장·PDF에 문장까지 (단어는 형광펜 표시)
   - 추가문제·학습실 문제의 단어(.gw)도 ☆ 단어장 저장 가능
   - PDF는 굿노트처럼: 모눈 종이 + 마스킹테이프 + 손글씨 느낌 글꼴(Gaegu · Gowun Dodum)
   - 날짜별로 그날 저장한 단어 + 그날 찍은 쪽 캡처(필기 노트)를 묶어서 한 번에 PDF 받기 */
window.MKST_VOCX_VER = "20261223a";
(function () {
function T(f) { var s = f.toString(); return s.slice(s.indexOf("/*") + 2, s.lastIndexOf("*/")); }
var FN = T(function () {/*// 내 단어장 업그레이드 — study/vocx.js
// 2026-12-23 전자책 쪽마다 미리 뽑아 둔 지문 문장(study/eb/{책}/s/{쪽}.json = [[문장, [[x0,y0,x1,y1]…]]…])
var VXS = {};
function vxSentPage(id, n) {
  var k = id + ":" + n; if (VXS[k]) return VXS[k];
  return (VXS[k] = fetch(EB_BASE + id + "/s/" + n + ".json?v=1223c").then(function (r) { if (r.status === 404) return []; if (!r.ok) throw new Error("s"); return r.json(); }).then(function (S) { S.forEach(function (x) { x[0] = x[0].replace(/-{4,}/g, "_______").replace(/-{2,}\s*(\d{1,3})\s*-{2,}/g, "___$1___"); }); return S; }).catch(function () { delete VXS[k]; return null; }));
}
function vxCore(t) { return String(t || "").toLowerCase().replace(/[^a-z0-9]/g, ""); }
function vxWordRe(w, tail) { w = String(w || "").trim(); if (!w) return null; return new RegExp("(^|[^A-Za-z0-9])(" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/['’]/g, "['’]").replace(/\s+/g, "\\s+") + (tail ? "[a-z]*" : "") + ")(?![A-Za-z0-9])", "i"); }
// 누른 단어의 자리로 문장 찾기 → 없으면(단어 목록 등) 같은 쪽에서 그 단어가 든 문장
function vxSentPick(S, w) {
  if (!S || !w) return "";
  var cx = w[0] + w[2] / 2, cy = w[1] + w[3] / 2, c = vxCore(w[6]), best = null;
  S.forEach(function (s) { s[1].forEach(function (b) { if (cx < b[0] - 0.003 || cx > b[2] + 0.003 || cy < b[1] - 0.003 || cy > b[3] + 0.003) return; var k = Math.abs(cy - (b[1] + b[3]) / 2) + (vxCore(s[0]).indexOf(c) >= 0 ? 0 : 1); if (!best || k < best[0]) best = [k, s[0]]; }); });
  if (best && best[0] < 1) return best[1];
  var re = c.length > 2 ? vxWordRe(String(w[6]).replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g, ""), true) : null, hit = "";
  if (re) S.forEach(function (s) { if (!hit && /[A-Za-z]+\s+[A-Za-z]+\s+[A-Za-z]+/.test(s[0]) && re.test(s[0])) hit = vxStem(s[0], re); });
  return hit;
}
// 단어가 문제 문장 안에 있으면 뒤에 붙은 선택지는 빼기
function vxStem(t, re) { var q = t.split(" — (")[0]; return re.test(q) ? q : t; }
function vxSentFill(vw, W, i) {
  var id = (EB.cur || {}).id, n = (EB.cur || {}).n, w = W[i]; if (!id || !w) return;
  vw.o = String(w[6] || "").replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g, ""); vw.s = "";
  vxSentPage(id, n).then(function (S) {
    vw.s = vxSentPick(S, w); if (!vw.s || !vw.t) return;
    // 문장을 받기 전에 이미 '저장'을 눌렀으면 저장된 단어에도 넣기
    var L = ebVoc(), ch = false; L.forEach(function (x) { if (x.t === vw.t && ebVocKey(x) === ebVocKey(vw) && !x.s) { x.s = vw.s; ch = true; } }); if (ch) ls("ebvoc", JSON.stringify(L));
  });
}
// 예전에 저장한 단어: 지문이 없거나 뒤섞여 저장된 것(앞뒤 단어 뭉치)을 바른 문장으로 바꾸기
function vxSentFix() {
  var L = ebVoc(), ids = {}, jobs = [];
  Object.keys(EB_BOOKS).forEach(function (k) { EB_BOOKS[k].forEach(function (b) { (ids[b.nm] = ids[b.nm] || []); if (ids[b.nm].indexOf(b.id) < 0) ids[b.nm].push(b.id); }); });
  ids["교재3"] = ids["교재3"] || ["b3"];
  L.forEach(function (v) {
    if (v.sf === 2 || typeof v.p !== "number" || !v.p || !ids[v.b]) return;
    var s = String(v.s || ""), tk = s.split(/\s+/).filter(Boolean); if (s && ((tk.length < 46 && /[.?!]["')\]]?$/.test(s) && !/^[a-z]/.test(s)) || s.indexOf(" — (") >= 0)) return;
    jobs.push(Promise.all(ids[v.b].map(function (id) { return vxSentPage(id, v.p); })).then(function (P) {
      if (P.some(function (x) { return x === null; })) return null;   // 인터넷이 안 되면 다음에 다시
      var w0 = String(v.o || v.w || "").replace(/^(be|to)\s+/, ""), re = vxWordRe(w0) || /$^/, st = w0.split(/\s+/)[0], re2 = st.length > 3 ? new RegExp("(^|[^A-Za-z])" + st.slice(0, Math.max(4, st.length - 2)).replace(/[^A-Za-z]/g, ".") + "[a-z]*", "i") : null;
      var near = {}; tk.slice(Math.max(0, Math.min(45, tk.length) - 9), Math.min(45, tk.length) + 9).forEach(function (t) { t = vxCore(t); if (t) near[t] = 1; });
      var B = null, books = 0; P.forEach(function (S) { var any = false; S.forEach(function (x) {
        var h = re.test(x[0]) ? 2 : re2 && re2.test(x[0]) ? 1 : 0; if (!h) return; any = true;
        var u = {}, o = 0; x[0].split(/\s+/).forEach(function (t) { t = vxCore(t); if (t && near[t] && !u[t]) { u[t] = 1; o++; } });
        var sc = o * 3 + h - (x[0].indexOf(" — (") >= 0 ? 0.5 : 0); if (!B || sc > B[0]) B = [sc, vxStem(x[0], h === 2 ? re : re2), o];
      }); if (any) books++; });
      if (B && (tk.length ? B[2] > 0 : books === 1)) return [v.t, ebVocKey(v), B[1]];
      return [v.t, ebVocKey(v), null];
    }));
  });
  if (!jobs.length) return Promise.resolve(false);
  return Promise.all(jobs).then(function (R) {
    var N = ebVoc(), ch = false;
    R.forEach(function (r) { if (r) N.forEach(function (x) { if (x.t === r[0] && ebVocKey(x) === r[1]) { x.sf = 2; ch = true; if (r[2]) x.s = r[2]; } }); });
    if (ch) ls("ebvoc", JSON.stringify(N)); return ch;
  }).catch(function () { return false; });
}
// 학습실 문제: 누른 단어 자리의 문장 (Mr. · a.m. 에서 끊지 않기), 선택지는 문제 문장까지
function vxSplit(t) {
  var out = [], st = 0, re = /[.?!]+["'”’)\]]*\s+/g, m;
  while ((m = re.exec(t))) { var pre = t.slice(st, m.index + 1), nx = t.slice(re.lastIndex); if (/(^|[\s("“])(Mr|Ms|Mrs|Dr|Prof|St|Inc|Ltd|Co|Corp|No|vs|Jr|Sr|[A-Za-z]|[ap]\.m|[AP]\.M|U\.S|U\.K)\.$/.test(pre) && !(/([ap]\.m|[AP]\.M|Inc|Ltd|Corp)\.$/.test(pre) && /^(The|We|I|You|He|She|It|They|This|If|In|On|At|For|Please|Our|All)\b/.test(nx))) continue; if (/^\s*\d{1,3}\.$/.test(pre)) continue; if (/^[a-z]/.test(nx)) continue; out.push([st, re.lastIndex]); st = re.lastIndex; }
  if (st < t.length) out.push([st, t.length]); return out;
}
function vxSentAt(root, el) {
  try {
    var t = root.textContent, r = document.createRange(); r.setStart(root, 0); r.setEndBefore(el); var at = r.toString().length, P = vxSplit(t), s = "";
    P.forEach(function (p) { if (at >= p[0] && at < p[1]) s = t.slice(p[0], p[1]); }); s = (s || t).replace(/\s+/g, " ").trim().slice(0, 500);
    var op = el.closest(".opt"), qb = el.closest(".qb"), q = op && qb ? qb.querySelector(".qt,.sent") : null;
    if (q && !q.contains(el)) { var qt = q.textContent.replace(/\s+/g, " ").trim(), k = op.querySelector(".k"); if (/[A-Za-z]{2}/.test(qt)) s = qt + " — " + (k ? "(" + k.textContent.trim() + ") " : "") + s; }
    return s;
  } catch (e) { return ""; }
}
function vxDay(t) { var d = new Date(t || Date.now()); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
function vxHi(s, w, o) {
  s = String(s || ""); var m = null; [vxWordRe(o), vxWordRe(w), vxWordRe(w, true)].some(function (re) { m = re && re.exec(s); return m; });
  if (!m) return esc(s); var i = m.index + m[1].length;
  return esc(s.slice(0, i)) + '<mark style="background:linear-gradient(transparent 45%,#FFE58A 45%);color:inherit;padding:0 1px">' + esc(m[2]) + "</mark>" + esc(s.slice(i + m[2].length));
}
// 학습실 문제 단어(.gw) 팝업에도 '☆ 단어장 저장'
document.addEventListener("click", function (e) {
  var b = e.target.closest && e.target.closest(".gpop [data-gsv]"); if (!b) return;
  var v; try { v = JSON.parse(b.dataset.gsv); } catch (er) { return; }
  ebVocToggle(v); var on = ebVocHas(v); b.textContent = on ? "★ 저장됨 (단어장)" : "☆ 단어장 저장"; b.style.background = on ? "#E8B500" : "#fff"; b.style.color = on ? "#fff" : "#7A5B00";
});
function vxGwBtn(w) {
  try {
    var word = w.textContent.replace(/^[^A-Za-z0-9$%']+|[^A-Za-z0-9%']+$/g, ""), p = w.dataset.p || "", b = w.dataset.b || "";
    var host = w.closest(".passage") || w.closest(".sent,.qt") || w.parentNode;
    var v = { w: b && /^(동사|과거분사|현재분사|동명사)/.test(p) ? b : word, ps: p, mn: w.dataset.m || "", bs: b, b: "학습실", p: (typeof Q !== "undefined" && Q && Q.sec ? Q.sec.title : "문제"), o: word, s: vxSentAt(host || w, w) };
    var on = ebVocHas(v);
    return '<div style="margin-top:8px"><button data-gsv="' + esc(JSON.stringify(v)) + '" style="border:1.5px solid #E8B500;border-radius:999px;padding:6px 12px;font-weight:800;font-size:13.5px;background:' + (on ? "#E8B500" : "#fff") + ";color:" + (on ? "#fff" : "#7A5B00") + '">' + (on ? "★ 저장됨 (단어장)" : "☆ 단어장 저장") + "</button></div>";
  } catch (e) { return ""; }
}
// ---------- 굿노트 스타일 PDF ----------
var VX_TH = {
  hand: { nm: "손글씨", hw: "Gaegu", bd: "'Gowun Dodum'", gf: "family=Gaegu:wght@400;700&family=Gowun+Dodum", hs: 1, bs: 1 },
  pen: { nm: "펜글씨", hw: "'Nanum Pen Script'", bd: "'Gowun Dodum'", gf: "family=Nanum+Pen+Script&family=Gowun+Dodum", hs: 1.3, bs: 1 },
  round: { nm: "동글동글", hw: "Jua", bd: "'Gowun Dodum'", gf: "family=Jua&family=Gowun+Dodum", hs: 0.92, bs: 1 },
  clean: { nm: "깔끔 고딕", hw: "'Noto Sans KR'", bd: "'Noto Sans KR'", gf: "family=Noto+Sans+KR:wght@400;700;900", hs: 0.9, bs: 0.95 },
  serif: { nm: "명조 (책)", hw: "'Gowun Batang'", bd: "'Gowun Batang'", gf: "family=Gowun+Batang:wght@400;700", hs: 0.92, bs: 0.95 }
};
function vxTh(k) { k = k || (function () { try { return ls("vxfont"); } catch (e) { return ""; } })(); return VX_TH[k] ? k : "hand"; }
var VX_CSS = {};
function vxCss(k) {
  var th = VX_TH[k]; if (VX_CSS[k]) return VX_CSS[k];
  return (VX_CSS[k] = new Promise(function (res) {
    var l = document.createElement("link"); l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?" + th.gf + "&display=swap";
    l.onload = function () { res(); }; l.onerror = function () { res(); }; document.head.appendChild(l); setTimeout(res, 4000);
  }));
}
function vxFonts(txt, k) {
  k = vxTh(k); var th = VX_TH[k];
  return vxCss(k).then(function () {
    if (!document.fonts || !document.fonts.load) return;
    var t = (txt || "") + "메이크토익 내단어장 오늘의 단어 필기 0123456789 ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz";
    return Promise.all([document.fonts.load("700 40px " + th.hw, t), document.fonts.load("400 30px " + th.hw, t), document.fonts.load("400 26px " + th.bd, t), document.fonts.load("700 26px " + th.bd, t)]).catch(function () { });
  }).then(function () { return new Promise(function (r) { setTimeout(r, 150); }); });
}
function gnPdf(o) {
  var btn = o.btn, old = btn ? btn.textContent : "", V = o.words || [], N = o.notes || [];
  if (!V.length && !N.length) return;
  if (btn) { btn.disabled = true; btn.textContent = "예쁘게 꾸미는 중…"; }
  var allTxt = V.map(function (v) { return [v.w, v.ps, v.mn, v.s, v.b, v.p].join(" "); }).join(" ") + N.map(function (n) { return (n.memo || "") + n.b; }).join(" ") + (o.title || "");
  var TK = vxTh(o.font), TH = VX_TH[TK];
  Promise.all([ebLoadJsPDF(), vxFonts(allTxt, TK)].concat(N.map(function (n) { return ebLoadImg(n.img); }))).then(function (R) {
    var jsPDF = R[0], IM = R.slice(2), PW = 1240, PH = 1754, M = 96;
    var HW = TH.hw + ",'Gowun Dodum','Noto Sans KR',sans-serif", BD = TH.bd + ",'Noto Sans KR','Apple SD Gothic Neo',sans-serif";
    function H(w, px) { return w + " " + Math.round(px * TH.hs) + "px " + HW; }
    function B(w, px) { return w + " " + Math.round(px * TH.bs) + "px " + BD; }
    var cv, x, y, pno = 0, pages = [];
    var TAB = ["#FFD6D6", "#D6ECFF", "#DFF5D8", "#FFF0C2", "#EAD9FF"], INK = "#26344F";
    var dt = o.day ? new Date(o.day + "T00:00:00") : new Date();
    var dateTx = dt.getFullYear() + ". " + (dt.getMonth() + 1) + ". " + dt.getDate() + " (" + "일월화수목금토"[dt.getDay()] + ")";
    function wrapW(t, w, font) { x.font = font; var out = [], cur = ""; String(t || "").split(/(\s+)/).forEach(function (tok) { if (/\n/.test(tok)) { out.push(cur); cur = ""; return; } var nx = cur + tok; if (x.measureText(nx).width > w && cur.trim()) { out.push(cur.trim()); cur = tok.trim(); while (x.measureText(cur).width > w) { var k = cur.length - 1; while (k > 1 && x.measureText(cur.slice(0, k)).width > w) k--; out.push(cur.slice(0, k)); cur = cur.slice(k); } } else cur = nx; }); if (cur.trim()) out.push(cur.trim()); return out.length ? out : [""]; }
    function paper() {
      x.fillStyle = "#FFFDF7"; x.fillRect(0, 0, PW, PH);
      x.fillStyle = "#E7E1D3"; for (var gx = 40; gx < PW; gx += 40) for (var gy = 40; gy < PH; gy += 40) { x.beginPath(); x.arc(gx, gy, 1.6, 0, 6.3); x.fill(); }   // 점 모눈
    }
    function tape(X, Y, w, c, rot) { x.save(); x.translate(X, Y); x.rotate(rot || -0.05); x.globalAlpha = 0.82; x.fillStyle = c; x.fillRect(0, 0, w, 44); x.globalAlpha = 0.25; x.fillStyle = "#fff"; for (var i = 6; i < w; i += 18) x.fillRect(i, 0, 6, 44); x.restore(); }
    function newPage(first) {
      if (cv) foot();
      cv = document.createElement("canvas"); cv.width = PW; cv.height = PH; x = cv.getContext("2d"); pno++; paper();
      if (first) {
        tape(M - 20, 70, 300, "#FFB4A2", -0.06); tape(PW - M - 250, 60, 230, "#A8D8EA", 0.05);
        x.fillStyle = INK; x.font = H(700, 72); x.fillText(o.title || "My Words", M, 210);
        x.font = H(400, 34); x.fillStyle = "#33404F"; x.fillText(dateTx + "  ·  " + (V.length ? "단어 " + V.length + "개" : "") + (V.length && N.length ? "  ·  " : "") + (N.length ? "캡처 " + N.length + "장" : ""), M, 262);
        x.strokeStyle = "#F2A385"; x.lineWidth = 4; x.lineCap = "round"; x.beginPath(); x.moveTo(M, 290); for (var i = 0; i < 26; i++) x.lineTo(M + i * 22, 290 + (i % 2 ? 6 : -6)); x.stroke();
        y = 350;
      } else {
        x.fillStyle = "#33404F"; x.font = H(400, 28); x.fillText((o.title || "My Words") + "  ·  " + dateTx, M, 80); y = 130;
      }
    }
    function foot() { x.fillStyle = "#5B6573"; x.font = H(400, 26); x.textAlign = "center"; x.fillText("- " + pno + " -   MAKE TOEIC", PW / 2, PH - 40); x.textAlign = "left"; pages.push(cv.toDataURL("image/jpeg", 0.9)); }
    function hiWord(line, v, X, Y, font) {
      // 문장 속 그 단어 밑에 형광펜 (표시했으면 true)
      var m = null; [vxWordRe(v.o), vxWordRe(v.w), vxWordRe(v.w, true)].some(function (re) { m = re && re.exec(line); return m; }); if (!m) return false;
      x.font = font; var a = x.measureText(line.slice(0, m.index + m[1].length)).width, ww = x.measureText(m[2]).width;
      x.save(); x.globalAlpha = 0.55; x.fillStyle = "#FFE16A"; ebRR(x, X + a - 3, Y - 22, ww + 6, 30, 8); x.fill(); x.restore(); return true;
    }
    newPage(true);
    // 1) 단어 카드 — 2단 (2026-12-22): 두 단 중 덜 찬 쪽에 차례로 놓고, 카드는 쪽·단 사이에서 잘리지 않는다
    var GAP = 28, cw = Math.floor((PW - 2 * M - GAP) / 2), YC = [y, y];
    V.forEach(function (v, i) {
      var tw = cw - 58, src = (v.b || "") + (v.p ? " · " + ebPg(v.p) : "");
      x.font = H(700, 42); var wL = wrapW(v.w || "", tw - 46, H(700, 42)), lastW = x.measureText(wL[wL.length - 1]).width;
      x.font = B(400, 22); var pw = v.ps ? Math.min(tw, x.measureText(v.ps).width + 26) : 0, inl = pw && 46 + lastW + 14 + pw <= tw;
      var mnL = wrapW((v.mn || "") + (v.bs && v.bs !== v.w ? "  (원형 " + v.bs + ")" : ""), tw, B(400, 28));
      var sL = v.s ? wrapW(v.s, tw - 28, B(400, 23)) : [], scL = src ? wrapW(src, tw, B(400, 19)) : [];
      var h = 20 + wL.length * 48 + (pw && !inl ? 44 : 0) + 10 + mnL.length * 37 + (sL.length ? sL.length * 32 + 32 : 0) + scL.length * 26 + 22;
      var c2 = YC[1] < YC[0] ? 1 : 0;
      if (YC[c2] + h > PH - 90) { c2 = 1 - c2; if (YC[c2] + h > PH - 90) { newPage(false); YC = [y, y]; c2 = 0; } }
      var X = M + c2 * (cw + GAP), Y = YC[c2], L0 = X + 36, c = TAB[i % TAB.length];
      x.save(); x.shadowColor = "rgba(38,52,79,.10)"; x.shadowBlur = 14; x.shadowOffsetY = 4; ebRR(x, X, Y, cw, h, 22); x.fillStyle = "#fff"; x.fill(); x.restore();
      x.fillStyle = c; ebRR(x, X, Y, 14, h, 7); x.fill();
      x.fillStyle = "#33404F"; x.font = H(700, 24); x.fillText(String(i + 1).padStart(2, "0"), L0, Y + 54);
      var yy = Y + 20; x.fillStyle = INK; x.font = H(700, 42); wL.forEach(function (t) { x.fillText(t, L0 + 46, yy + 36); yy += 48; });
      if (pw) {
        var px = inl ? L0 + 46 + lastW + 14 : L0, py = inl ? yy - 46 : yy + 4;
        x.fillStyle = c; ebRR(x, px, py, pw, 34, 17); x.fill(); x.fillStyle = INK; x.font = B(400, 22); x.fillText(v.ps, px + 13, py + 25, pw - 20); if (!inl) yy += 44;
      }
      yy += 10; x.fillStyle = INK; x.font = B(400, 28); mnL.forEach(function (t) { x.fillText(t, L0, yy + 28); yy += 37; });
      if (sL.length) {
        yy += 8; x.fillStyle = "#F7F4EC"; ebRR(x, L0 - 6, yy, tw + 12, sL.length * 32 + 16, 12); x.fill();
        var sy = yy + 30, hd = false; sL.forEach(function (t) { if (!hd) hd = hiWord(t, v, L0 + 8, sy, B(400, 23)); x.fillStyle = "#26344F"; x.font = B(400, 23); x.fillText(t, L0 + 8, sy); sy += 32; }); yy += sL.length * 32 + 24;
      }
      x.fillStyle = "#33404F"; x.font = B(400, 19); scL.forEach(function (t) { x.fillText(t, L0, yy + 20); yy += 26; });
      YC[c2] += h + 20;
    });
    if (V.length) y = Math.max(YC[0], YC[1]) + 10;
    // 2) 그날 찍은 쪽 캡처 (필기 노트)
    if (N.length) {
      if (V.length) { if (y + 760 > PH - 90) newPage(false); tape(M, y + 4, 260, "#C9E4C5", -0.03); x.fillStyle = INK; x.font = H(700, 40); x.fillText("📸 오늘 찍은 쪽", M + 16, y + 40); y += 86; }
      N.forEach(function (n, i) {
        var im = IM[i]; if (!im) return;
        var cw = PW - 2 * M, iw = cw - 40, ih = im.height * iw / im.width, ml = n.memo ? wrapW(n.memo, cw - 110, H(400, 28)) : [], mh = ml.length ? ml.length * 38 + 34 : 0;
        var maxH = PH - 300 - mh; if (ih > maxH) { ih = maxH; iw = im.width * ih / im.height; }
        var h = ih + 92 + mh; if (y + h > PH - 90) { newPage(false); }
        x.save(); x.shadowColor = "rgba(38,52,79,.12)"; x.shadowBlur = 16; x.shadowOffsetY = 5; ebRR(x, M, y, cw, h, 22); x.fillStyle = "#fff"; x.fill(); x.restore();
        tape(M + cw / 2 - 90, y - 18, 180, TAB[i % TAB.length], (i % 2 ? 0.04 : -0.04));
        x.fillStyle = INK; x.font = H(700, 30); x.fillText((n.b || "") + " · " + ebPg(n.p), M + 26, y + 58);
        x.textAlign = "right"; x.fillStyle = "#33404F"; x.font = H(400, 26); x.fillText(new Date(n.t).toTimeString().slice(0, 5), M + cw - 26, y + 58); x.textAlign = "left";
        x.drawImage(im, M + (cw - iw) / 2, y + 76, iw, ih);
        if (ml.length) { var my = y + 76 + ih + 14; x.fillStyle = "#FFF6CF"; ebRR(x, M + 20, my, cw - 40, mh - 8, 14); x.fill(); x.fillStyle = "#5A4300"; x.font = H(400, 28); ml.forEach(function (t, k) { x.fillText((k ? "" : "✎ ") + t, M + 44, my + 36 + k * 38); }); }
        y += h + 30;
      });
    }
    foot();
    var doc = new jsPDF({ unit: "pt", format: "a4" });
    pages.forEach(function (d, i) { if (i) doc.addPage(); doc.addImage(d, "JPEG", 0, 0, 595.28, 841.89); });
    var name = o.name || ("메이크토익_내단어장_" + (o.day || vxDay()) + ".pdf"), blob = doc.output("blob"), file = null;
    try { file = new File([blob], name, { type: "application/pdf" }); } catch (e) { }
    if (o.share && file && navigator.canShare && navigator.canShare({ files: [file] })) navigator.share({ files: [file], title: o.title || "메이크토익 내 단어장" }).catch(function () { });
    else { doc.save(name); if (o.share) alert("이 기기에서는 바로 보내기가 안 돼서 PDF 파일로 저장했어요. 저장된 파일을 카톡이나 문자로 보내 주세요."); }
  }).catch(function () { alert("PDF를 만들지 못했어요. 인터넷 연결을 확인해 주세요."); }).then(function () { if (btn) { btn.disabled = false; btn.textContent = old; } });
}
function ebVocPdf(share, btn) { var L = ebVoc(); if (!L.length) return; gnPdf({ words: L, share: share, btn: btn, title: "메이크토익 내 단어장", name: "메이크토익_내단어장_" + vxDay() + ".pdf" }); }
function ebNotePdf(day, N, V, share, btn) { gnPdf({ day: day, words: V, notes: N, share: share, btn: btn, title: "오늘의 수업 필기", name: "메이크토익_수업필기_" + day + ".pdf" }); }
// PDF 글꼴 고르기 (이 기기에 저장, 단어장·필기 노트 PDF 모두 적용)
function vxFontPick() {
  var cur = vxTh();
  Object.keys(VX_TH).forEach(vxCss);
  return `<div class="card" style="padding:10px 12px"><b style="font-size:15px;color:#172844">🖋 PDF 글꼴 고르기</b><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px;margin-top:8px">` +
    Object.keys(VX_TH).map(function (k) { var th = VX_TH[k], on = k === cur; return `<button data-vxf="${k}" style="border:2px solid ${on ? "#E95721" : "#D5DCE6"};background:${on ? "#FFF4EC" : "#fff"};border-radius:12px;padding:8px 4px;text-align:center"><div style="font-family:${th.hw.replace(/"/g, "'")},sans-serif;font-size:${Math.round(22 * th.hs)}px;font-weight:700;color:#172844;line-height:1.2">Word 단어</div><div style="font-size:12px;font-weight:800;color:#33404F;margin-top:3px">${on ? "✓ " : ""}${th.nm}</div></button>`; }).join("") + `</div></div>`;
}
function vxFontBind() {
  app.querySelectorAll("[data-vxf]").forEach(function (b) { b.onclick = function () { try { ls("vxfont", b.dataset.vxf); } catch (e) { } var y = window.scrollY; viewEbVoc(); setTimeout(function () { window.scrollTo(0, y); }, 60); }; });
}
// 단어장 화면: 날짜별로 나눠 보여 주고, 날짜마다 '그날 단어 + 그날 캡처' PDF
function vxLong(w) { var n = Math.max.apply(null, String(w || "").split(/\s+/).map(function (t) { return t.length; })); return n > 14 ? ' style="font-size:' + Math.max(12, Math.floor(18 * 14 / n)) + 'px"' : ""; }
function vxStyle() {
  if (document.getElementById("vx-css")) return; var st = document.createElement("style"); st.id = "vx-css";
  st.textContent = ".mkst .vx-g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.mkst .vx-c{box-sizing:border-box;min-width:0;display:flex;flex-direction:column;border:1.5px solid #D9E1EE;border-radius:14px;background:#fff;padding:10px;cursor:pointer;overflow-wrap:anywhere;-webkit-tap-highlight-color:transparent;touch-action:manipulation}.mkst .vx-c.on{border-color:#E95721;background:#FFF4EC}" +
    ".mkst .vx-w{display:flex;align-items:center;justify-content:space-between;gap:6px}.mkst .vx-t{font-size:18px;line-height:1.3;color:#172844}.mkst .vx-w{margin-top:3px}.mkst .vx-w i{font-style:normal;font-size:16px;flex:none;color:#E95721}.mkst .vx-p{min-width:0;padding:2px 7px;border-radius:6px;background:#FFF0E8;color:#A23917;font-size:12.5px;font-weight:800;word-break:keep-all}" +
    ".mkst .vx-m{margin-top:5px;font-size:15px;line-height:1.45;color:#1F2937;word-break:keep-all}.mkst .vx-m small{color:#33404F}.mkst .vx-s{margin-top:7px;background:#FBF8F1;border-left:3px solid #F2A385;border-radius:7px;padding:6px 8px;font-size:13px;line-height:1.5;color:#26344F}" +
    ".mkst .vx-f{margin-top:auto;padding-top:8px;display:flex;align-items:flex-end;justify-content:space-between;gap:6px}.mkst .vx-f small{font-size:12px;line-height:1.35;color:#33404F;min-width:0;word-break:keep-all}.mkst .vx-f button{flex:none;display:inline-flex;align-items:center;gap:3px;min-height:34px;border:1px solid #D5DCE6;border-radius:8px;background:#fff;color:#8F3A37;padding:4px 7px;font-size:12px}.mkst .vx-f button svg{width:13px;height:13px;margin:0}@media(min-width:760px){.mkst .vx-t{font-size:21px!important}.mkst .vx-m{font-size:16px}.mkst .vx-s{font-size:14.5px}}";
  document.head.appendChild(st);
}
function viewEbVoc() {
  ebStyle(); vxStyle(); var L = ebVoc();
  render(topbar("내 단어장") + '<div class="empty">불러오는 중…</div>'); bindCommon();
  Promise.all([(typeof ebNotes === "function" ? ebNotes() : Promise.resolve([])).catch(function () { return []; }), Promise.race([vxSentFix(), new Promise(function (r) { setTimeout(r, 5000); })])]).then(function (RR) {
    if (!/^#\/eb\/voc/.test(location.hash)) return;
    var NT = RR[0], days = {}; L = ebVoc();
    L.forEach(function (v, i) { var k = vxDay(v.t); (days[k] = days[k] || { v: [], n: [] }).v.push({ v: v, i: i }); });
    (NT || []).forEach(function (n) { var k = vxDay(n.t); if (days[k]) days[k].n.push(n); });
    var keys = Object.keys(days).sort().reverse();
    render(topbar("내 단어장") +
      `<div class="card hero"><span class="kicker">교재 전자책 · 학습실 문제 · 모든 교재</span><h1>⭐ 내 단어장 ${L.length}개</h1><p>단어를 누르고 <b>☆ 단어장 저장</b>을 누르면 그 단어가 나온 <b>지문 문장</b>까지 같이 모여요. 날짜마다 <b>그날 단어 + 그날 찍은 쪽 캡처</b>를 한 번에 PDF로 받을 수 있어요. 아래 단어를 누르면 <b>발음</b>이 나와요.</p></div>` +
      (L.length ? vxFontPick() + `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 12px"><button class="btn" id="eb-vsend">📤 전체 단어장 PDF 보내기</button><button class="btn ghost" id="eb-vsave">📄 전체 PDF 저장</button></div>` +
        keys.map(function (k) {
          var D = days[k], d = new Date(k + "T00:00:00");
          return `<div class="card" style="padding:10px 12px"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap"><b style="font-size:17px;color:#172844">📅 ${d.getMonth() + 1}월 ${d.getDate()}일 (${"일월화수목금토"[d.getDay()]})</b><small style="color:#33404F;font-weight:700">단어 ${D.v.length}개 · 캡처 ${D.n.length}장</small></div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0"><button class="btn" data-vday="${k}" data-sh="1" style="font-size:14px">📤 이 날 단어+캡처 PDF</button><button class="btn ghost" data-vday="${k}" style="font-size:14px">📄 PDF 저장</button></div>` +
            `<div class="vx-g">` + D.v.map(function (o) { var v = o.v; return `<div class="vx-c" data-vsay="${esc(v.w)}" role="button" tabindex="0" aria-label="${esc(v.w)} 발음 듣기"><b class="vx-t"${vxLong(v.w)}>${esc(v.w)}</b><div class="vx-w">${v.ps ? `<span class="vx-p">${esc(v.ps)}</span>` : "<span></span>"}<i><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.500 9.500zM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/></svg></i></div><div class="vx-m">${esc(v.mn || "")}${v.bs && v.bs !== v.w ? ` <small>(원형 ${esc(v.bs)})</small>` : ""}</div>` +
              (v.s ? `<div class="vx-s">${vxHi(v.s, v.w, v.o)}</div>` : "") +
              `<div class="vx-f"><small>${esc(v.b || "")}${v.p ? " · " + esc(ebPg(v.p)) : ""}</small><button data-vd="${o.i}">삭제</button></div></div>`; }).join("") + `</div>` + `</div>`;
        }).join("") + `<div style="display:grid;gap:8px;margin-top:10px"><button class="btn ghost" id="eb-vclr">단어장 비우기</button></div>`
        : `<div class="empty">아직 저장한 단어가 없어요. 교재 쪽이나 문제에서 모르는 단어를 눌러 보세요.</div>`) +
      `<div style="display:grid;gap:8px;margin-top:10px"><button class="btn ghost" data-go="#/eb/note">📒 필기 노트 (캡처 모음)</button><button class="btn ghost" data-go="#/eb${ls("eball") === "1" ? "/all" : ""}">교재 목차로</button></div>`);
    bindCommon();
    app.querySelectorAll("[data-vsay]").forEach(function (el) {
      function say() { app.querySelectorAll(".vx-c.on").forEach(function (x) { x.classList.remove("on"); }); el.classList.add("on"); ebSayWord(el.dataset.vsay); setTimeout(function () { el.classList.remove("on"); }, 1600); }
      el.onclick = function (e) { if (!e.target.closest("button")) say(); };
      el.onkeydown = function (e) { if (e.target === el && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); say(); } };
    });
    app.querySelectorAll("[data-vd]").forEach(function (b) { b.onclick = function () { var L2 = ebVoc(); L2.splice(+b.dataset.vd, 1); ls("ebvoc", JSON.stringify(L2)); viewEbVoc(); }; });
    var c = app.querySelector("#eb-vclr"); if (c) c.onclick = function () { if (confirm("저장한 단어를 모두 지울까요?")) { ls("ebvoc", "[]"); viewEbVoc(); } };
    var s1 = app.querySelector("#eb-vsave"), s2 = app.querySelector("#eb-vsend");
    if (s1) s1.onclick = function () { ebVocPdf(false, s1); };
    if (s2) s2.onclick = function () { ebVocPdf(true, s2); };
    vxFontBind();
    app.querySelectorAll("[data-vday]").forEach(function (b) { b.onclick = function () { var D = days[b.dataset.vday]; gnPdf({ day: b.dataset.vday, words: D.v.map(function (o) { return o.v; }), notes: D.n, share: !!b.dataset.sh, btn: b, title: "오늘의 단어 & 필기", name: "메이크토익_단어필기_" + b.dataset.vday + ".pdf" }); }; });
  });
}
function viewEbVoc0() {
*/});
window.MKST_PATCHES = (window.MKST_PATCHES || []).concat([
 // 기존 함수는 이름만 바꿔 남겨 둠
 ["function ebVocPdf(share, btn) {\n", "function ebVocPdf0(share, btn) {\n"],
 ["function ebNotePdf(day, N, V, share, btn) {\n", "function ebNotePdf0(day, N, V, share, btn) {\n"],
 ["function viewEbVoc() {\n", FN + "\n"],
 // 교재 쪽 단어 저장: 그 단어가 나온 문장도 저장
 ["    var svb = pop.querySelector(\"[data-sv]\");\n    function svDraw()", "    if (vw) vxSentFill(vw, W, +el.dataset.i);\n    var svb = pop.querySelector(\"[data-sv]\");\n    function svDraw()"],
 // 학습실 문장(fx) 단어 저장: 문장 저장
 ["  var svb = pop.querySelector(\"[data-sv]\");\n  function svDraw() { var on = ebVocHas(vw);", "  if (vw) { vw.o = word; vw.s = vxSentAt(root, el); }\n  var svb = pop.querySelector(\"[data-sv]\");\n  function svDraw() { var on = ebVocHas(vw);"],
 // 학습실 문제 단어(.gw) 팝업에 저장 버튼
 ["'<div class=\"gpm\">' + esc(w.dataset.m) + \"</div>\";\n});", "'<div class=\"gpm\">' + esc(w.dataset.m) + \"</div>\" + (typeof vxGwBtn === \"function\" ? vxGwBtn(w) : \"\");\n});"]
]);
})();
