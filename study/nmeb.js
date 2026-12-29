/* 비회원 30일 수강권 자료도 전자책 구성으로 (2026-11-05)
   - 비회원은 시즌 교재(전자책·PDF)를 주지 않고, 대신 첫 화면에 이번 달 LC 실전 모의고사 회차별 '전자책 · 문제 PDF'
   - LC 실전 모의고사 회차마다 '📖 전자책으로 보기'(#/bk/시즌/회차): 문제·보기·스크립트·해석·해설을 한 화면에,
     단어 누르면 품사·뜻·묶음 표현, 문장 누르면 원본 음원, PART 2 정답 반복, 필기·캡처·단어장 (stfx.js 기능) */
(function () {
function T(f) { var s = f.toString(); return s.slice(s.indexOf("/*") + 2, s.lastIndexOf("*/")); }
var FN = T(function () {/*// 비회원 전자책 — study/nmeb.js
function ebPlanOk(area) { return typeof payPart !== "function" || !payPart() || (area === "LC" ? planLC() : planRC()); }
// 비회원 첫 화면: 시즌 교재 대신 이번 달 LC 실전 모의고사 회차별 문제 — 전자책 · 문제 PDF
function nmBookBox() {
  if (!planLC()) return "";
  var ser = curSer(), gs = typeof fullGroups === "function" ? fullGroups(ser) : []; if (!gs.length) return "";
  return '<div style="border:2px solid #5B2A86;border-radius:18px;padding:12px 12px 4px;margin:0 0 14px;background:#fff"><div style="margin:2px 4px 10px"><b style="font-size:17px;color:#172844">📖 LC 실전 모의고사 전자책</b><small style="display:block;color:#33404F;font-size:13px">Season ' + ser + ' · 회차별 문제를 전자책으로 — 단어 누르면 품사·뜻, 문장 누르면 원본 음원, 필기·캡처·단어장</small></div>' +
    gs.map(function (g) { return '<div style="display:flex;gap:6px;margin-bottom:8px"><button class="row" data-go="#/bk/' + ser + '/' + encodeURIComponent(g) + '" style="flex:2;margin:0;background:linear-gradient(125deg,#5B2A86,#8E4FD1);color:#fff;border:0"><span class="pill" style="background:#fff;color:#5B2A86">' + fullRound(g) + '회</span><span class="t"><b style="color:#fff">📖 ' + esc(g) + '</b><small style="color:#fff">전자책으로 보기</small></span>›</button><button class="btn sm" data-lcxpdf="' + ser + '|' + esc(g) + '" style="flex:1;background:#172844;font-size:13.5px;padding:8px 4px">📄 문제 PDF</button></div>'; }).join("") + "</div>";
}
function nmInject(html) {
  if (typeof payPart !== "function" || !payPart() || S.area !== "LC" || app.querySelector("[data-nmbk]")) return;
  var b0 = [].filter.call(app.querySelectorAll("b"), function (x) { return /LC 문제 · 해설강의/.test(x.textContent); })[0]; if (!b0) return; var g = b0.parentNode.parentNode;
  var h = nmBookBox(); if (!h) return; g.insertAdjacentHTML("beforebegin", '<div data-nmbk="1">' + (typeof myBox === "function" ? myBox() : "") + h + "</div>"); if (typeof myBind === "function") myBind();
  app.querySelectorAll("[data-nmbk] [data-go]").forEach(function (b) { b.onclick = function () { go(b.dataset.go); }; });
}
var BK_CSS = "#lc-paper{scroll-margin-top:78px;padding-bottom:60px;color:#172844}\n#lc-paper .lp-nav,#lc-paper .lp-tools,#lc-paper .lp-answers,#lc-paper .lp-title{display:flex;align-items:center;justify-content:space-between;gap:6px;margin:10px 0}\n#lc-paper .lp-nav{position:sticky;top:62px;z-index:4;background:#e9f2ffef;border-radius:14px;padding:6px}\n#lc-paper :is(button,select){font-family:inherit;font-size:14px;font-weight:750;min-width:0;border-radius:12px!important;box-shadow:0 3px 7px #17345c15!important;background:linear-gradient(#fff,#e9f1fd)!important;color:#144c95!important;padding:9px 10px!important;min-height:42px;border:1px solid #d3e1f5!important;cursor:pointer}\n#lc-paper .lp-tools button,#lc-paper select{flex:1;text-align:center}\n#lc-paper .lp-sheet{padding:clamp(12px,3vw,26px);background:white;border-radius:12px;box-shadow:0 6px 20px #13356719;line-height:1.5;overflow-wrap:anywhere}\n#lc-paper .lp-title{margin:0 0 12px;border-bottom:2px solid #163d76;padding-bottom:7px;color:#17477f;font-size:13px;font-weight:850}\n#lc-paper img{max-width:100%!important;max-height:none!important;margin:10px auto!important}\n#lc-paper .lp-single{display:block!important;border-bottom:1px solid #dfe7f4;padding-bottom:6px}\n#lc-paper .lp-single:has(.lp-answers) > b:first-child{display:none}\n#lc-paper .lp-answers button{flex:1;padding:6px 0!important}\n#lc-paper .lp-answers .lp-play{flex:2.2;white-space:nowrap;font-size:13px}\n#lc-paper .lp-options{grid-template-columns:1fr!important;padding:0!important;gap:5px!important;margin:8px 0 18px}\n#lc-paper .lp-options button{text-align:left;font-size:15px;line-height:1.35}\n#lc-paper [data-stem]{font-weight:700}\n#lc-paper [data-question]:has([data-stem]){border:0!important;padding:0!important}\n#lc-paper .lp-play{float:right;margin-bottom:4px}\n#lc-paper .lp-answers .lp-play{margin-bottom:0}\n#lc-paper button:active{transform:scale(.965)}\n#lc-paper button:disabled{opacity:.48}\nhtml.mint body #lc-paper button[aria-pressed=true],html.mint body #lc-paper #lp-grade{background:linear-gradient(140deg,#2284f7,#084bc6)!important;color:white!important;border-color:#125ecb!important;box-shadow:0 3px 8px #1659bd38!important}\n@media(max-width:430px){#lc-paper .lp-tools button{padding:8px 2px!important;font-size:13px}#lc-paper .lp-answers{gap:4px}}"+".mkst.bk-q .ex,.mkst.bk-q section.mr,.mkst.bk-q .card.script,.mkst.bk-q .qb>.pill,.mkst.bk-q details.nc,.mkst.bk-q .fxp2 [data-rep],.mkst.bk-q .fxp2+.fxtip,.mkst.bk-q [data-lec]{display:none!important}.mkst.bk-q .opt.right,.mkst.bk-q .opt.wrong{background:#fff!important;border-color:var(--line)!important;color:inherit!important}.mkst.bk-q .opt.right .k,.mkst.bk-q .opt.wrong .k{background:#EEF1F5!important;color:#172844!important}";
function viewBook(ser, g) {
  if (allowedSeries().indexOf(ser) < 0) { render(topbar("전자책") + '<div class="empty">이 Season은 수강 기간에 포함되지 않았어요.</div>'); bindCommon(); return; }
  var metas = fullSecs(ser, g);
  if (!metas.length) { render(topbar("전자책") + '<div class="empty">아직 공개되지 않은 회차예요.</div>'); bindCommon(); return; }
  render('<div class="empty">전자책을 펼치는 중…</div>');
  var route=location.hash;
  lcxLoad(ser,g).then(function(D){
    if(location.hash!==route)return;
    if(D.secs.length<metas.length||!D.list.length){render(topbar(g)+'<div class="empty">일부 문항을 불러오지 못했습니다. 새로고침해 주세요.</div>');bindCommon();return}
    var list=D.list;
    function showPaper(D){
  var sid='lcx:'+D.ser+':'+D.g, ans=exGet(sid).ans||{},list=D.list;
  var blocks=lcxPaperBlocks(D), pages=[],byNo=new Map(),at=0,au=null;
  list.forEach(function(x){byNo.set(x.n,x)});
  blocks.forEach(function(html){
    var m=html.match(/data-question="(\d+)"/);if(!m)return;
    var x=byNo.get(+m[1]),last=pages[pages.length-1];
    if(!last||last.part!==x.part||x.part!==2||last.rows.length>=5){
      last={part:x.part,rows:[],blocks:[]};pages.push(last);
    }
    last.blocks.push(html);
    last.rows.push.apply(last.rows,x.set?list.filter(function(y){return y.set===x.set}):[x]);
  });
  if(!pages.length)throw Error('Missing paper');
  function stop(){if(au){au.pause();au=null}}
  window.addEventListener('hashchange',stop,{once:true});
  function draw(){
    stop();
    render(topbar(D.g+' · '+list.length+'문제')+
      '<section id="lc-paper"><div class="lp-tools"><button id="bk-q" aria-pressed="true">문제지</button><button id="bk-a">정답 · 해설</button><button data-lcxpdf="'+D.ser+'|'+esc(D.g)+'">문제 PDF</button></div>'+
      '<div class="lp-nav"><button id="lp-prev">이전</button><select aria-label="문제 이동" id="lp-page">'+pages.map(function(p,i){return '<option value="'+i+'">PART '+p.part+' · '+p.rows[0].n+(p.rows.length>1?'–'+p.rows[p.rows.length-1].n:'')+'번</option>'}).join('')+'</select><button id="lp-next">다음</button></div>'+
      '<div class="lp-sheet"></div><div class="lp-tools"><button id="lp-left">미응답 찾기</button><button id="lp-grade"></button></div></section>');
    bindCommon();
    var root=app.querySelector('#lc-paper'),sheet=root.querySelector('.lp-sheet'),get=function(s){return root.querySelector(s)};
    function update(){
      var cnt=list.filter(function(x){return ans[x.key]!=null}).length;
      get('#lp-grade').textContent='채점하기 '+cnt+' / '+list.length;
      get('#lp-left').disabled=cnt===list.length;
      sheet.querySelectorAll('[data-choice]').forEach(function(b){b.setAttribute('aria-pressed',String(ans[byNo.get(+b.dataset.no).key]===+b.dataset.choice))});
    }
    function choose(x,j,label){
      var b=document.createElement('button');b.dataset.no=x.n;b.dataset.choice=j;b.textContent=label;
      b.setAttribute('aria-label',x.n+'번 '+label);
      b.onclick=function(){if(ans[x.key]===j)delete ans[x.key];else ans[x.key]=j;exSet(sid,{ans:ans});update()};
      return b;
    }
    function page(i){
      stop();at=i;var p=pages[i];
      get('#lp-page').value=i;get('#lp-prev').disabled=!i;get('#lp-next').disabled=i===pages.length-1;
      sheet.innerHTML='<div class="lp-title">MAKE TOEIC · SEASON '+D.ser+'<span>'+(i+1)+' / '+pages.length+'쪽</span></div>'+
        (!i||pages[i-1].part!==p.part?lcxPartHead(p.part):'')+p.blocks.join('');
      sheet.querySelectorAll('[data-question]').forEach(function(el){
        var x=byNo.get(+el.dataset.question),src=x.set?x.set.audio:x.q.audio;
        var play=document.createElement('button');play.className='lp-play';play.textContent=x.set?'지문 듣기':x.n+'번 듣기';play.disabled=!src;
        play.onclick=function(){
          var playing=play.getAttribute('aria-pressed')==='true';stop();
          sheet.querySelectorAll('.lp-play').forEach(function(b){b.setAttribute('aria-pressed','false');b.textContent=b.dataset.label});
          if(playing)return;
          var audio=au=new Audio(audioUrl(src));play.textContent='멈춤';play.setAttribute('aria-pressed','true');
          function done(fail){if(au!==audio)return;stop();play.setAttribute('aria-pressed','false');play.textContent=fail?'음원 재시도':play.dataset.label}
          audio.onended=function(){done(false)};audio.play().catch(function(){done(true)});
        };
        play.dataset.label=play.textContent;
        if(x.set){
          el.insertBefore(play,el.firstChild);
          el.querySelectorAll('[data-stem]').forEach(function(st){
            var y=byNo.get(+st.dataset.stem),opts=st.nextElementSibling;opts.className='lp-options';
            Array.from(opts.children).forEach(function(o,j){o.replaceWith(choose(y,j,o.textContent))});
          });
        }else{
          el.classList.add('lp-single');el.lastElementChild.remove();
          if(x.part===2)el.querySelector('span').remove();
          var row=document.createElement('div');row.className='lp-answers';row.appendChild(play);
          L.slice(0,(x.q.options||[]).length||(x.part===2?3:4)).forEach(function(l,j){row.appendChild(choose(x,j,l))});
          el.appendChild(row);
        }
      });
      update();
    }
    function move(i){page(i);root.scrollIntoView({block:'start'})}
    get('#lp-prev').onclick=function(){move(at-1)};get('#lp-next').onclick=function(){move(at+1)};
    get('#lp-page').onchange=function(){move(+this.value)};
    get('#lp-left').onclick=function(){var i=pages.findIndex(function(p){return p.rows.some(function(y){return ans[y.key]==null})});if(i>=0)move(i)};
    get('#lp-grade').onclick=function(){stop();lcxSubmit(D,ans,draw)};
    get('#bk-a').onclick=function(){stop();review();window.scrollTo(0,0)};
    get('#bk-q').onclick=function(){move(at)};
    page(at);
  }
  draw();
  return draw;
}
    var redraw=showPaper(D);
    function review(){
    var mix = { id: "bk", title: g, area: "LC", part: 0, items: [], sets: [] };
    examReview(mix, list, function () { go("#/full"); });
    var tt = app.querySelector(".top .tt"); if (tt) tt.textContent = "📖 " + g + " 전자책 · " + list.length + "문제";
    var bb = app.querySelector("#rv-back"); if (bb) bb.textContent = "‹ 목록";
    var b2 = app.querySelector("#rv-back2"); if (b2) b2.textContent = "회차 목록으로";
    var top = app.querySelector(".top"); if (top) top.insertAdjacentHTML("afterend", '<div class="card peach" style="font-size:14px">📖 <b>전자책</b> · 단어를 누르면 품사·뜻(묶음 표현은 한꺼번에), ▶ 버튼으로 질문·보기 원본 음원. 아래 ✏️ 필기 · 📸 캡처 · ☆ 단어장.<div style="display:flex;gap:6px;margin-top:10px"><button class="btn sm" id="bk-q" style="flex:1">문제지로</button><button class="btn ghost sm" id="bk-a" style="flex:1">해설 보기</button><button class="btn ghost sm" data-lcxpdf="' + ser + '|' + esc(g) + '" style="flex:1">📄 문제 PDF</button></div></div>');
    if (!document.getElementById("bk-css")) { var cs = document.createElement("style"); cs.id = "bk-css"; cs.textContent = BK_CSS; document.head.appendChild(cs); }
    var host = document.querySelector(".mkst"), bq = document.getElementById("bk-q"), ba = document.getElementById("bk-a");
    function mode(q) { host.classList.toggle("bk-q", q); bq.className = "btn sm" + (q ? "" : " ghost"); ba.className = "btn sm" + (q ? " ghost" : ""); }
    // 지문(대화·담화) 세트마다 ▶ 원본 음원 듣기
    var SETS = []; list.forEach(function (x) { if (x.set && SETS.indexOf(x.set) < 0) SETS.push(x.set); });
    var heads = [].filter.call(app.querySelectorAll(".card > div"), function (d) { return /번 지문$/.test(d.textContent.trim()) && d.style.fontWeight; });
    heads.forEach(function (h, i) { var st = SETS[i]; if (!st || !st.audio) return; var bt = document.createElement("button"); bt.className = "btn sm"; bt.style.cssText = "margin:0 0 10px;width:100%"; bt.textContent = "▶ " + (st.range || "") + "번 원본 음원 듣기"; bt.onclick = function () { stopPlay(); var on = bt.dataset.on; if (on) { delete bt.dataset.on; bt.textContent = "▶ " + (st.range || "") + "번 원본 음원 듣기"; return; } bt.dataset.on = 1; bt.textContent = "■ 멈춤"; playOne(st.audio, null, PL.run).then(function () { delete bt.dataset.on; bt.textContent = "▶ " + (st.range || "") + "번 원본 음원 듣기"; }); }; h.insertAdjacentElement("afterend", bt); });
    bq.onclick=function(){stopPlay();mode(false);redraw();window.scrollTo(0,0)};
    ba.onclick=function(){mode(false)};mode(false);
    }
  }).catch(function () { if(location.hash!==route)return;render(topbar("전자책") + '<div class="empty">불러오지 못했어요.</div>'); bindCommon(); });
}
function viewLectures(id) {
*/});
window.MKST_PATCHES = (window.MKST_PATCHES || []).concat([
["function viewLectures(id) {\n", FN + "\n"],
["function render(html) { app.innerHTML = html; otInject(html); dgInject(html); }", "function render(html) { app.innerHTML = html; otInject(html); dgInject(html); nmInject(html); }"],
["function ebFreePdf() {\n", "function ebFreePdf() {\n  if (typeof payPart === \"function\" && payPart()) return nmBookBox();\n"],
["function ebRoomBox() {\n", "function ebRoomBox() {\n  if (typeof payPart === \"function\" && payPart()) return \"\";\n"],
['var LC_OPEN = ["", "learn", "full", "lcx",', 'var LC_OPEN = ["", "learn", "full", "lcx", "bk",'],
["function catOpen(h) {\n  var r = h[0] || \"\";\n", "function catOpen(h) {\n  var r = h[0] || \"\";\n  if (r === \"eb\" && (h[1] === \"voc\" || h[1] === \"note\")) return true;\n"],
['  if (h[0] === "lcx" && h[2]) return viewLcx(+h[1], decodeURIComponent(h[2]));\n', '  if (h[0] === "bk" && h[2]) return viewBook(+h[1], decodeURIComponent(h[2]));\n  if (h[0] === "lcx" && h[2]) return viewLcx(+h[1], decodeURIComponent(h[2]));\n'],
["var chs = (m.toc || []).filter(function (c) { return all || c.area === S.area; });", "var chs = (m.toc || []).filter(function (c) { return (all || c.area === S.area) && ebPlanOk(c.area); });"],
["    var ch = (m.toc || []).filter(function (c) { return n >= c.p && n <= c.e; })[0];\n", "    var ch = (m.toc || []).filter(function (c) { return n >= c.p && n <= c.e; })[0];\n    if (ch && !ebPlanOk(ch.area)) { render(topbar(\"교재 전자책\") + '<div class=\"empty\">수강권에 포함되지 않은 쪽이에요.</div>'); bindCommon(); return; }\n"],
['<span class="pill ${p[1] ? "n" : "o"}">${p[1] ? "○ 정답" : "✕ 오답"}</span>', '${S.prog[x.key] ? `<span class="pill ${p[1] ? "n" : "o"}">${p[1] ? "○ 정답" : "✕ 오답"}</span>` : `<span class="pill n">정답 (${L[q.answer]})</span>`}'],
['<div style="display:grid;gap:8px">${sv.ans ?', '<button class="btn navy" data-go="#/bk/${ser}/${encodeURIComponent(g)}" style="width:100%;margin-bottom:8px">📖 전자책으로 보기 · 스크립트·해석·해설 + 단어·음원</button><div style="display:grid;gap:8px">${sv.ans ?']
]);
})();
