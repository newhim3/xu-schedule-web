'use strict';
let updateSky=()=>{};
function nightSky(host,name){
 const canvas=document.createElement('canvas');host.append(canvas);
 const reduced=motion;
 let raf,phase=0,level=0,progress=0,previous=0,aim=0,drift=0;
 const parent=host.parentElement;
 parent.onpointermove=e=>{const b=host.getBoundingClientRect();aim=(e.clientX-b.left)/b.width*2-1};
 parent.onpointerleave=parent.onpointerup=parent.onpointercancel=()=>aim=0;
 let repaint=()=>{};
 updateSky=value=>{progress=value;if(reduced.matches)repaint()};
 const size=new ResizeObserver(()=>{cancelAnimationFrame(raf);draw(canvas)});
 size.observe(host);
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

  repaint=()=>frame(performance.now()+35);repaint();
 }
 return ()=>{size.disconnect();cancelAnimationFrame(raf);parent.onpointermove=parent.onpointerup=parent.onpointerleave=parent.onpointercancel=null;updateSky=()=>{}};
}
