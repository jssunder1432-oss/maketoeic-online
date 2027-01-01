/* 메이크토익 학습실 로고 색상 디자인 (2026-12-18)
   - 기능 코드는 건드리지 않고 화면 색만 바꿉니다: 앱·패치가 만드는 <style>과 인라인 색(주황 계열)을 로고 색상로 바꿔 줍니다.
   - 화면 전환: 주소(#)가 바뀔 때만 본문을 살짝 올려 보여 줍니다(투명도 변화 없음 → 깜빡임 없음).
     같은 화면에서 버튼을 눌러 다시 그릴 때는 움직이지 않습니다.
   - 팝업: 어두운 배경 팝업이 뜨면 배경이 부드럽게 들어오고 뒤 화면이 살짝 올라갑니다.
   - 이 파일과 mint.css를 빼면 예전 디자인으로 돌아갑니다. */
(function () {
  if (window.MKST_MINT) return; window.MKST_MINT = 1;
  var MAP = {"E95721":"F0562A","FF581F":"F0562A","FFF4EC":"EFF3FA"};
  var RGBA = {"233,87,33":"240,86,42","255,88,31":"240,86,42","255,145,60":"255,142,96","242,107,29":"240,86,42"};
  var HEX = new RegExp("#(" + Object.keys(MAP).join("|") + ")\\b", "gi");
  var RG = /rgba?\(\s*(233\s*,\s*87\s*,\s*33|255\s*,\s*88\s*,\s*31|255\s*,\s*145\s*,\s*60|242\s*,\s*107\s*,\s*29)/g;
  function swap(s) {
    if (!s) return s;
    return s.replace(HEX, function (m, h) { return "#" + MAP[h.toUpperCase()]; })
            .replace(RG, function (m, c) { return m.slice(0, m.indexOf("(") + 1) + RGBA[c.replace(/\s+/g, "")]; });
  }
  function hit(s) { HEX.lastIndex = 0; RG.lastIndex = 0; var r = !!s && (HEX.test(s) || RG.test(s)); HEX.lastIndex = 0; RG.lastIndex = 0; return r; }
  function fixStyleEl(st) { if (st.dataset && st.dataset.mint) return; var t = st.textContent; if (hit(t)) st.textContent = swap(t); if (st.dataset) st.dataset.mint = "1"; }
  function fixEl(el) {
    if (el.nodeType !== 1) return;
    if (el.tagName === "STYLE") return fixStyleEl(el);
    var list = [el];
    if (el.querySelectorAll) list = list.concat([].slice.call(el.querySelectorAll("[style],[fill],[stroke],style")));
    list.forEach(function (n) {
      if (n.tagName === "STYLE") return fixStyleEl(n);
      var s = n.getAttribute("style"); if (hit(s)) n.setAttribute("style", swap(s));
      ["fill", "stroke"].forEach(function (a) { var v = n.getAttribute(a); if (hit(v)) n.setAttribute(a, swap(v)); });
    });
  }
  document.documentElement.classList.add("mint");
  [].forEach.call(document.querySelectorAll("style"), fixStyleEl);
  var FX = '.eb-camf,.eb-posf,.eb-inkf,.eb-inkbar,.eb-audf,.eb-auds,.eb-toast,.eb-pop,.eb-side,.ebv-md,[style*="fixed"],video,iframe';
  function fixedish(c) { return getComputedStyle(c).position === "fixed" || !!(c.querySelector && c.querySelector(FX)); }
  /* ---------- 화면 전환(주소가 바뀔 때만) ---------- */
  var lastHash = null, reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function enter(wrap) {
    var h = location.hash || "#";
    if (h === lastHash) return;
    var first = lastHash === null; lastHash = h;
    if (first || reduce || !wrap.animate) return;
    [].forEach.call(wrap.children, function (c) {
      if (fixedish(c)) { c.classList.add("mt-fx"); return; }
      try { c.animate([{ translate: "0 10px" }, { translate: "0 0" }], { duration: 220, easing: "cubic-bezier(.2,.7,.25,1)" }); } catch (e) { }
    });
  }

  /* ---------- 아이콘 버튼 (시안의 선 아이콘 + 글자) ----------
     버튼 자체(아이디·클릭 동작)는 그대로 두고 안의 그림 글자(이모지·화살표)만 선 아이콘으로 바꿉니다.
     앱이 버튼 글자를 다시 쓰면(예: 필기 ↔ 필기 중) 바뀐 글자로 다시 꾸밉니다. */
  var P = {
    list: "M8 6h13M8 12h13M8 18h13M3 6h1M3 12h1M3 18h1", prev: "M15 5l-7 7 7 7", next: "M9 5l7 7-7 7",
    minus: "M5 12h14", plus: "M5 12h14M12 5v14", stop: "M6 6h12v12H6z", play: "M7 4l13 8-13 8Z",
    download: "M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5", home: "M3 10l9-8 9 8v11h-6v-7H9v7H3z",
    camera: "M3 7h4l2-3h6l2 3h4a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1ZM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z",
    pen: "M4 15L17 2l5 5L9 20l-6 1zM14 5l5 5", head: "M3 15v-3a9 9 0 0 1 18 0v3M3 14q0-2 4-2v8q-4 0-4-2zM21 14q0-2-4-2v8q4 0 4-2z",
    book: "M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14", note: "M5 3h10l4 4v14H5zM9 11h6M9 15h4", star: "M12 2l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1Z",
    check: "M5 12l5 5 9-10", pdf: "M5 3h10l4 4v14H5zM9 13h6M9 17h4M14 3v5h5"
  };
  function ic(k, w) { return '<svg class="mt-ic" aria-hidden="true" width="' + (w || 19) + '" height="' + (w || 19) + '" viewBox="0 0 24 24" fill="' + (k === "play" || k === "stop" ? "currentColor" : "none") + '" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="' + P[k] + '"/></svg>'; }
  var STRIP = /^[\s\u2190-\u21FF\u2300-\u23FF\u2460-\u27BF\u2B00-\u2BFF\uFE0F\u200D\u2039\u203A\uFF0B\uFF0D\u2713\u2714]+|[\s\u2190-\u21FF\u25A0-\u25FF\u2039\u203A\uFE0F]+$|[\uD83C-\uDBFF][\uDC00-\uDFFF]\uFE0F?/g;
  function clean(t) { return String(t || "").replace(STRIP, "").replace(STRIP, "").replace(/\s+/g, " ").trim(); }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function deco(b, k, fixed, small) {
    if (!b || b.querySelector(".mt-ic")) return;
    var sm = b.querySelector("small"), raw = sm ? sm.textContent : b.textContent, lb = fixed != null ? fixed : clean(raw);
    if (!b.getAttribute("aria-label") && lb) b.setAttribute("aria-label", lb);
    b.innerHTML = ic(k, small ? 22 : 19) + (lb ? (small ? "<small>" : '<span class="mt-lb">') + esc(lb) + (small ? "</small>" : "</span>") : "");
    b.classList.add("mt-btn");
  }
  function keyOf(t) {
    if (/^\s*◀/.test(t)) return "prev"; if (/▶\s*$/.test(t) && !/^\s*▶/.test(t)) return "next";
    if (/^\s*(▶|⏵)/.test(t)) return "play"; if (/^\s*(■|⏹)/.test(t)) return "stop"; if (/^\s*⬇/.test(t)) return "download";
    if (/^\s*📑/.test(t)) return "list"; if (/^\s*📸/.test(t)) return "camera"; if (/^\s*✏️?/.test(t)) return "pen";
    if (/^\s*🎧/.test(t)) return "head"; if (/^\s*🏠/.test(t)) return "home"; if (/^\s*‹/.test(t)) return "prev";
    if (/^\s*📒/.test(t)) return "note"; if (/^\s*⭐/.test(t)) return "star"; if (/^\s*📄/.test(t)) return "pdf"; if (/^\s*✅/.test(t)) return "check";
    return null;
  }

  P.video="M2 5h13v14H2zM15 10l7-4v12l-7-4";
  P.cards="M7 6h14v15H7zM3 16V2h13M11 16l3-6 3 6M12 14h4";
  P.task="M8 5H4v16h16V5h-4M8 3h8v4H8zM8 14l3 3 5-6";
  P.pay="M3 5h18v14H3zM3 10h18M7 15h4";
  P.gift="M3 8h18v4H3zM5 12v9h14v-9M12 8v13M12 8C1 8 6 -2 12 8C18 -2 23 8 12 8";
  function seasonMenu(w) {
    var lc=w.querySelector('button[data-room="LC"]');
    if(!lc)return;
    var course=lc.closest('.mt-course')||lc.parentElement;
    if(course===w || !course.querySelector('[data-room="RC"]'))return;
    var shelf=course.querySelector('[data-ebt0]');
    // 정규과정 폴더: 통합 교재 + LC·RC 학습실을 한 칸으로, 풀패키지는 따로 (2026-12-20)
    if(shelf && shelf.parentElement!==course && lc.parentElement===course){
      var grp=shelf.parentElement, rc=course.querySelector('[data-room="RC"]');
      grp.appendChild(lc); if(rc&&rc.parentElement===course)grp.appendChild(rc);
      var sal=course.querySelector('[data-salrow]'); if(sal&&sal.parentElement===course)grp.appendChild(sal);
      var gt=grp.querySelector('div:first-child b'); if(gt)gt.lastChild.data!==undefined&&(gt.lastChild.data=gt.lastChild.data.replace('교재 전자책','교재 · 학습실'));
      var gs=grp.querySelector('div:first-child small'); if(gs)gs.textContent='통합 교재 전자책 · LC 학습실 · RC 학습실';
    }
    function trimIcon(el){
      if(el && el.firstChild && el.firstChild.nodeType===3){
        var t=el.firstChild, s=t.data.replace(/^[\s🎧📖📘📚📁📂🎁📅📆📝💳🎥🎬🎦🎞🎥📹📼🎬🗂️]+/u,'');
        if(s!==t.data)t.data=s;
      }
    }
    course.classList.add('mt-course');
    trimIcon(course.querySelector('div:first-child b'));
    if(shelf){
      var books=shelf.parentElement;
      books.classList.add('mt-books');
      var title=books.querySelector('div:first-child b');
      if(title&&!title.querySelector('svg')){trimIcon(title);title.insertAdjacentHTML('afterbegin',ic('book',21));}
    }
    var bar=w.querySelector('.serbar');if(bar)bar.classList.add('mt-season');
    w.querySelectorAll('button.row:not(.mt-entry)').forEach(function(row){
      var pill=row.querySelector(':scope > .pill'),b=row.querySelector(':scope > .t b');
      if(!pill||!b)return;
      var name=b.textContent;
      var k=row.dataset.room==='LC'?'head':row.dataset.room==='RC'?'book':
        row.dataset.salrow?'video':/무료강의/.test(name)?'gift':/VOCA/.test(name)?'cards':/PDF/.test(name)?'pdf':
        /모의고사/.test(name)?'note':/녹화|다시보기/.test(name)?'video':
        /오답노트/.test(name)?'pen':/매일 과제/.test(name)?'task':/결제/.test(name)?'pay':
        /교재/.test(name)?'book':null;
      if(!k)return;
      row.classList.add('mt-entry');
      trimIcon(b);
      pill.insertAdjacentHTML('afterbegin',ic(k,24));
      var tail=row.lastChild;
      if(tail.nodeType===3 && tail.data.trim()==='›')tail.data='';
      row.insertAdjacentHTML('beforeend',ic('next',19));
    });
  }


  P.bell="M5 10a7 7 0 0 1 14 0v5l2 3H3l2-3zM10 21h4";
  P.chat="M21 11a9 8 0 0 1-12 7.6L4 21l1.4-5A9 8 0 1 1 21 11ZM8 10h8m-8 4h5";
  P.cal="M4 5h16v16H4zM8 3v4m8-4v4M4 10h16M9 15l2 2 4-4";
  P.mic="M9 5a3 3 0 1 1 6 0v7a3 3 0 1 1-6 0zM5 11a7 7 0 0 0 14 0M12 18v4M9 22h6";
  P.clock="M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l4 2";
  P.hint="M9 18v-2a7 7 0 1 1 6 0v2zM10 21h4";
  P.repeat="M4 11V8a2 2 0 0 1 2-2h14l-3-3m3 3-3 3M20 13v3a2 2 0 0 1-2 2H4l3 3m-3-3 3-3";
  P.layers="M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5";
  P.stats="M3 3v18h18M8 16v-4m5 4V5m5 11V9";
  P.target="M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z";
  P.game="M8 6h8c3 0 4 2 5 6l1 5c0 3-3 3-5 1l-2-2H9l-2 2c-2 2-5 2-5-1l1-5c1-4 2-6 5-6ZM6 11h4m-2-2v4m7-1h.2m2-2h.2";
  P.race="M4 10l2-6h12l2 6M3 10h18v8H3zM5 18v2m14-2v2M6 14h2m8 0h2";
  var roomIcons={'#/a':'task','#/learn':'book','#/mock':'clock','#/weak':'target','#/wrong':'pen','#/bm':'star','#/stats':'stats','#/game':'game','#/race':'race'};
  function stripPrefix(el){
    var t=el&&el.firstChild;
    if(!t||t.nodeType!==3)return;
    var s=t.data.replace(/^[\s\u2600-\u27ff\uFE0F\u200d\u{1F300}-\u{1FAFF}▶■‹⭐]+/u,'');
    if(s!==t.data)t.data=s;
  }
  function inlineIcon(el,k){
    if(!el||el.querySelector('svg'))return;
    stripPrefix(el);
    el.classList.add('mi-inline');
    el.insertAdjacentHTML('afterbegin',ic(k,19));
  }
  function icons(w){
    inlineIcon(document.querySelector('.mk-top .mk-main'),'home');
    inlineIcon(document.querySelector('.mk-top .q:not(.mk-main)'),'chat');
    inlineIcon(w.querySelector('[data-nt] > div:first-child b'),'bell');
    inlineIcon(w.querySelector('[data-att] > div:first-child b'),'cal');
    inlineIcon(w.querySelector('.mt-week-toggle'),'cal');
    w.querySelectorAll('[data-mybox] button:not(.mi-tile)').forEach(function(b){
      b.classList.add('mi-tile');
      stripPrefix(b.querySelector('b'));
      b.insertAdjacentHTML('afterbegin',ic(b.dataset.go==='#/eb/voc'?'cards':'note',24));
    });
    stripPrefix(w.querySelector('[data-mynote]'));
    w.querySelectorAll('[data-lvgo]:not(.mi-live)').forEach(function(b){
      if(b.querySelector('.lv-dot')||!b.firstElementChild)return;
      b.classList.add('mi-live');stripPrefix(b.querySelector('b'));
      b.firstElementChild.insertAdjacentHTML('afterbegin',ic('video',23));
    });
    w.querySelectorAll('.serbar button').forEach(function(b){inlineIcon(b,'repeat')});
    w.querySelectorAll('button.row:not(.mt-entry):not(.mi-tile)').forEach(function(row){
      var b=row.querySelector(':scope > .t b'),pill=row.querySelector(':scope > .pill');
      if(!b||!pill)return;
      var title=b.textContent,route=row.dataset.go||'',kind;
      if(row.hasAttribute('data-pick'))kind='layers';
      else if(row.hasAttribute('data-sp')||route==='#/spay')kind='pay';
      else if(row.dataset.mkgo)kind=row.dataset.mkgo==='LC'?'head':'book';
      else if(roomIcons[route])kind=roomIcons[route];
      else if(route==='#/eb/note')kind='note';
      else if(route==='#/eb/voc')kind='cards';
      else if(row.id==='eb-pdf')kind='pdf';
      else if(route==='#/dict')kind='mic';
      else if(route==='#/tbl'||route==='#/rec')kind='video';
      else if(route==='#/mk')kind='note';
      else if(route==='#/free')kind='gift';
      else if(row.hasAttribute('data-go') && /^이어 보기/.test(title))kind='play';
      else if((row.getAttribute('style')||'').includes('linear-gradient') && row.hasAttribute('data-go') && !/^#\/(tbl|ebv|rec|dict)\//.test(route)){
        kind=/단어|VOCA/.test(title)?'cards':/과제/.test(title)?'task':/오답|필기/.test(title)?'pen':/강의|영상|녹화/.test(title)?'video':/듣기|LC/.test(title)?'head':'book';
      }
      if(!kind){
        if(row.classList.contains('mt-glyph'))return;
        if(/^[📖📚📂📘🎧🎥📝✍️📑📁📒🎬📅🎯🔊⭐]/u.test(title))inlineIcon(b,keyOf(title)||(/✍|📝/.test(title)?'pen':/🎥|🎬/.test(title)?'video':'book'));
        return;
      }
      row.classList.add('mt-entry','mi-extra');
      if(route==='#/eb/note'||route==='#/eb/voc'||row.id==='eb-pdf'||/^이어 보기/.test(title)){
        row.classList.add('mt-resource');
        if(/^이어 보기/.test(title))row.classList.add('mt-resume');
        var hint=row.querySelector('.t small');
        if(hint&&route==='#/eb/note')hint.textContent='캡처한 필기를 날짜별로 모아 PDF로 저장';
        if(hint&&route==='#/eb/voc')hint.textContent='저장한 단어 복습 · PDF 저장과 공유';
        if(hint&&row.id==='eb-pdf')hint.textContent='필요한 쪽만 선택해 PDF로 저장';
        b.querySelectorAll('svg').forEach(function(svg){svg.remove()});
      }
      if(row.hasAttribute('data-pick')&&row.querySelector('.t').textContent.includes('이번 달'))row.classList.add('mi-current');
      stripPrefix(b);
      pill.insertAdjacentHTML('afterbegin',ic(kind,24));
      var tail=row.lastChild;
      if(tail.nodeType===3&&tail.data.trim()==='›')tail.data='';
      row.insertAdjacentHTML('beforeend',ic('next',19));
    });
    w.querySelectorAll('.dc-tab').forEach(function(b){inlineIcon(b,b.textContent.includes('교재')?'book':'task')});
    var buttons={'[data-dcsh]':'mic','[data-dcall],[data-dcpl],[data-dcorg]':'play','[data-dcslow]':'clock','[data-dchint]':'hint','[data-dcans]':'note','[data-dcchk]':'check','[data-dcctx]':'book','#eb-trep':'repeat','#eb-tog':'head','#eb-pdf':'pdf','#tb-all':'play'};
    Object.keys(buttons).forEach(function(sel){w.querySelectorAll(sel).forEach(function(b){inlineIcon(b,buttons[sel])})});
  }


  P.send="M21 3 3 10l8 3 3 8 7-18ZM11 13 21 3";
  P.trash="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7";
  P.openBook="M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1v14";
  var motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  var touches=new WeakMap();
  function press(e) {
    if(window.__mkButtonBounce)return;
    var b=e.target.closest && e.target.closest('.mkst button,.mkst a.row,.mkst a.btn,.mk-top a.q,.mkp-b,#mk-fab,#mk-inst button,.mkst .eb-w,.mkst .fxr [data-ti]');
    if(!b||b.disabled||e.button>0||e.isPrimary===false)return;
    if(e.type==='keydown'&&(!['Enter',' '].includes(e.key)||e.repeat))return;
    if(b.matches('.eb-w,.fxr [data-ti]')) {
      if(!motion.matches&&b.animate)b.animate([{backgroundColor:'rgba(240,86,42,.26)'},{backgroundColor:'rgba(240,86,42,.09)'}],{duration:200});
      return;
    }
    if(window.__mkButtonBounce)return;
    var prev=touches.get(b); if(prev)prev.cancel();
    if(!b.animate)return;
    var a=b.animate([{scale:'1',filter:'brightness(1)'},{scale:motion.matches?'1':b.offsetWidth>180?'.983':'.93',filter:'brightness(.86)',boxShadow:'inset 0 0 0 2px rgba(240,86,42,.6)',offset:.28},{scale:'1',filter:'brightness(1)'}],{duration:245,easing:'ease-out'});
    touches.set(b,a);
  }
  document.addEventListener('pointerdown',press,{capture:true,passive:true});
  document.addEventListener('keydown',press,true);
  function viewport(){
    document.documentElement.classList.toggle('mr-zoom',!!(window.visualViewport&&visualViewport.scale>1.02));
    var header=document.querySelector('.mk-top');
    if(header){
      var px=header.offsetHeight+'px';
      if(document.documentElement.style.getPropertyValue('--mr-top')!==px)document.documentElement.style.setProperty('--mr-top',px);
    }
  }
  if(window.visualViewport)visualViewport.addEventListener('resize',viewport);
  window.addEventListener('resize',viewport);
  window.addEventListener('load',viewport);
  function libraryUI(w){
    var hero=w.querySelector('.hero h1');
    if(hero)stripPrefix(hero);
    var voc=/^#\/eb\/voc(\/list)?$/.test(location.hash.split('?')[0]);
    w.classList.toggle('mr-vocab',voc);
    if(voc&&hero&&!hero.querySelector('.mr-count')){
      var match=hero.textContent.trim().match(/^내 단어장\s*(\d+)개$/);
      if(match){
        hero.textContent='내 단어장 ';
        hero.insertAdjacentHTML('beforeend','<span class="mr-count">'+match[1]+'개</span>');
        var hint=hero.parentElement.querySelector('p');
        if(hint)hint.textContent='교재에서 단어를 눌러 저장하세요. 모은 단어는 PDF로 저장하거나 공유할 수 있어요.';
      }
    }
    var acts={'#eb-vsend,[data-np][data-sh]':'send','#eb-vsave,[data-np]:not([data-sh])':'download','#eb-vclr,[data-vd]':'trash','.mr-vocab .btn[data-go]':'openBook','.eb-qz h3':'task'};
    Object.keys(acts).forEach(function(sel){
      (sel.indexOf('.mr-vocab')===0?document:w).querySelectorAll(sel).forEach(function(el){inlineIcon(el,acts[sel])});
    });
    w.querySelectorAll('.eb-ch:not(.mr-unit)').forEach(function(unit){
      var lessons=unit.querySelector('[data-p5b],[data-thv]');
      unit.classList.add('mr-unit');
      if(!lessons)return;
      unit.classList.add('mr-lessons');
      var title=unit.querySelector('b');inlineIcon(title,'video');
      unit.querySelectorAll('[data-p5b],[data-thv]').forEach(function(b,i){
        var time=b.querySelector('small'),name=b.firstChild;
        if(!time||!name||name.nodeType!==3)return;
        var text=name.data.trim(),m=text.match(/^(\d+)\s*강\s*[·.:\-]?\s*(.+)$/);
        var label=document.createElement('span');label.className='mr-topic';label.textContent=m?m[2]:text;
        name.replaceWith(label);
        var number=document.createElement('span');number.className='mr-number';number.textContent=(m?m[1]:i+1)+'강';b.prepend(number);
        stripPrefix(time);
        b.insertAdjacentHTML('beforeend',ic(b.disabled?'clock':'play',16));
      });
    });
    w.querySelectorAll('.eb-vt td.s br').forEach(function(br){br.replaceWith(document.createTextNode(' · '))});
    var bar=w.querySelector('.eb-bar');
    if(!bar)return;
    if(!bar.classList.contains('mr-ready')){
      bar.classList.add('mr-ready');viewport();
      var select=bar.querySelector('select');if(select)select.setAttribute('aria-label','교재 쪽 선택');
      ['eb-zo','eb-zi'].forEach(function(id){var b=document.getElementById(id);if(b)b.title=id==='eb-zo'?'축소':'확대'});
    }
    var audio=document.querySelector('.mkst .eb-audf'),open=bar.querySelector('.mr-audio');
    if(audio&&!open){
      var a=document.createElement('button');a.type='button';a.className='mr-audio mt-btn';a.setAttribute('aria-label','음원');
      a.innerHTML=ic('head',19)+'<span>음원</span>';
      a.onclick=function(){var src=document.querySelector('.mkst .eb-audf');if(src)src.click()};
      bar.appendChild(a);
    }else if(!audio&&open)open.remove();
  }


  // Shared by all seasons, including dialogs mounted outside the route wrapper.
  P.close='M6 6l12 12M18 6L6 18';
  P.pause='M8 5v14M16 5v14';
  P.replay='M4 10a8 8 0 1 1 1 7M4 4v6h6';
  P.save='M6 3h12v18l-6-4-6 4z';
  P.back10='M11 6l-7 6 7 6zM20 6l-7 6 7 6z';
  P.fwd10='M4 6l7 6-7 6zM13 6l7 6-7 6z';
  // Shared resource icons for dynamically mounted rows, including PDF anchors.
  P.video='M5 4h14a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3ZM10 8l6 3.5-6 3.5z';
  P.book='M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14M5 9q2-.6 4 .3M15 9.3q2-.9 4-.3';
  P.note='M19 13v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h8M2 8h4m-4 5h4m-4 5h4M10 15l1-4 8-8 3 3-8 8z';
  P.solution='M6 3h9l5 5v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM14 3v6h6M8 14l3 3 5-5';
  P.pdf='M8 2h8l5 5v11H8zM15 2v6h6M3 6v16h13M11 12h6m-6 3h4';
  P.pay='M5 4h14a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3ZM2 9h20M6 15h4m4 0h1';
  P.cards='M7 6h14v15H7zM3 16V2h13M10.5 17l3.5-8 3.5 8M12 14h4';
  P.bank='M2 8l10-6 10 6zM5 11v6m5-6v6m4-6v6m5-6v6M3 21h18';
  P.copy='M9 8h12v13H9zM4 16H3V3h12v1';
  function resourceIcons(root){
    root.querySelectorAll('.row:not(.mt-glyph):is(#rcb-ebl,#eb-pdf,[data-go="#/eb/note"],[data-go="#/eb/voc"],[data-rcbdl],[download],a[href*=".pdf"],[data-sp],.ms-entry)').forEach(function(row){
      var p=row.querySelector(':scope>.pill'), b=row.querySelector(':scope>.t b');
      if(!p||!b||row.querySelector('input,select,video'))return;
      var title=b.textContent, label=p.getAttribute('aria-label')||p.textContent.trim();
      var dl=row.matches('a[download],a[data-rcbdl],a[href*=".pdf"]');
      var k=dl?(/해설|정답|풀이/.test(title+label)?'solution':/교재|문제지/.test(title+label)?'book':'pdf'):
        row.id==='rcb-ebl'?'video':row.id==='eb-pdf'?'pdf':row.dataset.go==='#/eb/voc'?'cards':
        row.dataset.go==='#/eb/note'?'note':row.hasAttribute('data-sp')?'pay':
        /^(영상|강의|녹화|해설|🎬)$/.test(label)?'video':label==='PDF'?'pdf':null;
      if(!k)return;
      row.classList.add('mt-glyph');p.innerHTML=ic(k,23);p.setAttribute('aria-hidden','true');p.removeAttribute('aria-label');
      b.querySelectorAll('.mt-ic').forEach(function(el){el.remove()});
      var end=row.lastChild;
      if(end&&end.nodeType===3&&/^[⬇↓›→❯️]+$/.test(end.data.trim()))end.remove();
      if(end&&end.nodeName==='SPAN'&&/^[›→❯]$/.test(end.textContent.trim()))end.remove();
      row.querySelectorAll(':scope>svg.mt-ic').forEach(function(el){el.remove()});
      row.insertAdjacentHTML('beforeend',ic(dl?'download':'next',19));
    });
  }
  P.rateDial='M3 18a10 10 0 1 1 18 0H3Z M12 15l5-6 M6 12h1 M12 6v1';
  P.screenFit='M9 4H4v5 M15 4h5v5 M4 15v5h5 M20 15v5h-5';
  P.rateUp='M6 15l6-6 6 6';P.rateDown='M6 9l6 6 6-6';
  function controls(root){
    root.querySelectorAll('button.row.ms-entry,a.row.ms-entry').forEach(function(row){
      var end=row.lastChild;
      if(!end||end.nodeType!==3||!/^([▶▷])$/.test(end.data.trim()))return;
      end.data='';row.insertAdjacentHTML('beforeend',ic('play',16));
    });
    root.querySelectorAll('.mkp-big,.mkp-fx').forEach(function(el){
      if(el.querySelector('svg'))return;
      var t=el.textContent.trim();
      if(t==='▶')el.innerHTML=ic('play',32);
      else if(t==='⏪ 10초'||t==='10초 ⏩')el.innerHTML=ic(t.startsWith('⏪')?'back10':'fwd10',20)+' 10초';
    });
    root.querySelectorAll('.row:not(.mt-entry):not(.mi-tile):not(.ms-entry)').forEach(function(row){
      var pill=row.querySelector(':scope>.pill'), title=row.querySelector(':scope>.t b');
      if(!title||!pill||row.querySelector('input,select,video'))return;
      row.classList.add('ms-entry');
      if(/^(▶|▷|재생|영상|강의|듣기|PDF|녹화|음원|해설|전자책|교재|오답|필기|단어)$/.test(pill.textContent.trim())){
        var label=pill.textContent.trim();
        var key=/PDF/.test(label)?'pdf':/음원|듣기/.test(label)?'head':/교재|전자책/.test(label)?'book':/오답|필기/.test(label)?'pen':/단어/.test(label)?'cards':'play';
        pill.setAttribute('aria-label',label==='▶'?'재생':label);
        pill.innerHTML=ic(key,18);
      }
      var end=row.lastChild;
      if(end&&end.nodeType===3&&/^[›❯→]$/.test(end.data.trim())){
        end.data='';row.insertAdjacentHTML('beforeend',ic('next',17));
      }
    });
    root.querySelectorAll('button.ebv-qb,.eb-ft,.eb-tp,.eb-pop .pl button,.eb-pop>.x,.eb-audh .x,.eb-audt button,.eb-audl button,.eb-side .hd button,.dc-pb,.dc-mini,.mkp-b[data-j],.mkp-b[data-x],.mkp-b[data-mkspd],.mkp-b[data-fs],button.mk-speed,button.mk-lcr,.mkp-spi.on,.btn,.eb-tt button,.eb-tch button,.eb-tog,.eb-qr .exb,.eb-pr .an,#voc-eb-x,#rcb-pop-x,.eb-inkbar button,.eb-nav button').forEach(function(b){
      if(b.querySelector('svg,img,input')||b.matches('.row,[data-ic],[data-iw]'))return;
      var t=b.textContent.trim(),k;
      if(b.matches('[data-iu],[data-ib]')){
        k=b.hasAttribute('data-iu')?'replay':'eraser';b.setAttribute('aria-label',k==='replay'?'실행 취소':'마지막 획 지우기');b.textContent='';
      }else if(b.matches('.eb-tp')){
        k=b.classList.contains('on')?'stop':'play';
        b.setAttribute('aria-label',k==='stop'?'재생 멈춤':b.title||'듣기');
      }else if(b.matches('[data-sv]')){k=b.classList.contains('on')?'check':'save';b.setAttribute('aria-pressed',String(k==='check'));}
      else if(b.matches('.mkp-b[data-mkspd],button.mk-speed,button.mk-lcr')){
        k='rateDial';
        if(b.hasAttribute('data-mkspd')){
          var opened=b.classList.contains('on');
          b.setAttribute('aria-expanded',String(opened));
          b.textContent=t.replace(/[⏩▲▼]/g,'').trim();
          b.setAttribute('aria-label','재생 속도 '+b.textContent);
          b.insertAdjacentHTML('beforeend',ic(opened?'rateUp':'rateDown',14));
        }
      }
      else if(b.matches('.mkp-spi.on')){k='check';b.textContent=t.replace('✓','').trim();}
      else if(b.matches('.mkp-b[data-fs]')){k='screenFit';b.textContent='전체화면';}
      else if(b.matches('.mkp-b[data-j]'))k=Number(b.dataset.j)<0?'back10':'fwd10';
      else if(b.matches('.eb-pop>.x,.eb-audh .x,[data-x],#voc-eb-x,#rcb-pop-x')||/^[×✕✖]$/.test(t)){k='close';b.setAttribute('aria-label','닫기');}
      else if(b.matches('#eb-trep')){k='repeat';b.setAttribute('aria-pressed',String(b.classList.contains('on')));}
      else if(b.matches('.ebv-qb'))k='play';
      else if(b.matches('[data-p="1"]'))k='replay';
      else if(b.matches('.eb-qr .exb,.eb-pr .an'))k='note';
      else if(/^(?:■|⏹|멈춤|정지)/.test(t))k='stop';
      else if(/^(?:▶|▷|재생|전체 듣기)/.test(t))k='play';
      else if(/^(?:❚❚|⏸|일시 정지)/.test(t))k='pause';
      else if(b.hasAttribute('data-spcp'))k='copy';
      else if(b.hasAttribute('data-spsms'))k='chat';
      else if(/^(?:⬇|다운로드)|(?:음원 받기|PDF 받기)$/.test(t))k='download';
      else if(/^(?:다시 풀기|다시 듣기|다시 도전)/.test(t))k='replay';
      else if(/^(?:제출하고 채점|채점하기|정답 확인)/.test(t))k='check';
      else if(/^(?:목차|목록으로|교재 목차)/.test(t))k='list';
      else if(b.matches('#eb-tog'))k='list';
      if(!k)return;
      var first=b.firstChild;
      if(first&&first.nodeType===3){
        var label=first.data.replace(/^\s*(?:[▶▷■⏹⏸⬇☆★✕×✖⏪⏩🔁📋]|❚❚)\ufe0f?\s*/u,'').replace(/\s*⏩\s*$/u,'');
        if(label!==first.data)first.data=label;
      }
      if(!b.textContent.trim()&&!b.hasAttribute('aria-label'))b.setAttribute('aria-label',b.title||(k==='stop'?'멈춤':'재생'));
      b.classList.add('ms-icon');b.insertAdjacentHTML('afterbegin',ic(k,17));
    });
  }
  function decoAll() {
    var w = document.querySelector(".mkst .wrap"); if (!w) return;
    icons(w);libraryUI(w);
    [].forEach.call(w.querySelectorAll(".top .back"), function (b) { if (b.querySelector(".mt-ic")) return; var k = keyOf(b.textContent); if (k) deco(b, k); });
    if (!w.querySelector("#eb-sc")) return;
    var bar = w.querySelector(".eb-bar");
    if (bar) [].forEach.call(bar.children, function (b) {
      if (b.tagName !== "BUTTON" || b.querySelector(".mt-ic")) return;
      if (b.id === "eb-zo") return deco(b, "minus", "축소"); if (b.id === "eb-zi") return deco(b, "plus", "확대");
      if (b.id === "eb-cap") return deco(b, "camera", "캡처"); if (b.id === "eb-inkb") return deco(b, "pen", "필기");
      var t = b.textContent.trim(); if (t === "◀") return deco(b, "prev", "이전 쪽"); if (t === "▶") return deco(b, "next", "다음 쪽");
      if (/📑/.test(t)) return deco(b, "list", "목차");
    });
    [].forEach.call(w.querySelectorAll(".eb-tt button, .eb-tch button, .eb-nav button, #eb-qgo, .wrap > div > .btn.ghost"), function (b) {
      if (b.querySelector(".mt-ic")) return; var k = keyOf(b.textContent); if (k) deco(b, k);
    });
    [].forEach.call(document.querySelectorAll(".mkst .eb-camf, .mkst .eb-audf, .mkst .eb-inkf"), function (b) {
      if (b.querySelector(".mt-ic")) return; deco(b, b.classList.contains("eb-camf") ? "camera" : b.classList.contains("eb-audf") ? "head" : "pen", null, true);
    });
  }
  var decoQ = 0;
  // Clean new UI text only after route-specific icons have been installed.
  P.eraser='M3 13l10-10 8 8-10 10H8l-5-5zM7 9l8 8M11 21h10';
  P.type='M4 7V4h16v3M12 4v16m-4 0h8';
  P.ruler='M2 16L16 2l6 6L8 22zM6 12l3 3m1-7 3 3m1-7 3 3';
  P.lock='M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 4v3';
  P.sound='M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q6 7 0 14';
  var marks = /(?:[0-9#*]\ufe0f?\u20e3|[\u{1F000}-\u{1FAFF}\u2600-\u2604\u260e\u2611\u2614\u2615\u261d\u263a\u2699\u26a0\u26a1\u26bd\u2702\u2705\u2708-\u270f\u2712\u2714\u2716\u2728\u274c\u274e\u2753-\u2757\u2764\u2795\u2796\u27a1\u2b05-\u2b07\u2b50\u2b55\u23f0-\u23f3\u23f8-\u23fa]|[✏✍⬇▶◀⏱]\ufe0f)\ufe0f?[\u{1f3fb}-\u{1f3ff}]?(?:\u200d\p{Extended_Pictographic}\ufe0f?)*/gu;
  var uiIcons={'📚':'book','📖':'book','📘':'book','📁':'layers','📂':'layers','🔒':'lock','📸':'camera','📏':'ruler','🧽':'eraser','🔤':'type','📝':'note','🖊':'pen','🖍':'pen','✍':'pen','✏':'pen','🗑':'trash','📄':'pdf','📤':'send','🔁':'repeat','🔊':'sound','🎧':'head','🎤':'mic','📢':'bell','🎥':'video','🎬':'video','📊':'stats','📅':'cal','💳':'pay','⭐':'star','💡':'hint','📋':'task','🎯':'target','⬇':'download','🏠':'home','✅':'check'};
  var plain={'✅':'✓','✔':'✓','❎':'×','❌':'×','✖':'×','🔴':'●','🟢':'●','🟠':'●','🔵':'●','⚠':'주의','🔒':'잠금','📌':'고정','⭐':'★','❓':'?','❗':'!','➕':'+','➖':'−','➡':'→','⬅':'←','⬇':'↓','⬆':'↑','▶':'▶','◀':'◀','⏸':'Ⅱ','⏹':'■','⏱':'시간'};
  var dirty=new Set();
  function collectUI(n){
    if(n.nodeType===3){ if(n.data.search(marks)>=0)dirty.add(n); return; }
    if(n.nodeType!==1||n.matches('script,style,svg,textarea,[contenteditable],.eb-pg'))return;
    var walk=document.createTreeWalker(n,NodeFilter.SHOW_TEXT),t;
    while((t=walk.nextNode()))if(t.data.search(marks)>=0)dirty.add(t);
  }
  function tidyUI(t){
    var el=t.parentElement;
    if(!el||!t.isConnected||el.isContentEditable||el.closest('script,style,svg,textarea,pre,code,noscript,.eb-pg,[data-word],.passage,.question,.stem,.choices,[translate=no]'))return;
    var btn=el.closest('button,a,[role=button]'),raw=t.data,found=raw.match(marks);
    if(!found)return;
    var sign=found[0].replace(/\ufe0f/g,''),key=uiIcons[sign],rest=raw.replace(marks,'').trim();
    var heading=el.closest('h1,h2,h3,h4,h5,h6,.kicker,b,strong');
    var lead=raw.trimStart().startsWith(found[0]);
    var icon=btn&&key&&lead&&!btn.querySelector('svg')&&!btn.classList.contains('row')&&!el.closest('option');
    if(icon){
      var holder=document.createElement('span');
      holder.innerHTML=ic(key,btn.hasAttribute('data-it')?21:17);
      var svg=holder.firstChild;
      svg.style.cssText='vertical-align:middle;pointer-events:none;flex:none';
      if(!btn.textContent.replace(marks,'').trim()&&!btn.hasAttribute('aria-label'))
        btn.setAttribute('aria-label',btn.title||({'lock':'잠금','sound':'듣기','star':'즐겨찾기','trash':'삭제','download':'다운로드','camera':'캡처','pen':'필기','send':'보내기','repeat':'반복','home':'홈','check':'확인'}[key]||key));
      el.insertBefore(svg,t);
    }
    var next=raw.replace(marks,function(m,i){
      var c=m.replace(/\ufe0f/g,'');
      if(m.endsWith('\u20e3'))return m[0];
      if(icon&&i===raw.indexOf(found[0]))return '';
      if((heading||el.closest(".hero"))&&rest&&lead&&i===raw.indexOf(found[0])&&!/^[🔒✅❌]/u.test(c))return '';
      if(plain[c])return plain[c];
      return rest||icon||el.querySelector('svg')||el.children.length?'':(btn?'›':'');
    });
    if(lead&&!icon&&next.trim())next=next.replace(/^[ \t]+/,'');
    if(next!==raw)t.data=next;
  }
  function flushUI(){dirty.forEach(tidyUI);dirty.clear();}
  function decoSoon() { if (decoQ) return; decoQ = requestAnimationFrame(function () { decoQ = 0; try { var menu=document.querySelector(".mkst .wrap"); if(menu)seasonMenu(menu); decoAll(); } catch (e) { } try { controls(document); resourceIcons(document); } catch(e) { } flushUI(); }); }

  /* ---------- 전자책 진행 막대 (몇 쪽 / 전체) ---------- */
  function ebProg(w) { var s = w.querySelector && w.querySelector("#eb-sel"); if (s && s.options.length) w.style.setProperty("--ebp", ((s.selectedIndex + 1) / s.options.length * 100).toFixed(1) + "%"); }
  /* ---------- 팝업 배경 ---------- */
  function isOverlay(el) {
    if (el.nodeType !== 1 || el.closest && el.closest(".mt-ov")) return false;
    var cs = getComputedStyle(el); if (cs.position !== "fixed") return false;
    var full = el.offsetWidth >= innerWidth - 2 && el.offsetHeight >= innerHeight - 2;
    var m = /rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?/.exec(cs.backgroundColor || "");
    return full && m && m[4] != null && +m[4] > 0.12 && +m[4] < 0.95 && (+m[1] + +m[2] + +m[3]) < 300;
  }
  function popState() {
    var w = document.querySelector(".mkst .wrap"); if (w) [].forEach.call(w.children, function (c) { if (!c.classList.contains("mt-fx") && fixedish(c)) c.classList.add("mt-fx"); }); document.documentElement.classList.toggle("mt-pop", !!document.querySelector(".mt-ov")); }
  function markOverlay(el) { if (isOverlay(el)) { el.classList.add("mt-ov"); popState(); } }
  var monthOpen = false;
  function weekCard() {
    var card = document.querySelector(".mkst [data-att]");
    if (!card || card.querySelector(".mt-week-toggle")) return;
    var days = Array.from(card.querySelectorAll("button[data-attd]"));
    if (!days.length) return;
    var now = new Date(), monday = new Date(now.getFullYear(),now.getMonth(),now.getDate() - (now.getDay()+6)%7);
    var end = new Date(monday); end.setDate(end.getDate()+7);
    var week = days.filter(function(b){
      var day = new Date(b.dataset.attd+"T00:00:00");
      return day >= monday && day < end;
    });
    if (!week.length || week.length === days.length) return;
    var grid = days[0].parentElement;
    var toggle = document.createElement("button");
    toggle.type = "button"; toggle.className = "btn ghost sm mt-week-toggle";
    function display() {
      days.forEach(function(b){ b.classList.toggle("mt-other-day", !monthOpen && week.indexOf(b)<0); });
      grid.classList.toggle("mt-week", !monthOpen);
      toggle.textContent = monthOpen ? "이번 주만 보기" : "월간 출석표 보기";
      toggle.setAttribute("aria-expanded", String(monthOpen));
    }
    toggle.onclick = function(){monthOpen = !monthOpen;display();};
    grid.after(toggle); display();
  }
  var mo = new MutationObserver(function (muts) {
    var wrapChanged = null, removed = false, kids = false;
    muts.forEach(function (m) {
      if (m.type === "attributes") { var s = m.target.getAttribute("style"); if (hit(s)) m.target.setAttribute("style", swap(s)); return; }
      if(m.type==='characterData'){collectUI(m.target);if(dirty.size)decoSoon();return;}
      kids = true; if (m.removedNodes.length) removed = true;
      [].forEach.call(m.addedNodes, function (n) {
        if (n.nodeType === 3 && m.target.tagName === "STYLE") return fixStyleEl(m.target);
        collectUI(n);fixEl(n);
        if (n.nodeType === 1 && (n.parentNode === document.body || (n.parentNode && n.parentNode.classList && n.parentNode.classList.contains("mkst")) || /position:\s*fixed/.test(n.getAttribute("style") || ""))) markOverlay(n);
      });
      if (m.target.classList && m.target.classList.contains("wrap") && m.target.parentNode && m.target.parentNode.classList.contains("mkst")) wrapChanged = m.target;
    });
    if (wrapChanged) { try { seasonMenu(wrapChanged); } catch(e) {} ebProg(wrapChanged); [].forEach.call(wrapChanged.children, function (c) { if (fixedish(c)) c.classList.add("mt-fx"); if (/fixed/.test(c.getAttribute("style") || "")) markOverlay(c); }); enter(wrapChanged); }
    if (removed) popState();
    if (kids) { decoSoon(); weekCard(); }
  });
  if(document.body){collectUI(document.body);decoSoon();}
  mo.observe(document.documentElement, { childList: true, characterData:true, subtree: true, attributes: true, attributeFilter: ["style"] });
})();

