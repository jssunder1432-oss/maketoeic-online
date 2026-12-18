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
function ebvSrc0(ser, l) { if (l.u) return (window.MKST_EBV_BASE || "") + l.u; if (l.f) return (window.MKST_EBV_BASE || "") + "s" + ser + "/" + l.f; return (window.MKST_EBV_BASE || "") + "s" + ser + "/p7_" + (l.n < 10 ? "0" : "") + l.n + ".mp4"; }
function ebVidFolder(ser) {
  if (ls("ebtab") === "1" || ls("ebtab") === "2") return ""; // 기초 RC 입문·풀패키지 전자책에는 시즌 수업 영상 안 보임 (2026-12-11)
  var BX = "파트5 기초 해설강의"; // 목차 위 주황 칸에 이미 있어서 수업 영상 폴더에선 뺌 (중복 제거, 2026-12-12)
  var L = ebvAll(ser).filter(function (l) { return (ebvCats(ser)[l.ci] || {}).c !== BX; }); if (!L.length) return "";
  var on = L.filter(function (l) { return l.d; }).length;
  return `<div class="eb-fd"><b>📁 수업 영상 <small>Season ${ser}</small></b><button class="row" data-go="#/ebv/${ser}"><span class="pill" style="background:#E95721;color:#fff">영상</span><span class="t"><b>${ebvCats(ser).filter(function (c) { return c.c !== BX; }).map(function (c) { return esc(c.c); }).join(" · ")}</b><small>${on ? on + "개 영상 · 누르면 목록이 열려요" : "영상 올리는 중 — 곧 열려요"}</small></span>›</button></div>`;
}
function viewEbVid(ser) {
  ebStyle();
  if (allowedSeries().indexOf(ser) < 0) { render(topbar("수업 영상") + '<div class="empty">이 Season은 수강 기간에 포함되지 않았어요.</div>'); bindCommon(); return; }
  var C = ebvCats(ser), L = ebvAll(ser), cur = -1;
  if (typeof bc === "undefined" || !bc) L = L.filter(function (l) { return (C[l.ci] || {}).c !== "파트5 기초 해설강의"; });
  if (!L.length) { render(topbar("수업 영상") + '<div class="empty">Season ' + ser + ' 수업 영상은 곧 열려요.</div>'); bindCommon(); return; }
  render(topbar("수업 영상") +
    `<div style="position:sticky;top:0;z-index:5;border-radius:14px;overflow:hidden;background:#000;margin-bottom:8px"><video id="ebv-v" controls playsinline preload="none" style="display:block;width:100%;aspect-ratio:16/9;background:#000"></video></div>` +
    `<p id="ebv-now" style="margin:0 2px 10px;color:#33404F;font-size:14px">아래에서 영상을 고르면 바로 재생돼요.</p>` +
    C.map(function (c, ci) {
      return `<div class="grp">${esc(c.c)}</div>` + L.map(function (l, i) {
        if (l.ci !== ci) return "";
        var t = `<b>${ebvNm(l)}</b>`;
        if (!l.d) return `<div class="row" style="cursor:default"><span class="pill n">${l.pn || l.n}</span><span class="t">${t}<small>영상 올리는 중 — 곧 열려요</small></span></div>`;
        return `<button class="row" data-ebv="${i}"><span class="pill n">${l.pn || l.n}</span><span class="t">${t}<small>${esc(l.k)} · ${Math.floor(l.d / 60)}분 ${Math.round(l.d % 60)}초</small></span>›</button>`;
      }).join("");
    }).join("") +
    `<div style="display:grid;gap:8px;margin-top:12px"><button class="btn ghost" data-go="#/eb">교재 전자책으로</button></div>`);
  bindCommon();
  var v = app.querySelector("#ebv-v"), now = app.querySelector("#ebv-now");
  function mark() { app.querySelectorAll("[data-ebv]").forEach(function (b) { var on = +b.dataset.ebv === cur; b.style.borderColor = on ? "#F26B1D" : ""; b.style.background = on ? "#FFF4EC" : ""; b.querySelector(".pill").className = "pill " + (on ? "o" : "n"); }); }
  function pick(i, play) {
    cur = i; mark(); var l = L[i]; ls("ebv:" + ser, String(i));
    now.innerHTML = `${play ? "▶" : "◻"} <b>${ebvNm(l)}</b> ${play ? "재생 중" : "— ▶를 누르면 재생돼요"}`;
    v.src = ebvSrc(ser, l);
    if (play) { var pr = v.play(); if (pr && pr.catch) pr.catch(function () { }); }
  }
  v.addEventListener("ended", function () { var nx = cur + 1; while (nx < L.length && !L[nx].d) nx++; if (cur >= 0 && nx < L.length) pick(nx, true); else if (cur >= 0) now.innerHTML = "✓ 영상을 다 봤어요."; });
  v.addEventListener("play", function () { if (cur >= 0) now.innerHTML = `▶ <b>${ebvNm(L[cur])}</b> 재생 중`; });
  v.addEventListener("error", function () { if (cur >= 0) now.innerHTML = "영상을 불러오지 못했어요. 잠시 뒤 다시 눌러 주세요."; });
  app.querySelectorAll("[data-ebv]").forEach(function (b) { b.onclick = function () { pick(+b.dataset.ebv, true); window.scrollTo({ top: 0, behavior: "smooth" }); }; });
  var last = +(ls("ebv:" + ser) || -1), first = L[last] && L[last].d ? last : L.findIndex(function (l) { return l.d; });
  if (first >= 0) pick(first, false);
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
function agBtn(l) { return `<button class="ebv-qb big" data-agv="${esc((window.MKST_AG_BASE || "") + l.u)}" data-agt="${esc(agNm(l))}">▶ ${esc(agNm(l))} <small>${Math.floor(l.d / 60)}분 ${Math.round(l.d % 60)}초</small></button>`; }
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

// Reader shortcuts reuse the authorized lecture catalog and existing player.
function ebvShortcuts(id,n,d,meta) {
  var sc=app.querySelector('#eb-sc'), pg=app.querySelector('#eb-pg');
  if(!sc||!pg||location.hash.split('?')[0]!=='#/eb/'+id+'/'+n)return;
  var wrap=document.createElement('section'), rail=document.createElement('div');
  wrap.className='ql-panel';rail.className='ql-row';
  wrap.innerHTML='<div class="ql-head"><b>해설강의</b></div>';
  wrap.appendChild(rail);
  var Q=d.q||[], pins=[], used=new Map(), s=+id.slice(1), h={id:id,n:n};
  var icon='<svg aria-hidden="true" viewBox="0 0 16 16" width="13" height="13" fill="currentColor"><path d="M4 2.7Q4 1.8 5 2.3L14 7.4Q15 8 14 8.6L5 13.7Q4 14.2 4 13.3Z"/></svg>';
  function button(parent,label,title,src) {
    if(!src)return;
    var b=document.createElement('button'); b.type='button';b.className='ql-link';
    b.innerHTML=icon;b.appendChild(document.createTextNode(label));
    b.title=title;b.setAttribute('aria-label',label+' · '+title);
    b.onclick=function(e){e.stopPropagation();if(typeof stopPlay==='function')stopPlay();ebvModal(esc(title),src);};
    parent.appendChild(b);return b;
  }
  function offer(label,title,src,indices){
    if(!src)return;
    var b=used.get(src);
    if(!b){b=button(rail,label,title,src);used.set(src,b);}
    (indices||[]).forEach(function(i){if(i>=0&&Q[i]){var list=pins[i]||(pins[i]=[]);if(list.indexOf(b)<0)list.push(b);}});
  }
  function catalog(title,items){
    if(!items.length)return;
    var det=document.createElement('details'),summary=document.createElement('summary'),grid=document.createElement('div');
    summary.textContent=title+' · '+items.length+'개';det.appendChild(summary);det.appendChild(grid);
    items.forEach(function(v){button(grid,v[0],v[1],v[2]);});wrap.appendChild(det);
  }
  function indices(test){var out=[];Q.forEach(function(q,i){if(test(q,i))out.push(i);});return out;}
  function number(q){return String(q.n).replace(/^P[234]-/,'')+'번';}
  if(id==='bb'){
    ((window.MKST_RCBP||{})[n]||[]).forEach(function(v){
      offer(v[0]>=0&&Q[v[0]]?number(Q[v[0]]):v[2],v[2],rcbBase()+v[1],[v[0]]);
    });
  }else if(id==='l5'){
    var data=window.MKST_LC5EB||{};
    (data.pq[n]||[]).forEach(function(v){
      var round=lc5L().find(function(r){return r.r===v[0];}),l=round&&round.l[v[2]];
      if(l)offer(v[1],v[0]+'회 '+lc5Nm(l),lc5Src(v[0],l));
    });
  }else if(/^r[123]$/.test(id)){
    if(typeof hasRcm!=='function'||!hasRcm())return;
    Q.forEach(function(q,i){
      var l=rcmVid(s,q);if(l)offer(l.t||number(q),rcmTt(s,q,l),rcmSrc(l),[i]);
    });
  }else if(/^b[123]$/.test(id)&&allowedSeries().indexOf(s)>=0){
    var ambiguous=s===3&&n>=128&&n<=133;
    var page=ebvOnPage();
    page.forEach(function(l){
      if(!l.d)return;
      var label=(l.lb||l.h||l.r+'번').replace(/\s*해설(강의|영상)?$/,'').replace('추가 설명 영상','추가');
      var title=l.h||l.t||l.lb||label; if(!l.qs)label=l.h||l.t||label;
      if(ambiguous&&l.qs){label=l.r+' · '+l.t;}
      offer(label,title,ebvSrc(s,l),!ambiguous&&l.qs?indices(function(q){return l.qs.indexOf(String(q.n))>=0;}):[]);
    });
    if(ambiguous)catalog('PART 7 지문 제목으로 찾기',ebvAll(s).filter(function(l){return l.qs&&l.p>=128&&l.p<=133&&l.d;}).map(function(l){return [l.r+' · '+l.t,l.t,ebvSrc(s,l)];}));
    var chapters=meta.toc||[], hw=chapters.find(function(c){return /A급/.test(c.t);});
    var round=hw&&(hw.s||[]).filter(function(z){return z.p<=n;}).length;
    if(round){
      var items=(((window.MKST_AG||{})[s]||{})[round]||[]), all=[];
      Q.forEach(function(q,i){
        agOnQ(h,i).forEach(function(l){
          if(l.r!==round)return;
          var range=/(\d+)\s*[-~–]\s*(\d+)/.exec(l.t);
          var ids=[i];
          if(range&&+q.n===+range[2]){
            for(var j=i-1;j>=0&&+Q[j].n===+Q[j+1].n-1&&+Q[j].n>=+range[1];j--)ids.push(j);
          }
          var label=l.t;
          if(l.p===5&&l.g!=='PART 5')label=l.g.replace(/^PART 5\s+/,'')+' '+label;
          offer(label,agNm(l),window.MKST_AG_BASE+l.u,ids);
        });
      });
      items.forEach(function(l){var label=l.g+' · '+l.t;all.push([label,'A급 과제 '+round+'회 '+label,window.MKST_AG_BASE+l.u]);});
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
        var practice=cats.find(function(c){return c.c==='PART 2 연습문제';});
        var normalize=function(v){return String(v).toUpperCase().replace(/[\s·.]+|기출|의문문|간접/g,'');};
        var track=(d.t||[]).map(function(t){return normalize(t[0]);});
        if(practice)practice.l.forEach(function(l){
          var list=[];
          (l.qs||[]).forEach(function(v){
            var lab=v.lab.replace(/^(\d+번)$/,'평서문 $1');
            var key=normalize(lab),name=key.replace(/\d+번$/,'');
            if(!name||(!normalize(topic).includes(name)&&!track.includes(key)))return;
            var src=source(v.k);
            if(track.includes(key)||track.includes(key.slice(name.length)))offer(lab,'PART 2 연습문제 · '+lab,src);
            else list.push([lab,'PART 2 연습문제 · '+lab,src]);
          });
          catalog('연습문제 · '+l.t,list);
        });
      }else if(!/실전/.test(topic)){
        var rn=/^(\d+)회/.exec(topic);
        cats.filter(function(c){return /PART 3/.test(c.c)&&!/실전/.test(c.c);}).forEach(function(c){
          c.l.forEach(function(l){
            if(!rn||l.t.indexOf(rn[0])!==0)return;
            (l.qs||[]).forEach(function(v){offer(v.lab,c.c+' '+l.t+' '+v.lab,source(v.k));});
            (l.f||[]).forEach(function(f,i){offer(l.t+(i?' '+(i+1)+'부':''),c.c+' '+l.t,source(f));});
          });
        });
      }
    }
  }
  if(!rail.childElementCount&&wrap.children.length===2)return;
  if(rail.childElementCount>4){
    var more=document.createElement('button');more.type='button';more.textContent='전체 보기';
    more.onclick=function(){more.textContent=rail.classList.toggle('expanded')?'접기':'전체 보기';};
    wrap.firstChild.appendChild(more);
  }
  sc.before(wrap);
  // Keep compact shortcuts in separate margins, outside the text, OMR and ink layers.
  var sides=[[],[]];
  pins.forEach(function(list,i){
    var pos=(d.qp||[])[i];if(!pos)return;
    var xy=pos.c?pos.c[0]:pos;if(!xy||!isFinite(xy[1]))return;
    var side=xy[0]>=.49?1:0;
    if(sides[side].some(function(o){return Math.abs(o.y-xy[1])<.018;}) && !sides[1-side].some(function(o){return Math.abs(o.y-xy[1])<.018;}))side=1-side;
    var pin=document.createElement('button');pin.type='button';pin.className='ql-pin '+(side?'ql-right':'ql-left');
    sides[side].push({y:xy[1],el:pin});pin.textContent=number(Q[i]).replace('번','');
    pin.title=number(Q[i])+' 해설강의';pin.setAttribute('aria-label',pin.title);
    pin.onclick=function(e){
      e.stopPropagation();
      if(list.length===1){list[0].click();return;}
      var dlg=document.createElement('dialog');dlg.className='ql-pick';
      var t=document.createElement('b');t.textContent=pin.title;dlg.appendChild(t);
      list.forEach(function(b){var pick=b.cloneNode(true);pick.onclick=function(){dlg.close();b.click();};dlg.appendChild(pick);});
      var x=document.createElement('button');x.textContent='닫기';x.onclick=function(){dlg.close();};dlg.appendChild(x);
      dlg.onclose=function(){dlg.remove();};wrap.appendChild(dlg);dlg.showModal();
    };
    pg.appendChild(pin);
  });
  sides.forEach(function(items){
    items.sort(function(a,b){return a.y-b.y;});
    var gap=Math.min(.046,.94/Math.max(1,items.length)),last=.025-gap;
    items.forEach(function(item,k){
      var y=Math.min(.975-(items.length-1-k)*gap,Math.max(item.y,last+gap));
      item.el.style.top=(y*100)+'%';last=y;
    });
  });
  sc.classList.toggle('ql-gutter',!!(sides[0].length||sides[1].length));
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
["<div class=\"eb-pr\"><span class=\"no\">${esc(p.h)}</span>", "<div class=\"eb-pr\"><span class=\"no\">${esc(p.h)}</span>${ebvAfterPs(p)}"]
]);
})();

// 교재 전자책 'PART 5 기초 문법 이론' 쪽: 그 쪽 강의(파트5 기초 해설강의) 버튼을 쪽 아래에 (2026-12-17)
(function () {
  function run() {
    var E = window.__ebv; if (!E) return;
    var ebvHere = E.here, ebvOnPage = E.onPage, ebvBtn = E.btn;
    var old = document.getElementById("ebv-pgc"), h = ebvHere(), sc = document.getElementById("eb-sc");
    var L = h && sc ? ebvOnPage().filter(function (l) { return !l.qs; }) : [];
    var key = h ? h.id + ":" + h.n : "";
    if (!L.length) { if (old) old.remove(); return; }
    if (old && old.dataset.k === key) return; if (old) old.remove();
    var d = document.createElement("div"); d.id = "ebv-pgc"; d.dataset.k = key; d.className = "card"; d.style.cssText = "border:2px solid #E95721;margin:10px 0";
    d.innerHTML = '<b style="font-size:17px">🎬 이 쪽 해설강의</b><div style="display:grid;gap:8px;margin-top:8px">' + L.map(function (l) { return ebvBtn(Object.assign({ lb: l.h || l.t }, l), true); }).join("") + "</div>";
    sc.insertAdjacentElement("afterend", d);
  }
  setInterval(run, 700);
})();
