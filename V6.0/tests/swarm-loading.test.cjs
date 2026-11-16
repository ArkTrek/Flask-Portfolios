// Run: node tests/swarm-loading.test.cjs
const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../static/swarm-loading.js'),'utf8');
function setup({reduced=false,preview=false,previewFlag='intro',legacyMarkup=false,fixturePage=false,canvasMissing=false,contextMissing=false,crash=false,cssMissing=false,width=1280,height=720,dpr=1}={}) {
  const cursorPositions=new Map();const frames=new Map(),timers=new Map(),events=new Map(),windowEvents=new Map(); let next=0,removed=false,marks=0,customEvents=0;
  const handler={get(o,key){if(key in o)return o[key];return (...args)=>{if(crash&&key==='clearRect')throw Error('GPU unavailable');if(['lineTo','moveTo','translate','fillRect'].includes(key)){assert.ok(args.every(Number.isFinite),'Finite draw coordinates');marks++;}};},set(o,key,value){o[key]=value;return true;}};
  const ctx=new Proxy({},handler);
  const canvas={getContext:()=>contextMissing?null:ctx};
  function target(){return {addEventListener(k,f){events.set(this.id+':'+k,f);},removeEventListener(k,f){if(events.get(this.id+':'+k)===f)events.delete(this.id+':'+k);}};}
  const skip={...target(),id:'skip'};
  const stage={dataset:{},textContent:''},status={textContent:''};
  const overlay={hidden:true,dataset:{},style:{setProperty(){}},classList:{values:[],add(v){this.values.push(v);}},remove(){removed=true;},querySelector(s){if(legacyMarkup)return null;return s==='canvas'?(canvasMissing?null:canvas):s==='button'?skip:s==='[data-swarm-stage]'?stage:status;}};
  const motion={...target(),id:'motion',matches:reduced};
  const window={...target(),id:'window',innerWidth:width,innerHeight:height,devicePixelRatio:dpr,scrollX:0,scrollY:180,location:{search:preview?`?${previewFlag}=1`:''},matchMedia:()=>motion,
    addEventListener(k,f){windowEvents.set(k,f);},removeEventListener(k){windowEvents.delete(k);},dispatchEvent(e){if(e.type==='swarm:intro:cursor'){customEvents++;if(e.detail.active)cursorPositions.set(e.detail.id,e.detail);}const fn=windowEvents.get(e.type);if(fn)fn(e);},scrollTo(x,y){this.scrollX=x;this.scrollY=y;},
    setTimeout(f,ms){const id=++next;timers.set(id,{f,ms});return id;}};
  const document={...target(),id:'document',hidden:false,documentElement:{scrollHeight:5200,style:{scrollBehavior:'smooth'}},body:{scrollHeight:5200,focus(){}},head:{appendChild(){}},createElement(tag){return {tagName:tag.toUpperCase(),style:{},dataset:{},children:[],setAttribute(){},addEventListener(k,fn){events.set(`${tag}:${k}`,fn);},removeEventListener(k){events.delete(`${tag}:${k}`);},appendChild(child){this.children.push(child);},getContext(){return contextMissing?null:ctx;}};},getElementById:()=>overlay,querySelectorAll:()=>fixturePage?Array.from({length:120},(_,i)=>({tagName:'P',textContent:'Page construction task',getBoundingClientRect(){const left=width*(.06+(i%3)*.31),top=Math.floor(i/3)*130-window.scrollY;return {left,top,right:left+width*.26,bottom:top+80,width:width*.26,height:80};}})):[]};
  overlay.appendChild=function(child){(this.children||(this.children=[])).push(child);};
  const sandbox={window,document,CustomEvent:class{constructor(type,init){this.type=type;this.detail=init.detail;}},console:{warn(){}},getComputedStyle:()=>({position:cssMissing?'static':'fixed'}),requestAnimationFrame(f){const id=++next;frames.set(id,f);return id;},cancelAnimationFrame(id){frames.delete(id);},clearTimeout(id){timers.delete(id);}};
  vm.runInNewContext(source,sandbox);
  const step=now=>{const list=[...frames.values()];frames.clear();list.forEach(f=>f(now));};
  const fire=ms=>{for(const [id,t] of [...timers])if(t.ms===ms){timers.delete(id);t.f();}};
  return {cursorPositions,window,document,overlay,canvas,motion,events,windowEvents,frames,timers,step,fire,rerun:()=>vm.runInNewContext(source,sandbox),get removed(){return removed;},get marks(){return marks;},get customEvents(){return customEvents;}};
}
for(const [width,height,dpr] of [[1280,720,1],[390,844,3],[320,568,1],[2560,1440,2]]) {
  const s=setup({width,height,dpr});assert.equal(s.overlay.hidden,false);assert.equal(s.frames.size,1);assert.equal(s.document.documentElement.style.scrollBehavior,'auto','Hidden scan avoids smooth-scroll lag');
  assert.equal(s.canvas.width,width*Math.min(dpr,2));
  s.rerun();assert.equal(s.frames.size,1,'Duplicate script cannot create another loop');
  for(let t=10;t<=8000;t+=16){s.step(t);if(t===3514){assert.ok(s.window.scrollY>0,'Construction scans down the whole document');assert.ok(s.customEvents>0,'Cursor positions are broadcast for the footer insectoid');}}
  assert.equal(s.frames.size,0);assert.ok(s.marks>100);assert.equal(s.window.scrollY,180,'Original scroll position restored');assert.equal(s.document.documentElement.style.scrollBehavior,'smooth','Original CSS scroll mode restored');s.fire(500);
  assert.ok(s.removed,'Intro removed at end');assert.equal(s.events.size,0,'All listeners cleaned up');assert.equal(s.timers.size,0);
}
{
  const s=setup({fixturePage:true});
  for(let t=10;t<6100;t+=16){
    s.step(t);
    if(t>1500&&t%160===10){
      const points=[...s.cursorPositions.values()];
      assert.equal(points.length,8,'All eight cursors keep reporting positions');
      assert.ok(Math.max(...points.map(p=>p.x))-Math.min(...points.map(p=>p.x))>500,'Swarm covers left and right regions');
      assert.ok(Math.max(...points.map(p=>p.y))-Math.min(...points.map(p=>p.y))>100,`Swarm covers upper and lower regions (${Math.min(...points.map(p=>p.y))}–${Math.max(...points.map(p=>p.y))})`);
      assert.ok(points.filter(p=>p.y<720*.65).length>=3,'Builders are not pinned to the bottom by offscreen targets');
    }
  }
  assert.ok(s.customEvents>100,'Footer receives ongoing movement, not only the first cursor event');
}
for(const config of [{contextMissing:true},{cssMissing:true}]) {
  const s=setup(config);assert.ok(s.removed);assert.equal(s.frames.size,0);
}
{const s=setup({reduced:true});assert.equal(s.overlay.hidden,false,'Intro runs even when browser requests reduced motion');assert.equal(s.frames.size,1);}
for(const fallback of [{canvasMissing:true,preview:true},{legacyMarkup:true,preview:true}]){const s=setup(fallback);assert.equal(s.overlay.hidden,false,'Older/empty markup is upgraded into a working intro');assert.equal(s.frames.size,1);}
for(const previewFlag of ['intro','intro-preview']){const s=setup({reduced:true,preview:true,previewFlag});assert.equal(s.overlay.hidden,false,`Explicit ${previewFlag} preview works on reduced-motion devices`);assert.ok(s.overlay.classList.values.includes('swarm-intro--preview'));}
{
  const s=setup({crash:true});s.step(10);assert.ok(s.removed);assert.equal(s.events.size,0);assert.equal(s.frames.size,0);
}
for(const key of ['skip:click','window:keydown','window:pagehide','document:visibilitychange']) {
  const s=setup();s.document.hidden=true;s.motion.matches=true;const fn=key.startsWith('window:')?s.windowEvents.get(key.slice(7)):s.events.get(key);assert.equal(typeof fn,'function',key);fn({key:'Escape',preventDefault(){}});s.fire(500);assert.ok(s.removed,key);assert.equal(s.frames.size,0);assert.equal(s.events.size,0);
}
{const s=setup();s.fire(9500);assert.ok(s.removed,'Wall-clock watchdog works without RAF frames');assert.equal(s.frames.size,0);}
const template=fs.readFileSync(path.join(__dirname,'../templates/base.html'),'utf8');
assert.equal((template.match(/id="swarm-loading-overlay"/g)||[]).length,1,'Exactly one overlay');
assert.match(template,/id="swarm-loading-overlay" hidden/,'No JS = visible portfolio');
assert.match(template,/<script defer src=".*swarm-loading.js/);
console.log('PASS: desktop/mobile/DPR, one loop, automatic exit, skip, Escape, reduced motion, no Canvas/CSS, render exception, hidden tab, pagehide, watchdog, cached markup, template integration.');
