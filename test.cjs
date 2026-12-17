// Run with Node 20+ from the project directory. Does not contact an external API.
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const source=['ui','generator','vision','ocr','app','tools'].map(n=>fs.readFileSync('dist/'+n+'.js','utf8')).join('\n');
const els={};
const mock=()=>({innerHTML:'',style:{},classList:{remove(){},add(){}},clientWidth:870,scrollTop:0,scrollTo(){},insertAdjacentHTML(pos,html){this.innerHTML+=html}});
const document={querySelector:k=>els[k]??=mock(),querySelectorAll:()=>[],createElement:mock,head:{append(){}},addEventListener(){}};
const runs=[];
const ctx={assert,document,window:{addEventListener(){}},indexedDB:{open(){return {}}},getComputedStyle:()=>({paddingLeft:'30px'}),innerWidth:1400,structuredClone,Blob,TextEncoder,console,AbortSignal,URL,setTimeout:()=>1,clearTimeout(){},fetch:async src=>{if(src==='https://example.test/'){return {ok:true,json:async()=>({rows:[{name:'Bound value'}]})}}return new Response(fs.readFileSync('dist/'+src),{headers:{'Content-Type':'image/jpeg'}})},capture:b=>runs.push(b)};
const tests=`
(async()=>{
 assert($('#board').innerHTML.includes("Beyond the"));
 assert($('#left').innerHTML.includes("Upload design"));
 assert($('#right').innerHTML.includes("Typography"));
 assert(!$('#board').innerHTML.includes("undefined"));
 let start=p.nodes.length; add("Input",100,150);assert.equal(p.nodes.length,start+1);
 travel(undo,redo);assert.equal(p.nodes.length,start);travel(redo,undo);assert.equal(p.nodes.length,start+1);
 snapshot("Original");p.name="Edited";assert.equal(versions[0].data.name,"Roam Travel");
 for(const t of types){add(t,400,100);assert.equal(current().type,t)}
 device='phone';draw();assert(!$('#board').innerHTML.includes("NaN"));
 console.log('PASS editor initialization, components, undo/redo, history, mobile geometry');
 const w=620,h=460,data=new Uint8ClampedArray(w*h*4).fill(255);
 function rect(x,y,b,l,outline=false){for(let r=y;r<y+l;r++)for(let c=x;c<x+b;c++){
 if(outline&&r>y+1&&c>x+1&&c<x+b-2&&r<y+l-2)continue;
 data.fill(0,(r*w+c)*4,(r*w+c)*4+3)
 }}
 rect(20,40,251,4);rect(20,90,115,36,true);rect(300,50,260,205,true);rect(20,290,389,36,true);rect(20,390,551,3);
 let {blocks}=regions(data,w,h,true);let classes=blocks.map(r=>shapeType(r,true,w));
 for(let kind of ['Heading','Button','Image','Input','Divider'])assert(classes.includes(kind),kind);
 assert.equal(regions(data,w,h,false).blocks.length,5);
 console.log('PASS synthetic sketch and screenshot segmentation',classes);
 let sample=fresh();sample.nodes.push(element('Button',20,90,115,36,'Button'));
 overlayText(sample,[{x:32,y:99,w:52,h:11,text:'Register'}],1);
 assert.equal(sample.nodes[0].text,'Register');console.log('PASS OCR line alignment');
 p=demo();p.nodes.push(element('Text',0,0,400,60,'<script>alert("hi")</script>'));
 p.nodes.push(element('Link',0,0,400,60,'Click',{href:'javascript:alert(1)'}));
 p.tables=[{name:'customers',fields:[{name:'id',type:'INTEGER',pk:true}]},{name:'orders',fields:[{name:'id',type:'INTEGER',pk:true},{name:'user_id',type:'INTEGER',ref:'customers'}]}];
 p.apis=[{method:'GET',path:'rows.0.name',url:'https://example.test/',target:'hero'}];
 let target={};await bindAPI(p.apis[0],{getElementById:()=>target});assert.equal(target.textContent,'Bound value');
 const out=files(p);assert(!out['index.html'].includes('javascript:'));assert(out['index.html'].includes('&lt;script&gt;'));assert(out['App.jsx'].includes("export default function"));assert(out['styles.css'].includes('@container'));assert(out['schema.sql'].includes('REFERENCES'));assert(out['api.js'].includes('endpoints.forEach'));
 console.log('PASS mock API response binding, escaped markup, generated React, SQL and CSS');
 saveFile=(name,blob)=>capture(blob);await exportSite(p);
 console.log('PASS complete website export');
})()
`;
(async()=>{
 await vm.runInNewContext(source+'\n'+tests,ctx);
 const zip=Buffer.from(await runs[0].arrayBuffer());
 assert.equal(zip.readUInt32LE(0),0x04034b50);assert.equal(zip.readUInt32LE(zip.length-22),0x06054b50);
 if(process.argv[2])fs.writeFileSync(process.argv[2],zip);
})().catch(err=>{console.error(err);process.exitCode=1})
