'use strict';
const motion=matchMedia('(prefers-reduced-motion: reduce)');
let cleanup=()=>{};
function rng(seed){return ()=>((seed=seed*16807%2147483647)/2147483647)}
function layer(host,depth){
 const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=720;canvas.dataset.depth=depth;host.append(canvas);
 const c=canvas.getContext('2d');c.scale(2.4,2.4);return c
}
function disk(c,x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
function path(c,d,color,stroke,w=1){const p=new Path2D(d);if(color){c.fillStyle=color;c.fill(p)}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}}
function grain(c,amount){
 const img=c.getImageData(0,0,1080,720),r=rng(782);
 for(let i=0;i<img.data.length;i+=4){let n=(r()-.5)*amount;for(let j=0;j<3;j++)img.data[i+j]+=n}
 c.putImageData(img,0,0)
}
function pine(c,x,y,h,color,r){
 c.fillStyle=color;c.fillRect(x,y-h,h*.011,h);
 for(let i=0;i<32;i++){
  const p=i/33,yy=y-h+h*p*.88;
  const dx=(r()+.25)*h*(p+.12)*.15*(i%2?-1:1);
  c.beginPath();c.moveTo(x,yy);
  for(let k=1;k<=10;k++)c.lineTo(x+dx*k/10,yy+h*(k*.003+r()*.042));
  c.lineTo(x,yy+.083*h);c.fill()
 }
}
function ink(host){
 const r=rng(373),sky=layer(host,0);sky.fillStyle='#f5f1e8';sky.fillRect(0,0,450,300);
 const shape=sky.canvas.clientWidth/sky.canvas.clientHeight/1.5;sky.save();sky.translate(325,98);sky.scale(1,shape);sky.translate(-325,-98);const sun=sky.createLinearGradient(0,45,0,148);sun.addColorStop(0,'#cb4225');sun.addColorStop(1,'#ec8664');disk(sky,325,98,49,sun);sky.restore();grain(sky,16);
 for(let j=0;j<5;j++){
  const c=layer(host,j+1),color=['#bdc2b9','#8f9f9a','#667e77','#395552','#142f31'][j];
  let noise=0;const line=[];
  for(let x=0;x<=450;x++){
   noise=noise*.95+(r()-.5)*(1.7+j*.22);
   const y=213+j*21-(.28+j*.014)*x+Math.sin(x*.034+2*j)*14+Math.sin(x*.063+j)*5+noise;
   line.push(y)
  }
  c.fillStyle=color;c.beginPath();c.moveTo(0,310);line.forEach((y,x)=>c.lineTo(x,y));c.lineTo(450,310);c.fill();
  if(j>0)for(let i=0;i<280;i++){let x=Math.floor(r()*450);pine(c,x,line[x]+3,(r()*.8+.25)*(j*j*1.9+5),color,r)}
  if(j===4)for(const x of [335,355,368,401,408,418])pine(c,x,line[x]+7,45+80*r(),color,r);
  const fog=c.createLinearGradient(0,100+j*32,0,186+j*30);fog.addColorStop(0,'#faf6eb00');fog.addColorStop(1,'#f4f1e8f2');c.globalCompositeOperation='source-atop';c.fillStyle=fog;c.fillRect(0,0,450,300);grain(c,24)
 }
 const birds=layer(host,7);if(innerWidth>=760)birds.translate(30,10);
 for(const [x,y,k] of [[241,78,.7],[218,88,.47],[257,63,.4],[237,101,.38],[271,86,.42]]){
 birds.save();birds.translate(x,y);birds.rotate(r()*.6-.4);birds.scale(k,k*shape);path(birds,'M-11 -4Q-4 -4 0 0Q4 -6 13 -5Q4 -3 0 3Q-3 -1 -11 -4','#222e27');birds.restore()}
}
function clouds(c,x,y,k,r){
 c.save();c.translate(x,y);c.scale(k,k*Math.min(1,c.canvas.clientWidth/c.canvas.clientHeight/1.5));
 for(let n=0;n<36;n++){let dx=(r()-.5)*140;const h=26+37*Math.exp(-dx*dx/700);let yy=-r()*h;let a=9+r()*15;disk(c,dx,yy,a,'#d0e5f5');disk(c,dx-3,yy-6,a*.9,'#fffaf1')}
 c.restore()
}
function coast(host){
 const r=rng(70),c=layer(host,0),sky=c.createLinearGradient(0,0,0,225);
 sky.addColorStop(0,'#3189d9');sky.addColorStop(.78,'#9eddf2');sky.addColorStop(1,'#fff2da');c.fillStyle=sky;c.fillRect(0,0,450,300);
 const cl=layer(host,1);clouds(cl,387,145,1.5,r);clouds(cl,263,155,.62,r);clouds(cl,59,169,.62,r);
 path(cl,'M132 143L376 39L372 42Z','#ffffffbb');
 const sea=layer(host,2);path(sea,'M0 192L90 166L114 171L145 161L228 185L301 179L370 158L450 169V240H0Z','#75a7bf');
 path(sea,'M0 194L68 183L162 187L225 194L352 168L450 158V240H0Z','#4b8498');
 sea.fillStyle='#36b4ce';sea.fillRect(0,193,450,110);
 for(let i=0;i<250;i++){sea.fillStyle=r()<.45?'#e4fbfe':'#168bad';sea.fillRect(450*r(),194+r()*75,r()*14,.6)}
 const railway=layer(host,3);
 path(railway,'M0 255H450V262H0Z M60 258H81V300H60Z M294 258H315V300H294Z','#34404b');
 for(let x=10;x<500;x+=125){path(railway,'M'+x+' 255v-97m-5 6h31m-23 14h16',null,'#293846',2);path(railway,'M'+x+' 161q65 5 125 0 M'+x+' 173q65 8 125 0',null,'#393c49',.8)}
 const train=layer(host,4);train.canvas.className='train';
 for(let i=0;i<3;i++){train.save();train.translate((285-i*119),218);path(train,'M0 4Q0 0 7 0H103Q111 0 114 7L117 31H0Z','#ffeac3','#232f47',1.4);
 train.fillStyle='#e74c35';train.fillRect(1,20,115,10);train.fillRect(1,3,109,3);
 for(let j=0;j<8;j++){train.fillStyle='#1f4157';train.fillRect(5+13.5*j,8,11,10);train.fillStyle='#6991a0';train.fillRect(6+13.5*j,9,5,8)}
 for(let x of [8,87]){train.fillStyle='#152239';train.fillRect(x,31,22,6)}
 train.restore()}
 const front=layer(host,5);for(let i=0;i<500;i++){const x=r()*450;let y=310-52*Math.pow(Math.abs(x-235)/213,2)-r()*20;disk(front,x,y,r()*10,['#254852','#477b5a','#739646'][i%3]);if(i%4===0)disk(front,x,y-6,r()*2.2,'#ffd65a')}
 grain(c,7);grain(front,17)
}
function lake(host){
 const c=layer(host,2);for(let i=0;i<4;i++){let x=271+i*19,y=(innerWidth>=760?112:83)+Math.sin(i)*9;path(c,'M'+x+' '+y+'q4 -1 7 3q3 -4 7 -4',null,'#eaf4f2',1)}
}

function art(name){
 cleanup();const host=document.querySelector('#art');host.replaceChildren();
 updateSky=()=>{};
 if(name==='summer'){
  for(const [x,y,w,d] of [[63.1,65,4,0],[65,67,2,-2],[64,70,3,-1],[62,73,1,-2.5],[63.5,71.6,1.8,-.5]]){
   const ray=document.createElement('i');ray.style.cssText='left:'+x+'%;top:'+y+'%;width:'+w+'%;animation-delay:'+d+'s';host.append(ray)
  }
  cleanup=()=>{};return
 }
 if(name==='stars'){cleanup=nightSky(host,name);return}
 let ended=false,frame,last=0,t=0,aim=0,dx=0;
 ({ink,coast,lake})[name](host);
 const layers=[...host.querySelectorAll('canvas')];
 const move=e=>{const box=host.getBoundingClientRect();aim=(e.clientX-box.x)/box.width-.5};
 const hero=host.parentElement;hero.onpointermove=move;hero.onpointerleave=hero.onpointerup=()=>aim=0;
 function tick(now){
  if(ended)return;
  frame=requestAnimationFrame(tick);if(motion.matches||now-last<40||document.hidden||host.getBoundingClientRect().bottom<0)return;
  t+=Math.min(60,now-last)/1000;last=now;dx+=(aim-dx)*.09;
  
  for(const el of layers){const z=+el.dataset.depth;
   let shift=dx*z*3+Math.sin(t*.22+z)*z*.48;
   if(el.className==='train')shift+=((t*19+345)%910)-345;
   else if(z===1&&name==='coast')shift+=Math.sin(t*.14)*13;
   el.style.transform='translate3d('+shift+'px,0,0)'
  }
 }
 frame=requestAnimationFrame(tick);
 cleanup=()=>{ended=true;cancelAnimationFrame(frame);hero.onpointermove=hero.onpointerleave=hero.onpointerup=null;}
}
