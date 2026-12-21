/* 화면 표시 이름 Series → Season (2026-11-01) — 데이터·주소는 그대로, 학습실 화면 글자만 바꾼다 */
(function () {
var RE = /Series|SERIES/g;
function fix(n) {
  if (n.nodeType === 3) { if (RE.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/Series/g, "Season").replace(/SERIES/g, "SEASON"); RE.lastIndex = 0; return; }
  if (n.nodeType !== 1 || n.tagName === "SCRIPT" || n.tagName === "STYLE") return;
  var w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT), t;
  while ((t = w.nextNode())) { if (/Series|SERIES/.test(t.nodeValue)) t.nodeValue = t.nodeValue.replace(/Series/g, "Season").replace(/SERIES/g, "SEASON"); }
}
new MutationObserver(function (ms) { ms.forEach(function (m) { if (m.type === "characterData") fix(m.target); else m.addedNodes.forEach(fix); }); })
  .observe(document.documentElement, { childList: true, subtree: true, characterData: true });
})();

/* Student season picker only. Keep the account name and month supplied by the app. */
(function(){
 const css=document.createElement('style');
 css.textContent="html body .mkst .wrap .card.hero.mk-select-intro{\n display:grid!important;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:0 12px;\n background:linear-gradient(112deg,#fff 54%,#f4f7fc)!important;\n border:1px solid #dfe5ed!important;border-radius:19px!important;padding:21px 20px!important;\n color:#112544!important;box-shadow:0 4px 14px #14264a08!important;text-align:left;\n}\n.mkst .wrap .hero.mk-select-intro:before,.mkst .wrap .hero.mk-select-intro:after{display:none!important}\n.mkst .wrap .hero.mk-select-intro :is(h1,p,.kicker){max-width:100%!important;grid-column:1}\n.mkst .wrap .hero.mk-select-intro .kicker{display:flex;align-items:center;gap:6px;font-size:13px;font-weight:800;letter-spacing:-.02em;color:#b74316!important;margin:0}\n.mkst .hero.mk-select-intro .kicker:before{content:\"\";width:6px;height:6px;border-radius:50%;background:#fa5b20}\nhtml body .mkst .wrap .hero.mk-select-intro h1{color:#112544!important;font-size:clamp(19px,5.6vw,27px)!important;letter-spacing:-.045em;line-height:1.28!important;font-weight:830;margin:8px 0 0;word-break:keep-all;overflow-wrap:anywhere}\n.mkst .hero.mk-select-intro h1 span{display:block;color:inherit}\nhtml body .mkst .wrap .hero.mk-select-intro p{color:#566479!important;font-size:14px!important;font-weight:500;letter-spacing:-.03em;margin:10px 0 0!important;line-height:1.45!important;grid-column:1/-1;word-break:keep-all}\n.mkst .mk-select-intro .mk-month-card{grid-column:2;grid-row:1/3;position:relative;display:grid;text-align:center;width:78px;background:linear-gradient(145deg,#25416a,#101f38);border-radius:14px;box-shadow:0 5px 10px #14264a21,inset 0 0 0 1px #ffffff18;overflow:hidden}\n.mkst .mk-month-card span{background:#fa6129;color:#142138;font-size:12px;font-weight:850;padding:4px;line-height:1.3}\n.mkst .mk-month-card b{color:#e1e9f5;font-size:10px;font-weight:750;letter-spacing:.1em;margin:7px 0 1px;line-height:1.1}\n.mkst .mk-month-card strong{font-size:32px;font-weight:850;line-height:1.05;color:white;letter-spacing:-.04em;padding-bottom:7px}\n@media(max-width:360px){html body .mkst .wrap .card.hero.mk-select-intro{padding:16px 14px!important;column-gap:6px}.mkst .mk-select-intro .mk-month-card{width:66px}html body .mkst .wrap .hero.mk-select-intro h1{font-size:18px!important}}\n@media(min-width:620px){.mkst .hero.mk-select-intro h1 span{display:inline;margin-right:.24em}html body .mkst .wrap .hero.mk-select-intro p{grid-column:1}.mkst .mk-select-intro .mk-month-card{grid-row:1/4;width:90px}}";
 document.head.appendChild(css);
 function decorate(card){
   if(!card.isConnected||card.classList.contains('mk-select-intro'))return;
   const title=card.querySelector('h1'),description=card.querySelector('p'),kicker=card.querySelector('.kicker');
   if(!title||!description||!kicker||card.querySelector('a,button,input'))return;
   const room=title.textContent.trim().match(/^(.*?)님,\s*어느 학습실로 들어갈까요\?$/);
   const heading=room||title.textContent.trim().match(/^(.*?)님\s*[,，]?\s*시즌을 선택하세요[.!]?$/);
   const current=(room ? card.parentElement.querySelector(".serbar b")?.textContent || "" : description.textContent).match(/(?:Season|Series)\s*(\d+)/i);
   if(!heading||(!room&&!current))return;
   if(room)card.querySelector('img.logo')?.remove();
   const name=document.createElement('span');
   name.textContent=heading[1]+'님,';
   title.replaceChildren(name,room?'학습실을 선택하세요':'시즌을 선택하세요');
   kicker.textContent=room?'MAKE TOEIC':'수강생 학습실';
   const emblem=document.createElement('div');
   emblem.className='mk-month-card';
   emblem.innerHTML='<span>이번 달</span><b>SEASON</b><strong></strong>';
   if(room)emblem.querySelector('span').textContent='선택한 시즌';
   if(current)emblem.querySelector('strong').textContent=current[1].padStart(2,'0');
   if(current)emblem.setAttribute('aria-label',(room?'선택한 시즌 ':'이번 달 Season ')+current[1]);
   emblem.setAttribute('role','img');
   description.textContent=room?'학습실은 언제든 바꿀 수 있어요.':'수강한 달의 시즌을 선택할 수 있어요.';
   if(current)card.appendChild(emblem);
   else card.style.setProperty('grid-template-columns','1fr','important');
   card.classList.add('mk-select-intro');
 }
 function scan(el){
   if(el.nodeType!==1)return;
   if(el.matches('.mkst .hero'))decorate(el);
   else el.querySelectorAll('.mkst .hero').forEach(decorate);
 }
 new MutationObserver(changes=>{
   for(const change of changes){
     if(!change.addedNodes.length)continue;
     const card=change.target.closest?.('.mkst .hero');
     if(card)decorate(card);
     else change.addedNodes.forEach(scan);
   }
 }).observe(document.body,{childList:true,subtree:true});
 scan(document.body);
})();
