'use strict';
async function applyOCR(image,page){
 const blob=await new Promise(resolve=>image.toBlob(resolve,'image/png'));
 const res=await fetch('/ocr',{method:'POST',body:blob});
 if(!res.ok)throw Error(res.status===503?'Tesseract was not found. Install it and restart start.py, or use local computer vision.':'OCR failed. Check the English language data or use local computer vision.');
 const lines=await res.json();
 if(!lines.length)throw Error('No readable English text. Choose local computer vision to keep editable placeholders.');
 overlayText(page,lines,page.width/image.width)
}
function overlayText(page,lines,s){
 const original=[...page.nodes],used=new Set();
 for(const l of lines){
 const [x,y,w,h]=[l.x,l.y,l.w,l.h].map(v=>Math.round(v*s));
 const cx=x+w/2,cy=y+h/2;
 const candidates=original.filter(n=>!used.has(n.id)&&Math.abs(n.x+n.w/2-cx)<n.w/2+6&&Math.abs(n.y+n.h/2-cy)<n.h/2+6);
 let n=candidates.find(n=>['Button','Input'].includes(n.type))||candidates.find(n=>['Text','Heading'].includes(n.type));
 if(!n){
 if(candidates.some(n=>n.type==='Image'&&n.src))continue;
 n=element(h>32?'Heading':'Text',x,y,w,h);
 page.nodes.push(n)
 }
 used.add(n.id);n.text=l.text;
 if(['Text','Heading'].includes(n.type)){
 n.x=x;n.y=Math.max(0,y-Math.round(h*.15));n.w=Math.min(page.width-x,Math.ceil(w*1.15));n.h=Math.ceil(h*1.45);
 n.size=Math.round(clamp(Math.min(1.18*h,n.w/(l.text.length*.52)),8,120))
 }
 }
}
