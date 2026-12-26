const $=s=>document.querySelector(s), panel=$('#panel'),inside=$('.inside');
const phrases=[
["How’s it going?","Как дела?","Pretty good, thanks!","I’m going by bus.","How’s it going? — так по-дружески спрашивают о делах."],
["Long time no see!","Давно не виделись!","I know! How have you been?","It’s five o’clock.","Это приветствие после долгой разлуки. Можно спросить, как у человека дела."],
["What’s up?","Что нового?","Not much. You?","On the top shelf.","В разговоре с друзьями это способ узнать, что нового."],
["Catch you later!","Увидимся!","See you!","I can catch a ball.","Так прощаются с тем, с кем скоро снова увидятся."],
["Sounds good!","Звучит здорово!","Great, see you at six!","Turn the music down.","В ответ на предложение это значит, что собеседник согласен."],
["Fancy a coffee?","Хочешь кофе?","Sure, let’s go!","It’s a coffee cup.","Так можно пригласить знакомого выпить кофе."]
];
for(let r=0;r<2;r++)$('.tape').insertAdjacentHTML('beforeend','<div class="loop" '+(r?'aria-hidden="true"':'')+'>'+phrases.map(([text],i)=>'<button lang="en" data-talk="'+i+'" '+(r?'tabindex="-1"':'')+'>'+text+'</button><svg aria-hidden="true"><use href="#spark"/></svg>').join('')+'</div>');
const voice='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M3 12h5l7-6v20l-7-6H3Z"/><path d="M19 11q5 5 0 10m4-15q10 10 0 20" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round"/></svg>';
const row=(label,to)=>'<a class="row" href="#'+to+'">'+label+'</a>';
function set(content){
 const prop={call:'phone'}[panel.dataset.view];
 inside.innerHTML=content;
 if(prop)inside.querySelector('h2').insertAdjacentHTML('beforebegin','<img alt="" class="prop" src="assets/'+prop+'.webp">');
 inside.scrollTop=0;
 const active=document.activeElement;
 if(!panel.open)panel.showModal();
 else if(active===document.body||!panel.contains(active))$('.close').focus({preventScroll:true});
}
function talk(i){
 const [english,ru,yes,no,why]=phrases[i];
 set('<span class="tag">Лера на связи</span><h2 id="dialog-title">Как ответишь?</h2><button class="speech" lang="en" aria-label="Послушать '+english+'">'+english+voice+'</button><div class="feedback" aria-live="polite"></div><div class="options">'+(i%2?[yes,no]:[no,yes]).map(x=>'<button class="row" lang="en">'+x+'</button>').join('')+'</div>');
 $('.speech').onclick=()=>{
 const feedback=$('.feedback');feedback.textContent=ru;
 if(!window.speechSynthesis)return;
 speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(english);u.lang='en-GB';u.rate=.88;speechSynthesis.speak(u)
 };
 document.querySelectorAll('.options button').forEach(b=>b.onclick=()=>{
 const good=b.textContent===yes;
 $('.feedback').innerHTML='<h3>'+(good?'Именно!':'Попробуй ещё раз')+'</h3>'+why;
 if(good){$('.options').innerHTML='<div class="row" lang="en">'+yes+' ✓</div>'+row('Следующая реплика','call-'+((i+1)%phrases.length))+row('Пробный урок','trial')}
 else b.disabled=true;
 inside.scrollTop=inside.scrollHeight;
 });
}
function route(){
 const id=location.hash.slice(1);
 if(window.speechSynthesis?.speaking)window.speechSynthesis.cancel();
 const lesson=id.match(/^(cafe|plans)-([1-5])$/);
 panel.dataset.view=lesson?'slide':id.split('-')[0];
 if(lesson)return showLesson(lesson[1],Number(lesson[2]));
 $('.menu').setAttribute('aria-expanded',id==='menu');
 if(id==='call'||/^call-[0-5]$/.test(id))return talk(Number(id.split('-')[1]||0));
 if(id==='menu')return set('<h2 id="dialog-title">SpeakPop</h2>'+row('Обо мне','about')+row('Занятия','classes')+row('Примеры уроков','lessons')+row('Вопросы','faq')+row('Пробный урок','trial'));
 lastAnchor=id?'#'+id:'';
 panel.close()
}
function hide(){
 history.replaceState(null,'',location.pathname+location.search+(lastAnchor||''));
 panel.close();window.speechSynthesis?.cancel();$('.menu').setAttribute('aria-expanded','false')
}
let lastAnchor='';
$('.close').onclick=hide;panel.oncancel=e=>{e.preventDefault();hide()};panel.onclick=e=>{if(e.target===panel)hide()};
$('.menu').onclick=()=>location.hash='menu';
$('.tape').onclick=e=>{const b=e.target.closest('button');if(b)location.hash='call-'+b.dataset.talk};
window.addEventListener('hashchange',route);route();

$('.stop').onclick=e=>{
 const strip=$('.strip');
 const offset=strip.scrollLeft;
 if(offset){shiftRibbon(offset);strip.scrollLeft=0;}
 const paused=$('.ribbon').classList.toggle('paused');
 e.currentTarget.setAttribute('aria-label',paused?'Запустить ленту':'Остановить ленту');
};

requestAnimationFrame(()=>requestAnimationFrame(()=>document.body.classList.add('ready')));

// Keep both copies in phase when the keyboard moves to a phrase off screen.
function shiftRibbon(dx){
 const width=$('.loop').offsetWidth;
 for(const loop of document.querySelectorAll('.loop')){
  const motion=loop.getAnimations()[0];if(!motion)continue;
  const {delay,duration}=motion.effect.getTiming();
  const t=Math.max(0,motion.currentTime-delay)+dx*duration/width;
  motion.currentTime=delay+(t%duration+duration)%duration;
 }
}
$('.tape').addEventListener('focusin',e=>{
 const button=e.target.closest('button');
 if(!button?.matches(':focus-visible')||!$('.loop').getAnimations().length)return;
 const strip=$('.strip');strip.scrollLeft=0;
 const r=strip.getBoundingClientRect(),b=button.getBoundingClientRect();
 if(b.left<r.left||b.right>r.right)shiftRibbon(b.left-r.left);
});
