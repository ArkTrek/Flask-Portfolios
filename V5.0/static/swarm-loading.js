/* Original full-page construction intro, conceptually inspired by Swarm Rebuild.
 * The temporary canvas traces actual document layout while the page is scrolled
 * beneath it; all original page content is restored untouched at GO LIVE. */
(() => {
  'use strict';
  if (window.swarmLoadingInit) return;
  window.swarmLoadingInit = true;
  const overlay = document.getElementById('swarm-loading-overlay');
  if (!overlay) return;
  function mountLegacyOverlay() {
    // Older cached base.html versions supplied only an empty, black overlay.
    // Build the controls here so the preview can recover without a template restart.
    const make=(tag,text,parent)=>{const el=document.createElement(tag);if(text)el.textContent=text;if(parent)parent.appendChild(el);return el;};
    overlay.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:9999;overflow:hidden;background:rgba(8,10,17,.64);color:#f5f5fa;font-family:ui-monospace,Consolas,monospace;';
    const canvas=make('canvas','',overlay);canvas.setAttribute('aria-hidden','true');canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;';
    const top=make('div','',overlay);top.className='swarm-intro__top';top.style.cssText='position:absolute;top:24px;left:24px;right:24px;display:flex;justify-content:space-between;align-items:center;';
    const brand=make('span','ARPIT RAMESAN / PORTFOLIO',top);brand.className='swarm-intro__brand';brand.style.cssText='font-size:11px;letter-spacing:.18em;';
    const skip=make('button','SKIP INTRO →',top);skip.type='button';skip.setAttribute('aria-label','Skip intro animation');skip.style.cssText='position:relative;z-index:2;padding:10px 14px;border:1px solid #ffffff55;border-radius:5px;background:#10121c;color:#fff;font:11px monospace;cursor:pointer;';
    const center=make('div','',overlay);center.className='swarm-intro__center';center.style.cssText='position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;pointer-events:none;';
    const mark=make('span','ar.',center);mark.className='swarm-intro__monogram';mark.style.cssText='font:800 clamp(48px,10vw,94px)/1 system-ui,sans-serif;letter-spacing:-.08em;color:#fff;';
    const caption=make('span','LOGIC MEETS IMAGINATION',center);caption.className='swarm-intro__caption';caption.style.cssText='margin-top:18px;font-size:9px;letter-spacing:.28em;color:#aaaac0;';
    const bottom=make('div','',overlay);bottom.className='swarm-intro__bottom';bottom.style.cssText='position:absolute;left:8%;right:8%;bottom:8%;';
    const meta=make('div','',bottom);meta.className='swarm-intro__meta';meta.style.cssText='display:flex;justify-content:space-between;gap:16px;margin-bottom:12px;font-size:10px;color:#b1b1c9;';
    const stage=make('span','01 / GATHER',meta);stage.dataset.swarmStage='';
    const status=make('span','Cursors assembling',meta);status.dataset.swarmStatus='';status.setAttribute('role','status');
    const track=make('div','',bottom);track.className='swarm-intro__track';track.style.cssText='height:2px;background:#ffffff22;';
    const fill=make('div','',track);fill.style.cssText='height:2px;width:0;background:linear-gradient(90deg,#ff334b,#b18aff,#23d9ee);';
    const style=document.createElement('link');style.rel='stylesheet';style.href='/static/css/swarm-loading.css?v=8';document.head.appendChild(style);
    return {canvas,status,stage,skip};
  }
  let canvas=overlay.querySelector('canvas');
  let status=overlay.querySelector('[data-swarm-status]');
  let stage=overlay.querySelector('[data-swarm-stage]');
  let skip=overlay.querySelector('button');
  if(!canvas||!status||!stage||!skip){const mounted=mountLegacyOverlay();canvas=mounted.canvas;status=mounted.status;stage=mounted.stage;skip=mounted.skip;}
  if(!canvas||!status||!stage||!skip){overlay.hidden=true;return;}

  let ctx, raf=0, watchdog=0, exitTimer=0, ended=false, scrollRoot=null, originalScrollBehavior='';
  let width=0,height=0,started=0,last=0,pageHeight=0,scanScroll=0,items=[],agents=[];
  const initialX=window.scrollX||0, initialY=window.scrollY||0;
  const duration=7600, buildStart=650, buildLength=6000, releaseStart=6800, releaseLength=700;
  const colors=['#ff334b','#23d9ee','#b18aff','#ffc857','#45e0a8','#ff83bd','#78a9ff','#ff944d'];
  const names=['Design','Logic','Motion','Ideas','Systems','Build','Signal','Flow'];
  const forcePreview=!!(window.location&&/(?:^|[?&])(?:intro|intro-preview)=1(?:&|$)/.test(window.location.search));
  const clamp=n=>Math.max(0,Math.min(1,n));
  const ease=n=>{n=clamp(n);return n*n*(3-2*n);};
  const easeOut=n=>1-Math.pow(1-clamp(n),3);
  const scrollBlock=e=>e.preventDefault();

  function remove(){overlay.remove();if(document.activeElement===skip)document.body.focus();}
  function restoreScrollBehavior(){if(scrollRoot&&scrollRoot.style)scrollRoot.style.scrollBehavior=originalScrollBehavior;}
  function sendCursor(agent,active=true,frameTime=0){
    if(active&&frameTime-(agent.lastSignal??-Infinity)<90)return;
    if(typeof CustomEvent==='undefined'||!window.dispatchEvent)return;
    if(active)agent.lastSignal=frameTime;
    window.dispatchEvent(new CustomEvent('swarm:intro:cursor',{detail:{id:agent.id,x:agent.x,y:agent.y,color:agent.color,active}}));
  }
  function finish(immediate=false,restore=true){
    if(ended)return;
    ended=true;cancelAnimationFrame(raf);clearTimeout(watchdog);
    window.removeEventListener('resize',resize);window.removeEventListener('keydown',onKey);
    window.removeEventListener('pagehide',onPageHide);window.removeEventListener('wheel',scrollBlock);
    window.removeEventListener('touchmove',scrollBlock);document.removeEventListener('visibilitychange',onVisibility);
    skip.removeEventListener('click',onSkip);
    if(restore)window.scrollTo(initialX,initialY);
    restoreScrollBehavior();
    sendCursor({id:'all',x:0,y:0,color:'#fff'},false);
    overlay.dataset.state='complete';overlay.style.pointerEvents='none';overlay.classList.add('swarm-intro--leaving');
    if(immediate)remove();else exitTimer=window.setTimeout(remove,500);
  }
  function onSkip(){finish();}
  function onKey(e){if(e.key==='Escape'){e.preventDefault();finish();}else if(['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' '].includes(e.key))e.preventDefault();}
  function onPageHide(){finish(true,false);clearTimeout(exitTimer);remove();}
  function onVisibility(){if(document.hidden)finish(true);}

  function resize(){
    width=window.innerWidth;height=window.innerHeight;
    const dpr=Math.min(window.devicePixelRatio||1,2);
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
    const root=document.documentElement,body=document.body;
    pageHeight=Math.max(root?root.scrollHeight:0,body?body.scrollHeight:0,height);
    const selector='header, main section, main h1, main h2, main h3, main p, main img, main a, main button, footer, footer h2, footer h3, footer h4, footer p, footer a';
    const seen=new Set();
    items=Array.from(document.querySelectorAll(selector)).map((el,index)=>{
      if(seen.has(el))return null;seen.add(el);
      const r=el.getBoundingClientRect();
      if(r.width<14||r.height<7||r.bottom+window.scrollY<0)return null;
      const tag=(el.tagName||'div').toLowerCase(),section=el.closest&&el.closest('section,footer');
      const heading=section&&section.querySelector&&section.querySelector('h1,h2,h3,h4');
      const label=(section&&(section.getAttribute('aria-label')||section.id))||(heading&&(heading.innerText||heading.textContent))||tag;
      return {x:Math.max(0,r.left),y:r.top+window.scrollY,w:Math.min(width,r.right)-Math.max(0,r.left),h:r.height,tag,text:['h1','h2','h3','h4','p','a','button','nav'].includes(tag)&&!!(el.innerText||el.textContent||'').trim(),label:String(label||'interface').replace(/\s+/g,' ').trim().slice(0,34),index};
    }).filter(box=>box&&box.w>0).sort((a,b)=>a.y-b.y||a.x-b.x).slice(0,180);
    if(items.length<3)items=[{x:width*.08,y:initialY+height*.2,w:width*.84,h:height*.62,tag:'section',text:true,label:'page'},{x:width*.08,y:initialY+height*.12,w:width*.84,h:height*.08,tag:'header',text:false,label:'navigation'}];
    agents=colors.map((color,i)=>({id:'swarm-'+i,color,name:names[i],x:width/2,y:height/2,trail:[],phase:i*Math.PI*2/colors.length}));
  }

  function drawItem(box,progress,color,scrollTop){
    const y=box.y-scrollTop,w=Math.max(4,box.w),h=Math.max(4,box.h),perimeter=2*(w+h);
    let remain=perimeter*clamp(progress),x=box.x,cy=y;
    ctx.strokeStyle=color;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,cy);
    const edges=[[w,0],[0,h],[-w,0],[0,-h]];
    for(const [dx,dy]of edges){const len=Math.abs(dx||dy),step=Math.min(1,remain/len);x+=dx*step;cy+=dy*step;ctx.lineTo(x,cy);remain-=len;if(remain<=0)break;}
    ctx.stroke();
    ctx.fillStyle=color;for(const [cx,py]of [[box.x,y],[box.x+w,y],[box.x+w,y+h],[box.x,y+h]])ctx.fillRect(cx-1,py-1,3,3);
    if(box.text&&progress>.14&&y<height&&y+h>0){
      const lines=Math.max(1,Math.min(5,Math.floor(h/18))),lineProgress=clamp((progress-.14)/.66)*lines;
      for(let line=0;line<lines;line++){
        const part=clamp(lineProgress-line),yy=y+Math.min(h-3,6+line*Math.min(17,(h-5)/lines));if(part<=0)continue;
        const inset=box.tag==='h1'||box.tag==='h2'?4:7,span=Math.max(12,w-inset*2);
        ctx.globalAlpha=.27;ctx.strokeStyle=color;ctx.lineWidth=box.tag==='h1'||box.tag==='h2'?2:1;
        ctx.beginPath();ctx.moveTo(box.x+inset,yy);ctx.lineTo(box.x+inset+span*Math.min(1,part),yy);ctx.stroke();ctx.globalAlpha=1;
        if(part>=1)ctx.fillRect(box.x+inset+span-3,yy-1,3,3);
      }
    }
    return {x:Math.max(8,Math.min(width-8,x)),y:Math.max(40,Math.min(height-40,cy))};
  }
  function drawCursor(agent,alpha){
    if(alpha<=.01)return;
    ctx.globalAlpha=alpha;ctx.save();ctx.translate(agent.x,agent.y);
    ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,21);ctx.lineTo(5.5,16);ctx.lineTo(10,25);ctx.lineTo(14,23);ctx.lineTo(9.5,14);ctx.lineTo(17,14);ctx.closePath();
    ctx.fillStyle=agent.color;ctx.strokeStyle='#080a11';ctx.lineWidth=1.5;ctx.fill();ctx.stroke();
    ctx.fillStyle=agent.color;ctx.fillRect(19,24,Math.max(42,agent.name.length*7+11),19);
    ctx.fillStyle='#080a11';ctx.font='bold 9px monospace';ctx.textAlign='left';ctx.fillText(agent.name,24,37);ctx.restore();ctx.globalAlpha=1;
  }
  function draw(now){
    if(ended)return;
    try{
      if(!started)started=now;
      const elapsed=now-started,dt=Math.min(50,now-(last||now));last=now;
      const build=ease((elapsed-buildStart)/buildLength),release=easeOut((elapsed-releaseStart)/releaseLength),gather=clamp(elapsed/750);
      scanScroll=Math.max(0,(pageHeight-height)*build);
      // Real page scroll is hidden by the fixed overlay; this activates the
      // existing footer observer and builds lazy content, then is restored.
      window.scrollTo(0,scanScroll);
      ctx.clearRect(0,0,width,height);
      // Construction follows document position, not element count: a long section
      // must not send all the builders to tasks below the current viewport.
      const visible=[];
      items.forEach((box,i)=>{
        const top=box.y-scanScroll,bottom=top+box.h;
        const local=easeOut((scanScroll+height*.85-box.y)/Math.max(90,Math.min(height*.7,box.h+90)))*clamp((elapsed-buildStart)/450);
        drawItem(box,local,colors[i%colors.length]+'cc',scanScroll);
        const rect={x:Math.max(18,box.x),y:Math.max(82,top),right:Math.min(width-35,box.x+box.w),bottom:Math.min(height-105,bottom),index:i};
        if(rect.right-rect.x>20&&rect.bottom-rect.y>8)visible.push(rect);
      });
      const current=Math.max(0,items.findLastIndex(box=>box.y<=scanScroll+height*.65));
      const used=new Map();
      if(elapsed<buildStart){stage.textContent='01 / GATHER';status.textContent='Cursors assembling';}
      else if(elapsed<releaseStart){stage.textContent='02 / CONSTRUCT  '+String(Math.round(build*100)).padStart(2,'0')+'%';status.textContent='Building '+(items[current]?.label||'page')+'  /  '+(items.length?current+1:0)+' of '+items.length;}
      else{stage.textContent='03 / GO LIVE';status.textContent='Page constructed — revealing the original';}
      agents.forEach((a,i)=>{
        const anchorX=width*(.13+(i%4)*.245),anchorY=height*(i<4?.26:.65);
        let tx=anchorX+Math.sin(elapsed*.002+a.phase)*28,ty=anchorY+Math.cos(elapsed*.0017+a.phase)*24;
        if(visible.length){
          let task=a.taskIndex===undefined?null:visible.find(r=>r.index===a.taskIndex);
          if(!task||task.right-task.x<24||task.bottom-task.y<10||now>=(a.nextTaskAt||0)){
            task=visible.reduce((best,r)=>{
              const score=Math.hypot(((r.x+r.right)/2-anchorX)/width,((r.y+r.bottom)/2-anchorY)/height)+(used.get(r.index)||0)*1.1;
              return !best||score<best.score?{rect:r,score}:best;
            },null)?.rect;
            if(task){a.taskIndex=task.index;a.nextTaskAt=now+1500+(i%3)*280;}
          }
          if(!task)return;
          used.set(task.index,(used.get(task.index)||0)+1);
          const w=task.right-task.x,h=task.bottom-task.y;
          let distance=((i*.137+elapsed*.000055)%1)*2*(w+h);
          if(distance<w){tx=task.x+distance;ty=task.y;}
          else if((distance-=w)<h){tx=task.right;ty=task.y+distance;}
          else if((distance-=h)<w){tx=task.right-distance;ty=task.bottom;}
          else{tx=task.x;ty=task.bottom-(distance-w);}
        }
        if(elapsed<buildStart){const angle=a.phase+elapsed*.003;tx=width/2+Math.cos(angle)*Math.min(width*.2,135);ty=height/2+Math.sin(angle)*Math.min(height*.15,100);}
        tx+=Math.cos(a.phase)*(width+100)*release;ty+=Math.sin(a.phase)*(height+100)*release;
        const follow=1-Math.exp(-dt/82);a.x+=(tx-a.x)*follow;a.y+=(ty-a.y)*follow;
        a.trail.push({x:a.x,y:a.y});if(a.trail.length>5)a.trail.shift();
        ctx.globalAlpha=.22*(1-release);ctx.strokeStyle=a.color;ctx.lineWidth=1.25;ctx.beginPath();
        a.trail.forEach((p,j)=>j?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.stroke();ctx.globalAlpha=1;
        drawCursor(a,(elapsed<buildStart?gather:1)*(1-release));sendCursor(a,true,now);
      });
      overlay.style.setProperty('--swarm-progress',String(clamp(elapsed/duration)));
      if(elapsed>=duration)finish();else raf=requestAnimationFrame(draw);
    }catch(error){console.warn('Portfolio intro skipped:',error);finish(true);}
  }
  try{
    if(getComputedStyle(overlay).position!=='fixed'){remove();return;}
    if(forcePreview)overlay.classList.add('swarm-intro--preview');
    ctx=canvas.getContext('2d');if(!ctx){remove();return;}
    resize();
    scrollRoot=document.documentElement||document.body;
    if(scrollRoot&&scrollRoot.style){originalScrollBehavior=scrollRoot.style.scrollBehavior||'';scrollRoot.style.scrollBehavior='auto';}
    skip.addEventListener('click',onSkip);window.addEventListener('keydown',onKey);
    window.addEventListener('resize',resize);window.addEventListener('pagehide',onPageHide);
    window.addEventListener('wheel',scrollBlock,{passive:false});window.addEventListener('touchmove',scrollBlock,{passive:false});
    document.addEventListener('visibilitychange',onVisibility);
    watchdog=window.setTimeout(()=>finish(true),9500);
    overlay.hidden=false;overlay.dataset.state='running';raf=requestAnimationFrame(draw);
  }catch(error){console.warn('Portfolio intro unavailable:',error);finish(true);}
})();
