"use strict";
const frame=document.querySelector(".frame"), play=frame.querySelector(".scene-play"), recording=frame.querySelector(".recording");
let outroStarted=null,skyOnly=false,silentStarted=null,silentFinished=false,manualSelection=false;
const syncControl=()=>{
 const running=!recording.paused&&!recording.ended&&!recording.muted;
 play.setAttribute("aria-pressed",String(running));
 play.querySelector("span").textContent=running?"Pause":(recording.ended||skyOnly?"Replay with sound":"Enable sound");
 frame.classList.toggle("is-playing",running);
};
async function togglePlayback(){
 manualSelection=true;
 if(!recording.paused&&!recording.ended&&!recording.muted){recording.pause();return}
 if(recording.ended||recording.muted||silentStarted!==null||outroStarted!==null||skyOnly){recording.currentTime=0;restoreOpening()}
 recording.muted=false;
 try{await recording.play()}catch{play.querySelector("span").textContent="Retry audio"}
}
play.addEventListener("click",e=>{e.stopPropagation();togglePlayback()});
frame.addEventListener("click",e=>{if(!window.getSelection()?.toString())togglePlayback()});
for(const event of ["play","pause","ended"]) recording.addEventListener(event,syncControl);
let restoreOpening=()=>{outroStarted=null;skyOnly=false;silentStarted=null;silentFinished=false;frame.classList.remove("is-outro","sky-only")};

const capture=frame.querySelector(".lofi"),g=capture.getContext("2d",{alpha:true});
const textCanvas=frame.querySelector(".lofi-text"),tg=textCanvas.getContext("2d",{alpha:true});
const silhouette=new Image(),motionPreference=matchMedia("(prefers-reduced-motion: reduce)");
if(g&&tg){
 const mask=document.createElement("canvas"),mg=mask.getContext("2d");
 const linesHigh=144,textHigh=360,ratio=linesHigh/textHigh;
 let ready=false,w=192,textW=480,raf=0,lineHeight=31,dialogueFont="",entries=[];
 const cues=[...frame.querySelectorAll(".roll > p")].map(p=>({
  stamp:p.querySelector("time").textContent,
  seconds:Number(p.dataset.start),
  chunks:p.innerHTML.split("</time>")[1].split(/<br\s*\/?\s*>/i).map(s=>{const el=document.createElement("textarea");el.innerHTML=s;return el.value})
 }));
 function size(){
  const box=frame.getBoundingClientRect();
  w=Math.max(1,Math.round(linesHigh*box.width/box.height));
  if(capture.width!==w||capture.height!==linesHigh){capture.width=w;capture.height=linesHigh}
  textW=Math.max(1,Math.round(textHigh*box.width/box.height));
  if(textCanvas.width!==textW||textCanvas.height!==textHigh){textCanvas.width=textW;textCanvas.height=textHigh}
  const f=Math.max(16,Math.min(30,textW*.064)),maxWidth=textW*.84;
  lineHeight=f*1.07;dialogueFont=f+"px 'Times New Roman', serif";tg.font=dialogueFont;
  entries=[];let prefix=0;
  for(const cue of cues){
   const lines=[cue.stamp];
   for(const chunk of cue.chunks){
    let line="";
    for(const word of chunk.split(/\s+/)){
     const candidate=line?line+" "+word:word;
     if(line&&tg.measureText(candidate).width>maxWidth){lines.push(line);line=word}else line=candidate;
    }
    if(line)lines.push(line);
   }
   entries.push({...cue,lines,prefix});prefix+=lines.length*lineHeight;
  }
  paintSilhouette();
  draw();
 }
 function paintSilhouette(){
  g.clearRect(0,0,w,linesHigh);
  if(skyOnly)return;
  const height=.85*Math.min(395*ratio,w*.96),inkWidth=height*mask.width/mask.height,x=(w-inkWidth)*.50,y=linesHigh-height+13*ratio;
  g.drawImage(mask,x,y,inkWidth,height);
 }
 const tiktok=typeof Path2D==="function"?new Path2D("M13 1h3c.4 3.1 2.2 4.9 5 5.2v3c-1.9-.1-3.6-.7-5-1.8v8.3a7 7 0 1 1-7-7v3a4 4 0 1 0 4 4z"):null;
 function paintCredit(t){
  const f=Math.max(15,Math.min(25,textW*.052)), x=textW*.102, y=303-t*16.5;
  tg.save();
  tg.font=dialogueFont;
  tg.fillStyle="#397dd5";tg.globalAlpha=.88;
  let line="", lines=[];
  for(const word of "Thanks for the inspiration".split(" ")){
   const next=line?line+" "+word:word;
   if(line&&tg.measureText(next).width>textW*.82){lines.push(line);line=word}else line=next;
  }
  if(line)lines.push(line);
  lines.forEach((value,i)=>tg.fillText(value,x,y+i*f*1.1));
  const baseline=y+lines.length*f*1.1+3, iconSize=Math.max(12,f*.75), handleX=x+iconSize+6;
  if(tiktok){
   tg.save();tg.translate(x,baseline-iconSize+2);tg.scale(iconSize/24,iconSize/24);
   for(const [color,dx,dy] of [["#25f4ee",-1,1],["#fe2c55",1,-1],["#fff",0,0]]){tg.save();tg.translate(dx,dy);tg.fillStyle=color;tg.fill(tiktok);tg.restore()}
   tg.restore();
  }
  tg.fillStyle="#fff";tg.font=dialogueFont;tg.fillText("@thistrain_",handleX,baseline);
  tg.restore();
 }
 function draw(){
  if(!ready)return;
  tg.clearRect(0,0,textW,textHigh);
  const now=performance.now(), duration=Number.isFinite(recording.duration)?recording.duration:51.86;
  let mediaTime=recording.currentTime;
  if(silentStarted!==null){
   const elapsed=(now-silentStarted)/1000;
   mediaTime=Math.min(duration,elapsed);
   if(elapsed>=duration&&outroStarted===null){outroStarted=silentStarted+duration*1000;silentFinished=true;frame.classList.add("is-outro");syncControl()}
  }
  const t=mediaTime+(outroStarted===null?0:Math.max(0,now-outroStarted)/1000);
  frame.classList.toggle("is-intro",t<cues[0].seconds);
  const index=entries.findLastIndex(c=>c.seconds<=t);
  if(index<0){if(!motionPreference.matches&&t<24)paintCredit(t);return;}
  const current=entries[index],next=entries[index+1],anchor=311;
  const part=next?Math.max(0,Math.min(1,(t-current.seconds)/(next.seconds-current.seconds))):0;
  const speed=65;
  const offset=current.prefix+(next?(next.prefix-current.prefix)*part:(t-current.seconds)*speed);
  const bottom=anchor+current.prefix+(current.lines.length-1)*lineHeight+8-offset;
  const gap=motionPreference.matches?1:(t-(current.seconds+(anchor+(current.lines.length-1)*lineHeight+8)/speed));
  if(outroStarted!==null&&!skyOnly&&(motionPreference.matches?performance.now()-outroStarted>=1000:gap>=1)){
   skyOnly=true;frame.classList.add("sky-only");paintSilhouette();
  }
  if(skyOnly||motionPreference.matches||bottom<=0)return;
  tg.font=dialogueFont;
  tg.fillStyle="#397dd5";tg.globalAlpha=.83;
  for(let i=0;i<=index;i++){
   const cue=entries[i];
   cue.lines.forEach((s,j)=>{const a=anchor+cue.prefix+j*lineHeight-offset;if(a>-lineHeight&&a<370)tg.fillText(s,textW*.102,a)});
  }
  tg.globalAlpha=1;
 }
 function tick(){raf=0;draw();if((!recording.paused&&!recording.ended)||(outroStarted!==null&&!skyOnly)||(silentStarted!==null&&!silentFinished))schedule()}
 function schedule(){if(!raf)raf=requestAnimationFrame(tick)}
 const reset=restoreOpening;
 restoreOpening=()=>{reset();if(ready)paintSilhouette();schedule()};
 recording.addEventListener("ended",()=>{outroStarted=performance.now();frame.classList.add("is-outro");schedule()});
 for(const event of ["play","pause","seeked","timeupdate"])recording.addEventListener(event,schedule);
 motionPreference.addEventListener?.("change",schedule);
 silhouette.onload=()=>{
  mask.width=silhouette.naturalWidth;mask.height=silhouette.naturalHeight;
  mg.drawImage(silhouette,0,0);
  const data=mg.getImageData(0,0,mask.width,mask.height);
  for(let i=0;i<data.data.length;i+=4){const alpha=data.data[i];data.data[i]=248;data.data[i+1]=97;data.data[i+2]=174;data.data[i+3]=alpha}
  mg.putImageData(data,0,0);
  ready=true;capture.hidden=false;textCanvas.hidden=false;frame.classList.add("is-rendered");size();
  if("ResizeObserver" in window)new ResizeObserver(size).observe(frame);else addEventListener("resize",size);
 };
 silhouette.src="yukino-outline-144.png";
 async function autoplay(){
  try{await recording.play()}
  catch{
   if(manualSelection)return;
   recording.muted=true;
   try{await recording.play()}
   catch{if(!manualSelection){silentStarted=performance.now();schedule()}}
  }
 }
 autoplay();
}
