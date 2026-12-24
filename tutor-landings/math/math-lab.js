/* Guided, keyboard-operable lesson sampler. Source diagrams use site-native SVG. */
(() => {
  const num=new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2});
  const fmt=n=>num.format(n).replace('-', '−');
  const X=x=>252+35*x, Y=y=>235-35*y;
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  for (const lab of document.querySelectorAll('[data-math-lab]')) {
    const q=n=>lab.querySelector('[data-ml-'+n+']');
    const set=(n,a,v)=>q(n).setAttribute(a,v);
    const show=(n,yes)=>{q(n).hidden=!yes;};
    const radios=[...lab.querySelectorAll('.ml-modes input')];
    const roadmap=[...lab.querySelectorAll('.ml-roadmap li')];
    let answer=[],activeSlot=0,solved=false;
    let mode=radios.find(r=>r.checked)?.value||'parabola', stage=0,h=-2,done=false, rotationAnim=null, drag=null;
    const say=(message,tone='')=>{q('feedback').dataset.tone=tone;q('feedback').textContent=message;};
    const curve=h=>{
      const y=x=>Y(.12*(x-h)**2-2), left=y(-216/35), right=y(216/35);
      return `M36 ${left}Q252 ${2*y(0)-(left+right)/2} 468 ${right}`;
    };
    set('par-before','d',curve(-2));
    function paintPar(){
      const x=X(h), y=Y(-2);
      set('curve','d',curve(h));set('vertex-guide','d',`M${x} 235V${y+31.5}`);
      set('par-before','visibility',h===-2?'hidden':'visible');
      set('vertex-dot','cx',x);set('vertex-dot','cy',y);
      set('vertex-handle','transform',`translate(${x} ${y+31.5})`);
      set('vertex-handle','aria-valuenow',h);set('vertex-handle','aria-valuetext',fmt(h));
      set('vertex-label','x',x+(h===0?13:0));set('vertex-label','y',226);q('vertex-label').textContent=fmt(h);
    }
    function paintRotation(animate=false){
      if(rotationAnim) cancelAnimationFrame(rotationAnim);
      for(const n of ['ghost','result-labels'])set(n,'visibility',done?'visible':'hidden');
      set('base-labels','opacity',done ? .55 : 1);
      const angle=deg=>set('triangle','transform',`rotate(${deg} 252 228)`);
      if(done&&animate&&!motion.matches){
        const t0=performance.now();
        const tick=t=>{const p=Math.min(1,(t-t0)/420);angle(90*(1-(1-p)**3));if(p<1)rotationAnim=requestAnimationFrame(tick);};
        rotationAnim=requestAnimationFrame(tick);
      }else angle(done?90:0);
      set('rotation-point','cx',stage===0?(done?287:252):182);
      set('rotation-point','cy',stage===0?(done?228:193):193);
      q('rotate-desc').textContent=!done?'Точка C на одну клетку выше нуля.':stage===0?'Точка C′ на одну клетку правее нуля. Пунктир показывает начало.':'Пунктир — исходный треугольник. Искомая точка B′ находится на синей фигуре. Одна клетка — одна единица.';
    }
    const items={
      parabola:{task:'Если теперь сдвинуть вершину на 2 клетки влево, где она окажется по оси x?',instructions:'Начни с x = 1. Выбери число, прежде чем двигать график.',values:[['−1',true],['1',false],['3',false]],hint:'На оси x движение влево уменьшает координату. От 1 отсчитай две клетки влево.',wrong:{'1':'Это начальная координата. Отсчитай ещё две клетки влево.','3':'Это две клетки вправо. Влево координата уменьшается.'},right:'Да, x = −1: из 1 вычитаем 2. Высота вершины не меняется.',rule:'Сдвиг влево: x → x − 2'},
      rotation:{task:'Какие координаты у точки B′?',instructions:'Найди B′ на синей фигуре или вычисли её координаты: до поворота у B было (−1; −2).',values:[['(−1; −2)',false],['(−2; 1)',true],['(2; −1)',false]],hint:'От нуля до B′ нужно идти влево и вверх. Если считаешь без рисунка: после поворота поменяй координаты местами и смени знак второй.',wrong:{'(−1; −2)':'Это координаты B до поворота. Теперь ищем B′ на синем треугольнике.','(2; −1)':'Это вправо и вниз. B′ находится слева и выше нуля.'},right:'Верно: B′ на 2 клетки левее нуля и на 1 выше. Поэтому (−2; 1).',rule:'Поворот по часовой на 90°: (x; y) → (y; −x)'}
    };
    function lesson(){
      const par=mode==='parabola';
      for(const p of lab.querySelectorAll('[data-ml-pane]'))p.hidden=p.dataset.mlPane!==mode;
      roadmap.forEach((li,i)=>i===stage?li.setAttribute('aria-current','step'):li.removeAttribute('aria-current'));
      q('task').textContent=stage===1?items[mode].task:par?'Сдвинь параболу на 3 клетки вправо':'Поверни треугольник на четверть оборота';
      q('instruction').textContent=stage===1?items[mode].instructions:par?'Вершина — самая нижняя точка. Она на отметке −2. Один шаг — одно деление.':'Поверни вокруг нуля по часовой стрелке. Следи за выделенной точкой C.';
      show('slide-controls',stage===0&&par);show('turn',stage===0&&!par&&!done);
      show('answers',stage===1);show('check',stage===1);show('hint',stage===1);show('next',false);show('formula',false);
      q('vertex-handle').setAttribute('tabindex',stage===0?'0':'-1');q('vertex-handle').classList.toggle('is-locked',stage===1);
      say(stage===1?'':par?'Можно нажимать кнопки или тянуть синюю ручку.':'C сейчас на одну клетку выше нуля.');
      if(stage===1)buildChoices();
      paintPar();paintRotation();
    }
    function buildChoices(){
      answer=Array(mode==='parabola'?1:2).fill(null);activeSlot=0;solved=false;
      const rotation=mode==='rotation';
      const text=(value)=>{const span=document.createElement('span');span.textContent=value;span.setAttribute('aria-hidden','true');return span;};
      const makeSlot=(_,i)=>{
        const slot=document.createElement('button');slot.type='button';slot.className='ml-slot';
        slot.addEventListener('click',()=>{activeSlot=i;paintSlots();});
        return slot;
      };
      const slots=answer.map(makeSlot);
      q('slots').replaceChildren(...(rotation?[text('B′ ('),slots[0],text(';'),slots[1],text(')')]:[text('x ='),slots[0]]));
      q('choices').replaceChildren(...(rotation?[-2,-1,1,2]:[-1,1,3]).map(value=>{
        const key=document.createElement('button');key.type='button';key.className='ml-button ml-key';key.textContent=fmt(value);
        key.addEventListener('click',()=>{
          if(solved)return;
          answer[activeSlot]=value;
          const empty=answer.indexOf(null);if(empty!==-1)activeSlot=empty;
          paintSlots();say('');
        });
        return key;
      }));
      paintSlots();
    }
    function paintSlots(){
      [...q('slots').querySelectorAll('button')].forEach((el,i)=>{
        const axis=i===0?'x':'y', value=answer[i];
        el.textContent=value===null?axis:fmt(value);
        el.dataset.filled=String(value!==null);
        el.setAttribute('aria-label',axis+(value===null?', не заполнено':': '+fmt(value)));
        el.setAttribute('aria-pressed',String(i===activeSlot&&!solved));
        el.disabled=solved;
      });
      q('check').disabled=answer.includes(null);
    }
    q('check').addEventListener('click',()=>{
      if(solved||answer.includes(null))return;
      const item=items[mode];
      const correct=mode==='parabola'?answer[0]===-1:answer[0]===-2&&answer[1]===1;
      if(!correct){
        const key=mode==='rotation'?'('+answer.map(fmt).join('; ')+')':fmt(answer[0]);
        say(item.wrong[key]||'Проверь по отдельности: x показывает шаги влево или вправо, y — вниз или вверх.','retry');
        return;
      }
      solved=true;paintSlots();say(item.right,'success');q('formula').value=item.rule;show('formula',true);
      show('hint',false);show('check',false);q('feedback').setAttribute('tabindex','-1');q('feedback').focus({preventScroll:true});
      for(const key of q('choices').children)key.disabled=true;
      if(mode==='parabola'){h=-1;paintPar();}
    });
    function move(next){
      if(stage!==0||mode!=='parabola')return;
      h=Math.max(-4,Math.min(4,Math.round(next)));paintPar();
      const d=h+2;
      if(h===1){say('Было x = −2, стало x = 1: прибавили 3. Форма и высота не изменились.','success');show('next',true);}
      else{say(d>0?`Вправо на ${d} из 3. Сейчас x = ${fmt(h)}.`:d===0?'Вершина снова на x = −2. Сдвинь её вправо.':`Сейчас x = ${fmt(h)}. Попробуй сдвинуть вправо.`);show('next',false);}
    }
    for(const button of lab.querySelectorAll('[data-ml-nudge]'))button.addEventListener('click',()=>move(h+Number(button.dataset.mlNudge)));
    const handle=q('vertex-handle'),svg=q('svg');
    function localX(e){const m=svg.getScreenCTM();if(!m)return null;const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(m.inverse()).x;}
    handle.addEventListener('pointerdown',e=>{if(stage||e.button!==0||drag)return;const x=localX(e);if(x===null)return;e.preventDefault();handle.focus({preventScroll:true});handle.setPointerCapture(e.pointerId);drag={id:e.pointerId,offset:x-X(h)};});
    handle.addEventListener('pointermove',e=>{if(drag?.id!==e.pointerId)return;const x=localX(e);if(x!==null)move((x-drag.offset-252)/35);});
    for(const name of ['pointerup','pointercancel','lostpointercapture'])handle.addEventListener(name,e=>{if(drag?.id===e.pointerId)drag=null;});
    handle.addEventListener('keydown',e=>{const next={ArrowLeft:h-1,ArrowRight:h+1,Home:-4,End:4}[e.key];if(next===undefined)return;e.preventDefault();move(next);});
    q('turn').addEventListener('click',()=>{
      done=true;paintRotation(true);show('next',true);
      say('C′ теперь справа от нуля: (0; 1) стало (1; 0).','success');
      q('next').focus({preventScroll:true});show('turn',false);
    });
    q('next').addEventListener('click',()=>{stage=1;lesson();q('task').focus();});
    q('hint').addEventListener('click',()=>say(items[mode].hint));
    const reset=()=>{stage=0;h=-2;done=false;drag=null;lesson();};
    q('reset').addEventListener('click',reset);
    radios.forEach(r=>r.addEventListener('change',()=>{if(r.checked){mode=r.value;reset();}}));
    const canvas=lab.querySelector('.ml-matrix'),ctx=canvas?.getContext('2d');
    if(ctx){
      const glyphs=Array.from('0123456789π√²³∠°×÷−+=±<>∞∑·');
      const draw=()=>{const {width:w,height:h}=canvas.getBoundingClientRect();const dpr=Math.min(window.devicePixelRatio||1,2);canvas.width=w*dpr;canvas.height=h*dpr;ctx.scale(dpr,dpr);ctx.font='11px ui-monospace';for(let y=0;y<4;y++)for(let x=0;x<Math.floor(w/17);x++){ctx.fillStyle=`rgba(169,158,255,${Math.max(.06,.32-(x*9+y*14)%17/80)})`;ctx.fillText(glyphs[(x*7+y*11)%glyphs.length],x*17+2,y*16+12);}};
      if('ResizeObserver'in window)new ResizeObserver(draw).observe(canvas);draw();
    }
    reset();lab.setAttribute('data-ready','');
  }
})();
