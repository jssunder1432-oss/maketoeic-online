window.mkLcWave=function(audio,closeVoice,manual,anchor){
 const panel=document.createElement('div');
 panel.id='lcw-panel';document.getElementById('lcw-panel')?.remove();panel.hidden=true;
 panel.innerHTML=`<style>
 #lcw-panel{position:fixed;box-sizing:border-box;width:min(530px,calc(100% - 14px));bottom:var(--vw-bottom,10px);left:50%;transform:translateX(-50%);border:1px solid #d0def5;border-radius:19px;background:linear-gradient(155deg,#fff,#edf5ff);padding:8px 10px;color:#112e56;box-shadow:0 6px 26px #13376538,inset 0 1px white;font:600 13px/1.3 system-ui;z-index:10100;max-height:calc(100% - 12px);overflow:auto}
 #lcw-panel[hidden],#lcw-panel [hidden]{display:none!important}
 #lcw-panel .vh,#lcw-panel .vc,#lcw-panel .vm{display:flex;align-items:center;gap:6px}
 #lcw-panel .vh{cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none}
 #lcw-panel .vh:before{content:"";width:14px;flex:none;height:16px;background:radial-gradient(#7290b1 1.4px,transparent 1.6px) 0 0/5px 5px}
 #lcw-panel strong{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:14px}
 #lcw-panel button{cursor:pointer;white-space:nowrap;min-height:32px;border-radius:11px;border:1px solid #d6e3f5;padding:5px 8px;font:750 13px system-ui;background:linear-gradient(white,#e6f0ff);color:#1255a7;box-shadow:0 2px 4px #163f750d;touch-action:manipulation}
 #lcw-panel button:active{transform:scale(.95)}
 #lcw-panel .vc button{flex:1;min-height:36px;padding:4px 2px;min-width:0}
 #lcw-panel .vc button[aria-pressed=true],#lcw-panel .vc .play{color:#fff;background:linear-gradient(150deg,#2989fc,#0848bc);border-color:#185dca}
 #lcw-panel canvas{display:block;width:100%;height:clamp(42px,8vh,78px);margin-top:5px;cursor:crosshair;touch-action:none;background:#e4effe;border-radius:10px}
 #lcw-panel .vm{font-size:11px;color:#3d5b82;justify-content:space-between;margin:5px 0;font-variant-numeric:tabular-nums}
 #lcw-panel .vm output{font-weight:700;color:#1057af}
 @media(max-width:410px){#lcw-panel .vc{gap:3px}#lcw-panel .vc button{font-size:11px}#lcw-panel{padding:6px}}
 </style>
 <div class="vh"><strong></strong><button class="fold" aria-expanded="true">접기</button><button class="close" aria-label="음파 닫기">✕</button></div>
 <div class="vb"><canvas width="1100" height="148" tabindex="0" role="slider" aria-label="문제 음파 재생 위치" aria-valuemin="0" aria-valuemax="100"></canvas>
 <div class="vm"><output></output><span></span></div>
 <div class="vc"><button class="back" aria-label="5초 뒤로">−5초</button><button class="play">재생</button><button class="fwd" aria-label="5초 앞으로">+5초</button><button class="speed">1배</button><button class="repeat" aria-pressed="false">반복</button><button class="range" aria-pressed="false">구간 설정</button></div></div>`;
 document.body.append(panel);
 const find=q=>panel.querySelector(q),cv=find('canvas'),ctx=cv.getContext('2d'),bar=find('.vh'),body=find('.vb'),fold=find('.fold'),range=find('.range'),rep=find('.repeat'),play=find('.play'),cache=new Map();
 let ac=window.lcPeakContext;let peaks=null,job=0,raf,step=0,a=0,b=1,drag=null,loop=false,speed=1,request,failed=false;
 const clamp=(v,lo=0,hi=1)=>Math.min(hi,Math.max(lo,v)),duration=()=>Number.isFinite(audio.duration)?audio.duration:0;
 function paint(){
   cancelAnimationFrame(raf);if(panel.hidden)return;
   const d=duration();
   if(loop&&d&&!audio.paused&&audio.currentTime>=b*d)audio.currentTime=a*d;
   const pos=d?clamp(audio.currentTime/d):0;
   play.textContent=audio.paused?'재생':'일시정지';
   cv.setAttribute('aria-valuenow',Math.round(pos*100));
   find('.vm span').textContent=audio.currentTime.toFixed(2)+' / '+d.toFixed(2)+'초';
   find('output').textContent=failed?'음파 로드 실패':!peaks?'음파 불러오는 중…':step===1?'시작점을 누르세요':step===2?'끝점을 누르세요':loop?(a*d).toFixed(2)+' – '+(b*d).toFixed(2)+'초 반복':rep.getAttribute('aria-pressed')==='true'?'전체 반복 중':'음파를 눌러 이동';
   ctx.clearRect(0,0,1100,148);
   if(step===2||loop){ctx.fillStyle='#2a84fa26';ctx.fillRect(a*1100,0,(b-a)*1100,148)}
   if(peaks)peaks.forEach((v,i)=>{let h=Math.max(2,136*v);ctx.fillStyle=i/275<pos?'#105dc4':'#86a9d7';ctx.fillRect(i*4,74-h/2,3,h)});
   ctx.fillStyle='#0b2b58';ctx.fillRect(pos*1096,0,4,148);
   if(step===2||loop){ctx.fillStyle='#0063ed';ctx.fillRect(a*1094,0,6,148);if(loop)ctx.fillRect(b*1094,0,6,148)}
   if(!audio.paused)raf=requestAnimationFrame(paint);
 }
 function reset(){a=0;b=1;step=0;loop=false;audio.loop=false;rep.setAttribute('aria-pressed','false');range.setAttribute('aria-pressed','false');range.textContent='구간 설정'}
 function hide(){++job;request?.abort();cancelAnimationFrame(raf);panel.hidden=true;reset()}
 function place(x,y){
  Object.assign(panel.style,{transform:'none',bottom:'auto',left:clamp(x,5,innerWidth-panel.offsetWidth-5)+'px',top:clamp(y,5,innerHeight-panel.offsetHeight-5)+'px'});
 }
 function adjust(){
  if(panel.hidden)return;
  if(panel.style.top)place(panel.offsetLeft,panel.offsetTop);
  else if(anchor)panel.style.bottom=Math.max(8,Math.min(innerHeight-panel.offsetHeight-6,innerHeight-anchor.getBoundingClientRect().top+6))+'px';
 }
 const observer=anchor&&typeof ResizeObserver!=='undefined'?new ResizeObserver(adjust):null;
 if(observer)observer.observe(anchor.previousElementSibling||anchor);
 for(const type of ['play','playing','pause','seeked','ended','loadedmetadata'])audio.addEventListener(type,paint);
 addEventListener('resize',adjust);
 bar.onpointerdown=e=>{if(e.target.closest('button'))return;const r=panel.getBoundingClientRect();drag=[e.clientX-r.left,e.clientY-r.top];bar.setPointerCapture(e.pointerId)};
 bar.onpointermove=e=>{if(drag)place(e.clientX-drag[0],e.clientY-drag[1])};
 bar.onpointerup=bar.onpointercancel=()=>{if(drag)try{sessionStorage.setItem('lcw-position',JSON.stringify([panel.offsetLeft,panel.offsetTop]))}catch{}drag=null};
 fold.onclick=()=>{body.hidden=!body.hidden;fold.textContent=body.hidden?'펼치기':'접기';fold.setAttribute('aria-expanded',String(!body.hidden));adjust()};
 find('.close').onclick=()=>{hide();closeVoice()};
 function start(){audio.playbackRate=speed;audio.play().catch(()=>{});paint()}
 function seek(t){if(!duration())return;audio.currentTime=clamp(t,loop?a*duration():0,(loop?b:1)*duration());paint()}
 play.onclick=()=>{if(step)reset();if(!audio.paused)audio.pause();else{if(audio.ended||audio.currentTime>=b*duration())seek(a*duration());start()}paint()};
 find('.back').onclick=()=>seek(audio.currentTime-5);
 find('.fwd').onclick=()=>seek(audio.currentTime+5);
 find('.speed').onclick=e=>{speed=({1:.75,.75:.5,.5:1.25,1.25:1})[speed];audio.playbackRate=speed;e.currentTarget.textContent=speed+'배'};
 rep.onclick=()=>{manual();const enabled=!audio.loop;reset();audio.loop=enabled;rep.setAttribute('aria-pressed',String(enabled));if(enabled){seek(0);start()}paint()};
 range.onclick=()=>{manual();const on=step||loop;reset();if(!on){audio.pause();step=1;range.textContent='취소';range.setAttribute('aria-pressed','true')}paint()};
 let handle='';
 function point(e){const r=cv.getBoundingClientRect();return clamp((e.clientX-r.left)/r.width)}
 cv.onpointerdown=e=>{
   if(!duration())return;
   const t=point(e);
   if(step===1){a=Math.min(.98,t);step=2;paint();return}
   if(step===2){b=Math.max(t,a);a=Math.min(t,a);b=Math.max(b,a+.02);loop=true;step=0;range.textContent='구간 해제';seek(a*duration());start();return}
   if(loop&&Math.min(Math.abs(t-a),Math.abs(t-b))<.045){handle=Math.abs(t-a)<Math.abs(t-b)?'a':'b';cv.setPointerCapture(e.pointerId);return}
   seek(t*duration());start()
 };
 cv.onpointermove=e=>{if(!handle)return;if(handle==='a')a=Math.min(point(e),b-.02);else b=Math.max(point(e),a+.02);paint()};
 cv.onpointerup=cv.onpointercancel=()=>{if(handle){handle='';seek(a*duration());start()}};
 cv.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();seek(audio.currentTime+(e.key==='ArrowLeft'?-.1:.1))}};
 ['playing','pause','seeked','loadedmetadata'].forEach(k=>audio.addEventListener(k,paint));
 audio.addEventListener('ended',()=>{if(loop&&!panel.hidden){seek(a*duration());start()}paint()});
 async function show(label,url,keepFold){
   hide();const id=job;panel.hidden=false;if(!keepFold){body.hidden=false;fold.textContent='접기';fold.setAttribute('aria-expanded','true')}
   try{const pos=JSON.parse(sessionStorage.getItem('lcw-position'));if(pos)place(...pos)}catch{}find('strong').textContent='음파 · '+label;adjust();speed=audio.playbackRate||1;find('.speed').textContent=speed+'배';
   peaks=cache.get(url);failed=false;paint();if(peaks)return;
   try{
    request=new AbortController();
    const res=await fetch(url,{signal:request.signal});if(!res.ok)throw Error();
    const buf=await res.arrayBuffer();if(job!==id)return;
    ac=window.lcPeakContext=ac||new (window.AudioContext||window.webkitAudioContext)();
    const pcm=await ac.decodeAudioData(buf);if(job!==id)return;
    const raw=pcm.getChannelData(0),bins=new Float32Array(275);
    for(let i=0;i<raw.length;i++){const j=Math.floor(275*i/raw.length);bins[j]=Math.max(bins[j],Math.abs(raw[i]))}
    const max=Math.max(.0001,...bins);peaks=bins.map(v=>v/max);cache.set(url,peaks);if(cache.size>60)cache.delete(cache.keys().next().value);
   }catch(e){if(job!==id)return;failed=true}
   paint()
 }
 return {show,hide,looping:()=>loop,destroy(){hide();observer?.disconnect();for(const type of ['play','playing','pause','seeked','ended','loadedmetadata'])audio.removeEventListener(type,paint);removeEventListener('resize',adjust);panel.remove()}};
};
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
BK_CSS+='#lc-paper .lp-wave{font-size:13px;padding:7px!important;color:#135fc9!important;border:1px solid #b6d5ff!important;border-radius:11px;margin-left:4px}#lc-paper .lp-wave[aria-pressed=true]{background:#125dcc!important;color:white!important}#lc-paper .lp-answers:has(.lp-wave){display:flex;flex-wrap:wrap}#lc-paper .lp-answers:has(.lp-wave)>button{flex:1 0 auto;min-width:34px}';
BK_CSS += "#lc-paper{max-width:860px;margin:14px auto 0;box-sizing:border-box;min-width:0}\n#lc-paper *{box-sizing:border-box}\n#lc-paper .lp-modes{display:grid;grid-template-columns:1fr 1.28fr 1.1fr 1.08fr;align-items:center;gap:4px;background:#e3eefc;border:1px solid #cbdcf2;border-radius:17px;padding:5px;box-shadow:0 3px 12px #143c7210}\n#lc-paper .lp-modes button{padding:6px 2px!important;border:1px solid transparent!important;background:transparent!important;box-shadow:none!important;color:#304c70!important;font-size:clamp(12px,3.6vw,15px);letter-spacing:-.4px;white-space:nowrap}\n#lc-paper .lp-modes #bk-q,#lc-paper #lp-grade,#lc-paper button[aria-pressed=true]{color:white!important;background:linear-gradient(145deg,#237ff3,#0751c9)!important;border-color:#1967da!important;box-shadow:0 3px 8px #1256cd29!important}\n#lc-paper .lp-modes #lp-original,#lc-paper .lp-modes [data-lcxpdf]{background:#ffffffeb!important;color:#114f9c!important;border-color:#d4e3f7!important}\n#lc-paper .lp-nav{display:grid;grid-template-columns:auto minmax(0,1fr) auto;padding:0;gap:7px;margin:10px 0 14px;background:transparent;position:static}\n#lc-paper #lp-page{width:100%;text-align:center;text-align-last:center;letter-spacing:-.2px;background:#fff!important;color:#102f58!important}\n#lc-paper .lp-nav button{display:flex;align-items:center;justify-content:center;gap:4px;min-width:58px;white-space:nowrap}\n#lc-paper .lp-nav svg{width:15px;height:15px}\n#lc-paper .lp-sheet{border-radius:19px;border:1px solid #dbe7f7;min-width:0;padding:clamp(12px,3.6vw,26px)}\n#lc-paper .lp-title{border:0;display:flex;align-items:center;gap:10px;padding:0;margin:0 0 14px;letter-spacing:.5px;color:#205aac;font-size:12px;white-space:nowrap}\n#lc-paper .lp-title span{margin-left:auto;font-size:13px;letter-spacing:0;color:#28456c;font-variant-numeric:tabular-nums}\n#lc-paper .lp-title progress{flex:1;min-width:18px;width:0;height:5px;appearance:none;border:0;border-radius:8px;overflow:hidden;background:#e6eef9;accent-color:#1670ed}\n#lc-paper progress::-webkit-progress-bar{background:#e6eef9}\n#lc-paper progress::-webkit-progress-value{background:#1670ed;border-radius:8px}\n#lc-paper .lp-single img{display:block;width:auto;height:auto;max-width:100%!important;border:0!important;border-radius:12px}\n#lc-paper .lp-single:has(img)>b:first-child{display:block;color:#1a3456;font-size:17px}\n#lc-paper .lp-answers{gap:clamp(4px,1.5vw,10px)}\n#lc-paper .lp-answers button{font-size:16px}\n#lc-paper .lp-answers .lp-play{font-size:13px;background:#e7f1ff!important;color:#115ac2!important}\n#lc-paper .lp-answers .lp-play[aria-pressed=true]{background:#145ccd!important;color:white!important}\n#lc-paper .lp-tools{gap:9px;margin-top:14px}\n#lc-paper .lp-tools button{min-height:46px}\n#lc-paper button{transition:transform .12s ease,box-shadow .15s ease}\n@media(max-width:340px){#lc-paper .lp-modes{grid-template-columns:1fr 1fr}#lc-paper .lp-nav button{padding:5px!important;min-width:48px}}";
function viewBook(ser, g, listenOnOpen) {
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
    if (!document.getElementById("bk-css")) { var cs = document.createElement("style"); cs.id = "bk-css"; cs.textContent = BK_CSS; document.head.appendChild(cs); }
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
  function waveState(btn,on){
    btn.textContent=on?'음파 숨기기':'음파 보기';
    btn.setAttribute('aria-pressed',String(on));
  }
  var wavePanel=null,waveBtn=null;
  function stop(){
    if(waveBtn){waveBtn.remove();waveBtn=null}
    if(wavePanel){wavePanel.destroy();wavePanel=null}
    if(au){au.pause();au=null}
  }
  function startClip(x,play,label){
    stop();
    var src=x.set?x.set.audio:x.q.audio;
    if(!src)return;
    var audio=au=new Audio(audioUrl(src));
    function set(on){if(au!==audio)return;play.textContent=on?'멈춤':label;play.setAttribute('aria-pressed',String(on))}
    function fail(){if(au!==audio)return;set(false);stop();play.textContent='음원 재시도'}
    audio.onplaying=function(){set(true)};audio.onpause=function(){set(false)};audio.onerror=fail;
    set(true);audio.play().catch(fail);
    var toggle=waveBtn=document.createElement('button');
    toggle.type='button';toggle.className='lp-wave';waveState(toggle,false);
    play.parentNode.insertBefore(toggle,play.nextSibling);
    toggle.onclick=function(){
      if(au!==audio)return;
      var on=toggle.getAttribute('aria-pressed')!=='true';
      if(!wavePanel)wavePanel=window.mkLcWave(audio,function(){waveState(toggle,false)},function(){});
      waveState(toggle,on);
      if(on)wavePanel.show('PART '+x.part+' · '+x.n+(x.set?'번 지문':'번'),audio.src);
      else wavePanel.hide();
    };
  }
  window.addEventListener('hashchange',stop,{once:true});
  function draw(){
    stop();
    render(topbar(D.g+' · '+list.length+'문제')+
      '<section id="lc-paper"><div class="lp-modes" role="group" aria-label="문제지 보기와 PDF"><button id="bk-q" aria-pressed="true">문제지</button><button id="bk-a">정답·해설</button><button id="lp-original">PDF 원본</button><button data-lcxpdf="'+D.ser+'|'+esc(D.g)+'">PDF 받기</button></div>'+
      '<div class="lp-nav"><button id="lp-prev"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M13 4l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>이전</button><select aria-label="문제 이동" id="lp-page">'+pages.map(function(p,i){return '<option value="'+i+'">PART '+p.part+' · '+p.rows[0].n+(p.rows.length>1?'–'+p.rows[p.rows.length-1].n:'')+'번</option>'}).join('')+'</select><button id="lp-next">다음<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7 4l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>'+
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
      sheet.innerHTML='<div class="lp-title"><b>SEASON '+D.ser+'</b><progress aria-label="현재 쪽" max="'+pages.length+'" value="'+(i+1)+'"></progress><span>'+(i+1)+' / '+pages.length+'쪽</span></div>'+
        (!i||pages[i-1].part!==p.part?lcxPartHead(p.part,false,D.list):'')+p.blocks.join('');
      sheet.querySelectorAll('[data-question]').forEach(function(el){
        var x=byNo.get(+el.dataset.question),src=x.set?x.set.audio:x.q.audio;
        var play=document.createElement('button');play.className='lp-play';play.textContent=x.set?'지문 듣기':x.n+'번 듣기';play.disabled=!src;
        play.onclick=function(){
          var playing=play.getAttribute('aria-pressed')==='true';stop();
          sheet.querySelectorAll('.lp-play').forEach(function(b){b.setAttribute('aria-pressed','false');b.textContent=b.dataset.label});
          if(playing)return;
          startClip(x,play,play.dataset.label);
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
    var original=get('#lp-original'),prints=null,pi=0,zoom=1,preview=null,watch=null;
    function openPrint(){
      stop();original.disabled=true;original.textContent='준비 중…';
      function ready(pgs){
        if(!root.isConnected||au||location.hash!==route)return;
        prints=pgs.map(function(pg){return pg.cloneNode(true)});
        var first=pages[at].rows[0].n;
        pi=Math.max(0,prints.findIndex(function(pg){return pg.querySelector('[data-question="'+first+'"],[data-stem="'+first+'"]')}));
        preview=document.createElement('div');preview.id='lc-original';document.body.appendChild(preview);window.addEventListener('hashchange',function(){if(watch)watch.disconnect();if(preview)preview.remove()},{once:true});
        var shadow=preview.attachShadow({mode:'open'});
        var uiSkin=document.createElement('link');uiSkin.rel='stylesheet';uiSkin.href='/study/control-theme.css?v=20270101-allui1';
        shadow.innerHTML='<style>:host{position:fixed;inset:0;background:#e6effc;display:flex;flex-direction:column;z-index:9998;color:#172844}nav{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:5px;padding:7px;background:#f4f8ff}nav:last-child{padding-bottom:calc(7px + env(safe-area-inset-bottom))}button,select{color:#1259ba;background:linear-gradient(white,#e3edff);border:1px solid #cbdcf4;padding:9px;border-radius:11px;font:700 14px system-ui;min-height:40px;cursor:pointer}button:active{transform:scale(.96)}button:disabled{opacity:.5}.listen{color:white;background:#135fce}main{overflow:auto;flex:1;overscroll-behavior:contain;min-height:0}.page{overflow:hidden;user-select:none;-webkit-user-select:none;margin:6px auto;box-shadow:0 4px 16px #183d7222}.paper{transform-origin:0 0}.pick{cursor:pointer;color:#1355b5;background:#e7f2ff;border-radius:4px;outline:1px solid #c2daf8}.pick[aria-pressed=true]{color:white!important;background:#115fd7;outline:2px solid #0858cd}.pick:focus-visible{outline:3px solid #1674ff}.code{display:inline-block;padding:0 4px}strong{font:700 13px system-ui;color:#173e79}select{max-width:36vw}.focus{outline:2px solid #3083f7;outline-offset:3px;background:#edf5ff66}.quick{background:#fff;max-height:25vh;overflow:auto}.quick>div{display:flex;gap:6px;justify-content:center;align-items:center;padding:2px}.quick b{width:42px;font-size:13px}.quick button.pick{width:min(16vw,64px);min-height:36px;font-weight:750;border-radius:10px;outline:0}.wave[aria-pressed=true],.run,.grade{background:linear-gradient(#2685fe,#0954c7);color:white}.clock{text-align:center;font-size:13px;line-height:22px;color:#154b89;font-weight:750}nav{padding:4px}button,select{font-size:13px;padding:7px;min-height:36px}button[hidden]{display:none}main{overscroll-behavior:contain;min-height:100px}:host{overflow:auto}.exam{border-bottom:1px solid #d6e3f8} @media(max-width:370px){button,select{font-size:12px;padding:5px}nav{gap:3px}}.result{background:#e9f2ff;color:#123e7a;text-align:center;font:700 14px/1.5 system-ui;padding:7px 4px;border-top:1px solid #c4d9f6}.result[hidden],.part[hidden]{display:none}.check[aria-expanded=true]{background:#173b70;color:white}.study{border-top:1px solid #d6e3f8}.study select{min-width:72px}.study button{padding-inline:10px}.part{display:flex;gap:4px}.part select{font-weight:800}.activeQ{box-shadow:inset 3px 0 #176ae9;background:#eaf3ff}.exam,.study{flex-shrink:0}@media(max-width:390px){.exam button,.exam select,.study button,.study select{font-size:12px;padding-inline:6px}} </style><nav><button class="exit">문항별</button><strong></strong><button class="zoom">확대</button><button class="fit">맞춤</button><button class="grade">채점</button></nav><nav class="exam"><button class="run">실전 전체 듣기</button><div class="part"><select aria-label="듣기 파트"></select><button class="partPlay">파트별 듣기</button></div><button class="wave" aria-pressed="false" hidden>음파 보기</button><button class="endRun" hidden>종료</button></nav><main><div class="page"></div></main><div class="clock"></div><div class="quick"></div><div class="result" role="status" hidden></div><nav class="study"><select aria-label="문제 음원"></select><button class="listen">문제별 듣기</button><button class="check" aria-expanded="false">정답 확인</button></nav><nav><button class="prev">이전</button><select aria-label="PDF 쪽"></select><button class="next">다음</button></nav>';
        shadow.appendChild(uiSkin);
        var find=function(s){return shadow.querySelector(s)},stage=find('.page'),main=find('main'),nav=find('[aria-label="PDF 쪽"]'),sounds=find('[aria-label="문제 음원"]'),listen=find('.listen');
        prints.forEach(function(pg,k){nav.add(new Option((k+1)+' / '+prints.length+'쪽',k))});
        function size(){
          main.style.touchAction=zoom===1?'pinch-zoom':'auto';
          var w=Math.min(main.clientWidth-10,(main.clientHeight-12)*794/1123)*zoom;
          stage.style.width=w+'px';stage.style.height=w*1123/794+'px';
          if(stage.firstChild)stage.firstChild.style.transform='scale('+(w/794)+')';
        }
        function sync(){update();find('strong').textContent='답안 '+list.filter(function(x){return ans[x.key]!=null}).length+' / '+list.length;
          shadow.querySelectorAll('.pick').forEach(function(b){b.setAttribute('aria-pressed',String(ans[byNo.get(+b.dataset.n).key]===+b.dataset.j))})}
        function option(b,x,j){
          b.classList.add('pick');b.dataset.n=x.n;b.dataset.j=j;b.tabIndex=0;b.setAttribute('role','button');b.setAttribute('aria-label',x.n+'번 '+L[j]);
          b.onclick=function(){chooseQ(x);if(ans[x.key]===j)delete ans[x.key];else ans[x.key]=j;exSet(sid,{ans:ans});sync()};
          b.onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();b.click()}};
        }
        function turn(k){
          stop();pi=k;nav.value=k;
          find('.prev').disabled=!k;find('.next').disabled=k===prints.length-1;
          var pg=prints[k].cloneNode(true);pg.className='paper';stage.replaceChildren(pg);
          pg.querySelectorAll('[data-question]').forEach(function(el){
            var x=byNo.get(+el.dataset.question);
            el.onclick=function(e){
              if(e.target.closest('.pick'))return;
              var stem=e.target.closest('[data-stem]');
              chooseQ(stem?byNo.get(+stem.dataset.stem):x);
            };
            if(x.set){
              el.querySelectorAll('[data-stem]').forEach(function(st){var y=byNo.get(+st.dataset.stem);Array.from(st.nextElementSibling.children).forEach(function(b,j){option(b,y,j)})});
            }else{
              var row=el.lastElementChild;row.textContent='';
              L.slice(0,(x.q.options||[]).length||(x.part===2?3:4)).forEach(function(l,j){var b=document.createElement('span');b.className='code';b.textContent='('+l+')';option(b,x,j);row.append(b,' ')});
            }
          });
          var first=pg.querySelector('[data-question]');
          if(first)chooseQ(byNo.get(+first.dataset.question));else conceal();
          if(idx<0)answers.replaceChildren();
          main.scrollTo(0,0);size();if(idx>=0)focusItem(seq[idx]);else sync();
        }
        var run=find('.run'),endRun=find('.endRun'),clock=find('.clock'),answers=find('.quick'),seq=[],idx=-1,player=new Audio(),timer=0,left=0,paused=false,panel=null,showWave=false,needRetry=false;
        prints.forEach(function(pg,k){
          pg.querySelectorAll('[data-question]').forEach(function(el){
            var x=byNo.get(+el.dataset.question);
            seq.push({k:k,x:x,rows:x.set?list.filter(function(y){return y.set===x.set}):[x],src:x.set?x.set.audio:x.q.audio});
          });
        });
        function textOf(item){return 'PART '+item.x.part+' · '+item.x.n+(item.rows.length>1?'–'+item.rows[item.rows.length-1].n:'')+'번 · '+(item.k+1)+'쪽'}
        function focusItem(item){
          if(!item)return;
          var target=stage.querySelector('[data-question="'+item.x.n+'"]');
          stage.querySelectorAll('.focus').forEach(function(t){t.classList.remove('focus')});
          if(target){target.classList.add('focus')}
          answers.replaceChildren();
          item.rows.forEach(function(x){
            var row=document.createElement('div'),num=document.createElement('b');num.textContent=x.n+'번';row.append(num);
            L.slice(0,(x.q.options||[]).length||(x.part===2?3:4)).forEach(function(l,j){
              var b=document.createElement('button');b.type='button';b.textContent=l;option(b,x,j);row.appendChild(b)
            });answers.appendChild(row);
          });
          sync();
        }
        var partBox=find('.part'),partPick=find('.part select'),check=find('.check'),result=find('.result'),mode='all',limit=seq.length;
        var itemOf=new Map(), starts=new Map();
        seq.forEach(function(item,i){
          if(!starts.has(item.x.part)){
            starts.set(item.x.part,i);partPick.add(new Option('PART '+item.x.part,item.x.part));
          }
          item.rows.forEach(function(x){itemOf.set(x.n,i);sounds.add(new Option(x.n+'번',x.n))});
        });
        function conceal(){
          result.hidden=true;result.textContent='';check.setAttribute('aria-expanded','false');check.textContent='정답 확인';
        }
        function chooseQ(x){
          if(!x)return;
          conceal();sounds.value=x.n;partPick.value=x.part;
          stage.querySelectorAll('.activeQ').forEach(function(el){el.classList.remove('activeQ')});
          var t=stage.querySelector('[data-stem="'+x.n+'"]')||stage.querySelector('[data-question="'+x.n+'"]');
          if(t)t.classList.add('activeQ');
        }
        check.onclick=function(){
          if(!result.hidden){conceal();return}
          var x=byNo.get(+sounds.value);if(!x)return;
          var a=x.q.answer,m=ans[x.key],ok=m===a;
          result.textContent=x.n+'번  ·  '+(L[a]?(m==null?'미응답':('내 답 '+L[m]+(ok?' (정답)':' (오답)')))+'  ·  정답 '+L[a]:'등록된 정답이 없습니다');
          result.hidden=false;check.setAttribute('aria-expanded','true');check.textContent='정답 숨기기';
        };
        function begin(kind,i,q){
          if(!seq[i])return;
          idle();stop();mode=kind;limit=seq.length;
          if(kind==='one')limit=i+1;
          if(kind==='part'){
            limit=i+1;
            while(limit<seq.length&&seq[limit].x.part===seq[i].x.part)limit++;
            if(pi!==seq[i].k)turn(seq[i].k);
          }
          advance(i,q);
        }
        function idle(){
          clearInterval(timer);timer=0;player.onended=player.onerror=player.onplaying=player.onpause=null;
          if(panel){panel.destroy();panel=null}
          player.pause();idx=-1;left=0;paused=false;needRetry=false;showWave=false;waveState(find('.wave'),false);
          run.textContent='실전 전체 듣기';endRun.hidden=true;find('.wave').hidden=true;
          clock.textContent='';answers.replaceChildren();partBox.hidden=false;
          stage.querySelectorAll('.focus').forEach(function(t){t.classList.remove('focus')});
        }
        function setPause(value){
          paused=value;run.textContent=value?'이어서 듣기':'일시정지';
          if(idx>=0)clock.textContent=textOf(seq[idx])+(value?' · 일시정지':left?' · 답안 '+left+'초':' · 듣는 중');
        }
        function playExam(){
          var item=seq[idx];
          player.play().catch(function(){if(item===seq[idx]){setPause(true);clock.textContent='이어서 듣기를 눌러 주세요'}});
        }
        function countdown(){
          clearInterval(timer);
          timer=setInterval(function(){
            if(idx<0||paused||!left)return;
            if(--left<=0){advance(idx+1);return}
            clock.textContent=textOf(seq[idx])+' · 답안 '+left+'초';
          },1000);
        }
        function advance(i,q){
          clearInterval(timer);timer=0;left=0;needRetry=false;
          if(!preview.isConnected||i>=limit){idle();clock.textContent=mode==='part'?'PART '+seq[limit-1].x.part+' 듣기 완료':'전체 듣기 완료 · 선택한 답을 확인하고 채점하세요';return}
          idx=i;var item=seq[i];
          
          chooseQ(q||item.x);partBox.hidden=true;endRun.hidden=false;find('.wave').hidden=false;
          focusItem(item);setPause(false);
          if(panel)panel.hide();
          player.onplaying=function(){if(idx!==i)return;clearInterval(timer);left=0;setPause(false)};
          player.onpause=function(){if(idx===i&&!player.ended&&!left&&!player.error)setPause(true)};
          player.onended=function(){if(idx!==i||panel&&panel.looping())return;if(mode==='one'){idle();clock.textContent=textOf(item)+' · 듣기 완료';return}left=item.x.set?8*item.rows.length:5;setPause(false);countdown()};
          player.onerror=function(){if(idx!==i)return;needRetry=true;setPause(true);clock.textContent=textOf(item)+' · 음원 재시도'};
          if(!item.src){player.onerror();return}
          player.src=audioUrl(item.src);
          if(showWave&&panel)panel.show(textOf(item),player.src,true);
          playExam();
        }
        run.onclick=function(){
          if(idx===-1){begin('all',0);return}
          if(needRetry){advance(idx,mode==='one'?byNo.get(+sounds.value):null);return}
          if(!paused){setPause(true);player.pause();return}
          setPause(false);if(!left)playExam();
        };
        endRun.onclick=idle;
        find('.wave').onclick=function(){
          if(idx<0||!seq[idx].src)return;
          if(!panel)panel=window.mkLcWave(player,function(){showWave=false;waveState(find('.wave'),false)},function(){},clock);
          showWave=!showWave;waveState(find('.wave'),showWave);
          if(showWave)panel.show(textOf(seq[idx]),player.src);else panel.hide();
        };
        find('.grade').onclick=function(){
          if(!confirm('실전 듣기를 종료하고 현재 답안으로 채점할까요?'))return;
          idle();stop();watch.disconnect();preview.remove();lcxSubmit(D,ans,draw);
        };
        window.addEventListener('hashchange',idle,{once:true});
        sounds.onchange=function(){
          var x=byNo.get(+sounds.value),item=seq[itemOf.get(x.n)];
          if(mode==='one'&&idx>=0)idle();
          if(pi!==item.k)turn(item.k);
          chooseQ(x);
          var el=stage.querySelector('.activeQ');if(el&&zoom>1)el.scrollIntoView({block:'nearest',inline:'nearest'});
        };
        listen.onclick=function(){var x=byNo.get(+sounds.value);if(x)begin('one',itemOf.get(x.n),x)};
        find('.partPlay').onclick=function(){begin('part',starts.get(+partPick.value))};
        var swipe=null,blockClick=0;
        function beginSwipe(pt){
          swipe=null;
          if(pt.clientX<=28||window.visualViewport&&window.visualViewport.scale>1.01)return;
          swipe={x:pt.clientX,y:pt.clientY,page:pi,time:Date.now(),
            left:main.scrollLeft<=2,right:main.scrollLeft+main.clientWidth>=main.scrollWidth-2,
            top:main.scrollTop<=2,bottom:main.scrollTop+main.clientHeight>=main.scrollHeight-2};
        }
        function finishSwipe(pt,e){
          var start=swipe;swipe=null;
          if(!start||start.page!==pi||Date.now()-start.time>1200)return;
          var x=pt.clientX-start.x,y=pt.clientY-start.y,ax=Math.abs(x),ay=Math.abs(y);
          if(Math.max(ax,ay)<48||Math.max(ax,ay)<1.35*Math.min(ax,ay))return;
          var forward=(ax>ay?x:y)<0;
          if(!(ax>ay?(forward?start.right:start.left):(forward?start.bottom:start.top)))return;
          if(e.cancelable)e.preventDefault();
          blockClick=Date.now()+350;
          var next=pi+(forward?1:-1);
          if(next>=0&&next<prints.length)turn(next);
        }
        main.addEventListener('touchstart',function(e){
          if(e.touches.length===1)beginSwipe(e.touches[0]);else swipe=null;
        },{passive:true});
        main.addEventListener('touchcancel',function(){swipe=null});
        main.addEventListener('touchend',function(e){
          if(!e.touches.length&&e.changedTouches.length===1)finishSwipe(e.changedTouches[0],e);
          else swipe=null;
        },{passive:false});
        main.addEventListener('pointerdown',function(e){
          if(e.pointerType==='mouse'&&e.button===0)beginSwipe(e);
        });
        main.addEventListener('pointerup',function(e){if(e.pointerType==='mouse')finishSwipe(e,e)});
        main.addEventListener('dragstart',function(e){e.preventDefault()});
        main.addEventListener('click',function(e){
          if(e.detail&&Date.now()<blockClick){e.preventDefault();e.stopPropagation()}
        },true);
        nav.onchange=function(){turn(+nav.value)};find('.next').onclick=function(){turn(pi+1)};find('.prev').onclick=function(){turn(pi-1)};
        find('.zoom').onclick=function(){zoom=zoom>=3?1:zoom+.5;size()};find('.fit').onclick=function(){zoom=1;size();main.scrollTo(0,0)};
        find('.exit').onclick=function(){idle();stop();watch.disconnect();preview.remove();update()};
        watch=new ResizeObserver(function(){if(!root.isConnected)watch.disconnect();else size()});watch.observe(main);turn(pi);if(listenOnOpen&&seq.length){listenOnOpen=false;run.click()}
      }
      function reset(){original.disabled=false;original.textContent='PDF 원본'}
      if(prints){ready(prints);reset();return}
      lcxPdf(D.g+' 문제지',lcxPaperBlocks(D),'',null,'',ready).finally(reset);
    }
    original.onclick=openPrint;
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
  var startPDF=app.querySelector('#lp-original');if(startPDF)startPDF.click();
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
['  if (h[0] === "lcx" && h[2]) return viewLcx(+h[1], decodeURIComponent(h[2]));\n', '  if (h[0] === "bk" && h[2]) return viewBook(+h[1], decodeURIComponent(h[2]), h[3] === "listen");\n  if (h[0] === "lcx" && h[2]) return viewLcx(+h[1], decodeURIComponent(h[2]));\n'],
["var chs = (m.toc || []).filter(function (c) { return all || c.area === S.area; });", "var chs = (m.toc || []).filter(function (c) { return (all || c.area === S.area) && ebPlanOk(c.area); });"],
["    var ch = (m.toc || []).filter(function (c) { return n >= c.p && n <= c.e; })[0];\n", "    var ch = (m.toc || []).filter(function (c) { return n >= c.p && n <= c.e; })[0];\n    if (ch && !ebPlanOk(ch.area)) { render(topbar(\"교재 전자책\") + '<div class=\"empty\">수강권에 포함되지 않은 쪽이에요.</div>'); bindCommon(); return; }\n"],
['<span class="pill ${p[1] ? "n" : "o"}">${p[1] ? "○ 정답" : "✕ 오답"}</span>', '${S.prog[x.key] ? `<span class="pill ${p[1] ? "n" : "o"}">${p[1] ? "○ 정답" : "✕ 오답"}</span>` : `<span class="pill n">정답 (${L[q.answer]})</span>`}'],
['<div style="display:grid;gap:8px">${sv.ans ?', '<button class="btn navy" data-go="#/bk/${ser}/${encodeURIComponent(g)}" style="width:100%;margin-bottom:8px">📖 전자책으로 보기 · 스크립트·해석·해설 + 단어·음원</button><div style="display:grid;gap:8px">${sv.ans ?']
]);
})();
