// Run: node tests/footer-insectoid.test.cjs
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const source = fs.readFileSync(path.join(__dirname, '../static/js/footer-insectoid.js'), 'utf8');
function run(width, height, reduced = false, dpr = 1) {
  let rect = {width, height}, frames = new Map(), nextId = 0, onResize, onIntersection, motionChange;
  let matrix = [1,0,0,1,0,0], stack = [], marks = 0, bounds = [Infinity,Infinity,-Infinity,-Infinity];
  function point(x,y,r=0) {
    const [a,b,c,d,e,f] = matrix, px = a*x+c*y+e, py=b*x+d*y+f;
    const radius=r*Math.hypot(a,b);
    bounds[0]=Math.min(bounds[0],px-radius);bounds[1]=Math.min(bounds[1],py-radius);
    bounds[2]=Math.max(bounds[2],px+radius);bounds[3]=Math.max(bounds[3],py+radius);marks++;
  }
  const ctx = {setTransform(...args){matrix=args;},clearRect(){},beginPath(){},stroke(){},fill(){},
    save(){stack.push([...matrix]);},restore(){matrix=stack.pop();},
    translate(x,y){const [a,b,c,d,e,f]=matrix;matrix=[a,b,c,d,a*x+c*y+e,b*x+d*y+f];},
    rotate(t){const [a,b,c,d,e,f]=matrix,cs=Math.cos(t),sn=Math.sin(t);matrix=[a*cs+c*sn,b*cs+d*sn,-a*sn+c*cs,-b*sn+d*cs,e,f];},
    moveTo:point,lineTo:point,arc(x,y,r){point(x,y,r);},
    strokeRect(x,y,w,h){point(x,y);point(x+w,y);point(x,y+h);point(x+w,y+h);},
    fillRect(x,y,w,h){this.strokeRect(x,y,w,h);}};
  const attributes={},events={},windowEvents={}; let swarmAim=null;
  const button={firstElementChild:{textContent:''},setAttribute(k,v){attributes[k]=v;},addEventListener(k,fn){events[k]=fn;}};
  const status={textContent:''},canvas={getContext(){return ctx;}};
  const field={querySelector(){return canvas;},getBoundingClientRect(){return {width:rect.width,height:rect.height,left:100,top:200,right:100+rect.width,bottom:200+rect.height};}};
  const root={dataset:{},querySelector(selector){return selector==='button'?button:selector==='canvas'?canvas:selector.includes('__field')?field:status;}};
  const motion={matches:reduced,addEventListener(k,fn){motionChange=fn;}};
  const document={hidden:false,querySelectorAll(){return [root];},addEventListener(k,fn){events[k]=fn;}};
  class ResizeObserver {constructor(fn){onResize=fn;}observe(){}}
  class IntersectionObserver {constructor(fn){onIntersection=fn;}observe(){onIntersection([{isIntersecting:true}]);}}
  const window={devicePixelRatio:dpr,ResizeObserver,IntersectionObserver,addEventListener(k,fn){windowEvents[k]=fn;},removeEventListener(k){delete windowEvents[k];}};
  const sandbox={document,window,ResizeObserver,IntersectionObserver,
    getComputedStyle(){return {getPropertyValue(){return '';}};},matchMedia(){return motion;},
    requestAnimationFrame(fn){const id=++nextId;frames.set(id,fn);return id;},cancelAnimationFrame(id){frames.delete(id);},Math,console};
  let previousFeet = null, independentFrames = 0, plantedSamples = 0;
  const stepCounts = [0,0,0,0,0,0];
  sandbox.__observeGait = legs => {
    if (previousFeet) {
      const swinging = legs.filter(leg => leg.phase < 1).length;
      if (swinging > 0 && swinging < 6) independentFrames++;
      legs.forEach((leg, i) => {
        const old = previousFeet[i];
        if (old.phase >= 1 && leg.phase < 1) stepCounts[i]++;
        if (old.phase >= 1 && leg.phase >= 1) {
          assert.ok(Math.hypot(old.x-leg.foot.x,old.y-leg.foot.y)<.00001,'Stance foot stays planted');
          plantedSamples++;
        }
      });
    }
    previousFeet = legs.map(leg => ({phase:leg.phase,x:leg.foot.x,y:leg.foot.y}));
  };
  sandbox.__observeSwarmTarget=(value,following)=>{swarmAim={...value,following};};
  const observedSource = source.replace('    function draw() {', '    function draw() { globalThis.__observeGait(legs);')
    .replace('      swarmFollowing = true;', '      swarmFollowing = true; globalThis.__observeSwarmTarget(target, swarmFollowing);');
  vm.runInNewContext(observedSource,sandbox);
  function advance(count,start=0){for(let i=1;i<=count;i++){const callbacks=[...frames.values()];frames.clear();callbacks.forEach(fn=>fn(start+i*1000/60));}}
  assert.ok(marks>0,'Initial static insect renders');
  assert.equal(attributes['aria-pressed'],'false','Autoplay starts without a click, including reduced-motion mode');
  assert.equal(frames.size,1,'Exactly one animation loop');advance(7200);
  windowEvents['swarm:intro:cursor']({detail:{id:'swarm-1',x:280,y:300,color:'#23d9ee',active:true}});
  const margin=102*Math.min(width/480,height/300,1)+8;
  assert.deepEqual(swarmAim,{x:Math.max(margin,Math.min(width-margin,180)),y:Math.max(margin,Math.min(height-margin,100)),following:true},'Footer insectoid targets nearby swarm cursor inside its safety envelope');
  windowEvents['swarm:intro:cursor']({detail:{id:'all',x:0,y:0,color:'#fff',active:false}});
  assert.ok(stepCounts.every(n=>n>0),'Every leg initiates its own steps');
  assert.ok(independentFrames>100,'Feet do not move as one synchronized group');
  assert.ok(plantedSamples>100,'Feet have stable stance periods');
  assert.ok(bounds[0]>=0&&bounds[1]>=0&&bounds[2]<=width*dpr&&bounds[3]<=height*dpr,`Silhouette stays inside ${width}x${height}: ${bounds}`);
  events.click();assert.equal(frames.size,0,'Pause cancels animation');events.click();
  onIntersection([{isIntersecting:false}]);assert.equal(frames.size,0,'Offscreen animation is cancelled');
  onIntersection([{isIntersecting:true}]);assert.equal(frames.size,1,'Visible animation restarts only once');
  document.hidden=true;events.visibilitychange();assert.equal(frames.size,0,'Hidden tab stops animation');
  document.hidden=false;events.visibilitychange();assert.equal(frames.size,1);
  rect={width:280,height:160};bounds=[Infinity,Infinity,-Infinity,-Infinity];previousFeet=null;onResize();advance(1800,120000);
  assert.ok(bounds[0]>=0&&bounds[1]>=0&&bounds[2]<=280*dpr&&bounds[3]<=160*dpr,'Resized organism remains contained');
  motionChange({matches:true});assert.equal(frames.size,1,'Reduced motion keeps a single gentler autoplay loop');
  events.click();motionChange({matches:false});assert.equal(frames.size,0,'Preference changes do not override manual pause');
  console.log(`PASS ${width}x${height} DPR ${dpr}${reduced?' reduced-motion':''}: independent feet, planted stance, containment, resize, pause, offscreen, hidden tab`);
}
run(360,188);run(288,160);run(358,187);run(220,156);run(360,188,true);run(358,187,false,2);

// Full-footer desktop and stacked mobile layouts.
run(1397,420);run(390,950);
