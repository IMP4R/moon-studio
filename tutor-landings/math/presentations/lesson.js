const {W, H, fmt, drawScene, measureScene} = window.lessonDrawing;
const deck = document.querySelector('#deck');
const steps = document.querySelector('#steps');
const back = document.querySelector('#backward');
const forward = document.querySelector('#forward');
const id = new URLSearchParams(location.search).get('lesson');
const lesson = Object.hasOwn(series,id) ? series[id] : undefined;
const values = new Map();
const attempts = new Map();
const reveals = new Set();
const still = matchMedia('(prefers-reduced-motion: reduce)');
let labFrame = 0;
let number = 0;

function element(tag, text = '', className = '') {
  const node = document.createElement(tag);
  node.textContent = text;
  if(className)node.className = className;
  return node;
}

function drawing(scene,type,position,caption,correct=false) {
  const canvas = element('canvas');
  canvas.setAttribute('role','img');
  canvas.setAttribute('aria-label',caption);
  drawScene(canvas,scene,type,position,correct);
  document.fonts.ready.then(()=>{
    if(canvas.isConnected && type!=='lab')drawScene(canvas,scene,type,position,correct);
  });
  return canvas;
}

function showCatalog() {
  document.body.dataset.theme='catalog';
  document.querySelector('#origin').hidden=true;
  document.querySelector('#catalog').hidden=true;
  const header = element('div','','catalog-title');
  header.append(element('h1','Математика в действии'),element('p','Четыре урока с чертежами, которыми можно управлять.'));
  const groups = element('div','','collections');
  for(const [name,collection] of Object.entries(collections)){
    const section = element('section','','collection '+name);
    section.append(element('h2',collection.title));
    for(const [key,item] of Object.entries(series).filter(([,item])=>item.collection===name&&!item.template)){
      const link = element('a','','catalog-entry');
      link.href='?lesson='+key+'#1';
      const canvas = drawing(item.scene,'cover',item.slides[0].pose??({normal:-2,tangent:1,cut:0,fill:0}[item.scene]),'');
      canvas.setAttribute('aria-hidden','true');
      canvas.removeAttribute('role');
      const caption = element('div','','catalog-caption');
      caption.append(element('h3',item.title),element('p',item.description));
      link.append(canvas,caption);
      section.append(link);
    }
    const template = element('a','Шаблон урока','template-link');
    template.href='?lesson='+(name==='paper'?'template-brilliant':'template-bunsen')+'#1';
    const site = element('a','На сайт репетитора','template-link');
    site.href=collection.back;
    const nav = element('div','','collection-links');
    nav.append(site,template);
    section.append(nav);
    groups.append(section);
  }
  deck.append(header,groups);
}

function bindStageInput(canvas, panel, scene, control) {
  const label = element('label',control.label);
  label.htmlFor='position';
  const display = element('output');
  display.htmlFor='position';
  const dial = element('input');
  dial.id='position';
  dial.type='range';
  for(const attr of ['min','max','step'])dial[attr]=control[attr];
  dial.value=values.get(number)??control.start;
  const readings = element('dl','','readings');
  const header = element('div','','control-head');
  header.append(label,display);
  panel.append(header,dial,readings);
  function paint(canvasValue) {
    const value = Number(dial.value);
    values.set(number,value);
    display.value=fmt(value)+(scene==='cut'||scene==='fill'?'%':scene==='shear'?' кл.':'');
    const metrics = measureScene(scene,value);
    readings.replaceChildren(...metrics.map(([label,value])=>{
      const group = element('div');
      group.append(element('dt',label),element('dd',value));
      return group;
    }));
    canvas.setAttribute('aria-label',(scene==='shear'?'Тяни ручку верхнего края за зелёную метку. ':'')+metrics.map(([key,value])=>key+' '+value).join('. ')+'.');
    drawScene(canvas,scene,'lab',canvasValue??value);
  }
  const action={normal:'Провести нить',tangent:'Сблизить точки',cut:'Перенести уголок',fill:'Вставить квадрат',shear:'Наклонить лист'}[scene];
  const demo = element('button',action,'motion-control');
  demo.type='button';
  const end = control.end??{normal:1,tangent:.1,cut:100,fill:100}[scene];
  const stop = () => {
    cancelAnimationFrame(labFrame);
    labFrame=0;
    demo.textContent=action;
  };
  demo.onclick=()=>{
    if(labFrame){stop();return;}
    if(still.matches){dial.value=end;paint();return;}
    const duration=1100;
    const began=performance.now();
    const tick=now=>{
      if(!canvas.isConnected){stop();return;}
      const t=Math.min(1,(now-began)/duration);
      const value=control.start+(end-control.start)*(1-Math.pow(1-t,2));
      // Animate the drawing continuously and quantize only the accessible slider/readings.
      dial.value=String(value);
      paint(value);
      if(t<1)labFrame=requestAnimationFrame(tick);
      else stop();
    };
    demo.textContent='Пауза';
    labFrame=requestAnimationFrame(tick);
  };
  panel.append(demo);
  dial.addEventListener('input',()=>{stop();paint();});
  document.fonts.ready.then(()=>{if(canvas.isConnected)paint()});
  canvas.classList.add('draggable');
  let gesture;
  const seek = event=>{
    const rect=canvas.getBoundingClientRect();
    const width=Math.min(rect.width,rect.height*W/H);
    const left=rect.left+(rect.width-width)/2;
    const x=(event.clientX-left)/width*W;
    const requested = scene==='shear' ? gesture.value+(event.clientX-gesture.x)/width*W/68
      : scene==='normal' ? (x-410)/73
      : scene==='tangent' ? (x-392)/242
      : gesture.value+(event.clientX-gesture.x)*(scene==='fill'?-1:1)*180/width;
    const tick=Math.round((requested-control.min)/control.step);
    dial.value=String(Math.max(control.min,Math.min(control.max,control.min+tick*control.step)));
    paint();
  };
  canvas.addEventListener('pointerdown',event=>{
    if(event.button!==0)return;
    stop();
    gesture={x:event.clientX,value:Number(dial.value),id:event.pointerId};
    canvas.setPointerCapture(event.pointerId);
    if(scene==='normal'||scene==='tangent')seek(event);
  });
  canvas.addEventListener('pointermove',event=>{if(gesture?.id===event.pointerId)seek(event)});
  for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,()=>{gesture=null});
  paint();
}

function readStep(index) {
  const slide=lesson.slides[index];
  return slide.step??{cover:'Вопрос',lab:'Опыт',rule:'Разбор',check:'Проверка',transfer:'Самостоятельно'}[slide.type];
}

function setSlide(index) {
  if(index<0||index>=lesson.slides.length)return;
  location.hash=String(index+1);
}

function render(focus=false, selected) {
  cancelAnimationFrame(labFrame);
  labFrame=0;
  const index=Number(location.hash.slice(1))-1;
  number=Number.isInteger(index)&&index>=0&&index<lesson.slides.length ? index : 0;
  const slide=lesson.slides[number];
  document.body.dataset.view=slide.type;
  const attempt=attempts.get(number);
  const correct=slide.choices && attempt===slide.answer;
  const revealed=reveals.has(number);
  const article=element('article','','folio '+slide.type);
  article.toggleAttribute('data-template',Boolean(lesson.template));
  if(selected!==undefined) article.classList.add('response-update');
  if(correct)article.classList.add('solved');
  const words=element('div','','copy');
  article.dataset.subject=lesson.scene;
  if(slide.layout)article.dataset.layout=slide.layout;
  const title=element('h1');
  title.tabIndex=-1;
  title.id='title';
  slide.title.split('|').forEach(part=>title.append(element('span',part.trim())));
  article.setAttribute('aria-labelledby',title.id);
  words.append(element('p',number===0?lesson.area:readStep(number),'context'),title,element('p',slide.copy,'explanation'));
  const fig=element('div','','scene');
  if (slide.type!=='lab') {
    article.classList.add('has-plate');
    const plate=lessonPlates.render(lesson.scene,slide.visual??slide.type,(correct||revealed)&&!lesson.template);
    fig.append(plate);
    const replay=element('button','Повторить движение','motion-control replay');
    replay.type='button';
    replay.onclick=()=>{
      plate.classList.remove('play');
      void plate.offsetWidth;
      plate.classList.add('play');
    };
    fig.append(replay);
    if(!still.matches)plate.classList.add('play');
    article.append(words,fig);
  } else {
    const experiment=slide.experiment??lesson.scene;
    const stage=drawing(experiment,slide.type,slide.pose??slide.control?.start??0,slide.copy,correct);
    fig.append(stage);
    article.append(words,fig);
    if(slide.control){
      const panel=element('div','','controls');
      bindStageInput(stage,panel,experiment,slide.control);
      article.append(panel);
    }
  }
  if(slide.formula){
    const formula = element('p',slide.formula,'formula-plaque');
    article.append(formula);
  }
  if(slide.choices) {
    const work=element('section','','work');
    const choices=element('fieldset','','choices');
    choices.append(element('legend','Выбери ответ','visually-hidden'));
    slide.choices.forEach((value,i)=>{
      const b=element('button',value,'choice');
      b.type='button';
      b.dataset.answer=i;
      const isSelected=attempt===i;
      b.setAttribute('aria-pressed',String(isSelected));
      if(isSelected)b.dataset.state=correct?'correct':'retry';
      b.addEventListener('click',()=>{
        attempts.set(number,i);
        render(false,i);
      });
      choices.append(b);
    });
    work.append(choices);
    if(attempt!==undefined){
      const response=element('p',correct?slide.why:slide.hint,'response');
      response.setAttribute('role','status');
      response.prepend(element('strong',correct?'Верно. ':'Подсказка. '));
      work.append(response);
    }
    article.append(work);
    if(slide.visual==='routes'){
      for(const button of choices.querySelectorAll('button')){
        const selectRoute=()=>{fig.dataset.route=button.dataset.answer;};
        const resetRoute=()=>{
          if(attempt===undefined)delete fig.dataset.route;
          else fig.dataset.route=String(attempt);
        };
        button.addEventListener('pointerenter',selectRoute);
        button.addEventListener('pointerleave',resetRoute);
        button.addEventListener('focus',selectRoute);
        button.addEventListener('blur',resetRoute);
      }
      if(attempt!==undefined)fig.dataset.route=String(attempt);
    }
  }
  if(slide.reveal){
    const work=element('section','','work');
    const reveal=element('button',revealed?'Скрыть объяснение':slide.reveal,'choice reveal');
    reveal.type='button';
    reveal.setAttribute('aria-expanded',String(revealed));
    reveal.onclick=()=>{
      if(revealed)reveals.delete(number);
      else reveals.add(number);
      render();
      deck.querySelector('.reveal').focus({preventScroll:true});
    };
    work.append(reveal);
    if(revealed){
      const response=element('p',slide.why,'response');
      response.setAttribute('role','status');
      work.append(response);
    }
    article.append(work);
  }
  deck.replaceChildren(article);
  steps.replaceChildren(...lesson.slides.map((_,i)=>{
    const li=element('li');
    const link=element('a',String(i+1));
    link.href='#'+(i+1);
    link.setAttribute('aria-label',readStep(i)+', слайд '+(i+1));
    if(i===number)link.setAttribute('aria-current','step');
    li.append(link);
    return li;
  }));
  back.disabled=number===0;
  forward.textContent=number===lesson.slides.length-1?'Все уроки':'Дальше';
  if(selected!==undefined){
    const answer=article.querySelector('[data-answer="'+selected+'"]');
    answer.focus();
  } else if(focus){
    title.focus({preventScroll:true});
    window.scrollTo({top:0,behavior:'instant'});
  }
}

if(lesson){
  const collection=collections[lesson.collection];
  document.title=lesson.title+' · '+collection.brand;
  document.body.dataset.theme=lesson.collection;
  document.querySelector('#origin').href=collection.back;
  document.querySelector('#name').textContent=collection.brand;
  document.querySelector('.step-nav').hidden=false;
  back.onclick=()=>setSlide(number-1);
  forward.onclick=()=>{
    if(number===lesson.slides.length-1)location.href='index.html';
    else setSlide(number+1);
  };
  document.addEventListener('keydown',event=>{
    if(event.altKey||event.metaKey||event.ctrlKey||event.shiftKey||event.target.matches('input,textarea,select,[contenteditable=true]'))return;
    if(event.key==='ArrowRight')setSlide(number+1);
    if(event.key==='ArrowLeft')setSlide(number-1);
  });
  window.addEventListener('hashchange',()=>render(true));
  render();
} else showCatalog();
