/* 추가문제 · 나의 맞춤 문제를 교재 쪽처럼 (2027-01-02)
   - 뽑은 문제로 가로 두쪽보기 교재 쪽을 그 자리에서 그려서(캔버스) 전자책 화면(viewEbPage)에 그대로 올린다
     → 확대 · 필기 · OMR · 단어 누르면 품사·뜻 · 단어장 저장 · 쪽 단위 채점이 교재와 똑같다
   - 책 번호는 bx + 시각. 문제 번호(키)·제목·돌아갈 곳만 기기에 남기고, 새로고침하면 다시 그린다 (최근 4묶음)
   - 기록은 원래 문제 키로 저장 → 오답 분석 · 맞춤 문제 · 안 푼 문제 순서가 그대로 이어진다
   - 단어 뜻: 문제마다 든 g(그 문장에서의 뜻) → xdict.json(선택지 단어) 순 */
(function () {
function T(f) { var s = f.toString(); return s.slice(s.indexOf("/*") + 2, s.lastIndexOf("*/")); }
var FN = T(function () {/*// 추가문제 교재 쪽 보기 — study/xbook.js
var XB = {}, XB_D = null, XB_W = 2200, XB_H = 1556;
function xbIs(id) { return /^bx/.test(id || ""); }
function xbList() { try { return JSON.parse(ls("xbs") || "[]") || []; } catch (e) { return []; } }
function xbDict() {
  if (XB_D) return Promise.resolve(XB_D);
  return fetch("/study/xdict.json?v=" + (window.MKST_BUILD || "")).then(function (r) { if (!r.ok) throw new Error("xdict"); return r.json(); }).then(function (d) { XB_D = d; return d; }).catch(function () { return {}; });
}
// 문법 묶음 · 용법 (2027-01-02): /study/xp/<단원>.json = { 문장 해시: [묶음[[단어 순번…], 이름 번호(L), (뜻)], 용법 {순번: 코드}, 관계사 생략 {순번: [종류, 앞 명사 순번, 되살린 말]}], L: [묶음 이름] } — 빈칸이 낀 묶음은 넣지 않음(정답 노출 방지)
var XBP = {}, XBPL = {};
function xbPh(list) {
  var ids = {}; list.forEach(function (x) { ids[String(x.key).replace(/^sec:/, "").split(":")[0]] = 1; });
  var all = Promise.all(Object.keys(ids).map(function (id) {
    if (!XBPL[id]) XBPL[id] = fetch("/study/xp/" + encodeURIComponent(id) + ".json?v=" + (window.MKST_BUILD || "")).then(function (r) { return r.ok ? r.json() : {}; }).then(function (j) { Object.keys(j).forEach(function (h) { if (h !== "L") { XBP[h] = j[h]; XBP[h].L = j.L; } }); }).catch(function () { delete XBPL[id]; });
    return XBPL[id];
  }));
  return Promise.race([all, new Promise(function (r) { setTimeout(r, 6000); })]);
}
// 화면에 그린 낱말이 원래 문장의 몇 번째 낱말인지 (빈칸 정답을 채웠거나 번호를 바꾼 지문도 맞춘다)
function xbCx(org) { var t = String(org || ""); return { o: t.split(/\s+/).filter(Boolean), p: 0, r: null, m: {}, f: {}, P: XBP[fxH(t)], X: fxOf(t) }; }
function xbAt(cx, tk) {
  var O = cx.o, i0 = -1;
  if (/[\u2063\u2064]/.test(tk)) { // 이번에 안 나오는 빈칸에 채워 둔 정답 낱말
    i0 = cx.p; cx.f[i0] = (cx.f[i0] ? cx.f[i0] + " " : "") + tk.replace(/[\u2063\u2064]/g, ""); if (/\u2064/.test(tk)) { cx.p++; cx.r = null; } return i0;
  }
  while (tk && cx.p < O.length) {
    var r = cx.r == null ? O[cx.p] : cx.r;
    if (r.indexOf(tk) === 0 && !(/\w$/.test(tk) && /^\w/.test(r.slice(tk.length)))) { if (i0 < 0) i0 = cx.p; r = r.slice(tk.length); tk = ""; if (r) cx.r = r; else { cx.r = null; cx.p++; } }
    else if (tk.indexOf(r) === 0 && !(/\w$/.test(r) && /^\w/.test(tk.slice(r.length)))) { if (i0 < 0) i0 = cx.p; tk = tk.slice(r.length); cx.r = null; cx.p++; }
    else { if (i0 < 0) i0 = cx.p; cx.r = null; cx.p++; tk = ""; }
  }
  return i0;
}
function xbTr(t) { return String(t).replace(/^[^A-Za-z0-9$]+|[^A-Za-z0-9%]+$/g, ""); }
// 묶음 표시 글자: 떨어져 있으면 ~ 로 잇는다
function xbTx(M, w, L) {
  var t = L.map(function (i, k) { return (k && i > L[k - 1] + 1 ? "~ " : "") + M[i].map(function (j) { return w[j][6]; }).join(" ").replace(/["“”()]/g, ""); }).join(" ").replace(/[,;:] ~/g, " ~");
  return /[ap]\.m\.[,;:?!]*$/i.test(t) ? t.replace(/[,;:?!]+$/, "") : t.replace(/[,.;:?!]+$/, "");
}
function xbPut(d, cx) {
  // 채워 둔 정답이 문장이면 그 문장의 묶음도 (선택지 문장 자료)
  Object.keys(cx.f).forEach(function (i) {
    var t = cx.f[i], s = null; cx.o[i] = t; if (!/ /.test(t)) return;
    [t, t.replace(/\.\.$/, "."), t.replace(/[.,;:]$/, "")].forEach(function (z) { if (!s && XBP[fxH(z)]) s = xbCx(z); });
    if (s && s.o.length === (cx.m[i] || []).length) { cx.m[i].forEach(function (w, k) { s.m[k] = [w]; }); xbPut(d, s); }
  });
  function W(L) { var o = []; for (var i = 0; i < L.length; i++) { if (!cx.m[L[i]]) return null; o = o.concat(cx.m[L[i]]); } return o; }
  var P = cx.P, X = cx.X;
  if (P) {
    P[0].forEach(function (c) { var ix = W(c[0]); if (ix) d.c.push([ix, P.L[c[1]], c[2] || "", xbTx(cx.m, d.w, c[0])]); });
    Object.keys(P[1]).forEach(function (i) { var u = P[1][i].split("|"), a = cx.m[i], b = u[1] === undefined ? null : cx.m[u[1]]; if (a) d.u[a[0]] = u[0] + (b ? "|" + b[0] : ""); });
    Object.keys(P[2] || {}).forEach(function (i) { 
      var z = P[2][i], n = xbTr(cx.o[z[1]] || ""), v = xbTr(cx.o[i] || ""); if (cx.m[i]) d.x[cx.m[i][0]] = [z[0], esc(n) + " <b>" + esc(z[2]) + "</b>" + (z[0] === "rp" ? " " + esc(v) : ""), esc(n)];
    });
  }
  if (X && X.pn) X.pn.forEach(function (z) { var L = []; for (var i = z[0]; i <= z[1]; i++) L.push(i); var ix = W(L), n = (X.F.N || [])[z[2]]; if (ix && n) d.pf.push([ix, n[0], n[1], L.map(function (i) { return cx.o[i]; }).join(" ").replace(/^[^A-Za-z0-9]+|[,;:?!)]+$/g, "")]); });
}
// 추가문제 시작: 교재 쪽을 만들어 전자책 화면으로. 못 만들면 전처럼 목록 화면(false)
function xbStart(title, area, list, back) {
  if (area !== "RC" || !/추가문제|나의 맞춤/.test(title) || !list || !list.length || ls("xboff") === "1") return false;
  if (!list.every(function (x) { return x && x.key && x.q && (x.q.options || []).length && !x.q.audio; })) return false;
  try { if (!document.createElement("canvas").getContext("2d")) return false; } catch (e) { return false; }
  var old = xbList(), o = { id: "bx" + Date.now().toString(36), t: title, b: back || "#/", k: list.map(function (x) { return x.key; }) };
  render('<div class="empty">문제를 교재 쪽으로 펼치는 중…</div>');
  xbMake(o, list).then(function () {
    old.slice(3).forEach(function (z) { try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf(z.id + ":") > 0 || k.slice(-z.id.length) === z.id) localStorage.removeItem(k); }); } catch (e) { } });
    ls("xbs", JSON.stringify([o].concat(old.slice(0, 3))));
    go("#/eb/" + o.id + "/1");
  }).catch(function (e) { console.error("추가문제 쪽", e); ls("xboff", "1"); try { mixQuiz(title, area, list, back); } finally { ls("xboff", "0"); } });
  return true;
}
function xbBack(id) { var o = xbList().filter(function (z) { return z.id === id; })[0]; return (XB[id] && XB[id].b) || (o && o.b) || "#/"; }
function xbBook(id) { var o = XB[id] || xbList().filter(function (z) { return z.id === id; })[0]; return o ? [{ id: id, nm: /맞춤/.test(o.t) ? "나의 맞춤 문제" : "추가문제" }] : []; }
function xbMeta(id) {
  if (EB.meta[id]) return Promise.resolve(EB.meta[id]);
  var o = xbList().filter(function (z) { return z.id === id; })[0]; if (!o) return Promise.reject(new Error("bx"));
  return wpLoadKeys(o.k, 0).then(function (L) { if (!L.length) throw new Error("bx"); return xbMake(o, L); });
}
// PART 6·7 문항의 원래 지문(빈칸 그대로)
function xbSet(x) { var m = /:s(\d+)-/.exec(x.key); return (m && x.sec && (x.sec.sets || [])[+m[1]]) || x.set; }
function xbBlocks(list) {
  var one = [], sets = [], at = {}, n = 0;
  list.forEach(function (x) {
    if (!x.set) { one.push(x); return; }
    var k = x.key.replace(/-[^-]*$/, ""); if (!at[k]) { at[k] = { set: xbSet(x), l: [] }; sets.push(at[k]); } at[k].l.push(x);
  });
  sets.forEach(function (s) { s.l.sort(function (a, b) { return (a.q.no || 0) - (b.q.no || 0); }); });
  function no(x) { x = Object.assign({}, x); x.n = ++n; return x; }
  return { one: one.map(no), sets: sets.map(function (s) { return { set: s.set, l: s.l.map(no), p: /^gb6/.test(s.l[0].key) || (s.l[0].sec || {}).part === 6 ? 6 : 7 }; }) };
}
var XB_NM = { monday: "월요일", tuesday: "화요일", wednesday: "수요일", thursday: "목요일", friday: "금요일", saturday: "토요일", sunday: "일요일", january: "1월", february: "2월", march: "3월", april: "4월", june: "6월", july: "7월", august: "8월", september: "9월", october: "10월", november: "11월", december: "12월", mr: "~ 씨 (남성)", ms: "~ 씨 (여성)", mrs: "~ 부인", dr: "~ 박사", ceo: "최고 경영자", "a.m": "오전", "p.m": "오후", "inc": "주식회사", ltd: "유한 회사" };
function xbCore(t) { return String(t).replace(/^[^A-Za-z0-9$€£]+|[^A-Za-z0-9%]+$/g, "").replace(/’/g, "'").toLowerCase(); }
// 단어 하나의 [품사, 뜻, 원형]
function xbGl(tok, g, D, opt) {
  var k = xbCore(tok), r = null; if (!k) return null;
  function gg(w) { var v = g && (g[w] || g[w.replace(/'/g, "’")]); return v || null; }
  if (/^may$/i.test(k) && /^May/.test(tok) && gg(k) && gg(k)[1] === "이름") return ["명사", "5월", ""];
  if (XB_NM[k] && (!gg(k) || /고유명사/.test(gg(k)[0]))) return ["명사", XB_NM[k], ""];
  r = opt ? D[k] || gg(k) : gg(k) || D[k];
  // 어휘 문제 선택지는 그 문제의 품사로 (park: 어휘 · 동사면 '주차하다')
  var wp = opt && opt.wp, al = r && D[k] === r && r[3]; if (wp && al && al[wp]) r = [wp, al[wp][0], al[wp][1] || ""];
  if (!opt && k === "her" && r && /^명사/.test(r[0])) r = ["명사", "그녀를, 그녀에게", ""];
  if (!r && /'s?$/.test(k)) {
    var b = k.replace(/'s?$/, ""), e = gg(b) || D[b] || (/s'$/.test(k) ? gg(b.replace(/s$/, "")) || D[b.replace(/s$/, "")] : null);
    r = XB_NM[b] ? ["형용사(소유격)", XB_NM[b] + "의"] : e && !/고유명사/.test(e[0]) && /명사/.test(e[0]) ? ["형용사(소유격)", String(e[1]).split(" / ")[0] + "의", b] : ["고유명사", "이름"];
  }
  if (!r && /\d/.test(k)) return ["숫자", String(tok).replace(/[.,;:?!]+$/, ""), ""];
  if (!r && /-/.test(k) && k.split("-").every(function (p) { return D[p] || gg(p); })) { var q = k.split("-").map(function (p) { return (gg(p) || D[p])[1].split(/[,/]/)[0].trim(); }); r = ["형용사", q.join(" + ")]; }
  if (!r && /^[A-Z]/.test(String(tok).replace(/^[^A-Za-z]+/, ""))) r = ["고유명사", "이름"];
  return r ? [r[0], r[1], r[2] || ""] : null;
}
// 이름은 여러 단어라도 한 번에 묶고 종류를 적는다
var XB_KD = [[/^(mr|ms|mrs|dr)\b/i, "인명", "사람 이름"], [/\b(hotel|inn|resort|lodge)$/i, "호텔명", "호텔 이름"], [/\b(restaurant|bistro|cafe|café|diner|grill|bakery)$/i, "식당·카페명", "식당·카페 이름"], [/\b(museum|gallery|theater|theatre|library|hall|center|centre|stadium|auditorium)$/i, "시설명", "시설 이름"], [/\b(street|avenue|road|boulevard|lane|drive|highway|bridge|route)$/i, "도로명", "길·다리 이름"], [/\b(university|college|school|institute|academy)$/i, "학교·기관명", "학교·기관 이름"], [/\b(county|city|park|lake|river|island|valley|beach|bay|mountain|mountains|town|village|district|station|airport)$/i, "지명", "지역·장소 이름"], [/\b(award|awards|prize)$/i, "상 이름", "상 이름"], [/\b(magazine|times|journal|gazette|daily|news|review|herald|tribune)$/i, "간행물명", "잡지·신문 이름"], [/\b(association|society|foundation|council|committee|department|agency|commission|board|club|union)$/i, "단체·부서명", "단체·부서 이름"], [/\b(festival|conference|fair|expo|convention|symposium)$/i, "행사명", "행사 이름"], [/\b(inc|ltd|co|corp|llc|corporation|company|industries|group|bank|airlines|airways|electronics|motors|enterprises|solutions|technologies|tech|systems|consulting|associates|partners|services|service|store|market|supermarket|furniture|foods|media|financial|insurance|pharmaceuticals|manufacturing|construction|logistics|software|press|publishing|appliances|auto|shop|supplies|laboratories|labs|clinic|hospital|properties|realty|studio|studios|design|designs|interiors|apparel|cosmetics|energy|telecom|communications|outfitters|boutique)$/i, "업체명", "업체(회사·매장) 이름"]];
function xbNames(d) {
  d.pn = []; var W = d.w, G = d.g, i = 0;
  function nm(j) { var w = W[j], e = w && w[4] >= 0 ? G[w[4]] : null; return !!e && (/^고유명사/.test(e[0]) || /^(mr|ms|mrs|dr)\.?$/i.test(w[6])) && /^[^A-Za-z]*[A-Z0-9]/.test(w[6]); }
  while (i < W.length) {
    if (!nm(i)) { i++; continue; }
    var j = i, L = [i];
    while (j + 1 < W.length && W[j].b === W[j + 1].b && nm(j + 1) && !/[,;:!?)]$|['’]s$/.test(W[j][6]) && !(/\.$/.test(W[j][6]) && !/^(mr|ms|mrs|dr|inc|co|ltd|corp|st|[a-z])\.$/i.test(W[j][6])) && !/^(mr|ms|mrs|dr)\.?$/i.test(W[j + 1][6])) L.push(++j);
    var tx = L.map(function (k) { return W[k][6]; }).join(" ").replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9.]+$/g, ""), key = tx.replace(/['’]s?$/, "").replace(/\.$/, ""), kd = /^(mayor|president|professor|prof|director|chef|senator|governor|manager|captain|judge|sir)\b[^,]* /i.test(key) ? [0, "인명", "사람 이름"] : XB_KD.filter(function (z) { return z[0].test(key); })[0], poss = /['’]s?$/.test(tx) ? " (소유격: ~의)" : "";
    var e0 = G[W[i][4]], own = L.length === 1 && e0[1] && e0[1] !== "이름" ? e0[1] : "";
    if (!(L.length === 1 && /^(mr|ms|mrs|dr)\.?$/i.test(W[i][6]))) d.pn.push([L, kd ? kd[1] : "고유명사", (own || (kd ? kd[2] : "이름")) + poss, tx]);
    i = j + 1;
  }
}
function xbMake(o, list) {
  return Promise.all([xbDict(), xbPh(list)]).then(function (z) { return z[0]; }).then(function (D) { return (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function () { return D; }); }).then(function (D) {
    var B = xbBlocks(list), id = o.id, W = XB_W, H = XB_H, KF = "'Pretendard Variable',Pretendard,'Noto Sans KR','Apple SD Gothic Neo','Malgun Gothic',sans-serif", EF = "Arial,Helvetica,sans-serif";
    var TOP = 118, BOT = H - 66, MX = 62, pages = [], P = null, cv, c, lv1 = B.one.some(function (x) { return x.q.lv; }), RO = realOn(), bid = 0;
    function font(b, s, f) { c.font = (b ? "700 " : "400 ") + s + "px " + (f || EF); }
    function newPage(part) {
      cv = document.createElement("canvas"); cv.width = W; cv.height = H; c = cv.getContext("2d");
      c.fillStyle = "#fff"; c.fillRect(0, 0, W, H); c.fillStyle = "#000"; c.fillRect(0, 0, W, 84); c.textBaseline = "alphabetic";
      P = { cv: cv, part: part, d: { w: [], g: [], a: [], t: [], q: [], qp: [], c: [], pn: [], pf: [], u: {}, x: {}, xp: 1 }, s: [] }; pages.push(P); return P;
    }
    // 글 한 덩이를 낱말 단위로 줄바꿈 (빈칸은 밑줄). draw=false면 높이만 잰다
    function put(t, x0, y, w, s, g, opt, draw, lh, bk, cx) {
      var own = !cx; if (draw && own) cx = xbCx(t);
      font(0, s); lh = lh || Math.round(s * 1.4); var sp = c.measureText(" ").width, x = x0, by = y + s, B0 = [], bw = s * 4.4, me = ++bid;
      String(t).split("\n").forEach(function (ln, li) {
        if (li) { x = x0; by += ln.trim() ? lh : Math.round(lh * .5); }
        ln.replace(/([^ -])—(?=\S)/g, "$1 — ").replace(/(-{3,}\s*\d*\s*-*|_{3,})/g, " $1 ").replace(/(-{3,}|_{3,})\s+([,.;:?!)])/g, "$1$2").split(/\s+/).filter(Boolean).forEach(function (tk) {
          var tk0 = tk; tk = tk.replace(/[\u2063\u2064]/g, "");
          var bl = /^([^-_]*)(-{3,}|_{3,})\s*(\d*)-*(.*)$/.exec(tk), no = bl && bl[3] && bk ? bk[bl[3]] : "", ww = bl ? bw + c.measureText(bl[1] + bl[4]).width : c.measureText(tk).width;
          if (x > x0 && x + ww > x0 + w) { x = x0; by += lh; }
          var ti = draw ? xbAt(cx, tk0) : -1;
          if (draw) {
            c.fillStyle = "#000";
            if (bl) {
              var p0 = bl[1] ? c.measureText(bl[1]).width : 0; if (bl[1]) c.fillText(bl[1], x, by);
              c.fillRect(x + p0, by + 4, bw, 2.4); if (no) { c.textAlign = "center"; font(1, s * .8); c.fillText("(" + no + ")", x + p0 + bw / 2, by - 1); c.textAlign = "left"; font(0, s); }
              if (bl[4]) c.fillText(bl[4], x + p0 + bw, by);
            } else {
              c.fillText(tk, x, by);
              var fk = cx.X && ti >= 0 && (!opt || cx.o.length > 1) && cx.X.t[ti] >= 0 ? cx.X.F.G[cx.X.t[ti]] : null, e = fk && fk[0] && fk[1] ? fk : xbGl(tk, g, D, opt), b = [x / W, (by - s * .96) / H, ww / W, s * 1.26 / H, -1, -1, tk]; b.b = me;
              if (e) { b[4] = P.d.g.length; P.d.g.push([e[0], e[1], e[2] || "", "", 0]); }
              if (ti >= 0) (cx.m[ti] = cx.m[ti] || []).push(P.d.w.length);
              P.d.w.push(b);
            }
            var l = B0[B0.length - 1]; if (l && l.by === by) l[2] = (x + ww) / W; else { l = [x / W, (by - s) / H, (x + ww) / W, (by + s * .3) / H]; l.by = by; B0.push(l); }
          }
          x += ww + sp;
        });
      });
      if (draw && own) xbPut(P.d, cx);
      return { h: by + Math.round(s * .42) - y, b: B0.map(function (l) { return l.slice(0, 4); }) };
    }
    function kwrap(t, w, s) { font(0, s, KF); var out = [], cur = ""; String(t).split(/(\s+)/).forEach(function (k) { if (cur && c.measureText(cur + k).width > w) { out.push(cur); cur = k.trim(); } else cur += k; }); if (cur.trim()) out.push(cur); return out; }
    // 문제 하나: 번호 · 문장 · 선택지 · OMR 자리 (높이를 돌려준다)
    function quest(x, x0, y, w, s, draw) {
      var q = x.q, set = x._g ? { g: x._g } : null, g = set ? set.g : q.g, ind = s * 2, y0 = y, L4 = "ABCD", O = q.options || [], S = null, OP = { wp: (/^어휘 · (명사|동사|형용사|부사)/.exec(q.sub || "") || [])[1] }, t = String(q.q || "").trim();
      if (draw) { font(1, s); c.fillStyle = "#000"; c.fillText(x.n + ".", x0, y + s); }
      if (t) { S = put(t, x0 + ind, y, w - ind, s, g, 0, draw); y += S.h + 8; }
      font(0, s); var ow = (w - ind) / 2, lw = s * 1.75, two = O.every(function (z) { return c.measureText(z).width + lw < ow - 30; }), ob = [];
      for (var i = 0; i < O.length; i += two ? 2 : 1) {
        var hh = 0;
        for (var j = i; j < Math.min(O.length, i + (two ? 2 : 1)); j++) {
          var ox = x0 + ind + (two && j % 2 ? ow : 0);
          if (draw) { font(0, s); c.fillStyle = "#000"; c.fillText("(" + L4[j] + ")", ox, y + s); }
          var r = put(O[j], ox + lw, y, (two ? ow : w - ind) - lw, s, g, OP, draw); hh = Math.max(hh, r.h); ob[j] = r.b;
        }
        y += hh + 4;
      }
      if (q.lv && q.hint && !RO && !set) {
        var hl = kwrap("풀이 포인트  " + q.hint, w - ind, s * .76); if (draw) { c.fillStyle = "#B3400F"; hl.forEach(function (l, i) { c.fillText(l, x0 + ind, y + s * .95 + i * s * 1.05); }); } y += hl.length * s * 1.05 + 6;
      }
      y += 8;
      if (draw) {
        P.d.qp.push([(x0 + ind) / W, y / H, Math.min(.99, (x0 + w) / W)]);
        var sub = q.sub || q.qtype || x.type || "";
        P.d.q.push({ n: x.n, label: String(x.n), a: q.answer, k: O.length, ex: q.explain || "", tr: q.translation || "", y: sub, _pt: x.p || 5, xb: x });
        if (S) { P.s.push([t.replace(/-{3,}/g, "_______"), S.b]); ob.forEach(function (b, j) { P.s.push([t.replace(/-{3,}/g, "_______") + " — (" + L4[j] + ") " + O[j], b]); }); }
      }
      return y + 62 - y0;
    }
    function rules(x0, w, y0, y1) { c.strokeStyle = "#C9CED6"; c.lineWidth = 1.5; c.setLineDash([3, 6]); for (var y = y0 + 40; y <= y1 - 14; y += 46) { c.beginPath(); c.moveTo(x0, y); c.lineTo(x0 + w, y); c.stroke(); } c.setLineDash([]); }
    newPage(5); pages.pop(); P = null;
    // PART 5: 세 단
    var CG = 78, CW = (W - 2 * MX - 2 * CG) / 3, FS = 29, col = 3, cols = [], last = null, cur = [], used = 0, MAXQ = lv1 ? 5 : 4;
    B.one.forEach(function (x) {
      var head = x.q.lv && x.q.sub !== last ? x.q.sub : "", h = quest(x, 0, 0, CW, FS, false) + (head ? 62 : 0); last = x.q.sub;
      if (cur.length && (cur.length >= MAXQ || used + h + 26 > BOT - TOP)) { cols.push(cur); cur = []; used = 0; if (x.q.lv && !head) { head = x.q.sub; h += 62; } }
      cur.push({ x: x, h: h, head: head }); used += h + 26;
    });
    if (cur.length) cols.push(cur);
    cols.forEach(function (L, ci) {
      if (ci % 3 === 0) { newPage(5); c.fillStyle = "#B9BEC7"; [1, 2].forEach(function (k) { c.fillRect(MX + k * (CW + CG) - CG / 2, TOP - 6, 1.6, BOT - TOP + 10); }); }
      var x0 = MX + (ci % 3) * (CW + CG), y = TOP, tot = L.reduce(function (a, z) { return a + z.h; }, 0), gap = Math.max(26, Math.min(L.length < MAXQ ? 120 : 400, (BOT - TOP - tot) / L.length));
      L.forEach(function (z) {
        if (z.head) { c.fillStyle = "#1E8E5A"; c.fillRect(x0, y, CW, 42); c.fillStyle = "#fff"; font(1, 23, KF); c.fillText("유형 · " + z.head, x0 + 16, y + 29); y += 62; }
        var hh = z.h - (z.head ? 62 : 0); quest(z.x, x0, y, CW, FS, true); rules(x0, CW, y + hh, y + hh + gap); y += hh + gap;
      });
    });
    // PART 6·7: 한쪽에 지문 하나 + 그 문제
    var HG = 110, HW = (W - 2 * MX - HG) / 2;
    B.sets.forEach(function (s) {
      var x0 = MX, hy = TOP, bk = {}, pv = String((s.set || {}).passage || ""), g = (s.set || {}).g || {}, sz = 27, f = s.l[0].n, e = s.l[s.l.length - 1].n;
      s.l.forEach(function (x) { bk[x.q.no] = x.n; x._g = g; x.p = s.p; });
      // 이번에 안 나오는 빈칸은 정답을 채워 둔다
      pv = pv.replace(/^Questions? [^\n]*refer[^\n]*\n+/, function (h) { return h.replace(/\d+\s*[-–]\s*\d+|\d+/, f === e ? f : f + "-" + e).replace(/^Questions?/, f === e ? "Question" : "Questions").replace(/refer(s?) to/, f === e ? "refers to" : "refer to"); })
        .replace(/-{2,}(\d{3})-{2,}/g, function (a, no) { if (bk[no]) return a; var q = ((s.set || {}).questions || []).filter(function (z) { return +z.no === +no; })[0]; return q ? String(q.options[q.answer]).split(/\s+/).map(function (w) { return "\u2063" + w; }).join(" ") + "\u2064" : a; });
      var hd = /^Questions? [^\n]{0,}/.exec(pv); hd = hd ? hd[0] : ""; pv = pv.slice(hd.length).replace(/^\n+/, "");
      function lay(draw) {
        var cx = xbCx((s.set || {}).passage), y = hy; if (hd) y += put(hd, x0, y, HW, sz * .95, g, 0, draw, 0, null, cx).h + 14;
        var yb = y; y += 24; var r = put(pv, x0 + 28, y, HW - 56, sz, g, 0, draw, Math.round(sz * 1.5), bk, cx); y += r.h + 20; if (draw) xbPut(P.d, cx);
        if (draw) { c.strokeStyle = "#000"; c.lineWidth = 2; c.strokeRect(x0, yb, HW, y - yb); }
        y += 30; s.l.forEach(function (x) { y += quest(x, x0, y, HW, sz, draw) + 16; }); return y;
      }
      function pg() { newPage(s.p); P.half = 0; P.y = TOP; c.fillStyle = "#B9BEC7"; c.fillRect(W / 2 - 1, TOP - 6, 1.6, BOT - TOP + 10); }
      var need = lay(false) - TOP;
      if (!P || P.part !== s.p || P.half == null) pg();
      else if (P.y > TOP && P.y + need > BOT) { if (P.half) pg(); else { P.half = 1; P.y = TOP; } }
      x0 = MX + P.half * (HW + HG); hy = P.y;
      while (lay(false) > BOT && sz > 17) sz -= 1;
      P.y = lay(true) + 44;
    });
    var N = pages.length, lab = lv1 ? "초급 · 기초 RC 입문" : "중급 · 정기토익 기출";
    pages.forEach(function (p, i) {
      c = p.cv.getContext("2d"); c.textAlign = "left"; c.fillStyle = "#fff"; font(1, 27); c.fillText("MAKETOEIC", MX, 53); font(0, 23, KF); c.fillStyle = "#DADDE3"; c.fillText("PART " + p.part + "  " + (/맞춤/.test(o.t) ? "나의 맞춤 문제" : "유형별 강화 추가문제"), MX + 200, 52);
      c.textAlign = "right"; font(1, 23, KF); c.fillStyle = "#fff"; c.fillText(p.part === 5 ? lab : "기초 변형", W - MX, 52);
      c.textAlign = "center"; c.fillStyle = "#000"; c.fillRect(W / 2 - 46, H - 44, 92, 32); c.fillStyle = "#fff"; font(1, 21); c.fillText((i + 1) + " / " + N, W / 2, H - 20); c.textAlign = "left";
      xbNames(p.d); p.d.pf.forEach(function (f) { p.d.pn = p.d.pn.filter(function (z) { return !z[0].some(function (i) { return f[0].indexOf(i) >= 0; }); }); p.d.pn.push(f); }); p.d.w.forEach(function (w) { delete w.b; });
    });
    return Promise.all(pages.map(function (p) { return new Promise(function (res, rej) { p.cv.toBlob(function (b) { if (!b) return rej(new Error("blob")); p.cv.width = p.cv.height = 0; res(URL.createObjectURL(b)); }, "image/png"); }); })).then(function (U) {
      var toc = [], pt = 0; pages.forEach(function (p, i) { if (p.part !== pt) { toc.push({ area: "RC", t: "PART " + p.part + (/맞춤/.test(o.t) ? " 맞춤 문제" : " 추가문제"), p: i + 1, e: i + 1 }); pt = p.part; } else toc[toc.length - 1].e = i + 1; });
      pages.forEach(function (p, i) { p.d.q.forEach(function (q) { q.pg = i + 1; }); EB.page[id + ":" + (i + 1)] = p.d; if (typeof VXS !== "undefined") VXS[id + ":" + (i + 1)] = Promise.resolve(p.s); });
      XB[id] = { id: id, t: o.t, b: o.b, u: U, pg: pages.map(function (p) { return p.d.q; }) }; GB_BOOKS[id] = 1;
      return (EB.meta[id] = { n: N, v: 1, toc: toc, au: {} });
    });
  });
}
function xbImg(id, n, u) { return XB[id] ? XB[id].u[n - 1] || "" : u; }
function xbPick(id, n) { try { return JSON.parse(ls("ebq:" + id + ":" + n) || "{}") || {}; } catch (e) { return {}; } }
// 채점 기록은 원래 문제 키로
function xbSave(Q, st) {
  Q.forEach(function (q, i) {
    var p = st.p[i] == null ? -1 : +st.p[i], g = p === q.a, k = q.xb.key, prev = S.prog[k]; S.prog[k] = [p, g, prev ? prev[2] + 1 : 1];
    if (S.token) api("save_progress", { p_token: S.token, p_item: k, p_chosen: p, p_correct: g }).catch(function () { });
  });
}
function xbRows(Q, st) { return Q.map(function (q, i) { var x = q.xb; return { key: x.key, q: Object.assign({}, x.q, { no: x.n }), set: x.set || null, mine: st.p[i] == null ? -1 : st.p[i], ok: st.p[i] === q.a, type: x.q.qtype || q.y, pt: q._pt }; }); }
function xbNote(id, n, st) {
  var X = XB[id], R = xbRows(X.pg[n - 1], st), by = {}, d = new Date(); R.forEach(function (r) { (by[r.pt] = by[r.pt] || []).push(r); });
  MKONOTE.open({ name: (S.profile || {}).name || "", title: X.t + " · " + n + "쪽", date: d.getFullYear() + "." + (d.getMonth() + 1) + "." + d.getDate(), parts: Object.keys(by).map(function (p) { return { part: +p, title: "추가문제", list: by[p] }; }) });
}
function xbPractice(id, n, part, Q, st) {
  var L = xbRows(Q, st).filter(function (r) { return r.pt === part; }), wt = {}; L.forEach(function (r) { if (!r.ok && r.type) wt[r.type] = (wt[r.type] || 0) + 1; });
  ON_N = 50; ON_CTX = id + "-" + n; ON_SID[part] = id + "-" + n; ON_PL[part] = L; onPractice(part, wt, xbBack(id));
}
// 채점 뒤: 전체 점수 + 문제별 해설 (추가문제 해설과 같은 내용)
function xbExCat(Q, st) {
  var id = (/^#\/eb\/(bx\w+)/.exec(location.hash) || [])[1], X = XB[id], LT = "ABCD"; if (!X) return "";
  var all = 0, done = 0, ok = 0, left = []; X.pg.forEach(function (L, i) { var s = L === Q ? st : xbPick(id, i + 1); all += L.length; if (!s.g) { left.push(i + 1); return; } done += L.length; L.forEach(function (q, j) { if ((s.p || {})[j] === q.a) ok++; }); });
  var rows = Q.map(function (q, i) {
    var p = st.p[i], g = p === q.a, x = q.xb, z = x.q, set = x.set;
    var hd = p == null ? `<span style="color:#C8202B">✘ 안 풂 · 정답 ${LT[q.a]}</span>` : g ? `<span style="color:#1E8E5A">✔ 정답 ${LT[q.a]}</span>` : `<span style="color:#C8202B">✘ 내 답 ${LT[p]} → 정답 ${LT[q.a]}</span>`;
    return `<details ${g ? "" : "open"} style="border-top:1px solid var(--line);padding:9px 0"><summary style="cursor:pointer;font-weight:900;font-size:15px;display:flex;gap:10px;align-items:center"><span style="min-width:34px;color:#172844">${x.n}.</span>${hd}<small style="margin-left:auto;font-weight:700;color:#33404F">${esc(String(q.y).replace(/^PART \d · /, ""))}</small></summary>
      ${z.q ? `<div style="font-weight:700;line-height:1.6;margin:8px 0">${esc(z.q).replace(/-{3,}/g, "<u style=\"color:#C2410C\">&nbsp;" + esc(z.options[z.answer]) + "&nbsp;</u>")}</div>` : ""}
      <div class="ex">${z.translation ? `<p><b class="lb2">해석</b> ${esc(z.translation)}</p>` : ""}${!set && window.MKLEC ? MKLEC(z) : ""}${fmtExplain(!set && window.MKEX ? MKEX(z) : z.explain)}${z.vocab ? vocHtml(z.vocab) : ""}</div>${g ? "" : wpFixHtml(z, set)}<div style="overflow:hidden;margin-top:6px">${bmBtn(x.key)}</div></details>`;
  }).join("");
  return `<div style="margin-top:12px;border:2px solid #1E8E5A;border-radius:14px;padding:12px;background:#F1FBF5"><b style="font-size:16px">전체 ${all}문제 중 ${done}문제 제출 · 정답 ${ok}개 (${pct(ok, done)}%)</b>${left.length ? `<button class="btn" data-xbgo="#/eb/${id}/${left[0]}" style="margin-top:10px">안 푼 쪽으로 (${left[0]}쪽) ▶</button>` : ""}<button class="btn ghost" data-xbgo="back" style="margin-top:8px">목록으로</button></div>
    <div style="margin-top:12px;border:2px solid #172844;border-radius:14px;padding:10px 12px;background:#fff"><b style="font-size:16px">해설 · 해석</b><p style="margin:2px 0 4px;font-size:13px;color:#33404F">문제 번호를 누르면 해설과 해석이 열려요.</p>${rows}</div>`;
}
function xbBind(id, box) {
  if (!xbIs(id)) return; bindBm();
  box.querySelectorAll("[data-xbgo]").forEach(function (b) { b.onclick = function () { ebHide(); ebSideClose(); if (b.dataset.xbgo === "back") go(xbBack(id)); else mkFlip(b.dataset.xbgo); }; });
}
*/});
window.MKST_PATCHES = (window.MKST_PATCHES || []).concat([
 ["function ebMeta(id) {\n", FN + "\nfunction ebMeta(id) {\n  if (xbIs(id)) return xbMeta(id);\n"],
 ["function ebPage(id, n) {\n", "function ebPage(id, n) {\n  if (xbIs(id)) return xbMeta(id).then(function () { return EB.page[id + \":\" + n]; });\n"],
 // 전자책 화면에서 추가문제 책을 알아보게
 ["var ser = curSer(), bk = (id === \"l5\" ?", "var ser = curSer(), bk = (xbIs(id) ? xbBook(id) : id === \"l5\" ?"],
 ["b.onclick = function () { ebHide(); ebSideClose(); go(/^l\\d/.test(id) ? \"#/lc5\" : /^r\\d/.test(id) ? \"#/eb/all/\" + ser + \"/rm\" : ls(\"eball\") === \"1\" ? \"#/eb/all/\" + ser : \"#/eb\"); }; });", "b.onclick = function () { ebHide(); ebSideClose(); go(xbIs(id) ? xbBack(id) : /^l\\d/.test(id) ? \"#/lc5\" : /^r\\d/.test(id) ? \"#/eb/all/\" + ser + \"/rm\" : ls(\"eball\") === \"1\" ? \"#/eb/all/\" + ser : \"#/eb\"); }; });\n    if (xbIs(id)) app.querySelectorAll('[data-go=\"#/eb\"],[data-go=\"#/eb/all\"]').forEach(function (b) { b.textContent = \"목록으로\"; b.onclick = function () { ebHide(); ebSideClose(); go(xbBack(id)); }; });"],
 ["src=\"${EB_BASE + id}/i/${n}${lc5Img(id, n)}.webp?v=${m.v || 1}\"", "src=\"${xbImg(id, n, EB_BASE + id + \"/i/\" + n + lc5Img(id, n) + \".webp?v=\" + (m.v || 1))}\""],
 ["pre.src = EB_BASE + id + \"/i/\" + (n + 1) + lc5Img(id, n + 1) + \".webp?v=\" + (m.v || 1);", "pre.src = xbImg(id, n + 1, EB_BASE + id + \"/i/\" + (n + 1) + lc5Img(id, n + 1) + \".webp?v=\" + (m.v || 1));"],
 ["ebImgJpeg(EB_BASE + id + \"/i/\" + p + \".webp?v=\" + (m.v || 1))", "ebImgJpeg(xbImg(id, p, EB_BASE + id + \"/i/\" + p + \".webp?v=\" + (m.v || 1)))"],
 ["ebLoadImg(EB_BASE + id + \"/i/\" + p + \".webp?v=\" + (m.v || 1))", "ebLoadImg(xbImg(id, p, EB_BASE + id + \"/i/\" + p + \".webp?v=\" + (m.v || 1)))"],
 ["src=\"${EB_BASE + id}/i/${p}.webp?v=${m.v || 1}\"></span>", "src=\"${xbImg(id, p, EB_BASE + id + \"/i/\" + p + \".webp?v=\" + (m.v || 1))}\"></span>"],
 // 문제 풀기 · 채점 · 오답노트
 ["function ebFill(id, n, d) {\n", "function ebFill(id, n, d) {\n  if (xbIs(id)) { d.q.xb = 1; return; }\n"],
 ["function ebNoteSave(id, n, Q, st) {\n", "function ebNoteSave(id, n, Q, st) {\n  if (xbIs(id)) return xbSave(Q, st);\n"],
 ["function ebNoteOpen(id, n, d, st) {\n", "function ebNoteOpen(id, n, d, st) {\n  if (xbIs(id) && window.MKONOTE) return xbNote(id, n, st);\n"],
 ["function ebPractice(id, n, part, Q, st) {\n", "function ebPractice(id, n, part, Q, st) {\n  if (xbIs(id)) return xbPractice(id, n, part, Q, st);\n"],
 ["function ebExCat(Q, st) {\n", "function ebExCat(Q, st) {\n  if (Q.xb) return xbExCat(Q, st);\n"],
 ["    var go2 = box.querySelector(\"#eb-qgo\");", "    xbBind(id, box);\n    var go2 = box.querySelector(\"#eb-qgo\");"],
 // 추측으로 붙이는 주어·목적어 표시는 추가문제 쪽에서는 끔 (문장 분석 자료가 없음)
 ["  function ebNounRole(i) {\n", "  function ebNounRole(i) {\n    if (xbIs((EB.cur || {}).id)) return null;\n"],
 // 이용권 · 수업 기간 확인: RC 추가문제를 낼 수 있는 학생이면 열림
 ["  if (r === \"eb\" && (h[1] === \"voc\" || h[1] === \"note\")) return true;\n", "  if (r === \"eb\" && (h[1] === \"voc\" || h[1] === \"note\" || xbIs(h[1]))) return true;\n"],
 ["!(r === \"eb\" && (h[1] === \"voc\" || h[1] === \"note\"))) return viewPkOnly;", "!(r === \"eb\" && (h[1] === \"voc\" || h[1] === \"note\" || xbIs(h[1])))) return viewPkOnly;"],
 // 추가문제 · 맞춤문제 시작
 ["  var sec = mixSec(title, area, list);\n  Q = {", "  if (xbStart(title, area, list, back)) return;\n  var sec = mixSec(title, area, list);\n  Q = {"],
 ["  if (area === \"LC\") list = list.slice().sort(", "  if (area === \"RC\" && xbStart(\"나의 맞춤 \" + list.length + \"문제\", area, list, back)) return;\n  if (area === \"LC\") list = list.slice().sort("]
]);
})();
