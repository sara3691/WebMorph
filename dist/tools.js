'use strict';
function codeView(){
 const codes=files(p);
 dialog('Source code',`<div class="row"><select aria-label="Source file" id="filename">${options(Object.keys(codes))}</select>${btn('copycode','copy','Copy','border')}${btn('export','download','Export ZIP','primary')}</div><pre id="code"></pre>`,'big');
 $('#filename').onchange=()=>$('#code').textContent=codes[$('#filename').value];$('#filename').onchange()
}
function preview(){
 const f=files(p);
 dialog('Live preview',`<div class="switch">${['desktop','tablet','phone'].map(t=>btn('view:'+t,t,'',active(device===t),t)).join('')}</div><iframe title="Website preview" sandbox="allow-scripts"></iframe>`,'full');
 const iframe=$('iframe');iframe.style.width=({desktop:'100%',tablet:'768px',phone:'390px'})[device];
 iframe.srcdoc=f['index.html'].replace('<link rel="stylesheet" href="styles.css">',()=>'<style>'+f['styles.css']+'</style>').replace('<script src="api.js"></script>',()=>'<script>'+f['api.js']?.replace(/<\/script/gi,'<\\/script')+'</script>')
}
function historyView(){
 dialog('Version history',`<p>Versions are saved in this browser. Keep up to 12 snapshots. Restoring a version saves your current design first.</p><div class="row"><label>Version name<input id="version" maxlength="70" value="Version ${versions.length+1}"></label>${btn('saveversion','plus','Save version','primary')}</div>
 <div class="list">${versions.map((v,i)=>`<div class="card"><div class="row"><div><strong>${esc(v.name)}</strong><br><small>${esc(v.time)} · ${v.data.nodes.length} layers</small></div>${btn('restore:'+i,'history','Restore','border')}</div></div>`).join('')||'<small>No versions yet. Press Ctrl+S to save one.</small>'}</div>`)
}
const identifier=s=>/^[a-zA-Z_][a-zA-Z0-9_]{0,49}$/.test(s);
function database(){
 dialog('Database schema',`<p>Design SQLite tables and relationships. Download the SQL or include it in the site export.</p>
 <div class="row"><label>Table name<input placeholder="customers" id="table"></label>${btn('addtable','plus','Add table','primary')}</div>
 <div class="list">${p.tables.map((t,i)=>`<div class="card">
 <div class="row"><strong>${esc(t.name)}</strong>${btn('deltable:'+i,'trash','','danger','Remove table')}</div>
 ${t.fields.map((f,j)=>`<div class="row"><span>${esc(f.name)}</span><small>${f.type} ${f.pk?'· Primary key':f.required?'· Required':''} ${f.ref?'· References '+esc(f.ref)+'.id':''}</small>${f.pk?'':btn('delfield:'+i+'-'+j,'x','','','Remove column')}</div>`).join('')}
 <div class="row" id="t${i}"><label>Column<input placeholder="full_name"></label><label>Type<select>${options(['TEXT','INTEGER','REAL','BLOB','NUMERIC'])}</select></label><label>Reference<select>${options([['','None'],...p.tables.map(a=>[a.name,a.name+'.id'])])}</select></label><label class="check"><input type="checkbox"> Required</label>${btn('addfield:'+i,'plus','Add','border')}</div></div>`).join('')}</div>
 <span class="error" id="error"></span><div class="row"><strong>SQL preview</strong>${btn('sql','download','Save SQL','border')}</div><pre>${esc(sql(p))}</pre>`,'big')
}
function schemaAction(a,v){
 const fail=msg=>$('#error').textContent=msg;
 let [i,j]=(v||'').split('-').map(Number);let t=p.tables[i];
 if(a==='addtable'){
 const name=$('#table').value.trim();
 if(!identifier(name)||/^sqlite_/i.test(name)||p.tables.some(q=>q.name.toLowerCase()===name.toLowerCase()))return fail('Use a unique name starting with a letter or underscore. Avoid the sqlite_ prefix.');
 change(()=>p.tables.push({name,fields:[{name:'id',type:'INTEGER',pk:true}]}))
 }else if(a==='addfield'){
 let [col,req]=$$('#t'+i+' input'),[type,ref]=$$('#t'+i+' select');let name=col.value.trim();
 if(!identifier(name)||t.fields.some(f=>f.name.toLowerCase()===name.toLowerCase()))return fail('Enter a unique column name using letters, numbers and underscores.');
 change(()=>t.fields.push({name,type:ref.value?'INTEGER':type.value,ref:ref.value,required:req.checked}))
 }else if(a==='delfield')change(()=>t.fields.splice(j,1));
 else if(a==='deltable'){
 if(p.tables.some(o=>o!==t&&o.fields.some(f=>f.ref===t.name)))return fail('Remove references to this table first.');
 change(()=>p.tables.splice(i,1))
 }
 database()
}
function apiView(idx){
 const a=p.apis[idx]||{url:'',path:'',method:'GET',body:'{}'};
 const labels=ts=>p.nodes.filter(n=>ts.includes(n.type)).map(n=>[n.id,n.type+' · '+n.text.slice(0,34)+' (#'+n.id+')']);
 dialog('API builder',`<p>Connect a JSON endpoint to a text layer. Use a public, CORS-enabled API. Request settings appear in the exported code, so leave out secrets.</p>
 ${p.apis.map((c,i)=>`<div class="card"><div class="row"><span>${esc(c.method+' '+c.url)}</span>${btn('editapi:'+i,'sliders','Edit','border')}${btn('delapi:'+i,'trash','','danger','Remove binding')}</div></div>`).join('')}
 <div class="row"><label style="flex:.3">Method<select id="method">${options(['GET','POST'],a.method)}</select></label><label>Endpoint<input id="url" type="url" value="${esc(a.url)}" placeholder="https://api.example.org/trips/1"></label></div>
 <label id="bodyfield">JSON request body<textarea id="request">${esc(a.body)}</textarea></label>
 <label>Response field (dot notation)<input id="path" value="${esc(a.path)}" placeholder="data.0.title"></label>
 <div class="row"><label>Trigger<select id="trigger">${options([['','Page load (GET only)'],...labels(['Button','Link'])],a.trigger)}</select></label><label>Display result in<select id="target">${options(labels(['Text','Heading']),a.target)}</select></label></div>
 <span id="error" class="error"></span><div class="row">${btn('test','preview','Test GET','border')}${btn('saveapi:'+(idx??''),'check',idx!=null?'Update binding':'Add binding','primary')}</div><pre id="response" hidden></pre>`,'big');
 $('#method').onchange=()=>{let post=$('#method').value==='POST';$('#bodyfield').hidden=!post;$('[data-act=test]').disabled=post};$('#method').onchange()
}
async function apiAction(a,v){
 const c={};for(let k of ['method','url','path','target','trigger'])c[k]=$('#'+k).value.trim();
 c.body=c.method==='POST'?$('#request').value:'';
 const err=$('#error');err.textContent='';
 try{
 const u=new URL(c.url);
 if(u.protocol!=='https:'&&!(['localhost','127.0.0.1'].includes(u.hostname)&&u.protocol==='http:')||u.username||u.password)throw Error('Use an HTTPS or localhost endpoint without credentials.');
 if(c.method==='POST'){JSON.parse(c.body);if(!c.trigger)throw Error('Choose a button or link for POST.')}
 if(a==='test'){
 if(c.method!=='GET')return;
 const area=$('#response');area.hidden=false;area.textContent='Loading…';
 const r=await fetch(c.url,{credentials:'omit',signal:AbortSignal.timeout(10000)});
 if(!r.ok)throw Error('HTTP '+r.status);
 let data=await r.json();if(c.path)data=c.path.split('.').reduce((o,k)=>o?.[k],data);
 area.textContent=JSON.stringify(data,null,2)?.slice(0,6000)||'Field missing';return
 }
 if(!c.target)throw Error('Add a text or heading layer first.');
 change(()=>{if(v==='')p.apis.push(c);else p.apis[v]=c});apiView()
 }catch(e){err.textContent=e.message;if($('#response'))$('#response').hidden=true}
}
async function toolAction(a,v){
 switch(a){
 case 'code':codeView();break;
 case 'copycode':try{await navigator.clipboard.writeText($('#code').textContent);$('[data-act=copycode]').textContent='Copied'}catch{window.getSelection().selectAllChildren($('#code'))}break;
 case 'preview':preview();break;
 case 'view':$('iframe').style.width=({desktop:'100%',tablet:'768px',phone:'390px'})[v];$$('.full .switch button').forEach(b=>b.classList.toggle('active',b.dataset.act==='view:'+v));break;
 case 'history':historyView();break;
 case 'saveversion':snapshot($('#version').value.trim()||p.name);persist();historyView();break;
 case 'restore':{const restored=copy(versions[v].data);replaceProject(restored);$('#modal').close();toast('Version restored');break}
 case 'database':database();break;
 case 'addtable':case 'deltable':case 'addfield':case 'delfield':schemaAction(a,v);break;
 case 'sql':saveFile('schema.sql',sql(p),'text/plain');break;
 case 'api':apiView();break;
 case 'editapi':apiView(v);break;
 case 'delapi':change(()=>p.apis.splice(v,1));apiView();break;
 case 'test':case 'saveapi':await apiAction(a,v);break;
 case 'convert':await convert();break;
 case 'sketch':sketchExample();break
 }
}
