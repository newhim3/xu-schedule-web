'use strict';
const editorFrame=document.querySelector('#item-editor');
const ready=new Promise(resolve=>{
 if(editorFrame.contentWindow.beginEdit)resolve();
 else editorFrame.addEventListener('load',resolve,{once:true})
});
const stamp=n=>{const d=date(n);return d.getFullYear()+'-'+two(d.getMonth()+1)+'-'+two(d.getDate())};
function dayNumber(value){return Math.round((Date.parse(value)-Date.parse(stamp(0)))/86400000)}
let seq=0;
function sampleRecord(item,n){
 const total=Number.parseInt(item.length)*(item.length.includes('小时')?60:1);
 const [hours,minutes]=item.time.split(':').map(Number),end=hours*60+minutes+total;
 return Object.assign(item,{id:'preview-'+(++seq),kind:'event',date:stamp(n),endDate:stamp(n),endTime:two(Math.floor(end/60))+':'+two(end%60),calendar:'Default',location:item.place,importance:0,reminder:'15 minutes before',category:'Standard event',repeat:'Once',color:'#5ba6a0',allDay:false,notes:''})
}
function applyRecords(records,old){
 const prior=new Map(old.map(item=>[item.id,item]));
 const current=old.find(item=>item===activeItem);
 const changed=records.find(item=>!prior.has(item.id)||prior.get(item.id).date!==item.date);
 const buckets=new Map();
 for(const item of records){
  const original=prior.get(item.id);
  const n=item.date?dayNumber(item.date):(original?.previewDay??day);
  if(!Number.isFinite(n))continue;
  if(!model.has(n))list(n);
  const mins=(Date.parse((item.endDate||item.date)+'T'+item.endTime+'Z')-Date.parse(item.date+'T'+item.time+'Z'))/60000;
  item.previewDay=n;item.place=item.location||'';
  item.length=item.kind==='todo'?'目标':item.allDay?'全天':mins>0?(mins%60===0?mins/60+' 小时':mins+' 分钟'):'';
  if(!buckets.has(n))buckets.set(n,[]);
  buckets.get(n).push(original?Object.assign(original,item):item);
 }
 for(const [n,items] of model){
  const keep=items.filter(item=>!prior.has(item.id));
  model.set(n,keep.concat(buckets.get(n)||[]).sort((a,b)=>(a.time||'').localeCompare(b.time||'')));
 }
 if(current&&!records.some(item=>item.id===current.id)){activeItem=null;left=duration;end=0}
 if(changed?.date){day=dayNumber(changed.date);if(day<week-2||day>week+4)week=day}
 goal=Math.max(0,list().indexOf(activeItem));
}
async function showItemEditor(i){
 if(!editorFrame.hidden)return;
 const trigger=document.activeElement;
 const id=i===null?null:list()[i].id;
 const records=Array.from(model.values()).flat();
 await ready;
 if(!editorFrame.hidden)return;
 editorFrame.hidden=false;
 document.querySelector('#shell').inert=true;
 history.pushState({atelierEditor:true},'');
 editorFrame.contentWindow.beginEdit({records,id,date:stamp(day),theme,task:tab===2},updated=>{
  editorFrame.hidden=true;
  document.querySelector('#shell').inert=false;
  if(history.state?.atelierEditor)history.back();
  if(JSON.stringify(updated)!==JSON.stringify(records)){applyRecords(updated,records);render()}
  if(trigger?.isConnected)trigger.focus({preventScroll:true});
 });
}
window.addEventListener('popstate',()=>{
 if(editorFrame.hidden)return;
 editorFrame.contentWindow.dismissEdit();
 setTimeout(()=>{if(!editorFrame.hidden&&!history.state?.atelierEditor)history.pushState({atelierEditor:true},'')},60);
});
