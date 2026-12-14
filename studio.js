(()=>{
 let sunny=document.body.dataset.theme==='summer';
 'use strict';
const summerMarks=[
 '<path fill="#fffcdf" d="M5 8Q15 6 27 8L26 28 5 27Z"/><path fill="#ee9257" d="M5 8Q15 6 27 8L27 13H5Z"/><path d="M10 5v5M21 5v5"/><circle fill="#f5a353" stroke="none" cx="16" cy="19" r="3.7"/><path fill="#73a9ab" stroke="none" d="M6 21Q12 19 17 22T26 20V27L6 26Z"/><path d="M10 24h7" stroke="#fffbe6"/>',
 '<path fill="#fff9e4" d="M9 7Q8 14 15 16Q8 20 9 26H24Q24 19 18 16Q24 13 23 7Z"/><path fill="#e9ad56" stroke="none" d="M11 11L21 11 16 16ZM16 16L17 22 22 25H10L15.5 22Z"/><path fill="#8bb2b2" d="M7 4H25L26 7 7 8ZM7 26H25V29H7Z"/><path d="M11 9L12 11" stroke="white"/>',
 '<path fill="#8fb9ae" d="M4 9L23 5 27 26 6 29Z"/><path fill="#fffbdf" d="M7 6L26 7 25 28 7 27Z"/><path fill="#e5a15b" d="M13 4L21 5 22 9 12 8Z"/><path d="M11 14l2 2 3-4M18 15h4M11 21l2 2 3-4M18 22h4"/>',
 '<path fill="#fffcde" d="M4 13Q10 11 16 15Q22 11 28 13L28 27Q23 25 16 28Q10 25 4 27Z"/><path d="M16 16v11M7 17l6 1M7 21l6 1" stroke="#a88765"/><path fill="#83b3c3" d="M18 21Q17 7 29 3Q29 14 25 14L26 15Q23 19 18 21Z"/><path d="M17 24L26 9"/>'
];
function summerIcon(i){return '<svg aria-hidden="true" viewBox="0 0 32 32">'+summerMarks[i]+'</svg>'}

 const existingSettings=settingsHTML;
 settingsHTML=()=>{
  const html=existingSettings();
  if(panel.sub!=='root')return html;
  const en=data.settings.language==='en';
  const label=en?'Summer theme':'晴岚主题';
  return html.replace('<div class="setting-card">','<div class="setting-card"><label class="row"><span class="label">'+label+'</span><input type="checkbox" class="toggle" id="summer-mode" '+(sunny?'checked':'')+'></label>');
 };
 document.addEventListener('change',e=>{
  if(e.target.id!=='summer-mode')return;
  const mode=e.target.checked?'summer':'stars';
  localStorage.setItem('xu-display-theme',mode);
  sunny=mode==='summer';window.setVisualTheme(mode);
  const url=new URL(location.href);url.searchParams.delete('theme');history.replaceState(history.state,'',url);
  document.querySelectorAll('#app>.dock .switcher svg').forEach(el=>el.remove());
  render();
 });
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const symbols=['M4 5h16v15H4z M4 10h16 M8 3v4 M16 3v4 M8 14h2 M14 14h2','M12 4a8.5 8.5 0 1 0 .01 0 M10 1h4 M12 8v5l3 2','M3 6l2 2 4-5 M12 6h9 M3 16l2 2 4-5 M12 16h9','M12 2Q13 11 22 12Q13 13 12 22Q11 13 2 12Q11 11 12 2Z'];


 let aim=0,drift=0;
 document.addEventListener('pointermove',e=>{
  const box=e.target.closest?.('.day-summary')?.getBoundingClientRect();
  aim=box?((e.clientX-box.left)/box.width-.5)*2:0;
 },{passive:true});
 for(const type of ['pointerup','pointercancel'])document.addEventListener(type,()=>aim=0);

 let raf,phase=0,level=0,progress=0,previous=0;
 function draw(canvas){
  const ctx=canvas.getContext('2d'),w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(2,devicePixelRatio);
  if(!w)return;
  canvas.width=w*dpr;canvas.height=h*dpr;
  ctx.scale(dpr,dpr);
  let seed=29;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  const stars=Array.from({length:145},()=>[random()*w,random()*h,random(),random()*6]);
  const glow=(x,y,r,colors)=>{
   const g=ctx.createRadialGradient(x,y,0,x,y,r);
   colors.forEach(([p,c])=>g.addColorStop(p,c));ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
  };
  function frame(now){
   if(!canvas.isConnected)return;
   if(!reduced.matches)raf=requestAnimationFrame(frame);
   if(document.hidden||canvas.getBoundingClientRect().bottom<0)return;
   if(now-previous<32&&!reduced.matches)return;
   const dt=Math.min(80,now-previous);previous=now;phase+=dt*.00044;
   level=reduced.matches?progress:level+(progress-level)*(1-Math.exp(-dt/380));
   drift+=((reduced.matches?0:aim)-drift)*(1-Math.exp(-dt/220));const t=phase,x=w*.735+drift*6,y=h*(.48-.13*level)+Math.sin(t)*2,r=Math.min(46,w*.107);
   ctx.clearRect(0,0,w,h);
   glow(x,y,w*.65,[[0,'#76527c'],[.5,'#322f57'],[1,'#10111a00']]);
   for(const [a,b,c,f] of stars){ctx.fillStyle='rgba(245,233,255,'+(.18+c*.4+.16*Math.sin(f+t))+')';ctx.fillRect(a,b,c*1.35,c*1.35)}
   glow(x,y,r*2.8,[[0,'#ffbc96'],[.39,'#fc9c6677'],[1,'#ff936000']]);
   const sun=ctx.createLinearGradient(x,y-r,x,y+r);
   sun.addColorStop(0,'#fffae5');sun.addColorStop(.55,'#ffbe93');sun.addColorStop(1,'#fa777d');
   ctx.fillStyle=sun;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
   for(let j=0;j<3;j++){
    const grad=ctx.createLinearGradient(0,0,w,0);
    const colors=[['#6557bf','#c199ff','#ffb49e','#b194fb'],['#6672cc','#8372ed','#eda9f2','#6b72df'],['#4e7de6','#85c8ff','#8880ff','#c48fff']][j];
    colors.forEach((c,i)=>grad.addColorStop([0,.42,.74,1][i],c));
    for(let k=0;k<=42;k++){
     const a=k/42,m=Math.sin(t*.76+j+a*.8),n=Math.cos(t*.63+a*1.1+j);
     const base=h*(.61+j*.095)+a*51;
     ctx.beginPath();ctx.moveTo(-2,base+54+8*m);
     ctx.bezierCurveTo(w*.25,base-14+13*m+38*a+drift*12,w*.34,base+98-118*a+28*n,w*.62,base+3+16*m-25*a);
     ctx.bezierCurveTo(w*.78,base-48+68*a+15*n-drift*14,w*.92,base-11+22*m,w+2,base-61+34*Math.sin(t*.7+j+a));
     if(!k){ctx.lineTo(w+2,h);ctx.lineTo(-2,h);ctx.fillStyle=['#392951','#211e41','#11162c'][j];ctx.fill()}
     ctx.strokeStyle=grad;ctx.globalAlpha=.65*Math.pow(1-a,2)+.04;ctx.lineWidth=k?.65:1.25;ctx.stroke();ctx.globalAlpha=1;
    }
   }
  }
  frame(performance.now()+35);
 }
  const ticks=Array.from({length:60},(_,i)=>'<path d="M150 8v'+(i%5?5:11)+'" stroke="'+(i%5?'#716987':'#e3d9ff')+'" transform="rotate('+i*6+' 150 150)"/>').join('');
 const dial=`<svg class="dial-art" aria-hidden="true" viewBox="0 0 300 300">
 <circle cx="150" cy="150" r="129" stroke="#c2b5ff35"/>${ticks}
 <g class="second-hand"><circle cx="150" cy="21" r="8" fill="#ffb89524"/><circle cx="150" cy="21" r="3.4" fill="#ffbc98"/></g></svg>`;
 const paper=`<svg class="idea-art" viewBox="0 0 280 184" aria-hidden="true">
 <defs><linearGradient id="leaf" x2="1" y2=".6"><stop stop-color="#f6eaff"/><stop offset="1" stop-color="#8471cf"/></linearGradient>
 <linearGradient id="edge" x2=".25" y2="1"><stop stop-color="#8872ce"/><stop offset="1" stop-color="#30274f"/></linearGradient></defs>
 <g transform="translate(0 4)" stroke="#9985df" stroke-width=".9">
 <path fill="url(#edge)" d="M41 99L151 58 239 93 130 150Z"/>
 <path fill="#342950" d="M41 94L151 53 239 88 130 145Z"/>
 <path fill="#544281" d="M45 89L151 50 235 83 130 140Z"/>
 <path fill="url(#leaf)" d="M130 138Q99 100 49 86L142 44Q191 46 231 81Z"/>
 <path fill="#c5bbfa" d="M130 138Q138 90 117 63L182 21Q208 48 200 92Z"/>
 <path fill="url(#leaf)" d="M130 138Q125 90 75 67L148 27Q190 40 200 92Z"/>
 <path stroke="#7662b0" fill="none" d="M105 68l46-26M114 75l46-26M124 82l29-17"/>
 </g><g fill="#ffceaa"><path d="M83 22Q84 36 96 37Q84 38 83 53Q82 38 70 37Q82 36 83 22"/><circle cx="215" cy="38" r="2"/><circle cx="59" cy="65" r="1.6"/></g>
 </svg>`;
 function restoreIcons(){
  document.querySelectorAll('#app>.dock .switcher button').forEach((button,i)=>{
   if(!button.querySelector('svg')&&symbols[i])button.insertAdjacentHTML('afterbegin',sunny?summerIcon(i):'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+symbols[i]+'"/></svg>');
  });

 }
 const overlayPaint=renderOverlay;
 renderOverlay=function(...args){overlayPaint.apply(this,args);restoreIcons()};
 // Budget the scrolling area after the fixed toolbar and preset tray are laid out.
 const calendarSize=new ResizeObserver(fitCalendar);
 function fitCalendar(){
  const screen=document.querySelector('#app>.screen.calendar-glass:not(.chain-screen)');
  if(!screen)return;
  const area=screen.querySelector('.calendar-stage :is(.year-grid,.daily-timeline,.month-scroll,.timetable-scroll,.statistics-board,.clock-day)');
  const bar=screen.querySelector(':scope>.calendar-presets')||document.querySelector('#app>.dock');
  if(!area||!bar)return;
  const top=area.getBoundingClientRect().top-screen.getBoundingClientRect().top;
  const footer=screen.querySelector('.heat-legend');
  const gap=footer&&!area.contains(footer)?footer.offsetHeight+16:10;
  const limit=innerHeight-parseFloat(getComputedStyle(bar).bottom||0)-bar.offsetHeight;
  area.style.maxHeight=Math.max(175,Math.floor(limit-top-gap))+'px';
 }
 function decorate(){
  calendarSize.disconnect();
  restoreIcons();
  const screen=document.querySelector('#app>.screen');
  if(!screen)return;
  screen.dataset.space=ui.tab;
  if(ui.tab==='calendar'){
   for(const item of screen.querySelectorAll(':scope>.calendar-presets,.calendar-head,.week-strip,.timeline-toolbar,.range-instruction,.heat-legend'))calendarSize.observe(item);
   calendarSize.observe(document.documentElement);
   fitCalendar();
  }
  const clock=screen.querySelector('.focus-clock');
  if(clock&&!clock.closest('.dial-face')){
   const face=document.createElement('div');face.className='dial-face';
   clock.before(face);face.innerHTML=dial;face.append(clock);
   const update=()=>{
    const seconds=Number(clock.textContent.split(':').pop())||0;
    face.style.setProperty('--elapsed',(-seconds)+'s');
    face.style.setProperty('--angle',(seconds*6)+'deg');
   };
   update();
   if(reduced.matches)new MutationObserver(update).observe(clock,{childList:true});
  }
  if(ui.tab==='insights')screen.querySelector('.empty>svg:not(.idea-art)')?.insertAdjacentHTML('afterend',paper);
 }
 const paint=render;
 let filterX=null;
 const observer=new ResizeObserver(entries=>{cancelAnimationFrame(raf);draw(entries[0].target)});
 render=function(...args){
  const oldCount=document.querySelector('#app>.task-list-screen .day-summary b')?.textContent;
  const oldRows=new Map();
  if(!reduced.matches)for(const row of document.querySelectorAll('#app>.task-list-screen [data-task-id]')){
   oldRows.set(row.dataset.taskId,row.getBoundingClientRect().top);
  }
  cancelAnimationFrame(raf);observer.disconnect();paint.apply(this,args);
  decorate();
  const selected=document.querySelector('#app>.task-list-screen .todo-filters button.active');
  if(selected){
   const left=selected.offsetLeft;
   if(!reduced.matches&&filterX!==null&&filterX!==left){
    selected.animate([{transform:'translateX('+(filterX-left)+'px)'},{transform:'translateX(0)'}],{pseudoElement:'::after',duration:225,easing:'cubic-bezier(.2,.75,.24,1)'});
   }
   filterX=left;
  }else filterX=null;
  const filters=document.querySelector('#app>.task-list-screen .todo-filters');
  if(!filters||ui.batch)return;
  const hero=document.createElement('section');hero.className='day-summary';filters.before(hero);

  const tasks=todoPool().filter(t=>!t.parentId),done=tasks.filter(t=>t.done).length;
  progress=done/Math.max(tasks.length,1);
  const en=data.settings.language==='en',date=new Date();
  const label=date.toLocaleDateString(en?'en-US':'zh-CN',{month:'long',day:'numeric',weekday:'short'});
  hero.innerHTML='<canvas aria-hidden="true"></canvas><time>'+label+'</time><div><b>'+String(tasks.length-done).padStart(2,'0')+'</b> '+(en?'Open':'项待完成')+'</div><span>'+(en?'Completed ':'已完成 ')+done+' / '+tasks.length+'</span>';
  const count=hero.querySelector('b');
  if(oldCount&&!reduced.matches&&oldCount!==count.textContent){
   const before=count.cloneNode();
   before.textContent=oldCount;
   before.style.cssText='position:absolute;inset:0;margin:0';
   before.setAttribute('aria-hidden','true');
   const holder=count.parentNode;
   holder.style.cssText='position:relative;overflow:hidden';
   holder.append(before);
   const sign=Number(oldCount)>Number(count.textContent)?1:-1;
   const roll={duration:340,easing:'cubic-bezier(.18,.76,.22,1)'};
   before.animate([{translate:'0 0',opacity:1},{translate:'0 '+(-sign*85)+'%',opacity:0}],roll).finished.finally(()=>before.remove());
   count.animate([{translate:'0 '+(sign*85)+'%',opacity:0},{translate:'0 0',opacity:1}],roll);
   for(const row of document.querySelectorAll('#app>.task-list-screen [data-task-id]')){
    const dy=oldRows.get(row.dataset.taskId)-row.getBoundingClientRect().top;
    if(!Number.isFinite(dy)||Math.abs(dy)<1||Math.abs(dy)>innerHeight)continue;
    row.getAnimations().forEach(animation=>animation.cancel());
    row.animate([{transform:'translateY('+dy+'px)'},{transform:'none'}],roll);
   }
  }
  if(!sunny)observer.observe(hero.firstChild);
 };
 render();
})();




