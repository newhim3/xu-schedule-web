'use strict';
const $=s=>document.querySelector(s),themes={summer:'晴岚',stars:'星幕',ink:'松间',lake:'静湖',coast:'海街'},days='日一二三四五六',labels=['日程','专注','清单','感悟'];
const marks=['M4 6h16v14H4z M8 3v5 M16 3v5 M4 11h16 M9 15h2','M12 4a8 8 0 1 1-.01 0M10 2h4 M12 8v5l3 2','M4 5h16v15H4z M8 12l3 3 5-6','M5 20l1-5L17 4q1-1 3 1t1 3L10 19zM14 7l4 4'];
const icon=(i)=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+marks[i]+'"/></svg>';
const safe=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const now=new Date(),date=n=>new Date(now.getFullYear(),now.getMonth(),now.getDate()+n),two=n=>String(n).padStart(2,'0');
let duration=1500;let hideDone=false,activeItem=null;let tab=0,day=0,week=0,theme='ink',editing=null,goal=0,end=0,left=duration;
const model=new Map(),notes=['一件事做得足够慢，才看得清哪些步骤可以省掉。','今天沿着河边走了一段，想到一个更简洁的开场。'];
function list(){
 if(!model.has(day))model.set(day,(day===0?[['08:30','整理晨读笔记','30 分钟','书房',true],['10:00','设计方案评审','1 小时','三楼会议室'],['14:30','完成项目草图','90 分钟','工作室'],['17:00','沿江慢跑','40 分钟','滨江公园'],['20:00','读完《悉达多》','1 小时','家']]:day%2?[['09:30','一周计划','30 分钟','书房'],['15:00','城市摄影','2 小时','老街']]:[['11:00','整理素材','1 小时','工作室'],['18:30','和朋友吃饭','90 分钟','南门']]).map(([time,title,length,place,done=false])=>({time,title,length,place,done})));
 return model.get(day)
}
function clock(){
 if(end){left=Math.max(0,Math.ceil((end-Date.now())/1000));if(!left){end=0;render()}}
 if($('progress'))$('progress').value=duration-left;
 if($('#digits'))$('#digits').textContent=two(Math.floor(left/60))+':'+two(left%60);
 if(end&&tab!==1)$('nav button:nth-child(2) span').textContent=two(Math.floor(left/60))+':'+two(left%60)
}
setInterval(()=>{if(end)clock()},100);
function switchTo(name){
 theme=Object.hasOwn(themes,name)?name:'summer';document.body.className=theme;
 $('#style span').textContent=themes[theme];history.replaceState(null,'','#'+theme);
 $('meta[name=theme-color]').content={ink:'#f5f1e8',summer:'#28669d',stars:'#10111a',lake:'#1a3437',coast:'#3790d8'}[theme];
 art(theme);render()
}
function render(){
 const d=date(day),items=list(),pending=items.filter(x=>!x.done),next=pending[0];
 const dateLabel=(d.getMonth()+1)+' 月 '+d.getDate()+' 日　周'+days[d.getDay()];
 $('#shell').dataset.tab=tab;
 updateSky(1-pending.length/Math.max(1,items.length));
 $('nav').innerHTML=labels.map((l,i)=>'<button data-tab="'+i+'" aria-current="'+(i===tab)+'">'+(theme==='summer'?summerIcon(i):icon(i))+'<span>'+l+'</span></button>').join('');
 const num=two(d.getDate()),caption=tab===1?'专注时刻':tab===2?'任务清单':tab===3?'随手记':day===0?'今天':day===1?'明天':day===-1?'昨天':'周'+days[d.getDay()];
 $('#heading').innerHTML=tab===1?'<small>'+caption+'</small><strong id="digits"></strong>':tab===0?'<div class="date"><b>'+num+'</b><div><strong>'+caption+'</strong><small>'+two(d.getMonth()+1)+' 月 · '+d.getFullYear()+'</small></div></div>':'<small>'+dateLabel+'</small><h1>'+caption+'</h1>';
 if(theme==='summer'&&tab===0)$('#heading').innerHTML='<div class="summer-date"><strong>'+d.getDate()+'</strong><div><b>'+ (day===0?'今天 · ':'')+'周'+days[d.getDay()]+'</b><small>'+d.getFullYear()+' 年 '+(d.getMonth()+1)+' 月</small></div></div>';
 const daysBar='<div class="days">'+Array.from({length:7},(_,i)=>{const offset=i+week-2,dd=date(offset);return '<button data-day="'+offset+'" aria-pressed="'+(day===offset)+'"><span>'+days[dd.getDay()]+'</span><b>'+dd.getDate()+'</b></button>'}).join('')+'</div>';
 const row=(item,i)=>'<article class="row '+(item.done?'done':item===next?'upcoming':'')+'"><button class="entry" data-edit="'+i+'"><time>'+item.time+'</time><div><b>'+safe(item.title)+'</b><small>'+[item.length,item.place].filter(Boolean).join('　')+'</small></div></button><button class="check" aria-label="'+(item.done?'恢复':'完成')+safe(item.title)+'" aria-pressed="'+item.done+'" data-check="'+i+'"><i>'+(item.done?'✓':'')+'</i></button></article>';
 const filter=day?'<button data-today>回到今天</button>':'<button data-filter>'+(hideDone?'显示全部':'仅未完成')+'</button>';
 const head='<div class="section"><h2>'+(tab?'待完成':'当日安排')+' <small>'+pending.length+' / '+items.length+'</small></h2>'+filter+'</div>';
 const quick=next?'<div class="quick"><button data-edit="'+items.indexOf(next)+'"><small>下一项　'+next.time+'</small><b>'+safe(next.title)+'</b></button><button data-go="'+items.indexOf(next)+'" aria-label="开始专注">▶</button></div>':'';
 let body='';
 if(tab===0){
  const featured=['lake'].includes(theme);
  body=daysBar+(featured?quick:'')+head+items.map((x,i)=>(featured&&x===next||hideDone&&x.done)?'':row(x,i)).join('')
 }else if(tab===1){
  if(!activeItem)goal=Math.max(0,items.findIndex(i=>!i.done));
  body='<div class="session"><h2>'+safe((activeItem||items[goal]).title)+'</h2><progress max="'+duration+'" value="'+(duration-left)+'"></progress><div><button data-reset>重置</button><button class="primary" data-play>'+(end?'暂停':left===duration?'开始专注':left?'继续':'再来一次')+'</button></div></div><div class="section"><h2>选择专注事项</h2></div>'+items.map((x,i)=>'<button class="pick" data-go="'+i+'" aria-pressed="'+((activeItem||items[goal])===x)+'">'+safe(x.title)+'<span>'+((activeItem||items[goal])===x?'✓':x.time)+'</span></button>').join('')
 }else if(tab===2){
  body=head+items.map((x,i)=>[x,i]).filter(([x])=>!hideDone||!x.done).sort((a,b)=>a[0].done-b[0].done).map(([x,i])=>row(x,i)).join('')
 }else body='<div class="section"><h2>感悟 <small>'+notes.length+'</small></h2><button data-add>写一条 ↗</button></div>'+notes.map((x,i)=>'<button class="note" data-edit="'+i+'"><small>随笔　'+two(notes.length-i)+'</small><p>'+safe(x)+'</p></button>').join('');
 if(hideDone&&!pending.length&&(tab===0||tab===2))body+='<p class="clear">今天的安排已完成</p>';
 $('#content').innerHTML=body;
 if(theme==='summer')summerDetails();
 if(end)document.querySelectorAll('.pick[aria-pressed=false]').forEach(b=>b.disabled=true);
 clock();
}
function edit(i){
 editing=i;const text=tab===3;
 $('#edit h2').textContent=(i===null?'新建':'编辑')+(text?'感悟':'事项');
 $('textarea').value=i===null?'':text?notes[i]:list()[i].title;
 $('#when').hidden=text;$('input').disabled=text;$('input').value=text||i===null?'12:00':list()[i].time;
 summerEditor(text);$('#edit').showModal();$('textarea').focus()
}
$('form').onsubmit=e=>{
 e.preventDefault();const title=$('textarea').value.trim();if(!title)return;
 if(tab===3){if(editing===null)notes.unshift(title);else notes[editing]=title}
 else{const items=list(),current=items[goal],time=$('input').value;if(editing===null)items.push({title,time,done:false,length:'30 分钟'});else Object.assign(items[editing],{title,time});items.sort((a,b)=>a.time.localeCompare(b.time));goal=items.indexOf(current)}
 $('#edit').close();render()
};
function openThemes(){
 $('#themes').innerHTML=Object.entries(themes).map(([k,n],i)=>'<button data-style="'+k+'" aria-pressed="'+(theme===k)+'"><i></i>'+n+'<small>'+['海边的夏日','星河光带','水墨山林','湖面光影','海岸列车'][i]+'</small></button>').join('');$('#options').showModal()
}
function select(i){tab=i;$('#content').scrollTop=0;$('#scroll').scrollTop=0;render();if(!motion.matches)$('#content').animate([{opacity:.35,translate:'0 9px'},{opacity:1,translate:'0 0'}],{duration:230,easing:'ease-out'})}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;const k=b.dataset;
 if(b.classList.contains('x'))return b.closest('dialog').close();
 if(b.id==='style')return openThemes();
 if(k.style){$('#options').close();switchTo(k.style);return}
 if(b.id==='add'||'add'in k)return edit(null);
 if('edit'in k)return edit(+k.edit);
 if('tab'in k)return select(+k.tab);
 if('check'in k){const item=list()[+k.check];item.done=!item.done;render();const target=document.querySelector('[data-check="'+k.check+'"] i');if(!target){const summary=$('.section');if(summary)summary.setAttribute('aria-live','polite')}if(target&&!motion.matches)target.animate([{scale:.75},{scale:1}],{duration:200});return}
 if('day'in k){day=+k.day;goal=0}
 if('today'in k){week=day=goal=0}
 if('filter'in k)hideDone=!hideDone;
 if('go'in k){goal=+k.go;if(activeItem!==list()[goal]&&end){select(1);return}if(activeItem!==list()[goal])left=duration;activeItem=list()[goal];if(tab!==1){if(!end){if(!left)left=duration;end=Date.now()+left*1000}return select(1)}}
 if('play'in k){activeItem ||= list()[goal];if(!left)left=duration;end=end?0:Date.now()+left*1000}
 if('minutes'in k&&!end){duration=left=Number(k.minutes)*60;}
 if('reset'in k){end=0;left=duration;activeItem=null}
 render()
});
let start;
$('#scroll').addEventListener('touchstart',e=>{start=e.target.closest('.days')?e.touches[0]:null},{passive:true});
$('#scroll').addEventListener('touchend',e=>{if(!start)return;const dx=e.changedTouches[0].clientX-start.clientX;if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-start.clientY)){const n=dx<0?7:-7;week+=n;day+=n;goal=0;render()}start=null});
$('#scroll').addEventListener('scroll',()=>$('#scroll').classList.toggle('scrolled',$('#scroll').scrollTop>48),{passive:true});
window.addEventListener('keydown',e=>{if($('dialog[open]')||tab!==0)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){day+=e.key==='ArrowLeft'?-1:1;if(day<week-2||day>week+4)week=day;render()}});
window.addEventListener('hashchange',()=>switchTo(location.hash.slice(1)));
switchTo(location.hash.slice(1));
let previousWidth=innerWidth;
let resize;
addEventListener('resize',()=>{
 if(previousWidth===innerWidth)return;
 previousWidth=innerWidth;
 clearTimeout(resize);resize=setTimeout(()=>art(theme),180);
});
