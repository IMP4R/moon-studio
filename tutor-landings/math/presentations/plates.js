/* Each plate isolates a different operation. Positions are in logical SVG units. */
const lessonPlates = (() => {
  const label = (x,y,text,kind='') => `<text x="${x}" y="${y}" class="${kind}" text-anchor="middle">${text}</text>`;
  const line = (x1,y1,x2,y2,kind='construction') =>
    `<path data-visual-stroke class="${kind}" d="M${x1} ${y1}L${x2} ${y2}" pathLength="1"/>`;
  const dot = (x,y,kind='pin') => `<circle class="${kind}" cx="${x}" cy="${y}" r="5"/>`;
  const box = (x,y,width,height,kind) => `<rect class="${kind}" x="${x}" y="${y}" width="${width}" height="${height}"/>`;
  const shape = (points,kind) => `<polygon class="${kind}" points="${points}"/>`;
  const bracket = (x,y,w,caption) =>
    line(x,y,x+w,y)+line(x,y-5,x,y+5)+line(x+w,y-5,x+w,y+5)+label(x+w/2,y+24,caption,'small');
  const group = (kind,content) => `<g class="${kind}">${content}</g>`;
  const route = (id,content) => `<g data-route="${id}">${content}</g>`;

  const plates = {
    normal: {
      cover: [540,400,'Нити от точки P до разных точек на прямой',()=>
        box(18,306,504,19,'rail')+
        [55,124,193,270,347,416,485].map((x,i)=>
          `<g style="--delay:${i*65}ms">${line(270,60,x,305,'thread trace')}${dot(x,305)}</g>`).join('')+
        dot(270,60,'marker')+label(270,35,'P')+label(270,360,'Одна прямая, семь путей','small')],
      rule: [520,446,'Квадраты на катетах и гипотенузе прямоугольного треугольника',()=>
        group('tile-build',box(85,162,108,108,'violet-piece')+label(139,218,'PH²'))+
        group('tile-build second',box(193,270,144,144,'blue-piece')+label(265,342,'HQ²'))+
        group('tile-build third',shape('193,162 337,270 445,126 301,18','amber-piece')+
          label(319,148,'PQ²'))+
        shape('193,162 193,270 337,270','triangle-outline')+
        line(206,270,206,257)+line(206,257,193,257)],
      check: [420,250,'Мерный треугольник с катетами 3 и 4',solved=>
        shape('102,36 102,180 294,180','triangle-outline')+
        line(102,36,294,180,'thread trace')+
        label(72,113,'3')+label(200,213,'4')+
        label(221,91,solved?'5':'?','big')+
        line(115,180,115,167)+line(115,167,102,167)],
      transfer: [540,308,'Две нити с одной высоты. Четыре клетки вниз и три влево',solved=>
        box(56,219,432,13,'rail')+line(340,43,208,219,'thread trace')+
        line(340,43,340,219,solved?'blue-line trace':'construction')+
        dot(340,43,'marker')+dot(208,219)+dot(340,219)+label(340,22,'P')+
        label(188,196,'Q')+label(368,133,'4')+label(364,246,'H','small')+bracket(208,256,132,'3 клетки')+
        (solved?label(219,136,'5','big'):'')]
    },
    tangent: {
      cover: [540,400,'Семейство секущих через точку A на параболе',()=>{
        const x=t=>60+410*t;
        const y=t=>243*(1-t)**2+954*t*(1-t)+43*t*t;
        const a=.48;
        const vertex=468/1336;
        return line(47,y(vertex),495,y(vertex))+line(x(vertex),354,x(vertex),34)+
          '<path class="blue-line trace" pathLength="1" d="M60 243Q265 477 470 43"/>'+
          [.63,.73,.83,.93].map((t,i)=>{
            const m=(y(t)-y(a))/(x(t)-x(a));
            return `<g style="--delay:${i*115}ms">${line(175,y(a)+m*(175-x(a)),466,y(a)+m*(466-x(a)),'thread trace low')}</g>`;
          }).join('')+line(180,y(a)+(468-1336*a)*(180-x(a))/410,470,y(a)+(468-1336*a)*(470-x(a))/410,'ivory-line trace')+
          [.63,.73,.83,.93].map(t=>dot(x(t),y(t))).join('')+dot(x(a),y(a),'marker')+label(x(a),354,'A')+label(378,51,'y = x²','small');
      }],
      rule: [500,252,'Разность высот раскладывается на две полосы h и квадрат h²',()=>
        group('tile-build',box(69,58,139,112,'blue-piece')+label(138,119,'h'))+
        group('tile-build second',box(208,58,139,112,'blue-piece')+label(277,119,'h'))+
        group('tile-build third',box(347,58,112,112,'violet-piece')+label(403,119,'h²'))+
        line(208,58,208,170,'fold')+bracket(69,193,390,'2h + h²')],
      check: [520,235,'Углы наклона для двух шагов в одном масштабе',solved=>
        line(260,30,260,197)+
        [2.4,2.2].map((s,i)=>{
          const x=57+i*260,y=152,run=i?62:124,rise=s*run*.34;
          return line(x,y,x+160,y)+line(x+run,y,x+run,y-rise,'construction')+
            line(x,y,x+run,y-rise,'thread trace')+
            dot(x,y)+dot(x+run,y-rise)+label(x-14,y-19,'A','small')+label(x+run+19,y-rise-10,'B','small')+
            bracket(x,180,run,i?'h = 0,2':'h = 0,4')+
            (solved&&i?label(x+119,65,'2,2','big'):'');
        }).join('')],
      transfer: [540,290,'Новая точка A на параболе. Шаг h и прирост высоты',solved=>{
        const y=x=>243-.0019*(x-90)**2;
        const a=249,b=365;
        return line(55,243,488,243)+line(90,254,90,35)+
          `<path class="blue-line trace" pathLength="1" d="M90 243Q248 243 406 ${y(406)}"/>`+
          line(a,y(a),solved?440:b,solved?y(a)-.0038*(a-90)*(440-a):y(b),'thread trace')+
          (!solved?line(a,y(a),b,y(a))+line(b,y(a),b,y(b)):'')+
          dot(a,y(a),'marker')+(!solved?dot(b,y(b)):'')+
          label(a-16,y(a)-24,'A')+(!solved?label(b-20,y(b)-19,'B'):'')+
          bracket(a,246,b-a,'h')+label(251,39,solved?'Наклон 4':'x = 2','small');
      }]
    },
    cut: {
      cover: [540,360,'Бумажный параллелограмм с намеченной линией разреза',()=>
        shape('66,278 370,278 468,74 164,74','violet-piece')+
        shape('66,278 164,278 164,74','blue-piece')+
        line(164,74,164,278,'fold trace')+
        bracket(66,305,304,'Основание')],
      rule: [590,290,'Перенос синего уголка. Параллелограмм превращается в прямоугольник',()=>
        shape('40,186 190,186 236,86 86,86','violet-piece')+
        shape('40,186 86,186 86,86','blue-piece')+line(86,86,86,186,'fold')+
        line(253,125,306,125,'fold trace')+line(294,114,306,125)+line(306,125,294,136)+
        shape('339,186 443,186 489,86 339,86','violet-piece')+
        group('piece-transfer third',shape('443,186 489,186 489,86','blue-piece'))+
        bracket(339,213,150,'6 клеток')+label(136,239,'До переноса','small')+line(522,86,522,111)+line(522,160,522,186)+line(515,86,529,86)+line(515,186,529,186)+label(522,136,'4')],
      check: [460,255,'Два параллелограмма с одинаковыми основанием и высотой',solved=>
        line(23,95,440,95)+line(23,183,440,183)+
        shape('29,183 161,183 193,95 61,95','mint-piece')+
        group('tile-build second',shape('228,183 360,183 435,95 303,95','violet-piece'))+
        bracket(29,211,132,'6')+bracket(228,211,132,'6')+
        line(204,95,204,183)+label(221,137,'4','small')+
        (solved?label(399,216,'24','small'):'')],
      transfer: [540,294,'Восемь столбцов и три ряда после переноса уголка',solved=>{
        const cells=['','second','third'].map((delay,row)=>group('tile-build '+delay,
          Array.from({length:8},(_,col)=>box(93+col*44,62+row*44,42,42,'grid-cell')).join(''))).join('');
        const piece=solved
          ? shape('93,194 405,194 445,62 93,62','violet-piece')+
            group('piece-transfer measured-cut',shape('405,194 445,194 445,62','blue-piece'))+
            group('area-cells',box(93,62,352,132,'grid-base')+cells)
          : shape('53,194 405,194 445,62 93,62','mint-piece');
        return piece+bracket(solved?93:53,220,352,'8 клеток')+
          line(471,62,471,194)+line(464,62,478,62)+line(464,194,478,194)+label(496,128,'3');
      }]
    },
    fill: {
      cover: [520,380,'Три бумажные детали вокруг пустого угла',()=>
        box(93,56,169,169,'violet-piece')+
        group('tile-build',box(272,56,107,169,'mint-piece'))+
        group('tile-build second',box(93,235,169,107,'mint-piece'))+
        box(272,235,107,107,'outline-piece')+
        label(178,140,'x²','big')+label(326,140,'3x')+label(178,292,'3x')+label(326,293,'?','big')],
      rule: [540,288,'Четыре части складываются в квадрат со стороной x плюс 3',()=>
        group('tile-build',box(158,26,128,128,'violet-piece')+label(222,94,'x²'))+
        group('tile-build second',box(286,26,78,128,'mint-piece')+label(325,94,'3x')+
          box(158,154,128,78,'mint-piece')+label(222,196,'3x'))+
        group('piece-insert third',box(286,154,78,78,'amber-piece')+label(325,196,'9'))+
        bracket(158,251,206,'x + 3')],
      check: [400,323,'Крупный план выемки четыре на четыре',solved=>
        box(56,24,138,138,'violet-piece')+label(125,94,'x²')+
        group('tile-build',box(56,162,138,92,'mint-piece'))+
        group('tile-build second',box(194,24,92,138,'mint-piece'))+
        box(194,162,92,92,solved?'amber-piece tile-build':'outline-piece')+
        bracket(194,271,92,'4')+label(313,209,'4')+label(240,209,solved?'16':'?','big')],
      transfer: [540,288,'Квадрат x² и две полосы равной ширины по пять x',solved=>
        box(27,48,156,117,'mint-piece')+label(105,24,'10x')+
        line(105,48,105,165,'fold')+
        line(214,104,261,104,'fold trace')+line(249,94,261,104)+line(261,104,249,114)+
        box(300,25,117,117,'violet-piece')+label(358,88,'x²')+
        group('tile-build',box(417,25,78,117,'mint-piece')+label(456,88,'5x'))+
        group('tile-build second',box(300,142,117,78,'mint-piece')+label(358,182,'5x'))+
        (solved?group('piece-insert third',box(417,142,78,78,'amber-piece')+label(456,182,'25','big')):
          box(417,142,78,78,'outline-piece')+label(456,182,'?','big'))+(solved?bracket(417,239,78,'5'):'')]
    }
  };

  Object.assign(plates.normal, {
    routes:[600,349,'Три маршрута от одной точки до рельса',solved=>
      '<rect x="34" y="26" width="534" height="220" fill="url(#survey-grid)"/>'+
      box(36,226,528,22,'rail')+
      Array.from({length:31},(_,i)=>line(60+i*16,229,60+i*16,i%5?234:240,'rail-tick')).join('')+
      '<circle cx="300" cy="48" r="13" class="pin-socket"/>'+
      '<circle cx="100" cy="226" r="9" class="pin-socket"/><circle cx="300" cy="226" r="9" class="pin-socket"/><circle cx="499" cy="226" r="9" class="pin-socket"/>'+
      route(0,line(300,48,100,226,'thread trace'))+route(1,line(300,48,300,226,'ivory-line trace'))+route(2,line(300,48,499,226,'blue-line trace'))+
      dot(300,48,'marker')+dot(100,226)+dot(300,226,'ivory-pin')+dot(499,226,'marker')+
      label(300,22,'P')+label(100,282,'Медная','small')+label(300,282,solved?'Белая · Q = H':'Белая','small')+
      label(499,282,'Синяя','small')+
      (solved?line(300,208,318,208)+line(318,208,318,226):'')],
    profile:[650,368,'Профиль длины нити: одинаковые длины слева и справа от H',()=>{
      const x = delta => 355 + 58*delta;
      const y = delta => 245-60*(Math.hypot(delta,3)-3);
      const points=Array.from({length:97},(_,i)=>(i?'L':'M')+x(i/12-4)+' '+y(i/12-4)).join(' ');
      return '<rect x="85" y="45" width="520" height="217" fill="url(#survey-grid)"/>'+line(85,263,605,263)+line(85,263,85,46)+line(x(-2),y(2),x(2),y(2),'fold trace')+
        `<path class="thread trace" d="${points}" pathLength="1"/>`+
        dot(x(-2),y(2))+dot(x(2),y(2))+dot(x(0),y(0),'marker')+
        label(151,27,'Длина PQ','small')+label(x(-2),292,'−2')+label(x(0),292,'0 (H)')+label(x(2),292,'+2')+label(355,340,'Смещение от H','small');
    }],
    measure:plates.normal.transfer
  });

  Object.assign(plates.tangent,{
    ledger:[570,320,'Три замера и их предел: наклон 3, 2,5, 2,1 и 2',()=>
      label(58,38,'Шаг h','small')+label(169,38,'Подъём','small')+label(351,38,'Наклон','small')+
      [['1','3','3',196],['0,5','1,25','2,5',163],['0,1','0,21','2,1',137],['→ 0','→ 0','2',131]].map(([h,rise,m,w],i)=>{
        const y=77+i*58;
        const caption=i===3?'2 · предел':m;
        return label(58,y+14,h)+label(169,y+14,rise)+
          group('reading-bar '+['','second','third','third'][i],box(231,y,w,28,i===3?'blue-piece':'amber-piece'))+
          label(498,y+15,caption,'small');
      }).join('')],
    squareGrowth:[590,340,'Приращение площади: две полосы 1 на h и угол h на h',()=>
      box(61,62,151,151,'outline-piece')+label(136,137,'1','big')+
      group('tile-build',box(212,62,82,151,'blue-piece')+label(253,137,'h','big'))+
      group('tile-build second',box(61,213,151,82,'blue-piece')+label(136,254,'h','big'))+
      group('tile-build third',box(212,213,82,82,'violet-piece')+label(253,254,'h²','big'))+
      label(466,118,'Прирост площади','small')+label(466,173,'h + h + h²','big')+
      label(466,220,'=','small')+label(466,270,'2h + h²','big')]
  });

  const resultTiles=(x,y,n=6,m=4,step=34)=>Array.from({length:m},(_,r)=>
    group('tile-build '+['','second','third','fourth'][r],
      Array.from({length:n},(_,c)=>box(x+c*step,y+r*step,step-2,step-2,'mint-piece')).join(''))).join('');
  Object.assign(plates.cut,{
    pair:[640,318,'Один параллелограмм и один прямоугольник из тех же двух частей',()=>
      shape('34,222 215,222 275,88 94,88','violet-piece')+
      line(312,88,312,222,'construction')+
      shape('365,222 486,222 546,88 365,88','violet-piece')+
      group('tile-build second',shape('486,222 546,222 546,88','blue-piece'))+
      label(154,270,'Исходный лист','small')+label(455,270,'Те же детали','small')],
    cutline:[510,272,'Две предложенные линии разреза',solved=>
      shape('40,224 368,224 467,57 139,57','violet-piece')+
      (solved?shape('40,224 139,224 139,57','blue-piece'):'')+
      line(139,57,139,224,'fold trace')+(!solved?line(139,57,277,224,'double-cut trace'):'')+
      label(117,131,'А','big')+(!solved?label(213,104,'Б','big'):'')],
    cells:[570,315,'Прямоугольник из четырёх рядов по шесть клеток',()=>
      resultTiles(124,48,6,4,50)+
      shape('333,246 422,246 422,48','cut-overlay')+line(333,246,422,48,'fold trace')+bracket(124,270,298,'6 клеток')+
      line(453,48,453,246)+line(445,48,461,48)+line(445,246,461,246)+label(483,146,'4','big')]
  });

  Object.assign(plates.fill,{
    mistake:[472,298,'Квадратная выемка со сторонами по пять. Вставка площадью 10 закрывает только часть',solved=>{
      const size=140*Math.sqrt(10/25);
      return box(102,19,112,112,'violet-piece')+box(214,19,140,112,'mint-piece')+
        box(102,131,112,140,'mint-piece')+box(214,131,140,140,'outline-piece')+
        group(solved?'piece-insert third':'tile-build',box(214,131,solved?140:size,solved?140:size,'amber-piece')+
          label(214+(solved?140:size)/2,131+(solved?140:size)/2,solved?'25':'10','big'))+
        label(390,203,'5','big');
    }],
    split:[585,315,'Полоса 6x разложена на две одинаковые полосы 3x',()=>
      box(42,72,168,132,'mint-piece')+line(126,72,126,204,'fold trace')+label(126,47,'6x','big')+
      line(233,135,300,135,'fold trace')+line(288,124,300,135)+line(300,135,288,146)+
      group('tile-build',box(331,72,84,132,'mint-piece')+label(373,136,'3x','big'))+
      group('tile-build second',box(444,72,84,132,'mint-piece')+label(486,136,'3x','big'))+
      bracket(331,230,84,'3')+bracket(444,230,84,'3')+
      line(550,72,550,204)+line(543,72,557,72)+line(543,204,557,204)+label(569,138,'x','small')],
    balance:[605,356,'Три исходные части и вставка 9 слева, отдельная компенсация справа',()=>
      box(61,43,142,142,'violet-piece')+label(132,115,'x²')+
      box(203,43,95,142,'mint-piece')+label(250,115,'3x')+
      box(61,185,142,95,'mint-piece')+label(132,233,'3x')+
      group('piece-insert third',box(203,185,95,95,'amber-piece')+label(250,233,'+9'))+
      line(334,58,334,275)+label(465,102,'Остаток','small')+
      box(376,133,67,61,'mint-piece')+label(410,165,'7')+
      group('tile-build third',box(455,133,97,61,'amber-piece')+label(503,165,'−9'))+
      label(464,242,'−2','big')+bracket(61,303,237,'x + 3')],
    vertex:[620,352,'График параболы с вершиной при x равном минус трём',solved=>{
      const x=t=>456+77*t, y=v=>164-34*v;
      const points=Array.from({length:65},(_,i)=>{const t=-5.85+i*.08;return (i?'L':'M')+x(t)+' '+y((t+3)**2-2)}).join(' ');
      return line(29,164,580,164)+line(456,28,456,307)+label(580,190,'x')+label(481,32,'y')+
        `<path class="graph-ink trace" d="${points}" pathLength="1"/>`+
        (solved?line(x(-3),y(-2),x(-3),164,'fold')+line(x(-3),y(-2),456,y(-2),'fold')+
          dot(x(-3),y(-2),'marker')+label(x(-3),142,'−3','small')+label(490,y(-2),'−2','small'):'');
    }]
  });

  function materials(subject) {
    if(subject==='cut'||subject==='fill'){
      return `<defs>
        <linearGradient id="sheet-blue" x1="0%" y1="0%" x2="95%" y2="100%"><stop stop-color="#b6ceff"/><stop offset="1" stop-color="#7296e4"/></linearGradient>
        <linearGradient id="sheet-lilac" x1="0%" y1="0%" x2="95%" y2="100%"><stop stop-color="#e7dafa"/><stop offset="1" stop-color="#c5aee4"/></linearGradient>
        <linearGradient id="sheet-green" x1="0%" y1="0%" x2="95%" y2="100%"><stop stop-color="#d7eed6"/><stop offset="1" stop-color="#9fc6a1"/></linearGradient>
        <linearGradient id="sheet-gold" x1="0%" y1="0%" x2="95%" y2="100%"><stop stop-color="#ffdc8d"/><stop offset="1" stop-color="#edac47"/></linearGradient>
      </defs>`;
    }
    return `<defs>
      <linearGradient id="steel-section" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop stop-color="#b5b1bd"/><stop offset=".14" stop-color="#6c6975"/><stop offset=".18" stop-color="#33323a"/>
        <stop offset=".78" stop-color="#222128"/><stop offset="1" stop-color="#44414a"/>
      </linearGradient>
      <radialGradient id="pin-blue" cx="30%" cy="24%" r="74%">
        <stop stop-color="#e9f0ff"/><stop offset=".3" stop-color="#a1b9fe"/><stop offset=".63" stop-color="#526fc5"/><stop offset="1" stop-color="#314068"/>
      </radialGradient>
      <pattern id="survey-grid" width="29" height="29" patternUnits="userSpaceOnUse">
        <path d="M29 0H0V29" stroke="#a9a2c2" stroke-opacity=".14" fill="none"/>
      </pattern>
    </defs>`;
  }

  function render(subject,type,solved) {
    const [width,height,title,content]=plates[subject][type];
    const visual=document.createElement('div');
    visual.className='lesson-plate plate-'+type;
    visual.innerHTML=`<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${title}" data-visual-diagram data-visual-informative="${title}">${materials(subject)}${content(solved)}</svg>`;
    return visual;
  }
  return {render};
})();
