'use strict';
const types=['Heading','Text','Image','Button','Box','Input','Link','Divider'];
const fonts=['Arial','Georgia','Verdana','Trebuchet MS','Tahoma','Courier New','Times New Roman','Segoe UI'];
const uid=()=> 'n'+Math.random().toString(36).slice(2,10);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,Number(v)||0));
const color=(s,fallback='#20242b')=>/^#[0-9a-f]{6}$/i.test(s)?s:fallback;
const url=s=>/^(https?:\/\/|mailto:|tel:|#)[^\s]*$/i.test(s)?s:'#';
function element(type,x,y,w,h,text='',attrs={}){
 return {id:uid(),type,x,y,w,h,text,font:'Arial',size:type==='Heading'?52:20,weight:['Heading','Button'].includes(type)?700:400,
 line:1.2,spacing:0,align:type==='Button'?'center':'left',color:type==='Button'?'#ffffff':'#192129',
 bg:({Button:'#6944ed',Box:'#ebe7ff',Input:'#ffffff',Divider:'#ced1db',Image:'#e3e6ed'})[type]||'',radius:['Button','Input','Box','Image'].includes(type)?10:0,href:'#',opacity:100,...attrs}
}
const fresh=(name='Untitled project')=>({name,width:1080,height:960,bg:'#ffffff',nodes:[],tables:[],apis:[]});
function demo(){
 let p=fresh('Roam Travel');p.height=1270;
 const e=(...a)=>p.nodes.push(element(...a));
 e('Heading',58,25,178,42,'Roam',{size:35,spacing:-1.6,logo:true});
 ['Destinations','Our story','Contact'].forEach((t,i)=>e('Link',[403,568,698][i],36,[125,100,84][i],24,t,{size:18,weight:500,href:['#trips','#story','#contact'][i]}));
 e('Button',861,22,160,49,'Plan a trip',{bg:'#192722',href:'#contact',radius:30,size:18,weight:600});
 e('Image',0,92,1080,558,'The Dolomites at sunrise',{src:'scene0.jpg',radius:0,shade:true});
 e('Heading',62,191,508,191,'Beyond the\nordinary.',{size:92,weight:700,line:1.01,spacing:-4.1,color:'#ffffff',id:'hero'});
 e('Text',66,408,460,66,'Curated adventures in the world’s most breathtaking places.',{color:'#ffffff',size:23,line:1.4});
 e('Button',66,510,218,58,'Explore trips',{href:'#trips',bg:'#dcf998',color:'#192722',radius:36,size:20,weight:600,compass:true});
 e('Heading',60,708,720,58,'Featured destinations',{size:40,spacing:-1.5,id:'trips'});
 e('Link',903,724,117,28,'View all trips',{href:'#contact',size:18,weight:600,underline:true,align:'end'});
 ['Canadian Rockies','South Iceland','Sahara Desert'].forEach((name,i)=>{
 e('Image',60+326*i,797,308,238,name,{src:'scene'+(i+1)+'.jpg',radius:17});
 e('Heading',60+326*i,1052,308,42,name,{size:26,spacing:-.6})
 });
 e('Divider',60,1122,960,2);
 e('Text',60,1166,596,68,'Roam is an independent team of guides designing small-group trips around the world.',{size:20,id:'story',line:1.4});
 e('Link',749,1166,271,40,'hello@example.com',{align:'end',underline:true,href:'mailto:hello@example.com',id:'contact'});
 return p
}
const logo='<svg width="1.3em" height="1em" viewBox="0 0 44 34" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="4"><path d="M2 29 18 3l16 26H2ZM17 29 30 8l12 21H17Z"/></svg>';
const compass='<svg width="1.2em" height="1.2em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="10"/><path d="m16 8-2.6 5.4L8 16l2.6-5.4Z"/></svg>';
function tag(n){return ({Heading:'h2',Text:'p',Button:'a',Input:'input',Link:'a',Image:'img',Divider:'hr'})[n.type]||'div'}
function inner(n,jsx=false){
 const art=s=>jsx?s.replaceAll('stroke-width','strokeWidth').replaceAll('stroke-linejoin','strokeLinejoin'):s;
 return (n.logo?art(logo):'')+(jsx?'{' +JSON.stringify(n.text)+'}':esc(n.text))+(n.compass?art(compass):'')
}
function markup(n,jsx=false){
 let t=tag(n), att='id="'+n.id+'" '+(jsx?'className':'class')+'="item '+n.type+'"';
 const str=v=>jsx?'{'+JSON.stringify(v)+'}':'"'+esc(v)+'"';
 if(t==='a')att+=' href='+str(url(n.href));
 if(t==='input')return '<input '+att+' placeholder='+str(n.text)+' aria-label='+str(n.text||'Input')+' />';
 if(t==='img')return '<img '+att+' alt='+str(n.text)+' src='+str(n.src||'scene1.jpg')+' />';
 return t==='hr'?'<hr '+att+' />':'<'+t+' '+att+'>'+inner(n,jsx)+'</'+t+'>'
}
// Convert the desktop artboard into rows. Preserve overlaid elements inside full-width artwork.
function mobile(p){
 const boxes={}, sorted=[...p.nodes].sort((a,b)=>a.y-b.y||a.x-b.x),taken=new Set();
 let y=18;
 for(const n of sorted){
 if(taken.has(n.id))continue;
 const children=['Box','Image'].includes(n.type)&&n.w>p.width*.66?sorted.filter(m=>m!==n&&!taken.has(m.id)&&m.y>=n.y&&m.y+m.h<=n.y+n.h&&m.x>=n.x&&m.x+m.w<=n.x+n.w):[];
 if(children.length){
 const top=y;y+=38;
 for(let m of children){stack(m,32);taken.add(m.id)}
 boxes[n.id]={x:0,y:top,w:390,h:y-top+24,size:n.size}; y+=46
 }else stack(n,20)
 }
 function stack(m,margin){
 let w=390-2*margin, size=clamp(m.size*.8,16,m.type==='Heading'?48:23);
 let h=Math.max(30,Math.ceil(size*m.line*m.text.split('\n').reduce((a,l)=>a+Math.max(1,Math.ceil(l.length*size*.53/w)),0))+4);
 if(m.type==='Image'||m.type==='Box')h=clamp(m.h*w/m.w,55,340);
 if(m.type==='Button'||m.type==='Input')h=52;
 if(m.type==='Divider')h=2;
 boxes[m.id]={x:margin,y,w,h,size}; y+=h+(m.type==='Link'?8:18)
 }
 return {boxes,height:y+14}
}
function style(n,width,box=n){
 const unit=v=>+(v/width*100).toFixed(4)+'cqw';
 const vals={left:unit(box.x),top:unit(box.y),width:unit(box.w),height:unit(box.h),'font-size':unit(box.size),'font-weight':n.weight,'font-family':'"'+n.font+'", sans-serif','line-height':n.line,'letter-spacing':unit(n.spacing*box.size/n.size),color:n.color,'text-align':n.align,'border-radius':unit(n.radius),background:n.bg||'transparent',opacity:n.opacity/100};
 if(n.type==='Input')vals.padding='0 0.7em';
 if(n.type==='Button'||n.logo){vals.display='flex';vals['align-items']='center';vals.gap=n.logo?'.2em':'.6em';vals['justify-content']=({left:'flex-start',end:'flex-end'})[n.align]||'center'}
 if(n.italic)vals['font-style']='italic';
 if(n.underline)vals['text-decoration']='underline';
 if(n.shade)vals.filter='brightness(.83)';
 return Object.entries(vals).map(([k,v])=>k+':'+v).join(';')
}
const baseStyle=`.site {container-type:inline-size; width:100%; margin:auto; position:relative}
.art {position:relative;overflow:hidden}
.item {position:absolute;display:block; margin:0; padding:0; box-sizing:border-box; white-space:pre-wrap; overflow-wrap:anywhere; text-decoration:none; border:none;object-fit:cover}
.item svg {flex-shrink:0}
.item.Input {border:1px solid #b6bbc5}
a.item:hover {opacity:.83 !important}
a.Button:hover {transform:translateY(-2px)}
`;
function css(p){
 const mob=mobile(p);
 return 'body {margin:0;background:'+p.bg+'}\nhtml{scroll-behavior:smooth}\n'+baseStyle+'.site {max-width:'+Math.max(1440,p.width)+'px}\n.art {height:'+p.height/p.width*100+'cqw}\n'+p.nodes.map(n=>'#'+n.id+' {'+style(n,p.width)+'}').join('\n')+
 '\n@container (max-width: 640px) {\n.art {height:'+mob.height/390*100+'cqw}\n'+p.nodes.map(n=>'#'+n.id+' {'+style(n,390,mob.boxes[n.id])+'}').join('\n')+'\n}'
}
function sql(p){
 return p.tables.map(t=>'CREATE TABLE "' +t.name+'" (\n'+t.fields.map(f=>'  "'+f.name+'" '+f.type+(f.pk?' PRIMARY KEY':f.required?' NOT NULL':'')+(f.ref?' REFERENCES "'+f.ref+'"("id")':'')).join(',\n')+'\n);').join('\n\n')||'-- Add a table in Database to generate SQL.'
}
async function bindAPI(cfg,root=document){
 const target=root.getElementById(cfg.target);
 if(!target)return;
 async function run(event){
 event?.preventDefault();
 try{
 const r=await fetch(cfg.url,{method:cfg.method,credentials:'omit',signal:AbortSignal.timeout(12000),...(cfg.method==='POST'?{headers:{'Content-Type':'application/json'},body:cfg.body}:{})});
 if(!r.ok)throw Error('HTTP '+r.status);
 const data=await r.json(), v=cfg.path?cfg.path.split('.').reduce((a,k)=>a?.[k],data):data;
 if(v==null)throw Error('Missing field');
 target.textContent=typeof v==='object'?JSON.stringify(v):String(v)
 }catch(e){target.textContent='Request failed · '+e.message}
 }
 if(cfg.trigger){const button=root.getElementById(cfg.trigger);button?.addEventListener('click',run);return ()=>button?.removeEventListener('click',run)}
 else if(cfg.method==='GET')await run()
}
function files(p){
 const wrap=(jsx=false)=>`<main ${jsx?'className':'class'}="site">
  <div ${jsx?'className':'class'}="art">
    ${p.nodes.map(n=>markup(n,jsx)).join('\n    ')}
  </div>
</main>`;
 const start=`<!doctype html>
<html lang="en"><head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(p.name)}</title>`;
 const api=p.apis.length?`${bindAPI.toString()}
const endpoints = ${JSON.stringify(p.apis,null,2)};
`:'';
 return {'index.html':start+`
<link rel="stylesheet" href="styles.css"></head>
<body>
${wrap()}
${api?'<script src="api.js"></script>':''}
</body></html>`,'styles.css':css(p),'App.jsx':`import React, {useEffect} from "react";
import "./styles.css";
${api}
export default function App(){
  ${api?`useEffect(()=>{
    const cleanup=endpoints.map(c=>bindAPI(c));
    return ()=>cleanup.forEach(async p=>(await p)?.());
  },[]);`:''}
  return (
    ${wrap(true)}
  );
}`,'schema.sql':sql(p),...(api?{'api.js':api+'endpoints.forEach(c=>bindAPI(c));'}:{}),
 'react/index.html':start+'</head><body><div id="root"></div><script type="module" src="/main.jsx"></script></body></html>',
 'react/main.jsx':'import React from "react";\nimport {createRoot} from "react-dom/client";\nimport App from "./App.jsx";\ncreateRoot(document.getElementById("root")).render(<App />);',
 'react/package.json':JSON.stringify({name:"webmorph-export",private:true,scripts:{dev:"vite",build:"vite build --base=./"},dependencies:{react:"^18.3.1","react-dom":"^18.3.1",vite:"^6.4.1"}},null,2)}
}
// Store-only ZIP writer with CRC-32 and UTF-8 filenames.
function zip(entries){
 const enc=new TextEncoder(),parts=[],dir=[];let offset=0,bytes=0;
 function head(n,values){const a=new Uint8Array(n),v=new DataView(a.buffer);for(const [i,val,len] of values)v[len===2?'setUint16':'setUint32'](i,val,true);return a}
 for(const [name,raw] of Object.entries(entries)){
 const file=enc.encode(name),data=typeof raw==='string'?enc.encode(raw):raw;
 let crc=-1;for(let b of data){crc^=b;for(let j=0;j<8;j++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}crc=~crc;
 const fields=[[4,20,2],[6,2048,2],[12,33,2],[14,crc],[18,data.length],[22,data.length],[26,file.length,2]];
 parts.push(head(30,[[0,0x04034b50],...fields]),file,data);
 dir.push(head(46,[[0,0x02014b50],[4,20,2],...fields.map(([i,...v])=>[i+2,...v]),[42,offset]]),file);
 offset+=30+file.length+data.length;bytes+=46+file.length
 }
 return new Blob([...parts,...dir,head(22,[[0,0x06054b50],[8,dir.length/2,2],[10,dir.length/2,2],[12,bytes],[16,offset]])],{type:'application/zip'})
}
async function exportSite(p){
 p=structuredClone(p);let asset={},i=0;
 for(const n of p.nodes.filter(n=>n.type==='Image')){
 const src=n.src||'scene1.jpg',r=await fetch(src);
 if(!r.ok)throw Error('Image unavailable');
 const name='image'+(++i)+'.'+({ 'image/png':'png','image/webp':'webp' }[r.headers.get('content-type')?.split(';')[0]]||'jpg');
 asset[name]=asset['react/public/'+name]=new Uint8Array(await r.arrayBuffer());n.src=name
 }
 const out=files(p);out['react/App.jsx']=out['App.jsx'];out['react/styles.css']=out['styles.css'];
 out['README.txt']='Open index.html for the static version. For React, open the react folder in a terminal, run npm install and npm run dev (Node 22 recommended). Import schema.sql into SQLite separately. The schema does not create a backend. Configured API requests require a CORS-enabled endpoint. Replace sample links and addresses before publishing.';
 saveFile((p.name.replace(/[^\w-]+/g,'-')||'Website')+'.zip',zip({...out,...asset}),'application/zip')
}
