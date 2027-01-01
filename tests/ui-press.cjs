const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const listeners={},frames=[],raf=[],nodes=[];let reduce=false;
const el=(attrs={},opts={})=>{
 const a=Object.entries(attrs).map(([name,value])=>({name,value}));
 const e={id:attrs.id||'',tagName:'BUTTON',attributes:a,isConnected:true,style:{scale:''},offsetWidth:opts.large?300:90,offsetHeight:44,
 getAttribute:k=>attrs[k]??null,getRootNode:()=>root,getClientRects:()=>[{}],closest:()=>null,
 matches(s){if(s.startsWith(':disabled'))return !!opts.disabled;if(s.includes('.eb-w')&&s.includes('.gw')&&!s.includes('button'))return !!opts.word;return true;},
 animate(f,o){const x={frames:f,options:o,canceled:false,cancel(){this.canceled=true;this.oncancel?.()}};frames.push({el:e,...x});return x;}};
 nodes.push(e);return e;
};
const root={querySelectorAll:()=>nodes.filter(x=>x.isConnected)};
const context={window:null,document:{currentScript:{hasAttribute:()=>true,src:'https://maketoeic.kr/swipe-back.js'},documentElement:{classList:{add(){}}},head:{appendChild(){}},getElementById:()=>true},location:{pathname:'/study/',href:'https://maketoeic.kr/study/'},URL,performance:{now:()=>0},getComputedStyle:()=>({display:'inline-flex',transform:'none',backgroundColor:'rgb(255,255,255)'}),requestAnimationFrame:f=>raf.push(f),addEventListener:(type,f)=>listeners[type]=f,matchMedia:()=>({get matches(){return reduce}})};
context.window=context;vm.createContext(context);vm.runInContext(fs.readFileSync(require('node:path').join(__dirname,'../swipe-back.js'),'utf8'),context);
const event=(e,type='pointerdown',extra={})=>({type,target:e,composedPath:()=>[e],isTrusted:true,detail:type==='click'?1:0,button:0,...extra});
let b=el({id:'small'});listeners.pointerdown(event(b));assert.equal(frames.at(-1).frames[1].scale,'0.87');
b=el({id:'folder'},{large:true});listeners.pointerdown(event(b));assert.equal(frames.at(-1).frames[1].scale,'0.95');
let n=frames.length;listeners.pointerdown(event(el({id:'disabled'},{disabled:true})));assert.equal(frames.length,n);
listeners.keydown(event(b,'keydown',{key:'Enter',repeat:true}));assert.equal(frames.length,n);
b=el({id:'word'},{word:true});listeners.pointerdown(event(b));assert.ok(!('scale' in frames.at(-1).frames[0]));
b=el({'data-j':'1','data-k':'2'});listeners.pointerdown(event(b));listeners.click(event(b,'click'));b.isConnected=false;let replacement=el({'data-j':'1','data-k':'2'});raf.splice(0).forEach(f=>f());assert.equal(frames.at(-1).el,replacement);assert.equal(frames.at(-1).options.duration,430);
reduce=true;b=el({id:'reduced'});listeners.pointerdown(event(b));assert.ok(!('scale' in frames.at(-1).frames[0]));
reduce=false;b=el({id:'shadow-child'});listeners.pointerdown({...event(b),target:{},composedPath:()=>[b,{tagName:'SHADOW-HOST'}]});assert.equal(frames.at(-1).el,b);
n=frames.length;listeners.click(event(b,'click',{isTrusted:false}));assert.equal(frames.length,n);
let stylesheet;
const isolated={...context,__mkButtonBounce:undefined,location:{pathname:'/raw.html',href:'https://cdn.example.com/raw.html'},document:{...context.document,currentScript:{hasAttribute:()=>true,src:'https://maketoeic.kr/swipe-back.js'},getElementById:()=>null,createElement:()=>({}),head:{appendChild:el=>stylesheet=el}}};
isolated.window=isolated;vm.runInNewContext(fs.readFileSync(require('node:path').join(__dirname,'../swipe-back.js'),'utf8'),isolated);
assert.equal(stylesheet.href,'https://maketoeic.kr/study/control-theme.css?v=20270101-allui1');
console.log('10 checks passed: stylesheet origin, small/large press, disabled, repeated keys, inline words, rerender transfer, reduced motion, shadow path, synthetic clicks.');
