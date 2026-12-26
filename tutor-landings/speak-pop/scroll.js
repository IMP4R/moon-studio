const reduce=matchMedia('(prefers-reduced-motion:reduce)');
const fx=(el,frames,options)=>{if(!reduce.matches) el.animate(frames,options)};
$('.speaker').innerHTML=voice;
const line=$('.line'),practice=$('.practice'),steps=[...document.querySelectorAll('[data-beat]')];
const closeDialogBeforeJump=e=>{
 const a=e.target.closest('a[href^="#"]');
 if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey)return;
 const target=document.getElementById(a.hash.slice(1));
 if(!target||!target.matches('.chapter,.page'))return;
 if(panel.open){panel.close();window.speechSynthesis?.cancel()}
};
document.addEventListener('click',closeDialogBeforeJump,true);
const dial=()=>fx($('.ring'),[{rotate:'0deg'},{rotate:'-5deg'},{rotate:'4deg'},{rotate:'-3deg'},{rotate:'1deg'},{rotate:'0deg'}],{duration:420});
function showBeat(index){
 if(index===Number(line.dataset.current))return;
 line.dataset.current=index;
 dial();
 fx($('.buzz'),[{scale:.55,opacity:0},{scale:1.18,opacity:1},{scale:1}],{duration:425});
}
const scenes=[$('.portrait'),practice,$('.mouth')];
let raf=0;
function paint(){
 raf=0;
 const h=innerHeight;
 for(const block of scenes){
  let r=block.getBoundingClientRect();
  if(r.top>h||r.bottom<0)continue;
  if(!reduce.matches)block.style.setProperty('--offset',((r.top+r.height/2-h*.5)/h).toFixed(3));
  if(block!==practice)continue;
  const progress=Math.max(0,Math.min(1,(h*.56-r.top-.13*r.height)/(.68*r.height)));
  block.style.setProperty('--wire',reduce.matches?'0':(1-progress).toFixed(3));
  let index=0;
  steps.forEach((s,i)=>{if(s.getBoundingClientRect().top<=h*.53)index=i});
  steps.forEach((s,i)=>s.classList.toggle('article-on',i===index));
  showBeat((innerWidth<=760||reduce.matches)?0:index);
 }
}
function queuePaint(){if(!raf)raf=requestAnimationFrame(paint)}
addEventListener('scroll',queuePaint,{passive:true});
addEventListener('resize',queuePaint);
reduce.addEventListener('change',queuePaint);
paint();
if('IntersectionObserver' in window){
 const enter=new IntersectionObserver(events=>events.forEach(e=>{
  if(!e.isIntersecting)return;
  e.target.classList.remove('awaiting');
  if(e.target===line)dial();
  enter.unobserve(e.target);
 }),{threshold:.04});
 document.querySelectorAll('[data-enter]').forEach(el=>{
  if(el.getBoundingClientRect().top>=innerHeight)el.classList.add('awaiting');
  enter.observe(el);
 });
 enter.observe(line);
 const tape=new IntersectionObserver(entries=>{
   $('.ribbon').classList.toggle('offstage',!entries[0].isIntersecting)
 });
 tape.observe($('.ribbon'));
}
document.addEventListener('focusin',e=>e.target.closest('.awaiting')?.classList.remove('awaiting'));
document.querySelectorAll('.questions details').forEach(item=>{
 item.addEventListener('toggle',()=>{
  if(!item.open)return;
  fx(item.querySelector('p'),[{opacity:0,translate:'0 -8px'},{opacity:1,translate:'0 0'}],{duration:220});
  fx($('.mouth img'),[{rotate:'0deg'},{rotate:'-8deg'},{rotate:'0deg'}],{duration:320});
  document.querySelectorAll('.mouth span').forEach((el,i)=>fx(el,[{scale:1},{scale:1.3},{scale:1}],{duration:315,delay:i*65}));
 });
});
const plans=[
 ['Закажем кофе','Закажем напиток, выберем размер и попросим кофе с собой.','Открыть урок о кофе','cafe-1','snack'],
 ['Первый созвон','Представимся новому коллеге, расскажем о работе и спросим о его проекте.','Начать с приветствия','call','ring'],
 ['Идём в кино','Созвонимся с другом, сверим планы и договоримся, где встретиться.','Открыть урок о встрече','plans-1','tickets']
];
const sticker=$('.prop-shot'),ticket=$('.ticket');
document.querySelectorAll('[data-goal]').forEach(btn=>btn.onclick=()=>{
 if(btn.getAttribute('aria-pressed')==='true')return;
 document.querySelectorAll('[data-goal]').forEach(b=>b.setAttribute('aria-pressed',String(btn===b)));
 const [name,copy,action,target,img]=plans[btn.dataset.goal];
 $('.ticket h3').textContent=name;
 $('#scenario').textContent=copy;
 $('.ticket a').textContent=action;
 $('.ticket a').href='#'+target;
 sticker.src='assets/'+img+'.webp';
 fx(ticket,[{translate:'0 -14px',rotate:'-3deg',opacity:.74},{translate:'0 4px',rotate:'1deg'},{translate:'0 0',rotate:'0deg',opacity:1}],{duration:360,easing:'ease-out'});
 fx(sticker,[{scale:.45,rotate:'30deg',opacity:0},{scale:1.13,rotate:'-7deg',opacity:1},{scale:1,rotate:'0deg'}],{duration:390,easing:'ease-out'});
});

// Keep native <details> semantics and make the surrounding text move with the answer.
document.querySelectorAll('.questions details').forEach(item=>{
 const summary=item.querySelector('summary');
 let current;
 summary.addEventListener('click',event=>{
  if(reduce.matches)return;
  event.preventDefault();
  const start=item.getBoundingClientRect().height;
  const opening=item.dataset.next?item.dataset.next!=='open':!item.open;
  current?.cancel();
  item.dataset.next=opening?'open':'shut';
  item.open=true;
  const end=opening?item.getBoundingClientRect().height:summary.offsetHeight+item.offsetHeight-item.clientHeight;
  current=item.animate([{height:start+'px'},{height:end+'px'}],{duration:280,easing:'cubic-bezier(.27,.75,.32,1)'});
  current.onfinish=()=>{item.open=opening;delete item.dataset.next;current=null};
 });
});
