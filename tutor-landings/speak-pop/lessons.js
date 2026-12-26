const courses={
 cafe:{title:'Кофе с собой',steps:[
 ['Закажи напиток на английском','Как попросить кофе с собой?','To go, please!'],
 ['У стойки','Hi! What can I get you?\nCan I have a small latte, please?\nFor here or to go?\nTo go, please.','Покупатель берёт маленький латте с собой.'],
 ['Собери заказ','Can I have a small latte, please?\nЗамени размер на medium, а напиток на cappuccino.','Can I have a medium cappuccino, please?'],
 ['Твой заказ','Закажи средний капучино. Ответь на вопрос «For here or to go?». Ты остаёшься в кафе.','Can I have a medium cappuccino, please?\nFor here, please.'],
 ['Перед поездом','Закажи с собой маленький флэт уайт и черничный маффин.','Can I have a small flat white and a blueberry muffin to go, please?']
 ]},
 plans:{title:'Давай встретимся',steps:[
 ['Договорись о встрече по телефону','Как спросить, свободен ли друг сегодня вечером?','Are you free this evening?'],
 ['На связи','Can we meet at five?\nSorry, I’m busy at five. How about six instead?\nSix works for me!\nGreat! See you at six.','Они встретятся в шесть. Six works for me значит «Мне подходит в шесть».'],
 ['Пять не подходит','Предложи шесть вместо пяти. Используй instead.','Sorry, I’m busy at five. How about six instead?'],
 ['Ответь на звонок','Can we meet at four?\nТы занят до семи. Предложи новое время. Друг согласен. Как закончишь разговор?','Sorry, I’m busy at four. How about seven instead?\nGreat! See you at seven.'],
 ['Увидимся у кинотеатра','Предложи встретиться в 6:30. Друг свободен только в 7. Подтверди время и место встречи.','Can we meet at six thirty?\nSorry, how about seven instead?\nSeven works for me. See you at seven by the entrance!']
 ]}
};
function showLesson(id,n){
 const {title,steps}=courses[id], [name,text,answer]=steps[n-1];
 const readable=s=>s.replaceAll('\n','<br>');
 const roles=id==='plans'?['Mia','Leo']:['Barista','Customer'];
 const prompt=n===2?'<p>'+(id==='plans'?'Во сколько они встретятся?':'Что заказали и где будут пить?')+'</p>'+text.split('\n').map((line,i)=>'<p class="role" lang="en"><b>'+roles[i%2]+'</b>'+line+'</p>').join(''):'<p>'+readable(text)+'</p>';
 set('<div class="decktop"><a href="#lessons">Все уроки</a><span id="dialog-title">'+title+'</span><span aria-live="polite">'+n+' / 5</span></div>'+
 '<img class="slide" width="1600" height="900" src="lessons/'+id+'-'+n+'.webp" alt="'+name+'">'+
 '<div class="decknav"><button data-prev '+(n===1?'disabled':'')+'>Назад</button><button data-read aria-expanded="false">Разбор</button><button data-next>'+(n===5?'К урокам':'Дальше')+'</button></div>'+
 '<section class="transcript" hidden><h3>'+name+'</h3>'+prompt+'<details><summary>Посмотреть ответ</summary><p>'+readable(answer)+'</p></details></section>');
 if(matchMedia('(max-width: 500px) and (orientation: portrait)').matches){
 $('.transcript').hidden=false;
 $('[data-read]').setAttribute('aria-expanded','true');
 }
 const details=$('.transcript details');
 details.addEventListener('toggle',()=>{
 details.querySelector('summary').textContent=details.open?'Скрыть ответ':'Посмотреть ответ';
 inside.scrollTop=inside.scrollHeight;
 });
 const step=dir=>{if(n+dir>0)location.replace('#'+(n+dir>5?'lessons':id+'-'+(n+dir)))};
 $('[data-prev]').onclick=()=>step(-1);$('[data-next]').onclick=()=>step(1);
 $('[data-read]').onclick=e=>{
 const area=$('.transcript');area.hidden=!area.hidden;e.currentTarget.setAttribute('aria-expanded',!area.hidden);
 if(!area.hidden)inside.scrollTop=inside.scrollHeight;
 else inside.scrollTop=0;
 };
}
document.addEventListener('keydown',e=>{
 if(!panel.open||panel.dataset.view!=='slide'||e.metaKey||e.altKey||e.ctrlKey)return;
 if(e.key==='ArrowRight')$('[data-next]').click();
 if(e.key==='ArrowLeft')$('[data-prev]').click()
});
