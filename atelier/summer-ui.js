'use strict';
const summerMarks=[
 '<path fill="#fffcdf" d="M5 8Q15 6 27 8L26 28 5 27Z"/><path fill="#ee9257" d="M5 8Q15 6 27 8L27 13H5Z"/><path d="M10 5v5M21 5v5"/><circle fill="#f5a353" stroke="none" cx="16" cy="19" r="3.7"/><path fill="#73a9ab" stroke="none" d="M6 21Q12 19 17 22T26 20V27L6 26Z"/><path d="M10 24h7" stroke="#fffbe6"/>',
 '<path fill="#fff9e4" d="M9 7Q8 14 15 16Q8 20 9 26H24Q24 19 18 16Q24 13 23 7Z"/><path fill="#e9ad56" stroke="none" d="M11 11L21 11 16 16ZM16 16L17 22 22 25H10L15.5 22Z"/><path fill="#8bb2b2" d="M7 4H25L26 7 7 8ZM7 26H25V29H7Z"/><path d="M11 9L12 11" stroke="white"/>',
 '<path fill="#8fb9ae" d="M4 9L23 5 27 26 6 29Z"/><path fill="#fffbdf" d="M7 6L26 7 25 28 7 27Z"/><path fill="#e5a15b" d="M13 4L21 5 22 9 12 8Z"/><path d="M11 14l2 2 3-4M18 15h4M11 21l2 2 3-4M18 22h4"/>',
 '<path fill="#fffcde" d="M4 13Q10 11 16 15Q22 11 28 13L28 27Q23 25 16 28Q10 25 4 27Z"/><path d="M16 16v11M7 17l6 1M7 21l6 1" stroke="#a88765"/><path fill="#83b3c3" d="M18 21Q17 7 29 3Q29 14 25 14L26 15Q23 19 18 21Z"/><path d="M17 24L26 9"/>'
];
function summerIcon(i){return '<svg aria-hidden="true" viewBox="0 0 32 32">'+summerMarks[i]+'</svg>'}
const pencilTick='<svg aria-hidden="true" viewBox="0 0 32 32"><path class="rim" d="M21 4C6 -2 -4 21 10 27C27 34 35 9 18 4"/><path class="stroke" d="M8 16Q11 19 14 23Q20 12 29 6"/></svg>';
const leaf='<svg aria-hidden="true" class="leaf" viewBox="0 0 28 25"><path fill="#77a191" d="M12 19Q8 6 24 3Q26 15 12 19"/><path fill="#96b7a7" d="M10 20Q0 20 2 10Q12 10 10 20"/><path d="M7 24Q14 16 20 8M10 21L5 14" fill="none" stroke="#426b61"/></svg>';
function summerDetails(){
 const root=$('#content');
 if(tab===1){
  const choices=document.createElement('div');choices.className='minutes';
  for(const n of [15,25,45]){
   const option=document.createElement('button');option.dataset.minutes=n;
   option.setAttribute('aria-pressed',duration===n*60);option.disabled=!!end;
   option.textContent=n+' 分钟';choices.append(option);
  }
  root.querySelector('progress').before(choices)
 }
 if(tab===2){
  const completed=root.querySelector('.row.done');
  if(completed)completed.insertAdjacentHTML('beforebegin','<div class="finished">已完成</div>');
  for(const row of root.querySelectorAll('.row')){
   const inner=row.querySelector('.entry>div'),time=row.querySelector('time');
   inner.querySelector('small').prepend(time,'　');
   row.prepend(row.querySelector('.check'));
  }
 }
 root.querySelectorAll('.check i').forEach(i=>i.innerHTML=pencilTick);
 root.querySelectorAll('.section h2').forEach(h=>h.insertAdjacentHTML('afterbegin',leaf));
 const filter=root.querySelector('[data-filter]');
 if(filter){
  filter.setAttribute('aria-pressed',String(hideDone));
  filter.innerHTML='<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M2 5h14M4 9h10M7 13h4"/></svg>'+(hideDone?'显示全部':'仅未完成');
 }
 const dayButton=root.querySelector('.days button[aria-pressed=true]');
 if(dayButton){
  dayButton.insertAdjacentHTML('beforeend','<svg class="tide" viewBox="0 0 46 13" aria-hidden="true"><path fill="#76afc6" d="M0 4Q10 0 23 5T46 3V13H0Z"/><path d="M0 7Q13 3 30 8T46 6V13H0Z" fill="#417e98"/><path d="M15 5h10M22 8h6" stroke="#fffbd5" stroke-linecap="round"/></svg>');
 }
 root.querySelectorAll('.pick[aria-pressed=true] span').forEach(el=>el.innerHTML=pencilTick);
}
function summerEditor(text){
 document.querySelector('.time-presets')?.remove();
 if(theme!=='summer'||text)return;
 const row=document.createElement('div');row.className='time-presets';
 const input=$('#when input');
 for(const t of ['08:30','12:00','14:30','19:00']){
  const b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=()=>{input.value=t;sync()};row.append(b)
 }
 function sync(){for(const b of row.children)b.setAttribute('aria-pressed',String(b.textContent===input.value))}
 input.oninput=sync;sync();$('#when').after(row);
}
