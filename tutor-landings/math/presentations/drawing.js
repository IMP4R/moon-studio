(() => {
/* Each renderer uses a fixed coordinate system, independent of the displayed canvas size. */
const W = 900;
const H = 650;
const smallLabels = matchMedia('(max-width:500px)');
const fmt = number => String(Math.round(number * 100) / 100).replace('.', ',').replace('-', '−');

function pen(ctx) {
  function stroke(points, color, width = 2, dash = []) {
    ctx.beginPath();
    points.forEach(([x,y],i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.setLineDash(dash);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  function text(value,x,y,color='#e7e6eb',size=23,align='left',family='Inter') {
    ctx.fillStyle = color;
    const fontSize = smallLabels.matches ? Math.max(size,33) : size;
    ctx.font = '550 '+fontSize+'px '+family+',sans-serif';
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(value,x,y);
  }
  function segment(x1,y1,x2,y2,caption,color,side=1) {
    stroke([[x1,y1],[x2,y2]],color,2);
    const length = Math.hypot(x2-x1,y2-y1);
    if(length<1)return;
    const dx = (y1-y2)/length;
    const dy = (x2-x1)/length;
    [[x1,y1],[x2,y2]].forEach(([x,y])=>stroke([[x-8*dx,y-8*dy],[x+8*dx,y+8*dy]],color,2));
    text(caption,(x1+x2)/2+26*dx*side,(y1+y2)/2+26*dy*side,color,24,'center','Georgia');
  }
  return {stroke,text,segment};
}

function metalBackdrop(ctx, centerX, centerY, grid) {
  const bg = ctx.createRadialGradient(centerX,centerY,25,centerX,centerY,630);
  bg.addColorStop(0,'#262530');
  bg.addColorStop(.54,'#15141a');
  bg.addColorStop(1,'#0c0c0e');
  ctx.fillStyle = bg;
  ctx.fillRect(0,0,W,H);
  ctx.strokeStyle = '#b7c8e319';
  ctx.lineWidth = 1;
  const [gx,gy,dx,dy]=grid;
  for(let x=gx%dx;x<W;x+=dx){
    ctx.beginPath();ctx.moveTo(x,24);ctx.lineTo(x,H-24);ctx.stroke();
  }
  for(let y=gy%dy;y<H;y+=dy){
    ctx.beginPath();ctx.moveTo(24,y);ctx.lineTo(W-24,y);ctx.stroke();
  }
}

function hub(ctx,x,y,radius,bright) {
  const edge = ctx.createLinearGradient(x-radius,y-radius,x+radius,y+radius);
  edge.addColorStop(0,bright?'#e1e9fa':'#5d6e89');
  edge.addColorStop(.45,bright?'#6992e1':'#303e56');
  edge.addColorStop(1,'#101623');
  ctx.save();
  ctx.shadowColor='#080a10';
  ctx.shadowBlur=18;
  ctx.shadowOffsetY=6;
  ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.fillStyle=edge;ctx.fill();
  ctx.restore();
  ctx.beginPath();ctx.arc(x,y,radius*.37,0,Math.PI*2);ctx.fillStyle=bright?'#c4daff':'#8caee9';ctx.fill();
}

function drawNormal(ctx, type, q, solved) {
  const {stroke,text,segment} = pen(ctx);
  const transfer = type==='transfer';
  const foot = transfer ? -1 : 1;
  const height = transfer ? 4 : 3;
  const axis = 466;
  const unit = 73;
  const at = x => 410+x*unit;
  const p = [at(foot),axis-height*unit];
  const target = [at(q),axis];
  metalBackdrop(ctx,p[0],344,[at(0),axis,unit,unit]);
  const surface = ctx.createLinearGradient(0,axis-12,0,axis+71);
  for(const [offset,color] of [[0,'#bac3d4'],[.11,'#677284'],[.26,'#2c3645'],[.72,'#161d28'],[.9,'#292e37'],[1,'#080b11']]) surface.addColorStop(offset,color);
  ctx.save();
  ctx.shadowColor='#000b';ctx.shadowBlur=20;ctx.shadowOffsetY=20;
  ctx.fillStyle=surface;ctx.fillRect(31,axis,838,63);
  ctx.restore();
  for(let i=-5;i<=6;i++){
    const x = at(i);
    if(x<33||x>865)continue;
    stroke([[x,axis+12],[x,axis+27]],'#c5cfdf99',1.5);
    text(fmt(i),x,axis+43,'#bfc9dc',20,'center','Georgia');
  }
  stroke([[31,axis],[869,axis]],'#cfddfa',1.7);
  const endpoint = type==='cover' || type==='lab' || type==='rule' || solved;
  if(endpoint)stroke([p,[p[0],axis]],'#8da5da',2,[5,9]);
  ctx.save();ctx.shadowColor='#fe9c4a99';ctx.shadowBlur=9;
  stroke([p,target],'#f4af66',4);
  ctx.restore();
  hub(ctx,p[0],p[1],19,true);
  hub(ctx,target[0],target[1],16,true);
  text('P',p[0]+23,p[1]-24,'#e6e9f4',30);
  const coincides=Math.abs(q-foot)<1e-6;
  if(coincides){
    stroke([[p[0]+27,axis],[p[0]+27,axis-27],[p[0],axis-27]],'#abc1ed',1.8);
    text('Q = H',target[0]+40,axis-34,'#f4bc8b',27);
  } else {
    text('Q',target[0]+(q<foot?-37:21),axis-34,'#f4bc8b',30);
  }
  if(endpoint && !coincides)text('H',p[0]+12,axis-26,'#a8bde6',26);
  if(type==='rule' || type==='check' || transfer){
    segment(p[0]+49,p[1]+2,p[0]+49,axis-2,String(height),'#86a2d4',-1);
    if (q!==foot) segment(p[0],axis+101,target[0],axis+101,String(Math.abs(q-foot)),'#9babc7',q>foot?1:-1);
  }
  if(solved && transfer) {
    stroke([p,[p[0],axis]],'#a8c6ff',5);
    hub(ctx,p[0],axis,12,false);
  }
}

function drawTangent(ctx,type,h,solved) {
  const {stroke,text,segment} = pen(ctx);
  const transfer = type==='transfer';
  const a = transfer ? 2 : 1;
  const x = value => 392+(value-a)*242;
  const y = value => 442-(value-a*a)*(transfer?82:118);
  const point = [x(a),y(a*a)];
  const other = [x(a+h),y((a+h)**2)];
  const slope = 2*a+h;
  metalBackdrop(ctx,475,344,[point[0],point[1],242/4,(transfer?82:118)/2]);
  stroke([[37,y(a*a)],[865,y(a*a)]],'#a0b2ca40',1.5,[4,6]);
  stroke([[point[0],35],[point[0],610]],'#a0b2ca40',1.5,[4,6]);
  text('x = '+a,point[0]+16,598,'#8495b1',22);
  const curve = Array.from({length:121},(_,i) => {
    const value=a-1.42+i*.021;
    return [x(value),y(value*value)];
  });
  const line = m => [a-1.4,a+1.6].map(value=>[x(value),y(a*a+(value-a)*m)]);
  ctx.save();
  ctx.beginPath();ctx.rect(26,26,W-52,H-52);ctx.clip();
  ctx.shadowColor='#4c88ffe0';ctx.shadowBlur=17;
  stroke(curve,'#518dff',9);
  ctx.shadowBlur=0;
  stroke(curve,'#cbdcff',2.4);
  stroke(line(solved && transfer ? 2*a : slope),'#f4b77a',3.3);
  if(type==='lab'||type==='rule'){
    stroke([point,[other[0],point[1]],other],'#adc4ed',1.8,[7,7]);
    if(h>=.3)segment(point[0],point[1]+48,other[0],point[1]+48,'h','#a5bde6');
  }
  ctx.restore();
  hub(ctx,...point,15,true);
  text('A',point[0]+20,point[1]+29,'#c5d6f1',28);
  if(!(solved&&transfer)){
    hub(ctx,...other,12,false);
    text('B',other[0]+20,other[1]<56?other[1]+25:other[1]-14,'#e8caae',28);
  }
}

const paperColors = {
  blue:['#658bdf','#89a9f3','#bbcfff'],
  lilac:['#bda8da','#d3c0eb','#e9dcf9'],
  yellow:['#d48e3d','#edb459','#ffdc90'],
  mint:['#84b089','#a7cea6','#d7ebd4']
};

function paper(ctx, points, palette, grain = 1) {
  const {stroke} = pen(ctx);
  const range = points.reduce((q,[x,y])=>[Math.min(q[0],x),Math.min(q[1],y),Math.max(q[2],x),Math.max(q[3],y)],[W,H,0,0]);
  const [minX,minY,maxX,maxY] = range;
  ctx.save();
  ctx.beginPath();
  points.forEach(([x,y],i)=>i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
  ctx.closePath();
  ctx.shadowColor='#1723314a';ctx.shadowBlur=10;ctx.shadowOffsetY=7;
  const gradient = ctx.createLinearGradient(minX,minY,maxX,maxY);
  gradient.addColorStop(0,palette[2]);gradient.addColorStop(.4,palette[1]);gradient.addColorStop(1,palette[0]);
  ctx.fillStyle=gradient;ctx.fill();
  ctx.shadowColor='transparent';
  ctx.clip();
  // Printed fibres. The pattern stays fixed while a cut piece moves.
  ctx.globalAlpha=.13;
  let seed = 127;
  for(let i=0;i<1800*grain;i++){
    seed=(48271*seed)%2147483647;
    const x=minX+(maxX-minX)*seed/2147483647;
    seed=(48271*seed)%2147483647;
    const y=minY+(maxY-minY)*seed/2147483647;
    ctx.fillStyle=i%3?'#293147':'#fff';ctx.fillRect(x,y,1+(i%3)*.65,.7);
  }
  ctx.restore();
  stroke([...points,points[0]],'#ffffffa8',1.8);
}

function paperBoard(ctx,tint,gx,gy,scale) {
  ctx.fillStyle=tint;ctx.fillRect(0,0,W,H);
  ctx.fillStyle='#ffffff92';ctx.fillRect(35,34,W-70,H-68);
  const {stroke}=pen(ctx);
  for(let i=35+(gx-35)%scale;i<W-35;i+=scale)stroke([[i,34],[i,H-34]],'#777aa71c',1);
  for(let i=34+(gy-34)%scale;i<H-34;i+=scale)stroke([[35,i],[W-35,i]],'#777aa71c',1);
}

function drawCut(ctx,type,progress,solved) {
  const {stroke,segment,text}=pen(ctx);
  paperBoard(ctx,'#f3f6f1',126,460,66);
  const transfer = type==='transfer';
  const length = transfer ? 8 : 6;
  const altitude = transfer ? 3 : 4;
  const skew = type==='check' ? 3 : 2;
  const scale = 66;
  const x = value => 126+scale*value;
  const y = value => 460-scale*value;
  const t = solved && transfer ? 1 : progress/100;
  const lift = .63*Math.sin(t*Math.PI);
  const points = (list) => list.map(([px,py])=>[x(px),y(py)]);
  paper(ctx,points([[skew,0],[length,0],[length+skew,altitude],[skew,altitude]]),paperColors.lilac);
  paper(ctx,points([[length*t,lift],[skew+length*t,lift],[skew+length*t,altitude+lift]]),paperColors.blue);
  const baseStart = t>=.99 ? skew : 0;
  if(t===0||t>=.99)segment(x(baseStart),y(-.65),x(baseStart+length),y(-.65),String(length),'#343a60');
  segment(x(length+skew+.37),y(altitude),x(length+skew+.37),y(0),String(altitude),'#343a60',-1);
  if (t===0) stroke([[x(skew),y(0)],[x(skew),y(altitude)]],'#233771',2,[8,7]);
  if(type==='rule'||solved)text('Основание × высота',W/2,566,'#414765',25,'center','Kurale');
}

function drawFill(ctx,type,progress,solved) {
  const {stroke,segment,text}=pen(ctx);
  const band = type==='check' ? 4 : type==='transfer' ? 5 : 3;
  const side = 4;
  const scale = 47;
  const px = (W-(side+band)*scale)/2;
  const py = (H-(side+band)*scale)/2+12;
  paperBoard(ctx,'#f4f3f9',px,py,scale);
  const x = value => px+scale*value;
  const y = value => py+scale*value;
  const square = (sx,sy,ex,ey,palette)=>paper(ctx,[[x(sx),y(sy)],[x(ex),y(sy)],[x(ex),y(ey)],[x(sx),y(ey)]],palette);
  square(0,0,side,side,paperColors.lilac);
  square(side,0,side+band,side,paperColors.mint);
  square(0,side,side,side+band,paperColors.mint);
  const border = [[x(side),y(side)],[x(side+band),y(side)],[x(side+band),y(side+band)],[x(side),y(side+band)]];
  stroke([...border,border[0]],'#666783',2,[5,7]);
  if(type==='lab'||type==='rule'||solved){
    const t = solved ? 1 : progress/100;
    const position = side+4.4*(1-t);
    square(position,side,position+band,side+band,paperColors.yellow);
    if(t>.97)text(String(band*band),x(side+band/2),y(side+band/2),'#322249',35,'center','Georgia');
  }
  text('x²',x(2),y(2),'#3c2c75',42,'center','Georgia');
  text(band+'x',x(side+band/2),y(2),'#245c48',32,'center','Georgia');
  text(band+'x',x(2),y(side+band/2),'#245c48',32,'center','Georgia');
  segment(x(0),y(-.43),x(side),y(-.43),'x','#515471',-1);
  segment(x(side),y(-.43),x(side+band),y(-.43),String(band),'#515471',-1);
}

function drawShear(ctx,type,value) {
  const scale=68, left=245, bottom=465, width=6*scale;
  const {stroke,segment}=pen(ctx);
  ctx.fillStyle='#e7efe8';
  ctx.fillRect(0,0,W,H);
  for(let i=left%scale;i<W;i+=scale)stroke([[i,26],[i,H-26]],'#6c91732b',1);
  for(let i=bottom%scale;i<H;i+=scale)stroke([[28,i],[W-28,i]],'#6c91732b',1);
  const x = level => left+value*scale*level/4;
  const y = level => bottom-scale*level;
  for(let i=0;i<4;i++){
    const lx=x(i),rx=x(i+1);
    const points=[[lx,y(i)],[lx+width,y(i)],[rx+width,y(i+1)],[rx,y(i+1)]];
    paper(ctx,points,i%2?paperColors.lilac:paperColors.mint,.32);
    for(let unit=1;unit<6;unit++){
      stroke([[lx+unit*scale,y(i)],[rx+unit*scale,y(i+1)]],'#ffffff83',1.6);
    }
  }
  const handleX=x(4)+width/2,handleY=y(4);
  stroke([[x(4),handleY],[x(4)+width,handleY]],'#3e7357',2);
  ctx.save();
  ctx.shadowColor='#172b2560';ctx.shadowBlur=9;ctx.shadowOffsetY=3;
  ctx.beginPath();
  ctx.roundRect(handleX-49,handleY-21,98,42,19);
  ctx.fillStyle='#246445';ctx.fill();ctx.restore();
  stroke([[handleX-28,handleY],[handleX+28,handleY]],'#effcf0',3);
  stroke([[handleX-20,handleY-7],[handleX-28,handleY],[handleX-20,handleY+7]],'#effcf0',3);
  stroke([[handleX+20,handleY-7],[handleX+28,handleY],[handleX+20,handleY+7]],'#effcf0',3);
  segment(left,bottom+52,left+width,bottom+52,'6','#384264');
  segment(852,y(4),852,y(0),'4','#384264',-1);
}

const painters = {normal:drawNormal,tangent:drawTangent,cut:drawCut,fill:drawFill,shear:drawShear};
function drawScene(canvas,design,type,position,solved=false) {
  if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
  const ctx=canvas.getContext('2d');
  ctx.lineCap='round';
  ctx.lineJoin='round';
  painters[design](ctx,type,position,solved);
}

function measureScene(scene,value){
  switch(scene){
    case 'normal': {
      const length = Math.hypot(value-1,3);
      return [['Путь PQ',(Number.isInteger(length)?'':'≈ ')+fmt(length)],['Высота PH','3'],['Отрезок HQ',fmt(Math.abs(value-1))]];
    }
    case 'tangent': return [['Наклон',fmt(2+value)],['Подъём',fmt(2*value+value*value)],['Шаг',fmt(value)]];
    case 'shear': return [['Основание','6 кл.'],['Высота','4 кл.'],['Площадь','24 кл.²']];
    case 'cut': return [['Основание','6 кл.'],['Высота','4 кл.']];
    case 'fill': return [['Ширина полосок','3'],['Сторона вставки','3']];
  }
  return [];
}

window.lessonDrawing = {W, H, fmt, drawScene, measureScene};
})();
