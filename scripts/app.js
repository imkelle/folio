const storageKey='folio-v1';
const statuses=['In progress','Planned','Completed','On hold','Dropped'];
const formats=['Anime','Manga'];
const examples=[
 ['Crimson Eclipse','Anime',7,12,9],
 ['Final Striker','Anime',17,24,8],
 ['Violet Rain','Manga',34,60,9],
 ['The Last Witness','Anime',5,13,8],
 ['Zero Shift','Anime',0,24,0],
 ['Snowbound','Manga',82,82,10]
].map(([title,kind,progress,total,rating],art)=>({
 title,kind,progress,total,rating,art,id:'demo-'+art,demo:true,notes:'',image:'',
 status:progress===0?'Planned':progress===total?'Completed':'In progress'
}));
const valid=i=>formats.includes(i.kind)&&statuses.includes(i.status)&&
 [i.progress,i.total,i.rating].every(n=>Number.isInteger(n)&&n>=0&&n<=999999)&&
 (!i.total||i.total>=i.progress)&&i.rating<=10&&typeof i.notes==='string'&&
 Number.isInteger(i.art)&&i.art>=-1&&i.art<6&&typeof i.image==='string'&&
 (!i.image||/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(i.image));
const clean=rows=>rows;
let items=loadItems(),category='All',filter='All statuses',feature='',stats=false;
const main=$('main');
const unit=i=>i.kind==='Anime'?'Episode':'Chapter';
const progressText=i=>(i.kind==='Anime'?'Ep. ':'Ch. ')+i.progress+' / '+(i.total||'?');
function artwork(i){
 if(i.image)return '<span class="art" style="background-image:url('+i.image+')"></span>';
 if(i.art>=0){
  const labels=['Crimson<br>Eclipse','Final<br>Striker','Violet<br>Rain','The Last<br>Witness','Zero<br>Shift','Snow<br>bound'];
  return '<span aria-hidden="true" class="art poster a'+i.art+'"><b>'+labels[i.art]+'</b></span>';
 }
 const hue=Array.from(i.title).reduce((a,b)=>a+b.codePointAt(0),0)%360;
 return '<span class="fallback" style="--tone:'+hue+'">'+esc(i.title[0].toUpperCase())+'</span>';
}
function card(i){
 const done=i.status==='Completed';
 return '<article class="card"><button class="cover" aria-label="Edit '+esc(i.title)+'" data-edit="'+i.id+'">'+artwork(i)+
 '<span class="badge">'+i.kind+'</span>'+(i.rating?'<span class="score">'+icon('star',13)+i.rating+'</span>':'')+
 '</button><h3><button data-edit="'+i.id+'">'+esc(i.title)+'</button></h3><div class="row progress"><div><small>'+
 (i.status==='In progress'?progressText(i):i.status+' · '+i.progress)+
 '</small><div class="track"><i style="width:'+(done?100:i.total?100*i.progress/i.total:0)+'%"></i></div></div>'+
 '<button class="icon" '+(done?'disabled':'')+' aria-label="Add one for '+esc(i.title)+'" data-step="'+i.id+'">'+icon(done?'check':'add')+'</button></div></article>';
}
function hero(i,choices){
 const next=i.status==='Completed'?'':('<button class="primary" data-step="'+i.id+'">'+icon('check')+'Log '+(i.kind==='Anime'?'ep. ':'ch. ')+(i.progress+1)+'</button>');
 return '<section id="hero">'+artwork(i)+'<div><div class="eyebrow">'+icon(i.kind==='Anime'?'play':'book',16)+
 (i.status==='In progress'?(i.kind==='Anime'?'Continue watching':'Continue reading'):i.status)+'</div><h1>'+esc(i.title)+'</h1><p>'+
 i.kind+' &nbsp;·&nbsp; '+unit(i)+' '+i.progress+(i.total?' of '+i.total:'')+(i.demo?' &nbsp;·&nbsp; Sample':'')+
 '</p><div class="actions">'+next+'<button class="secondary" data-edit="'+i.id+'">'+icon('edit',16)+'Edit details</button></div></div>'+
 '<div class="dots">'+(choices.length>1?choices.map(t=>'<button data-pick="'+t.id+'" class="'+(i.id===t.id?'now':'')+'" aria-label="Feature '+esc(t.title)+'"><b></b></button>').join(''):'')+'</div></section>';
}
function overview(){
 const totals=[['Anime titles',items.filter(i=>i.kind==='Anime').length],['Manga titles',items.filter(i=>i.kind==='Manga').length],
 ['Episodes watched',items.reduce((s,i)=>s+(i.kind==='Anime'?i.progress:0),0)],['Chapters read',items.reduce((s,i)=>s+(i.kind==='Manga'?i.progress:0),0)]];
 return '<h1>Collection stats</h1><div class="metrics">'+totals.map(([label,n])=>'<div><small>'+label+'</small><strong>'+n+'</strong></div>').join('')+'</div><p class="sub">'+items.filter(i=>i.status==='Completed').length+' completed · '+items.filter(i=>i.status==='In progress').length+' in progress'+(items.some(i=>i.demo)?' · Includes sample entries':'')+'</p>';
}
function render(){
 const q=$('query').value.toLowerCase().trim();
 const list=items.filter(i=>(category==='All'||i.kind===category)&&(filter==='All statuses'||filter===i.status)&&i.title.toLowerCase().includes(q));
 const picks=list.filter(i=>i.status==='In progress');
 const choices=(picks.length?picks:list).slice(0,6);
 const top=choices.find(i=>i.id===feature)||choices[0];
 const showHero=!stats&&!q&&top&&list.length>1;
 const shelf=showHero&&list.length>1?list.filter(i=>i.id!==top.id):list;
 $('other').classList.toggle('active',stats);$('home').classList.toggle('active',!stats);
 main.innerHTML=(stats?overview():showHero?hero(top,choices):'')+
 '<section class="row toolbar"><h2>My library</h2><span class="total">'+list.length+'</span><div class="tabs push">'+['All',...formats].map(t=>'<button data-kind="'+t+'" class="'+(category===t?'active':'')+'">'+t+'</button>').join('')+
 '</div><select id="filter" aria-label="Filter status">'+options(['All statuses',...statuses],filter)+'</select></section>'+
 (list.length?'<div class="shelf">'+shelf.map(card).join('')+'</div>':'<div class="empty"><h2>'+(items.length?'No matching titles':'Start your collection')+'</h2><button class="primary" id="empty">'+(items.length?'Reset filters':'Add your first title')+'</button></div>')+
 (items.some(i=>i.demo)?'<button class="sample" id="samples">Manage sample titles and backups</button>':'');
 $('filter').onchange=e=>{filter=e.target.value;feature='';render()};
 if($('samples'))$('samples').onclick=dataTools;
 if($('empty'))$('empty').onclick=()=>items.length?resetView():edit();
}
function resetView(){category='All';filter='All statuses';feature='';$('query').value='';render()}
$('home').onclick=()=>{stats=false;resetView()};
$('other').onclick=()=>{stats=true;resetView()};
main.onclick=e=>{
 const button=e.target.closest('button');if(!button)return;
 const d=button.dataset;
 if(d.kind){category=d.kind;feature='';render()}
 if(d.pick){feature=d.pick;render()}
 if(d.edit)edit(items.find(i=>i.id===d.edit));
 if(d.step){
  const item=items.find(i=>i.id===d.step);if(!item||item.status==='Completed'||item.progress>=999999)return;
  const progress=item.progress+1;
  const status=progress===item.total?'Completed':'In progress';
  const updated={...item,progress,status,demo:false};
  const before={category,filter,feature,query:$('query').value};
  if(storeItems(items.map(i=>i===item?updated:i),item.title+' · '+(status==='Completed'?status:progressText(updated)))){
   category=before.category;filter=before.filter;feature=before.feature;$('query').value=before.query;render();
  }
 }
};
function edit(old){
 const item=old||{id:uid(),kind:'Anime',title:'',status:'In progress',progress:0,total:0,rating:0,art:-1,image:'',notes:''};
 show(old?'Edit title':'Add title','<form id="editor"><label>Title<input required autofocus id="title" maxlength="100" value="'+esc(item.title)+'" placeholder="Series name"></label>'+
 '<div class="row"><label>Format<select id="kind">'+options(formats,item.kind)+'</select></label><label>Status<select id="status">'+options(statuses,item.status)+'</select></label></div>'+
 '<div class="row"><label><span id="unit"></span><input type="number" id="progress" min="0" max="999999" required value="'+item.progress+'"></label><label>Total<input type="number" min="1" max="999999" id="total" placeholder="Unknown" value="'+(item.total||'')+'"></label><label>Score / 10<input type="number" min="1" max="10" id="rating" placeholder="—" value="'+(item.rating||'')+'"></label></div>'+
 '<label>Cover image (optional)<input type="file" accept="image/jpeg,image/png,image/webp" id="cover"></label>'+
 '<label>Notes<textarea id="notes" maxlength="2500" placeholder="Where did you leave off?">'+esc(item.notes)+'</textarea></label>'+
 '<div class="actions">'+(old?'<button type="button" class="danger" id="remove">Delete</button>':'')+'<button id="save" class="primary">Save title</button></div></form>');
 $('kind').onchange=()=>$('unit').textContent=$('kind').value==='Anime'?'Episodes':'Chapters';
 $('kind').onchange();
 if(old)$('remove').onclick=()=>removeItem(old);
 $('editor').onsubmit=async e=>{
  e.preventDefault();
  const title=$('title').value.trim(),kind=$('kind').value,total=Number($('total').value);
  if(!title)return alert('Enter a title.');
  let progress=Number($('progress').value),status=$('status').value;
  if(status==='Completed'&&total)progress=total;
  if(total&&progress>total)return alert('Progress exceeds the total.');
  if(progress===total&&total)status='Completed';
  if(progress&&status==='Planned')status='In progress';
  const next={...item,title,kind,total,status,progress,demo:false,notes:$('notes').value,rating:Number($('rating').value)};
  const file=$('cover').files[0],form=e.target;
  if(file){
   $('save').disabled=true;
   try {
    if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>10000000)throw Error();
    const bitmap=await createImageBitmap(file);
    const canvas=document.createElement('canvas'),scale=Math.min(1,720/Math.max(bitmap.width,bitmap.height));
    canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));
    canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
    next.image=canvas.toDataURL('image/jpeg',0.8);
   } catch {form.querySelector('#save').disabled=false;return alert('Use a valid JPEG, PNG or WebP of up to 10 MB.')}
   if(!modal.open||!form.isConnected)return;
   $('save').disabled=false;
  }
  storeItems([next,...items.filter(i=>i.id!==item.id)],'Title saved');
 };
}
render();
