'use strict';
let p=demo(), selected='hero',tab='insert',device='desktop',zoom=1,undo=[],redo=[],versions=[],db,saveTimer,editKey='',editTime=0;
const current=()=>p.nodes.find(n=>n.id===selected), copy=structuredClone;
const globalStyle=document.createElement('style');globalStyle.textContent=baseStyle;document.head.append(globalStyle);
const active=v=>v?'active':'';
function openDB(){
 const r=indexedDB.open('webmorph-studio',1);
 r.onupgradeneeded=()=>r.result.createObjectStore('drafts');
 r.onerror=()=>toast('This session cannot autosave. Export before closing.');
 r.onsuccess=()=>{db=r.result;const q=db.transaction('drafts').objectStore('drafts').get('current');q.onsuccess=()=>{
 if(q.result&&!undo.length){p=q.result.p;versions=q.result.versions;selected=q.result.selected;render()}
 }}
}
function persist(){
 $('#saved').innerHTML=icon('cloud',19);clearTimeout(saveTimer);
 saveTimer=setTimeout(()=>{
 if(!db)return;
 const tx=db.transaction('drafts','readwrite');
 tx.objectStore('drafts').put({p,versions,selected},'current');
 tx.onabort=()=>{$('#saved').innerHTML='!';toast('Autosave failed. Export your project before closing.')}
 },180)
}
function snapshot(name){versions.unshift({name,time:new Date().toLocaleString(),data:copy(p)});versions.length=Math.min(12,versions.length)}
function before(key=''){
 if(!key||key!==editKey||Date.now()-editTime>700){undo.push(copy(p));if(undo.length>45)undo.shift();redo=[]}
 editKey=key;editTime=Date.now()
}
function change(fn){before();fn();render();persist()}
function travel(from,to){if(!from.length)return;to.push(copy(p));p=from.pop();editKey='';render();persist()}
function replaceProject(next){
 snapshot('Before opening '+next.name);change(()=>{p=next;selected=p.nodes[0]?.id;device='desktop';zoom=1;tab='layers';$('#scroll').scrollTo(0,0)})
}
function header(){
 $('#project').innerHTML='<span>'+esc(p.name)+'</span>'+icon('down',15);
 $('#mode').innerHTML=btn('design','design','Design','active')+btn('code','code','Code');
 $('#actions').innerHTML=btn('undo','undo','','','Undo (Ctrl+Z)')+btn('redo','redo','','','Redo (Ctrl+Y)')+'<span class="sep"></span>'+btn('preview','preview','Preview','border')+btn('export','download','Export ZIP','primary');
 $('[data-act=undo]').disabled=!undo.length;$('[data-act=redo]').disabled=!redo.length
}
function sidebar(){
 $('#left').innerHTML=`<div class="tabs">${btn('insert','insert','Insert',active(tab==='insert'))}${btn('layers','layers','Layers',active(tab==='layers'))}</div>`+
 (tab==='insert'?`<div class="block"><button class="drop" data-act="upload">${icon('upload',28)}<strong>Upload design</strong><small>Screenshot or wireframe</small></button>
 <button class="try" data-act="sketch">Try a sample sketch</button>
 <h3 style="margin-top:16px">Components</h3><div class="palette">${types.map(t=>`<button draggable="true" class="tile" data-act="add:${t}">${icon(t,22)}${t==='Box'?'Container':t}</button>`).join('')}</div></div>`:
 `<div class="layers">${btn('deselect','page','Page settings',active(!current()))}${[...p.nodes].reverse().map(n=>`<button class="${active(n.id===selected)}" data-act="select:${n.id}">${icon(n.type,16)}<span>${esc(n.text||n.type)}</span></button>`).join('')}</div>`)+
 `<div class="tools"><h3>Project tools</h3>${btn('database','db','Database')}${btn('api','api','API builder')}${btn('history','history','Version history')}</div>`;
 $$('.tile').forEach(b=>b.ondragstart=e=>e.dataTransfer.setData('text/plain',b.dataset.act));
}
function draw(){
 const phone=device==='phone',pad=parseFloat(getComputedStyle($('#scroll')).paddingLeft);
 const view=phone?390:device==='tablet'?768:p.width;
 const w=Math.max(200,Math.min(view,$('#scroll').clientWidth-pad*2)*zoom);
 $('#page').style.width=w+'px';
 $('#toolbar').innerHTML=['desktop','tablet','phone'].map(t=>btn('device:'+t,t,'',active(device===t),t[0].toUpperCase()+t.slice(1))).join('')+'<span class="sep"></span>'+btn('out','minus','','','Zoom out')+btn('fit','',Math.round(w/view*100)+'%','zoom','Fit to canvas')+btn('in','plus','','','Zoom in')+'<span class="sep"></span>'+btn('fit','fit','','','Fit to canvas');
 $('#caption').innerHTML=`<span>${icon('home',15)} Home</span><span>${view} px</span>`;
 const mob=phone?mobile(p):null,base=phone?390:p.width;
 const board=$('#board');board.style.background=p.bg;board.style.height=w*(mob?mob.height:p.height)/base+'px';
 const sel=current();
 board.innerHTML=p.nodes.map(n=>`<div data-node="${n.id}" class="item ${n.type} ${n.id===selected?'chosen':''}" style="${esc(style(n,base,mob?.boxes[n.id]||n))}">${n.type==='Image'?`<img draggable="false" style="width:100%;height:100%;object-fit:cover;border-radius:inherit;pointer-events:none" src="${esc(n.src||'scene1.jpg')}" alt="">`:inner(n)} </div>`).join('');
 if(sel){
 const b=mob?.boxes[sel.id]||sel,s=w/base;
 board.insertAdjacentHTML('beforeend',`<div id="selection" style="left:${b.x*s}px;top:${b.y*s}px;width:${b.w*s}px;height:${b.h*s}px"><b>${icon(sel.type,13)}${sel.type}</b><i></i><i class="r"></i><i class="b"></i><i class="r b"></i></div>`)
 }
 $('#mobile').innerHTML=btn('left','insert','Insert')+btn('right','sliders','Properties')+btn('code','code','Code')+btn('history','history','History')
}
const numeric={x:[0,2000],y:[0,20000],w:[8,2000],h:[1,20000],width:[650,2000],height:[100,20000],size:[6,280],weight:[100,900],line:[.6,4],spacing:[-12,30],radius:[0,500],opacity:[0,100]};
function inspector(){
 const n=current(),obj=n||p;
 const field=(k,l,unit='',prefix='')=>`<label>${l}<span class="control">${prefix}<input type="number" min="${numeric[k][0]}" max="${numeric[k][1]}" step="${['line','spacing'].includes(k)?.1:1}" data-key="${k}" value="${obj[k]}">${unit}</span></label>`;
 const swatch=(k,l,cls='wide')=>`<label class="${cls}">${l}<span class="control"><input type="color" aria-label="${l}" data-key="${k}" value="${obj[k]||'#ffffff'}"><input aria-label="${l} hex" type="text" data-key="${k}" value="${obj[k]?.toUpperCase()||''}" placeholder="None" maxlength="7">${k==='bg'&&n?btn('clearbg','x','','','Clear fill'):''}</span></label>`;
 const select=(k,l,arr,cls='')=>`<label class="${cls}">${l}<select data-key="${k}">${options(arr,obj[k])}</select></label>`;
 const section=(title,fields)=>`<details open><summary>${title}${icon('down',16)}</summary><div class="fields">${fields}</div></details>`;
 const visual=n&&['Image','Box','Divider'].includes(n.type);
 $('#right').innerHTML=`<div class="paneltitle">Properties ${icon('sliders',18)}</div>`+
 (!n?`<div class="headpart"><strong>Home page</strong><p class="sub">Select a layer to edit it, or drag a component onto the page.</p></div>`+section('Canvas',field('width','Width','px')+field('height','Height','px')+swatch('bg','Background')):
 `<div class="headpart"><div class="typebar"><span class="typeicon">${icon(n.type)}</span><select aria-label="Component type" data-key="type">${options(types,n.type)}</select>${btn('duplicate','copy','','','Duplicate layer')}${btn('delete','trash','','','Delete layer')}</div>
 ${!visual||n.type==='Image'?`<label>${n.type==='Image'?'Alt text':n.type==='Input'?'Placeholder':'Content'}<textarea data-key="text">${esc(n.text)}</textarea></label>`:''}
 ${n.type==='Image'?btn('image','upload','Replace image','border'):''}
 ${['Link','Button'].includes(n.type)?`<label>Link or #layer<input data-key="href" value="${esc(n.href)}"></label>`:''}</div>`+
 (!visual?section('Typography',select('font','Font family',fonts,'wide')+field('size','Size','px')+select('weight','Weight',[[400,'Regular'],[500,'Medium'],[600,'Semi bold'],[700,'Bold'],[800,'Extra bold']])+field('line','Line height','×')+field('spacing','Spacing','px')+
 `<div class="wide switch">${['left','center','end','justify'].map(a=>btn('align:'+a,a,'',active(n.align===a),a==='end'?'Right':a)).join('')}<span class="sep"></span>${btn('italic','italic','',active(n.italic),'Italic')}${btn('underline','underline','',active(n.underline),'Underline')}</div>`+swatch('color','Text color')):'')+
 section('Layout',field('x','X position','px')+field('y','Y position','px')+field('w','Width','px')+field('h','Height','px')+`<div class="wide switch">${btn('back','down','Backward')}${btn('front','up','Forward')}</div>`)+
 section('Appearance',swatch('bg','Fill')+field('radius','Radius','px')+field('opacity','Opacity','%')+(n.type==='Image'?btn('shade','eye','Darken',active(n.shade)):''))+
 `<div class="block">${btn('deselect','page','Page settings','border')}<p class="sub">Layer ID &nbsp; #${esc(n.id)}</p></div>`)
}
function render(){header();sidebar();draw();inspector()}
function bounds(n){
 n.w=clamp(n.w,8,p.width);n.h=clamp(n.h,1,p.height);
 n.x=clamp(n.x,0,p.width-n.w);n.y=clamp(n.y,0,p.height-n.h)
}
$('#right').oninput=e=>{
 const k=e.target.dataset.key;if(!k)return;
 const n=current(),o=n||p;let v=e.target.value;
 if(numeric[k]){if(v==='')return;v=clamp(v,...numeric[k])}
 if(['bg','color'].includes(k)){v=color(v,null);if(!v)return;e.target.parentElement.querySelectorAll('input').forEach(i=>{if(i!==e.target)i.value=v})}
 before(selected+k);
 if(k==='type'){
 const next=element(v,n.x,n.y,n.w,n.h,n.text,{id:n.id,src:n.src});
 p.nodes[p.nodes.indexOf(n)]=next;
 p.apis=p.apis.filter(a=>(a.target!==n.id||['Text','Heading'].includes(v))&&(a.trigger!==n.id||['Button','Link'].includes(v)));
 inspector()
 }
 else o[k]=v;
 if(n)bounds(n);else p.nodes.forEach(bounds);
 draw();header();if(tab==='layers')sidebar();persist()
};
$('#right').onchange=e=>{let k=e.target.dataset.key;if(numeric[k]||['bg','color'].includes(k))e.target.value=(current()||p)[k]};
function add(t,x,y){
 if(!types.includes(t))return;
 const [w,h,s]=({Heading:[430,78,'New heading'],Text:[350,78,'Write something here.'],Image:[350,230,'Landscape'],Button:[185,56,'Click here'],Input:[320,54,'Your email'],Link:[170,36,'Learn more'],Box:[355,230,''],Divider:[460,2,'']})[t];
 let n=element(t,Math.round((x??p.width/2)-w/2),Math.round((y??($('#scroll').scrollTop+230)*p.width/$('#board').clientWidth)-h/2),w,h,s);
 bounds(n);change(()=>{p.nodes.push(n);selected=n.id});closeRails();if(innerWidth<=1010||device==='phone')reveal()
}
function reveal(){document.querySelector('.chosen')?.scrollIntoView({block:'nearest',inline:'nearest'})}
function closeRails(){$$('aside').forEach(a=>a.classList.remove('shown'))}
function projectMenu(){
 dialog('Project settings',`<label>Project name<input id="name" maxlength="48" value="${esc(p.name)}"></label><div class="row">${btn('rename','check','Save name','primary')}${btn('deselect','page','Page settings','border')}</div><p>Opening a new page saves the current design in version history.</p><div class="row">${btn('new','plus','Blank page','border')}${btn('sample','Image','Roam sample','border')}</div>`)
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-act]');if(!b)return;
 const [a,v]=b.dataset.act.split(':'),n=current(),d=$('#modal');
 switch(a){
 case 'left':case 'right':{let t=$('#'+a),open=!t.classList.contains('shown');closeRails();t.classList.toggle('shown',open);break}
 case 'close':d.close();break;
 case 'design':closeRails();break;
 case 'project':projectMenu();break;
 case 'rename':change(()=>p.name=$('#name').value.trim()||'Untitled project');d.close();break;
 case 'new':case 'sample':replaceProject(a==='new'?fresh():demo());d.close();closeRails();break;
 case 'deselect':d.close();selected=null;render();if(innerWidth<=1010){closeRails();$('#right').classList.add('shown')}break;
 case 'insert':case 'layers':tab=a;sidebar();break;
 case 'select':selected=v;render();closeRails();reveal();break;
 case 'add':add(v);break;
 case 'undo':travel(undo,redo);break;
 case 'redo':travel(redo,undo);break;
 case 'device':device=v;zoom=1;$('#scroll').scrollTo(0,0);draw();break;
 case 'in':case 'out':case 'fit':zoom=a==='fit'?1:clamp(zoom+(a==='in'?.1:-.1),.4,2.5);draw();break;
 case 'duplicate':if(n)change(()=>{const m={...n,id:uid(),x:n.x+22,y:n.y+24};bounds(m);p.nodes.push(m);selected=m.id});break;
 case 'delete':if(n)change(()=>{p.nodes=p.nodes.filter(m=>m!==n);p.apis=p.apis.filter(c=>c.target!==n.id&&c.trigger!==n.id);selected=null});break;
 case 'align':change(()=>n.align=v);break;
 case 'clearbg':change(()=>n.bg='');break;
 case 'italic':case 'underline':case 'shade':change(()=>n[a]=!n[a]);break;
 case 'front':case 'back':change(()=>{const i=p.nodes.indexOf(n);p.nodes.splice(i,1);p.nodes.splice(Math.max(0,i+(a==='front'?1:-1)),0,n)});break;
 case 'upload':case 'image':$('#picker').onchange=()=>loadImage($('#picker').files[0],a==='image'?n:null);$('#picker').value='';$('#picker').click();break;
 case 'export':try{await exportSite(p);toast('Website ZIP created')}catch(err){toast('Could not package images. Start the local server and retry.')}break;
 default:toolAction(a,v)
 }
});
document.addEventListener('dragover',e=>{if(e.dataTransfer.types.includes('Files')||e.target.closest('#board'))e.preventDefault()});
document.addEventListener('drop',e=>{
 const r=$('#board').getBoundingClientRect();
 if(e.dataTransfer.files.length){e.preventDefault();loadImage(e.dataTransfer.files[0]);return}
 const v=e.dataTransfer.getData('text/plain');
 if(!v.startsWith('add:')||!e.target.closest('#board'))return;e.preventDefault();
 if(device==='phone'){toast('Place components on the desktop layout.');return}
 add(v.split(':')[1],(e.clientX-r.left)*p.width/r.width,(e.clientY-r.top)*p.width/r.width)
});
let drag;
$('#scroll').onpointerdown=e=>{
 if(e.button!==0)return;
 closeRails();const target=e.target.closest('[data-node]'),resize=e.target.matches('.r.b');
 if(!target&&!resize){if(e.target.closest('#board')||e.target.id==='scroll'){selected=null;render()}return}
 if(target)selected=target.dataset.node;const n=current();draw();inspector();if(tab==='layers')sidebar();
 if(device==='phone')return;
 drag={n,resize,start:{...n},x:e.clientX,y:e.clientY,active:false,scale:p.width/$('#board').getBoundingClientRect().width};
 e.currentTarget.setPointerCapture(e.pointerId)
};
$('#scroll').onpointermove=e=>{
 if(!drag)return;const {n,start,scale,x,y,resize}=drag,dx=Math.round((e.clientX-x)*scale),dy=Math.round((e.clientY-y)*scale);
 if(!drag.active){if(Math.abs(dx)+Math.abs(dy)<3)return;before();drag.active=true}
 if(resize){n.w=clamp(start.w+dx,8,p.width-n.x);n.h=clamp(start.h+dy,2,p.height-n.y)}
 else{n.x=start.x+dx;n.y=start.y+dy;bounds(n)}
 draw();for(let k of ['x','y','w','h'])$('[data-key='+k+']').value=n[k]
};
$('#scroll').onlostpointercapture=()=>{if(drag?.active){header();persist()}drag=null};
document.addEventListener('keydown',e=>{
 if($('#modal').open||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
 const key=e.key.toLowerCase(),mod=e.ctrlKey||e.metaKey;
 if(mod&&['z','y','d','s'].includes(key)){
 e.preventDefault();if(key==='s'){snapshot('Saved version');persist();toast('Version saved')}
 else if(key==='d')$('[data-act=duplicate]')?.click();else $('[data-act='+(key==='y'||e.shiftKey?'redo':'undo')+']').click();return
 }
 const n=current();
 if(key==='escape'){closeRails();selected=null;render()}
 if(n&&['delete','backspace'].includes(key))$('[data-act=delete]').click();
 if(n&&key.startsWith('arrow')&&device!=='phone'){e.preventDefault();before('arrow');const a=e.shiftKey?10:1;n.x+=key==='arrowleft'?-a:key==='arrowright'?a:0;n.y+=key==='arrowup'?-a:key==='arrowdown'?a:0;bounds(n);render();persist()}
});
window.addEventListener('resize',()=>{closeRails();draw()});
render();openDB();
