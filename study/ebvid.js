/* 교재 전자책 > 📁 수업 영상 (2026-12-01)
   - 교재 전자책 목록 아래 '원본 PDF 받기' 다음에 '수업 영상' 폴더 → 누르면 #/ebv/<Season> 영상 목록 → 골라 재생
   - Season 1 = 교재1 RC PART 7 해설강의 40개 (ebvid-data.js, window.MKST_EBV), 영상 = R2 MKST_EBV_BASE + "s1/p7_01.mp4"
   - d(길이)가 0인 영상은 '준비 중'으로 보인다. 재생 도구는 player.js가 자동으로 붙인다.
   - get_app 코드에 문자열 패치로 덧붙임 — ebook.js 다음에 불러와야 한다. */
(function () {
function T(f) { var s = f.toString(); return s.slice(s.indexOf("/*") + 2, s.lastIndexOf("*/")); }
var FN = T(function () {/*// 교재 수업 영상 — study/ebvid.js
function ebvCats(ser) { return (window.MKST_EBV || {})[ser] || []; }
function ebvAll(ser) { var o = []; ebvCats(ser).forEach(function (c, ci) { (c.l || []).forEach(function (l) { o.push(Object.assign({ ci: ci }, l)); }); }); return o; }
function ebvNm(l) { return l.h ? esc(l.h) : l.r + "번 · " + esc(l.t); }
function ebvSrc(ser, l) { var q = l.v ? "?v=" + l.v : ""; return ebvSrc0(ser, l) + q; }
function ebvSrc0(ser, l) { if (l.src) return l.src; if (l.u) return (window.MKST_EBV_BASE || "") + l.u; if (l.f) return (window.MKST_EBV_BASE || "") + "s" + ser + "/" + l.f; return (window.MKST_EBV_BASE || "") + "s" + ser + "/p7_" + (l.n < 10 ? "0" : "") + l.n + ".mp4"; }
function ebVidFolder(ser) {
  if (ls("ebtab") === "1" || ls("ebtab") === "2") return ""; // 기초 RC 입문·풀패키지 전자책에는 시즌 수업 영상 안 보임 (2026-12-11)
  var BX = "파트5 기초 해설강의"; // 목차 위 주황 칸에 이미 있어서 수업 영상 폴더에선 뺌 (중복 제거, 2026-12-12)
  var L = ebvAll(ser).filter(function (l) { return (ebvCats(ser)[l.ci] || {}).c !== BX; }); if (!L.length) return "";
  var on = L.filter(function (l) { return l.d; }).length; (typeof tblOf === "function" ? tblOf(ser) : []).forEach(function (tc) { if (tc.c === "PART 2 교재 예문 해설강의" || tc.c === "PART 3·4 기출예문 해설강의") tc.l.forEach(function (tl) { on += (tl.qs || []).length; }); });
  var nc = ebvCats(ser).filter(function (c) { return c.c !== BX && (c.l || []).some(function (l) { return l.d; }); }).length;
  return `<div class="eb-fd"><b>🎬 수업영상 골라보기 <small>Season ${ser}</small></b><button class="row" data-go="#/ebv/${ser}"><span class="pill" style="background:#E95721;color:#fff">영상</span><span class="t"><b>카테고리별로 골라 보기</b><small>${on ? "PART 2 · 3·4 · 5 · 7 · " + on + "개 영상 · 누르면 열려요" : "영상 올리는 중 — 곧 열려요"}</small></span>›</button></div>`;
}
function viewEbVid(ser) {
  ebStyle();
  if (allowedSeries().indexOf(ser) < 0) { render(topbar("수업 영상") + '<div class="empty">이 Season은 수강 기간에 포함되지 않았어요.</div>'); bindCommon(); return; }
  var C = ebvCats(ser), L = ebvAll(ser), cur = -1;
  if (typeof bc === "undefined" || !bc) L = L.filter(function (l) { return (C[l.ci] || {}).c !== "파트5 기초 해설강의"; });
  if (typeof bc === "undefined" || !bc) {   // 교재 LC 새 예문 해설강의(PART 2 · PART 3·4)도 골라보기에 (2026-12-20)
    C = C.slice(); var TB = typeof tblOf === "function" ? tblOf(ser) : [], tsrc = function (k) { return typeof tbSrc === "function" ? tbSrc(window.MKST_TBL_BASE || "", k) : (window.MKST_TBL_BASE || "") + k + ".mp4"; }, nn = 90000;
    TB.forEach(function (tc) {
      var g = tc.c === "PART 2 교재 예문 해설강의" ? "PART 2" : tc.c === "PART 3·4 기출예문 해설강의" ? "PART 3·4" : ""; if (!g) return;
      tc.l.forEach(function (tl) {
        var ci = C.length; C.push({ c: tc.c + " · " + tl.t, g: g, nm: g === "PART 2" ? tl.t + " 예문 해설" : "기출예문 " + tl.t, l: [] });
        (tl.qs || []).forEach(function (q, qi) { L.push({ ci: ci, n: nn++, pn: qi + 1, h: (g === "PART 2" ? "" : tl.t + " ") + q.lab, t: q.lab, k: g === "PART 2" ? "PART 2 예문 해설강의" : "PART 3·4 기출예문 해설강의", d: q.d, src: tsrc(q.k) }); });
      });
    });
  }
  if (!L.length) { render(topbar("수업 영상") + '<div class="empty">Season ' + ser + ' 수업 영상은 곧 열려요.</div>'); bindCommon(); return; }
  render(topbar("수업 영상") +
    `<div style="position:sticky;top:0;z-index:5;border-radius:14px;overflow:hidden;background:#000;margin-bottom:8px"><video id="ebv-v" controls playsinline preload="none" style="display:block;width:100%;aspect-ratio:16/9;background:#000"></video></div>` +
    `<p id="ebv-now" style="margin:0 2px 10px;color:#33404F;font-size:14px">아래에서 영상을 고르면 바로 재생돼요.</p>` +
    (function () {
      var G = [], gi = {};
      function gOf(q, c) { if (c && c.g) return c.g; return /^LC/.test(q) ? "PART 3·4" : /^RC PART 5 (기출)?문법/.test(q) ? "PART 5 문법" : /^RC PART 5 기출어휘/.test(q) ? "PART 5 어휘" : /PART 7/.test(q) ? "PART 7 독해" : /^LC/.test(q) ? "LC PART 3·4" : /기초/.test(q) ? "기초 해설강의" : q; }
      C.forEach(function (c, ci) { var n = L.filter(function (l) { return l.ci === ci; }).length; if (!n) return; var g = gOf(c.c, c); if (!(g in gi)) { gi[g] = G.length; G.push({ g: g, c: [], n: 0 }); } G[gi[g]].c.push(ci); G[gi[g]].n += n; });
      var ORD = ["PART 2", "PART 3·4", "PART 5 문법", "PART 5 어휘", "PART 7 독해"]; G.sort(function (a, b) { var x = ORD.indexOf(a.g), y = ORD.indexOf(b.g); return (x < 0 ? 99 : x) - (y < 0 ? 99 : y); });
      G.forEach(function (G1) { G1.c.sort(function (a, b) { return (C[a].g ? 0 : 1) - (C[b].g ? 0 : 1) || a - b; }); });
      return G.map(function (G1) {
        var one = G1.c.length === 1;
        return `<details class="ebv-cat" style="border:1.5px solid #172844;border-radius:14px;background:#fff;margin:0 0 10px;overflow:hidden"><summary style="list-style:none;cursor:pointer;display:flex;align-items:center;gap:8px;padding:15px 16px;font-weight:900;font-size:16px;color:#172844"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="1.8"><path d="M2 7V5a2 2 0 0 1 2-2h5l3 3h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7zM2 10h20"/></svg><span style="flex:1">${esc(G1.g)}</span><small style="color:#5B6573;font-weight:700">${G1.n}개</small><span class="ebv-ar" aria-hidden="true"></span></summary><div style="display:grid;gap:6px;padding:0 10px 12px">` +
          G1.c.map(function (ci) { var nm = C[ci].nm || C[ci].c.replace(/^LC PART 3·4 /, "").replace(/^RC PART 5 문법 /, "").replace(/^RC PART 5 기출문법 /, "기출문법 ").replace(/^RC PART 5 기출어휘 /, "기출어휘 "); return (one ? "" : `<div class="grp" style="margin:8px 2px 2px">${esc(nm)}</div>`) + L.map(function (l, i) {
        if (l.ci !== ci) return "";
        var t = `<b>${ebvNm(l)}</b>`;
        if (!l.d) return `<div class="row" style="cursor:default"><span class="pill n">${l.pn || l.n}</span><span class="t">${t}<small>영상 올리는 중 — 곧 열려요</small></span></div>`;
        return `<button class="row" data-ebv="${i}"><span class="pill n">${l.pn || l.n}</span><span class="t">${t}<small>${esc(l.k)} · ${Math.floor(l.d / 60)}분 ${Math.round(l.d % 60)}초</small></span>›</button>`;
      }).join(""); }).join("") + `</div></details>`;
      }).join("");
    })() +
    `<div style="display:grid;gap:8px;margin-top:12px"><button class="btn ghost" data-go="#/eb">교재 전자책으로</button></div>`);
  bindCommon();
  var v = app.querySelector("#ebv-v"), now = app.querySelector("#ebv-now");
  function mark() { app.querySelectorAll("[data-ebv]").forEach(function (b) { var on = +b.dataset.ebv === cur; b.setAttribute("aria-current",String(on)); b.style.borderColor = on ? "#F26B1D" : ""; b.style.background = on ? "#FFF4EC" : ""; b.querySelector(".pill").className = "pill " + (on ? "o" : "n"); }); }
  function pick(i, play) {
    cur = i; mark(); var l = L[i]; ls("ebv:" + ser, String(i));
    now.innerHTML = `<b>${ebvNm(l)}</b> ${play ? "재생 중" : "· 재생 버튼을 눌러 주세요"}`;
    v.src = ebvSrc(ser, l);
    if (play) { var pr = v.play(); if (pr && pr.catch) pr.catch(function () { }); }
  }
  v.addEventListener("ended", function () { var nx = cur + 1; while (nx < L.length && !L[nx].d) nx++; if (cur >= 0 && nx < L.length) pick(nx, true); else if (cur >= 0) now.innerHTML = "✓ 영상을 다 봤어요."; });
  v.addEventListener("play", function () { if (cur >= 0) now.innerHTML = `<b>${ebvNm(L[cur])}</b> 재생 중`; });
  v.addEventListener("error", function () { if (cur >= 0) now.innerHTML = "영상을 불러오지 못했어요. 잠시 뒤 다시 눌러 주세요."; });
  app.querySelectorAll("[data-ebv]").forEach(function (b) { b.onclick = function () { pick(+b.dataset.ebv, true); window.scrollTo({ top: 0, behavior: "smooth" }); }; });

  var last = +(ls("ebv:" + ser) || -1), first = L[last] && L[last].d ? last : L.findIndex(function (l) { return l.d; });
  if (first >= 0) { pick(first, false); }
}
// 전자책 쪽 안: 해당 문제(세트 마지막 문항) 아래 · 지문 해석 줄에 '▶ 해설영상' 버튼 → 그 자리에서 영상 창
function ebvHere() { var m = /^#\/eb\/([br]\d+)\/(\d+)/.exec(location.hash); return m ? { id: m[1], n: +m[2] } : null; }
function ebvBook(id) { var o = null; Object.keys(EB_BOOKS).forEach(function (k) { EB_BOOKS[k].forEach(function (b) { if (b.id === id) o = +k; }); }); return o; }
function ebvOnPage() { var h = ebvHere(); if (!h) return []; var ser = ebvBook(h.id); if (!ser || allowedSeries().indexOf(ser) < 0) return []; return ebvAll(ser).filter(function (l) { return l.p === h.n; }).map(function (l) { return Object.assign({ ser: ser }, l); }); }
function ebvBtn(l, big) {
  var lb = l.lb || (l.r + "번 해설영상");
  if (!l.d) return `<div class="ebv-qb off">🎬 ${lb} — 곧 열려요</div>`;
  return `<button class="ebv-qb${big ? " big" : ""}" data-ebvq="${l.ser}:${l.n}">▶ ${lb} <small>${Math.floor(l.d / 60)}분 ${Math.round(l.d % 60)}초</small></button>`;
}
// A급과제 문항별 새 해설영상(agvid-data.js: MKST_AG, MKST_AGQ[책][쪽][문항순번] = [영상키]) — 2026-12-10
function agIdx() { if (window.__agIdx) return window.__agIdx; var o = {}; Object.keys(window.MKST_AG || {}).forEach(function (s) { Object.keys(MKST_AG[s]).forEach(function (r) { MKST_AG[s][r].forEach(function (l) { o[l.u] = Object.assign({ s: +s, r: +r }, l); }); }); }); return (window.__agIdx = o); }
function agOnQ(h, i) { var Q = ((window.MKST_AGQ || {})[h.id] || {})[h.n]; if (!Q || !Q[i]) return []; var X = agIdx(); return Q[i].map(function (k) { return X[k]; }).filter(function (l) { return l && allowedSeries().indexOf(l.s) >= 0; }); }
function agPageHas(h) { return !!(((window.MKST_AGQ || {})[h.id] || {})[h.n]); }
function agNm(l) { return "A급 과제 " + l.r + "회 " + (l.p === 5 ? (l.g.replace("PART 5", "").trim() ? l.g.replace("PART 5", "").trim() + " " : "") : "") + l.t + " 해설영상"; }
function agBtn(l) { return `<button class="ebv-qb big" data-agv="${esc(window.MKST_AG_URL(l.u))}" data-agt="${esc(agNm(l))}">▶ ${esc(agNm(l))} <small>${Math.floor(l.d / 60)}분 ${Math.round(l.d % 60)}초</small></button>`; }
// 풀패키지 RC 모의고사 전자책(r1·r2·r3): 문제마다 기출 Season 해설영상(rcmock-data.js MKST_RCM) — 2026-12-13
function rcmBk(h) { return h && /^r\d$/.test(h.id) ? +h.id.slice(1) : 0; }
function rcmVid(ser, q) {
  var L = (((window.MKST_RCM || {})[ser] || {})[q.r]) || [], n = +q.n;
  return L.filter(function (l) { var m = /(\d+)\s*-\s*(\d+)/.exec(l.t || ""), a = m ? +m[1] : l.n, b = m ? +m[2] : l.n; return n >= a && n <= b; })[0] || null;
}
function rcmEnd(l) { var m = /(\d+)\s*-\s*(\d+)/.exec(l.t || ""); return m ? +m[2] : l.n; }
function rcmShowAt(Q, i, l) { if (!l) return false; var nx = Q[i + 1]; return !(nx && nx.r === Q[i].r && +nx.n <= rcmEnd(l) && +nx.n > +Q[i].n); }
function rcmLb(l) { return /-/.test(l.t || "") ? l.t.replace("번", "") + " 해설" : "해설"; }
function rcmSrc(l) { return (window.MKST_RCM_BASE || "") + l.u; }
function rcmTt(ser, q, l) { return "기출 Season " + ser + " · " + q.r + "회 " + (l.t || l.n + "번") + " 해설강의"; }
function ebvAfterQ(q, i) {
  var hR = ebvHere(), sR = rcmBk(hR);
  if (sR) { if (typeof hasRcm !== "function" || !hasRcm()) return ""; var lv = rcmVid(sR, q); if (!lv) return "";  return `<button class="ebv-qb big" data-agv="${esc(rcmSrc(lv))}" data-agt="${esc(rcmTt(sR, q, lv))}">▶ ${esc(rcmTt(sR, q, lv))} <small>${Math.floor(lv.d / 60)}분 ${Math.round(lv.d % 60)}초</small></button>`; }
  var o = (hR && hR.id==="b3" && hR.n>=128 && hR.n<=133 ? [] : ebvOnPage()).filter(function (x) { return x.qs && x.qs.indexOf(String(q.n)) >= 0; }).map(function (l) { return ebvBtn(l, true); }).join("");
  var h = ebvHere(); if (!h) return o;
  var ag = agOnQ(h, i); if (ag.length) return o + ag.map(agBtn).join("");
  if (agPageHas(h) && Object.keys(agIdx()).some(function (k) { var l = agIdx()[k]; return l.s === ebvBook(h.id); })) return o;
  ((window.MKST_EBAL || {})[h.id] || {})[h.n] && ((window.MKST_EBAL || {})[h.id] || {})[h.n].forEach(function (a) {
    if (a[0] !== i || allowedSeries().indexOf(a[1]) < 0) return;
    var L = (((window.MKST_ALEC || {})[a[1]] || {})[a[2]] || {})[a[3]] || [];
    L.forEach(function (d, k) {
      o += d ? `<button class="ebv-qb big" data-ebal="${a[1]}:${a[2]}:${a[3]}:${k + 1}">▶ A급 과제 ${a[2]}회 PART ${a[3]} 해설강의${L.length > 1 ? " " + (k + 1) + "부" : ""} <small>${Math.floor(d / 60)}분 ${Math.round(d % 60)}초</small></button>`
        : `<div class="ebv-qb off">🎬 ${a[2]}회 PART ${a[3]} 해설강의${L.length > 1 ? " " + (k + 1) + "부" : ""} — 곧 열려요</div>`;
    });
  });
  return o;
}

// A single, initially closed folder for each reader page.
function ebvFolder(){
  var wrap=document.createElement('section');
  wrap.className='ql-folder';
  wrap.innerHTML='<button class="ql-toggle" type="button" aria-expanded="false"><svg aria-hidden="true" width="25" height="25" viewBox="0 0 24 24" fill="none"><rect x="2" y="4" width="20" height="16" rx="4" stroke="currentColor" stroke-width="1.7"/><path d="M10 8l6 4-6 4z" fill="#ff986a"/></svg><b>해설강의</b><small></small><span>열기</span><i aria-hidden="true"></i></button><div class="ql-list"></div>';
  function button(parent,label,title,src) {
    if(!src)return;
    var b=document.createElement('button');b.type='button';b.className='ql-link';
    var name=title||label, short=label;
    if(name===short||name.indexOf(short)===0)short='';
    else if(name.endsWith(' · '+short))name=name.slice(0,-short.length-3);
    if(short){
      var tag=document.createElement('span');tag.textContent=short;b.appendChild(tag);
    }
    var caption=document.createElement('strong');caption.textContent=name;b.appendChild(caption);
    b.insertAdjacentHTML('beforeend','<svg aria-hidden="true" width="26" height="26" viewBox="0 0 26 26"><circle cx="13" cy="13" r="13" fill="#fff0e8"/><path fill="#cd4017" d="M10 7.8v10.4l8-5.2Z"/></svg>');
    b.onclick=function(e){
      e.stopPropagation();
      if(typeof stopPlay==='function')stopPlay();
      wrap.querySelectorAll('[aria-current]').forEach(function(x){x.removeAttribute('aria-current');});
      b.setAttribute('aria-current','true');
      ebvModal(esc(title||label),src);
    };
    parent.appendChild(b);return b;
  }
  var rail=wrap.querySelector('.ql-list'),used=new Set();
  function offer(label,title,src){
    if(!src||used.has(src))return;
    used.add(src);button(rail,label,title,src);
  }
  function catalog(title,items){
    if(!items.length)return;
    var det=document.createElement('details'),summary=document.createElement('summary'),grid=document.createElement('div');
    summary.textContent=title+' · '+items.length+'개';det.appendChild(summary);det.appendChild(grid);
    items.forEach(function(v){button(grid,v[0],v[1],v[2]);});wrap.appendChild(det);
  }
  function mount(before){
    var count=rail.childElementCount;
    if(!count&&wrap.children.length===2)return;
    var toggle=wrap.querySelector('.ql-toggle'), panel=document.createElement('div');
    panel.id='lecture-panel-'+(ebvFolder.seq=(ebvFolder.seq||0)+1);
    panel.className='ql-panel-body';panel.hidden=true;
    toggle.setAttribute('aria-controls',panel.id);
    toggle.querySelector('small').textContent=count?count+'개':'목록';
    while(toggle.nextSibling)panel.appendChild(toggle.nextSibling);
    wrap.appendChild(panel);
    toggle.onclick=function(){
      var open=panel.hidden;
      panel.hidden=!open;
      toggle.setAttribute('aria-expanded',String(open));
      toggle.querySelector('span').textContent=open?'접기':'열기';
    };
    var tk=before.parentNode&&before.parentNode.querySelector('#eb-trk');
    (tk||before).after(wrap);
  }
  return {offer:offer,catalog:catalog,mount:mount,linkCount:function(){return used.size;},append:function(b){wrap.appendChild(b);}};
}
function ebvShortcuts(id,n,d,meta) {
  var sc=app.querySelector('#eb-sc');
  if(!sc||location.hash.split('?')[0]!=='#/eb/'+id+'/'+n)return;
  var folder=ebvFolder(),offer=folder.offer,catalog=folder.catalog;
  var Q=d.q||[],s=+id.slice(1),h={id:id,n:n};
  function number(q){return String(q.n).replace(/^P[234]-/,'')+'번';}
  if(id==='bb'){
    ((window.MKST_RCBP||{})[n]||[]).forEach(function(v){
      offer(v[0]>=0&&Q[v[0]]?number(Q[v[0]]):v[2],v[2],rcbSrc(v[1]));
    });
  }else if(id==='l7'){
    var r6=lctRd(n),R6=lc5L().find(function(r){return r.r===r6;});
    if(R6)R6.l.forEach(function(l){var f=+(String(l.q).match(/\d+/)||[0])[0];if(Q.some(function(q){return +q.n===f;}))offer(l.q+'번',r6+'회 '+lc5Nm(l),lc5Src(r6,l));});
  }else if(id==='l5'){
    var data=window.MKST_LC5EB||{};
    (data.pq[n]||[]).forEach(function(v){
      var round=lc5L().find(function(r){return r.r===v[0];}),l=round&&round.l[v[2]];
      if(l)offer(v[1],v[0]+'회 '+lc5Nm(l),lc5Src(v[0],l));
    });
  }else if(/^r[123]$/.test(id)){
    if(typeof hasRcm!=='function'||!hasRcm())return;
    Q.forEach(function(q,i){
      var l=rcmVid(s,q);if(l)offer(l.t||number(q),rcmTt(s,q,l),rcmSrc(l));
    });
  }else if(/^b[123]$/.test(id)&&allowedSeries().indexOf(s)>=0){
    var ambiguous=s===3&&n>=128&&n<=133;
    var th=((window.MKST_THV_PAGES||{})[id]||{})[n];
    if(th)((window.MKST_THV||{})[th]||[]).forEach(function(l){offer(l.h,l.h,window.MKST_EBV_BASE+l.u);});
    var page=ebvOnPage();
    page.forEach(function(l){
      if(!l.d)return;
      var label=(l.lb||l.h||l.r+'번').replace(/\s*해설(강의|영상)?$/,'').replace('추가 설명 영상','추가');
      var title=l.h||l.t||l.lb||label; if(!l.qs)label=l.h||l.t||label;
      if(ambiguous&&l.qs){label=l.r+' · '+l.t;}
      offer(label,title,ebvSrc(s,l));
    });
    if(ambiguous)catalog('PART 7 지문 제목으로 찾기',ebvAll(s).filter(function(l){return l.qs&&l.p>=128&&l.p<=133&&l.d;}).map(function(l){return [l.r+' · '+l.t,l.t,ebvSrc(s,l)];}));
    var chapters=meta.toc||[], hw=chapters.find(function(c){return /A급/.test(c.t);});
    var round=hw&&(hw.s||[]).filter(function(z){return z.p<=n;}).length;
    if(round){
      var items=(((window.MKST_AG||{})[s]||{})[round]||[]), all=[];
      Q.forEach(function(q,i){
        agOnQ(h,i).forEach(function(l){
          if(l.r!==round)return;
          var label=l.t;
          if(l.p===5&&l.g!=='PART 5')label=l.g.replace(/^PART 5\s+/,'')+' '+label;
          offer(label,agNm(l),window.MKST_AG_URL(l.u));
        });
      });
      items.forEach(function(l){var label=l.g+' · '+l.t;all.push([label,'A급 과제 '+round+'회 '+label,window.MKST_AG_URL(l.u)]);});
      catalog('A급 과제 '+round+'회 전체 강의',all);
      var part=(((window.MKST_ALEC||{})[s]||{})[round]||{}), parts=[];
      Object.keys(part).forEach(function(p){part[p].forEach(function(len,i){
        if(len>0){var name='PART '+p+' · '+(i+1)+'부';parts.push([name,'A급 과제 '+round+'회 '+name,ebvAlSrc(s,round,+p,i+1)]);}
      });});
      catalog('회차별 통합 해설',parts);
    }
    var chapter=chapters.find(function(c){return c.area==='LC'&&n>=c.p&&n<=c.e;});
    if(chapter){
      var section=(chapter.s||[]).filter(function(z){return z.p<=n;}).pop();
      var topic=section?section.t:'', cats=tblOf(s);
      var source=function(k){return tbSrc(window.MKST_TBL_BASE,k);};
      if(/PART 2/.test(chapter.t)){
        var practice=cats.find(function(c){return c.c==='PART 2 교재 예문 해설강의';});   // 새 예문 해설강의로 교체(2026-12-19)
        var normalize=function(v){return String(v).toUpperCase().replace(/[\s·.]+|기출|의문문|간접/g,'');};
        var track=(d.t||[]).map(function(t){return normalize(t[0]);});
        if(practice)practice.l.forEach(function(l){
          var list=[];
          (l.qs||[]).forEach(function(v){
            var lab=v.lab.replace(/^(\d+번)$/,'평서문 $1');
            var key=normalize(lab),name=key.replace(/\d+번$/,'');
            if(!name||(!normalize(topic).includes(name)&&!track.includes(key)))return;
            var src=source(v.k);
            if(track.includes(key)||track.includes(key.slice(name.length)))offer(lab,'PART 2 교재 예문 해설강의 · '+lab,src);
            else list.push([lab,'PART 2 교재 예문 해설강의 · '+lab,src]);
          });
          catalog('교재 예문 해설강의 · '+l.t,list);
        });
      }else if(!/실전/.test(topic)){
        var rn=/^(\d+)회/.exec(topic);
        cats.filter(function(c){return /PART 3/.test(c.c)&&/기출예문 해설강의/.test(c.c);}).forEach(function(c){
          c.l.forEach(function(l){
            if(!rn||l.t.indexOf(rn[0])!==0)return;
            (l.qs||[]).forEach(function(v){offer(v.lab,c.c+' '+l.t+' '+v.lab,source(v.k));});
            (l.f||[]).forEach(function(f,i){offer(l.t+(i?' '+(i+1)+'부':''),c.c+' '+l.t,source(f));});
          });
        });
      }
    }
  }
  if(id==='bb'&&folder.linkCount()){
    var allButton=document.createElement('button');
    allButton.type='button';allButton.className='ql-link';allButton.textContent='RC 기초강의 전체 목록';
    allButton.onclick=function(){location.hash='#/rcb';};folder.append(allButton);
  }
  folder.mount(sc);
}
function ebvAlSrc(ser, r, part, k) { return (window.MKST_ALEC_BASE || "") + "set" + ({ 3: 1, 2: 2, 1: 3 })[ser] + "/r" + (r < 10 ? "0" : "") + r + "_p" + part + "_" + k + ".mp4"; }
function ebvAfterPs(p) { var m = /(\d{3})/.exec(String(p.h || "")); if (!m) return ""; var page=ebvHere();if(page&&page.id==="b3"&&page.n>=128&&page.n<=133)return ""; var l = ebvOnPage().filter(function (x) { return x.qs && x.qs[0] === m[1]; })[0]; return l ? ebvBtn(l) : ""; }
function ebvOpen(ser, num) {
  var l = ebvAll(ser).filter(function (x) { return x.n === num; })[0]; if (!l) return;
  ebvModal(`▶ ${ebvNm(l)}`, ebvSrc(ser, l));
}
function ebvModal(title, src) {
  var old = document.querySelector(".ebv-md"); if (old) old.remove();
  var md = document.createElement("div"); md.className = "ebv-md";
  md.innerHTML = `<div class="bx"><div class="hd"><b>${title}</b><button data-ebvx="1" aria-label="닫기">✕</button></div><div class="vw"><video controls playsinline autoplay preload="auto" src="${src}" style="display:block;width:100%;aspect-ratio:16/9;background:#000"></video></div></div>`;
  (document.querySelector(".mkst") || document.body).appendChild(md);
  function close() { var v = md.querySelector("video"); if (v) { v.pause(); v.removeAttribute("src"); v.load(); } md.remove(); window.removeEventListener("hashchange", close); }
  md.querySelector("[data-ebvx]").onclick = close;
  md.addEventListener("click", function (e) { if (e.target === md) close(); });
  window.addEventListener("hashchange", close);
  var v = md.querySelector("video"), pr = v.play(); if (pr && pr.catch) pr.catch(function () { });
}
if (!window.__agvClick) { window.__agvClick = 1; document.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest("[data-agv]"); if (!b) return; e.preventDefault(); e.stopPropagation(); ebvModal("▶ " + esc(b.dataset.agt || "해설영상"), b.dataset.agv); }, true); }
if (!window.__ebvClick) { window.__ebvClick = 1; document.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest("[data-ebvq]"); if (!b) return; e.preventDefault(); e.stopPropagation(); var a = b.dataset.ebvq.split(":"); ebvOpen(+a[0], +a[1]); }, true); document.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest("[data-ebal]"); if (!b) return; e.preventDefault(); e.stopPropagation(); var a = b.dataset.ebal.split(":").map(Number); ebvModal(`▶ A급 과제 ${a[1]}회 PART ${a[2]} 해설강의 ${a[3]}부`, ebvAlSrc(a[0], a[1], a[2], a[3])); }, true); }
if (!document.getElementById("ebv-css")) { var ebvS = document.createElement("style"); ebvS.id = "ebv-css"; ebvS.textContent = ".mkst #eb-ov.rbk .eb-qo{transform:translateY(-6%) scale(.82);transform-origin:left top}.ebv-qb{display:flex;align-items:center;gap:8px;width:100%;margin:8px 0 4px;padding:11px 14px;border:2px solid #E95721;border-radius:12px;background:#FFF4EC;color:#C2410C;font-weight:800;font-size:15px;cursor:pointer;text-align:left}.ebv-qb small{margin-left:auto;color:#33404F;font-weight:700;font-size:12px}.ebv-qb.off{border-style:dashed;color:#5B6573;background:#fff;cursor:default}.eb-pr .ebv-qb{width:auto;margin:0 0 0 6px;padding:6px 10px;font-size:13px}.eb-pr .ebv-qb small{display:none}.ebv-md{position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;padding:10px}.ebv-md .bx{width:min(960px,100%);background:#000;border-radius:14px;overflow:hidden}.ebv-md .hd{display:flex;align-items:center;gap:8px;padding:10px 12px;background:#172844;color:#fff}.ebv-md .hd b{flex:1;font-size:15px}.ebv-md .hd button{border:0;background:#fff;color:#172844;border-radius:8px;width:34px;height:34px;font-size:17px;font-weight:800;cursor:pointer}"; document.head.appendChild(ebvS); }
window.__ebv = { here: ebvHere, onPage: ebvOnPage, btn: ebvBtn };
function lecturesOf(sec) {
*/});
window.MKST_PATCHES = (window.MKST_PATCHES || []).concat([
["function lecturesOf(sec) {\n", FN + "\n"],
["${ebPdfFolder(ser)}", "${ebPdfFolder(ser)}${ebVidFolder(ser)}"],
["  if (h[0] === \"pick\") return viewPick();\n", "  if (h[0] === \"pick\") return viewPick();\n  if (h[0] === \"ebv\" && h[1]) return viewEbVid(+h[1]);\n"],
["esc(q.tr) : \"\"}</div></div>`;", "esc(q.tr) : \"\"}</div>${ebvAfterQ(q, i)}</div>`;"],
]);
})();

