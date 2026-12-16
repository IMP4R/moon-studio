const links = [...document.querySelectorAll('nav a')];
const board = document.querySelector('#menu');
function selectCategory(hash) {
  const active = links.find(link => link.hash === hash) || links[0];
  for (const link of links) {
    document.querySelector(link.hash).hidden = link !== active;
    if (link === active) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  }
}
function restoreMenu() {
  const category = links.some(link => link.hash === location.hash);
  if (category || !location.hash || location.hash === '#menu') selectCategory(location.hash);
  if (category) board.scrollIntoView();
}
for (const link of links) {
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    selectCategory(link.hash);
    if(motion.matches)finishPrint();
    document.querySelector(".receipt").getAnimations().forEach(a=>a.cancel());
    document.querySelector(link.hash).classList.add("enter");
  });
}
selectCategory(location.hash);
restoreMenu();
window.addEventListener('hashchange', restoreMenu);

// Short, replayable gestures. SVG groups pivot around wrist, hip and ankle points.
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
const mascot = document.querySelector('.mascot');
const running = new Set();
function play(selector, frames, duration, easing = 'ease-in-out') {
  if (!motion.matches) return;
  const animation = document.querySelector(selector).animate(frames, {duration, easing});
  running.add(animation);
  animation.onfinish = animation.oncancel = () => running.delete(animation);
  return animation;
}
const turns = angles => angles.map(deg => ({transform:'rotate('+deg+'deg)'}));
function greet() {
  if (!motion.matches || wave.getAnimations().length) return;
  if(scrollY<1)play('.hop', [
    {transform:'none'}, {transform:'scale(1.025,.965)',offset:.12},
    {transform:'translateY(-27px) rotate(2deg)',offset:.35},
    {transform:'scale(1.02,.975)',offset:.58},
    {transform:'translateY(-8px)',offset:.78},{transform:'none'}
  ], 940);
  play('.shadow',{transform:['none','scaleX(.78)','none','scaleX(.93)','none']},940);
  if(scrollY<1)play('.front',turns([0,8,-11,4,0]),780);
  if(scrollY<1)play('.rear',turns([0,-6,16,-4,0]),780);
  play('.wave',turns([0,-18,21,-17,16,-8,0]),1120);
  play('.rays',{opacity:[1,0,0,0,0,0,1]},1120);
  play('.eyes',[{transform:'none',offset:0},{transform:'none',offset:.65},
    {transform:'scaleY(.08)',offset:.72},{transform:'none',offset:.8},{transform:'none'}],1120);
}
mascot.addEventListener('click',greet);


// Cache layout in document coordinates. No geometry reads on scroll.
const find = selector => document.querySelector(selector);
const start = find('.start');
const receipt = find('.receipt');
const photos = [...document.querySelectorAll('.photos img')];
const sign = find('.sign');
const steam = find('.steam');
const front = find('.front'), rear = find('.rear'), hop = find('.hop'), wave = find('.wave');
const clamp = t => Math.max(0, Math.min(1,t));
const ease = t => t*t*(3-2*t);
const mix = (a,b,t) => a+(b-a)*t;
const fraction = (v,a,b) => clamp((v-a)/(b-a));
let route, frame, lastScroll = -1;
function bounds(el) {
  const b = el.getBoundingClientRect();
  return {x:b.left+b.width/2,y:b.top+scrollY+b.height/2,w:b.width,h:b.height,
    top:b.top+scrollY,bottom:b.bottom+scrollY,left:b.left,right:b.right};
}

function measure() {
  if (!motion.matches) return;
  const w = document.documentElement.clientWidth, h = innerHeight;
  const phone = w<=740, home = bounds(start), menu = bounds(find('#menu'));
  const paper = bounds(receipt), album = bounds(find('.photos')), shop = bounds(find('.shop'));
  const end = document.documentElement.scrollHeight-h;
  const nav = bounds(find('nav'));
  const size = phone ? Math.min(95,w*.206) : Math.min(w*.116,215);
  const lane = phone ? w-size*.48 : (nav.right+paper.left)/2;
  const top = paper.top + size*.12, bottom = paper.bottom - size*.12;
  const corner = phone ? album.right-size*.95 : album.left-size*.31;
  const door = shop.left+shop.w*.68, step = shop.top+shop.h*.83;
  const finishSize = Math.min(shop.w*.37,size*1.52);
  // Waypoints: shrink off the poster, tug the slip, brace the photographs, ring the shop bell.
  const path = [[0,home.x,home.y,home.w]];
  // Distribute late stops across the available scroll range on tall screens.
  const factor = Math.min(1, end / Math.max(1,step-h*.53));
  function point(y,x,width) {
    const s = Math.min(end-1,Math.max(path.at(-1)[0]+1,(y-h*.53)*factor));
    if (s>path.at(-1)[0]) path.push([s,x,y,width]);
  }
  if(phone) {
    const caption = bounds(find('.poster p'));
    point(caption.top-50,w*.79, size*1.48);
    point(menu.top-32,w*.864,size*1.18);
    point(nav.y,w-size*.32,size*.61);
  } else {
    point(menu.top-30,w*.57,size*1.6);
  }
  point(top,phone?lane:paper.left-size*.28,size*.92);
  point(paper.y,lane,phone?size*.82:size*.79);
  point(bottom,phone?lane:paper.left-size*.35,size);
  point((paper.bottom+album.top)/2,phone?lane:w*.438,size*.90);
  point(album.top+size*.3,corner,size);
  if (phone) {
    // Follow the left edge of the second print as it slides into the stack.
    point(album.top+album.h*.43,album.x-size*.30,size);
    point(album.top+album.h*.70,album.x-size*.52,size);
  } else point(album.y,album.left-size*.31,size*.94);
  point(album.bottom-size*.28,phone?album.x-size*.69:album.left+size*.36,size*1.22);
  point(shop.top+shop.h*.18,phone?shop.x+size*.2:shop.right-size*.28,size);
  const finishX = door-finishSize*.30;
  path.push([end,finishX,step,finishSize]);
  route = {path,phone,home,size,top,bottom,album,shop,step,end};
  lastScroll=-1;
  cancelAnimationFrame(frame);
  draw();
}
let feedTimer, fullyPrinted=false;
function finishPrint(){
  if(!motion.matches || fullyPrinted) return;
  fullyPrinted=true;
  const initial=receipt.style.clipPath;
  receipt.style.clipPath='none';
  if(initial && initial!=='none') play('.receipt',[
    {clipPath:initial},{clipPath:'inset(-18px -18px -18px -18px)'}
  ],310,'ease-out');
}
// The route follows the scroll position. A separate clock advances the feet
// so a wheel notch cannot skip half a stride or leave a shoe in the air.
const gait = {phase:0, speed:0, velocity:0, time:0, facing:1, direction:1, routeSide:1, travelDirection:1, turnTime:0};
const torso = find('.torso');
const legs = [rear,front].map((group,i)=>{
  const path=group.querySelector('path'), shoe=group.querySelector('g');
  const rest=[path.getAttribute('d'),shoe.getAttribute('transform')];
  return {path,shoe,rest};
});
function stand(){
  for (const {path,shoe,rest} of legs) {
    path.setAttribute('d',rest[0]);
    shoe.setAttribute('transform',rest[1]);
  }
  for(const el of [torso,hop,wave]) el.style.transform='';
  mascot.style.removeProperty('--turn');
}

// One cycle in cup coordinates: heel strike, load, toe-off, folded knee,
// forward swing, extension. The other foot is half a cycle behind.
const poses=[
  [72,0,-13],[28,0,0],[-27,0,0],[-74,-15,22],
  [-112,-53,47],[-105,-79,64],[-62,-82,57],[-7,-61,32],
  [53,-46,7],[95,-23,-17]
];
function sample(phase,index) {
  const pos=phase*poses.length, k=Math.floor(pos), t=pos-k;
  const value=n=>poses[(k+n+poses.length)%poses.length][index];
  const a=value(-1),b=value(0),c=value(1),d=value(2);
  return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));
}
function stepLeg(i,phase,power,blend,bob,pivot){
  const {path,shoe}=legs[i];
  const hip=i?319:259, ankle=i?415:140, base=i?346:304;
  const dx=sample(phase,0),dy=sample(phase,1);
  const x=mix(ankle,(i?356:236)+dx*power+(i?-12:15)*pivot,blend);
  const y=mix(base,(i?374:349)+dy*power-(i?12:0)*pivot,blend);
  const angle=mix(i?-22:25,(i?0:-90)+sample(phase,2)*power,blend);
  const scale=mix(1,i?.87:.84,blend);
  // Bend the knee forward as the heel comes up. Keep the sole planted
  // during compression by moving the hip independently of the shoe.
  const kneeX=(x+hip)/2+blend*(13+Math.max(0,-dy)*power*.64);
  const kneeY=(260+bob+y)/2-Math.max(0,-dy)*power*.22;
  const qx=mix(i?327:234,2*kneeX-(hip+x)/2,blend);
  const qy=mix(i?349:343,2*kneeY-(260+bob+y)/2,blend);
  path.setAttribute('d',`M${hip} ${260+bob}Q${qx} ${qy} ${x} ${y}`);
  shoe.setAttribute('transform',`translate(${x} ${y}) rotate(${angle}) scale(${scale}) translate(${-ankle} ${-base})`);
}
function tick(target,now) {
  const g=gait;
  const dt=Math.min(.04,Math.max(.001,(now-g.time)/1000));
  g.time=now;
  const delta=target-lastScroll;
  const jump=lastScroll<0 || Math.abs(delta)>Math.min(420,innerHeight*.58);
  if (jump) {
    g.velocity=g.speed=0;
    return target;
  }
  // Exact critically damped spring, in px and seconds.
  const rate=23, decay=Math.exp(-rate*dt), v=g.velocity-rate*delta;
  const offset=(-delta+v*dt)*decay;
  g.velocity=(g.velocity-rate*v*dt)*decay;
  const resting=Math.abs(offset)<.4 && Math.abs(g.velocity)<9;
  const speed=resting?0:clamp(Math.abs(g.velocity)/720);
  g.speed+=(Math.sqrt(speed)-g.speed)*(1-Math.exp(-dt*(speed>g.speed?14:11)));
  if(g.speed<.015 && resting)g.speed=0;
  g.phase=(g.phase+dt*(.85+1.6*g.speed)*Math.min(1,g.speed*6))%1;
  if(!resting || g.speed)schedule();
  return resting?target:Math.max(0,Math.min(route.end,target+offset));
}
// Sample the horizontal route around the current position. Keep the last
// heading on straight vertical stretches so small changes do not flip the cup.
function routeX(path, position) {
  let index=1;
  while(index<path.length-1 && path[index][0]<position) index++;
  const [startTime, startX]=path[index-1], [endTime, endX]=path[index];
  return mix(startX,endX,ease(fraction(position,startTime,endTime)));
}

function updateFacing(path, position, previous, now) {
  const g=gait;
  const dt=Math.min(.04,Math.max(.001,(now-g.turnTime)/1000));
  g.turnTime=now;

  if(previous<0 || Math.abs(position-previous)>.2){
    const horizontal=routeX(path,position+22)-routeX(path,position-22);
    if(Math.abs(horizontal)>2) g.routeSide=Math.sign(horizontal);
    if(previous>=0) g.travelDirection=Math.sign(position-previous);
    g.direction=g.routeSide*g.travelDirection;
  }
  if(position<.01){
    g.facing=g.direction=g.routeSide=g.travelDirection=1;
    return;
  }
  // Soften the pivot without letting the old pose linger through a corner.
  const turn=g.direction-g.facing;
  g.facing+=Math.sign(turn)*Math.min(Math.abs(turn),dt*16);
  if(g.facing!==g.direction) schedule();
}

function runPose(s,contact,push,arrive){
  if(s<.01){stand();return;}
  const {phase,speed,facing}=gait;
  const blend=ease(clamp(s/68));
  const pivot=1-Math.abs(facing);
  const power=speed*(1-ease(pivot));
  const beat=Math.sin(phase*2*Math.PI);
  const bob=blend*(power*(Math.sin((phase+.02)*4*Math.PI)*12-7)-pivot*18);
  const lean=blend*(mix(power*10-3+beat*power*2,13,ease(pivot)));
  stepLeg(0,(phase+.5)%1,power,blend,bob,pivot);
  stepLeg(1,phase,power,blend,bob,pivot);
  torso.style.transform=`translate(${-18*pivot}px,${bob}px) rotate(${lean}deg)`;
  // A short planted pivot, with a slight squash and a head lift.
  const facingScale=Math.sign(facing||1)*(.89+.11*ease(Math.abs(facing)));
  hop.style.transform=`scale(${facingScale},${1-.045*pivot})`;
  wave.style.transform=`rotate(${beat*power*22+34*Math.sin(contact*Math.PI)+26*Math.sin(push*Math.PI)+arrive*20}deg)`;
}
// Idle gestures have separate SVG pivots, so gaze, blink and breath can overlap.
const smile=find('.smile'), chest=find('.breath'), gaze=find('.gaze'), eyes=find('.eyes');
let settled=false, visible=false, idle=false, pointer=null;
let breathTimer, blinkTimer, touchTimer, lookFrame, eyeMatrix;
function breathe(inhale=true){
  if (!idle) return;
  const duration=inhale?1450:1950;
  chest.style.transitionDuration=duration+'ms';
  chest.style.transform=inhale?'translateY(-3px) scale(1.014,1.036)':'none';
  breathTimer=setTimeout(()=>breathe(!inhale),duration+(inhale?60:230));
}
function nextBlink(){
  blinkTimer=setTimeout(()=>{
    if(!idle)return;
    if(!eyes.getAnimations().length) play('.eyes',[
      {transform:'scale(1)',offset:0},
      {transform:'scale(1.09,.075)',offset:.38},
      {transform:'scale(1.09,.075)',offset:.48},
      {transform:'scale(1)',offset:1}
    ],176);
    nextBlink();
  },2450+Math.random()*2850);
}
function look(){
  lookFrame=0;
  if (!idle || !pointer) {smile.style.transform=gaze.style.transform='';return;}
  // Use the face's inverse transform to account for tilt, scale and turns.
  eyeMatrix ??= gaze.parentNode.getScreenCTM()?.inverse();
  if (!eyeMatrix) return;
  const local=new DOMPoint(pointer.x,pointer.y).matrixTransform(eyeMatrix);
  const x=local.x-305,y=local.y-147;
  const distance=Math.hypot(x,y,105);
  smile.style.transform=`translate(${x*6/distance}px,${y*3/distance}px)`;
  gaze.style.transform=`translate(${(x>0?10:16)*x/distance}px,${y*8/distance}px)`;
}
function requestLook(){
  if(idle && !lookFrame)lookFrame=requestAnimationFrame(look);
}
function releaseLook(){
  clearTimeout(touchTimer);
  pointer=null;
  requestLook();
}
function pointAt(e){
  if(!motion.matches || !e.isPrimary)return;
  clearTimeout(touchTimer);
  pointer={x:e.clientX,y:e.clientY};
  if(e.pointerType==='touch')touchTimer=setTimeout(releaseLook,1250);
  requestLook();
}
function syncIdle(){
  const active=motion.matches && visible && settled && !document.hidden;
  eyeMatrix=null;
  if (active===idle){requestLook();return;}
  idle=active;
  if(idle){
    breathe();
    nextBlink();
    requestLook();
  }else{
    clearTimeout(breathTimer);
    clearTimeout(blinkTimer);
    cancelAnimationFrame(lookFrame);
    lookFrame=0;
    chest.style.transitionDuration=motion.matches && visible && !document.hidden?'160ms':'0ms';
    chest.style.transform='';
    smile.style.transform=gaze.style.transform='';
    if(!motion.matches || !visible || document.hidden){
      for(const el of [eyes,gaze,chest])el.getAnimations().forEach(a=>a.cancel());
    }
  }
}
window.addEventListener('pointermove',pointAt,{passive:true});
window.addEventListener('pointerdown',pointAt,{passive:true});
window.addEventListener('pointercancel',releaseLook);
document.documentElement.addEventListener('pointerleave',e=>{
  if(e.pointerType!=='touch')releaseLook();
});
window.addEventListener('blur',releaseLook);
document.addEventListener('visibilitychange',syncIdle);
new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting;
  syncIdle();
}).observe(mascot);

function draw(now=performance.now()) {
  frame=0;
  if (!motion.matches || !route) return;
  const {path,phone,home,size,top,bottom,album,shop,step,end}=route;
  const target=Math.max(0,Math.min(end,scrollY));
  const s=tick(target,now);
  if (s>0 && s!==lastScroll && running.size) {
    for(const animation of running)if(animation.effect.target.closest('.mascot'))animation.cancel();
  }
  updateFacing(path,s,lastScroll,now);
  lastScroll=s;
  let k=1;
  while(k<path.length-1 && path[k][0]<s) k++;
  const a=path[k-1], b=path[k], t=fraction(s,a[0],b[0]);
  const x=mix(a[1],b[1],ease(t)), y=mix(a[2],b[2],t);
  const width=mix(a[3],b[3],ease(t));
  const contact=fraction(y,top,bottom);
  const push=fraction(y,album.top,album.bottom);
  const arrive=fraction(y,shop.top,step);
  mascot.classList.toggle('travelling',s>90);
  mascot.style.transform='translate3d('+(x-home.x)+'px,'+(y-home.y)+'px,0) scale('+width/home.w+')';
  runPose(s,contact,push,arrive);
  settled=!frame;
  syncIdle();
  // The moving hand pulls the paper edge. Finish early enough to read prices.
  const printed=fraction(y,top-size*.5,bottom-size);
  if (!printed && y<top-size*2) {
    fullyPrinted=false;
    receipt.getAnimations().forEach(a=>a.cancel());
  }
  clearTimeout(feedTimer);
  if (printed>0 && printed<1 && !fullyPrinted) {
    feedTimer=setTimeout(finishPrint,140);
  }
  if (printed===1) {fullyPrinted=true;receipt.style.clipPath="none";}
  if (!fullyPrinted) receipt.style.clipPath='inset(-18px -18px calc('+(100-printed*100)+'% - 18px) -18px)';
  const shift=1-ease(fraction(push,0,.62));
  photos[0].style.translate=(shift*(phone?12:-12))+'% '+shift*8+'%';
  photos[0].style.rotate=(-12*shift)+'deg';
  const stack=1-ease(fraction(push,.35,.94));
  photos[1].style.translate=stack*(phone?12:23)+'% '+stack*11+'%';
  photos[1].style.rotate=stack*16+'deg';
  sign.style.transform='rotate('+(arrive*26*Math.sin(arrive*3*Math.PI))+'deg)';
  steam.style.transform='translateY('+(-10*Math.sin(arrive*Math.PI))+'px)';
}
function schedule(){if(!frame && motion.matches)frame=requestAnimationFrame(draw)}
function setup(){
  mascot.disabled=!motion.matches;
  if(motion.matches){
    fullyPrinted=false;
    measure();
    if(scrollY<2)greet();
  } else {
    running.forEach(a=>a.cancel());
    settled=false;
    syncIdle();
    releaseLook();
    stand();
    mascot.classList.remove('travelling');
    for(const el of [mascot,front,rear,hop,wave,receipt,...photos,sign,steam])el.removeAttribute('style');
  }
}
window.addEventListener('scroll',schedule,{passive:true});
window.addEventListener('resize',measure);
const layoutObserver=new ResizeObserver(measure);
for(const el of [start,board,receipt,find('#about'),find('#visit')])layoutObserver.observe(el);
motion.addEventListener('change',setup);
document.fonts.ready.then(measure);
setup();
