'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;");
const icons={
down:'M6 9l6 6 6-6',up:'M6 15l6-6 6 6',right:'M9 6l6 6-6 6',
plus:'M12 5v14M5 12h14',minus:'M5 12h14',x:'M6 6l12 12M6 18L18 6',
design:'M3 5l6 16 3-7 7-3zM14 4V2M19 7l2-2M20 13h2',code:'M7 6l-6 6 6 6M17 6l6 6-6 6M14 3l-4 18',
undo:'M9 4L3 10l6 6M3 10h11a7 7 0 0 1 7 7v2',redo:'M15 4l6 6-6 6M21 10H10a7 7 0 0 0-7 7v2',
preview:'M6 4a1 1 0 0 1 1.5-.9l13 8a1 1 0 0 1 0 1.8l-13 8A1 1 0 0 1 6 20z',
download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
cloud:'M7 19a5 5 0 1 1-1-10A7 7 0 0 1 19 10a4.5 4.5 0 0 1-1 9M9 15l2 2 4-5',
upload:'M6 18a5 5 0 1 1 0-10A7 7 0 0 1 19 9a4.5 4.5 0 0 1-1 9M12 21V11m-4 4 4-4 4 4',
layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
insert:'M3 3h7v7H3zM14 14h7v7h-7zM3 14h7v7H3zM14 6h7m-3.5-3.5v7',
Heading:'M5 4v16M19 4v16M5 12h14',Text:'M4 7V4h16v3M12 4v16M9 20h6',
Image:'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2zM3 17l5-5 4 4 5-6 4 4M10 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0',
Button:'M9 18H5q-3 0-3-3V8q0-3 3-3h14q3 0 3 3v6M12 11l3 10 2-4 4-2z',
Box:'M4 8V4h4M11 4h2M16 4h4v4M20 11v2M20 16v4h-4M13 20h-2M8 20H4v-4M4 13v-2',
Input:'M10 5H4q-2 0-2 2v10q0 2 2 2h6M16 5h4q2 0 2 2v10q0 2-2 2h-4M11 2h4M13 2v20M11 22h4M6 12h3',
Link:'M10 13a5 5 0 0 0 7 0l4-4a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7 0l-4 4a5 5 0 0 0 7 7l2-2',
Divider:'M3 12h18M3 9v6M21 9v6',
db:'M3 6a9 3.5 0 1 0 18 0 9 3.5 0 1 0-18 0v12a9 3.5 0 1 0 18 0V6M3 12a9 3.5 0 1 0 18 0',
api:'M14 3v4M19 3v4M12 7h9v2q0 5-5 5v3a4 4 0 0 1-4 4H7a4 4 0 0 1 0-8h1M16 14h1M3 5h4v4H3zM5 9v4',
history:'M3 11a9 9 0 1 1 2 7M3 4v7h7M12 7v6l4 2',
desktop:'M4 3h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V5q0-2 2-2zM12 17v4m-5 0h10',
tablet:'M5 2h14q1 0 1 1v18q0 1-1 1H5q-1 0-1-1V3q0-1 1-1zM11 19h2',
phone:'M7 2h10q1 0 1 1v18q0 1-1 1H7q-1 0-1-1V3q0-1 1-1zM11 19h2',
fit:'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6',
page:'M5 2h9l5 5v15H5zM14 2v6h5',home:'M3 10l9-8 9 8v11h-6v-7H9v7H3z',
sliders:'M3 7h4m4 0h10M3 17h10m4 0h4M7 5h4v4H7zM13 15h4v4h-4z',
copy:'M8 8h13v13H8zM4 16H3V3h13v1',trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7',
left:'M3 5h18M3 10h12M3 15h18M3 20h12',center:'M3 5h18M6 10h12M3 15h18M6 20h12',
end:'M3 5h18M9 10h12M3 15h18M9 20h12',justify:'M3 5h18M3 10h18M3 15h18M3 20h18',
eye:'M2 12Q12-4 22 12 12 28 2 12M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
move:'M12 2v20M2 12h20M8 6l4-4 4 4M8 18l4 4 4-4M6 8l-4 4 4 4M18 8l4 4-4 4',
check:'M4 12l5 5L20 6',menu:'M4 6h16M4 12h16M4 18h16',
italic:'M10 4h10M4 20h10M15 4 9 20',underline:'M5 4v6a7 7 0 1 0 14 0V4M4 21h16',
help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 3q-1 1-1 2M12 17v.2'
};
const icon=(n,w=18)=>`<svg aria-hidden="true" width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${icons[n]||''}"/></svg>`;
const btn=(act,ic,label='',cls='',title=label||act)=>`<button type="button" data-act="${esc(act)}" class="${cls}" title="${esc(title)}" aria-label="${esc(title)}">${ic?icon(ic):''}${esc(label)}</button>`;
const options=(arr,val)=>arr.map(x=>{const [v,l]=Array.isArray(x)?x:[x,x];return `<option value="${esc(v)}" ${v==val?'selected':''}>${esc(l)}</option>`}).join('');
let toastTimer;
function toast(msg){$('#toast').textContent=msg;$('#toast').className='on';clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').className='',3200)}
function dialog(title,html,cls=''){
 const d=$('#modal');d.className=cls;d.innerHTML=`<div class="dhead"><strong>${esc(title)}</strong>${btn('close','x','','','Close')}</div><div class="body">${html}</div>`;
 if(!d.open)d.showModal()
}
function saveFile(name,data,type='application/octet-stream'){
 const a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(new Blob([data],{type}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),20000)
}
