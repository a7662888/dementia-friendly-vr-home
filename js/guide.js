import {ROOMS,HOTSPOTS} from './catalog.js';
import {icon} from './icons.js';

const $=s=>document.querySelector(s);
const credit = () => $('#copyright-credit').textContent;
const sharing = '歡迎非營利分享，禁止營利轉傳與使用。';
const website = 'https://a7662888.github.io/dementia-friendly-vr-home/';
const order=['living','kitchen','bedroom','bathroom','entryway'];
const roomName=id=>ROOMS.find(r=>r.id===id).shortName;
const dialog=$('dialog');
const priorities=new Set();

export function compareView(home,modal,items,title){
 const [before,after]=home.compare(items.map(h=>h.id));
 dialog.className='comparing';
 modal(title,`<div class="swipe">
  <span class="before">改造前</span><span class="after">改造後</span>
  <div class="divider" aria-hidden="true"><b>↔</b></div>
  <input id="split" type="range" min="0" max="100" value="50" aria-label="調整改造前後的分界">
 </div>
 <div class="scrub"><button data-split="100">只看改造前</button><button data-split="50">左右比較</button><button data-split="0">只看改造後</button></div>
 <p>拖曳分界線，或用方向鍵調整。關閉後會保留原先的設定。</p>
 ${items.length===1?'<p><strong>'+items[0].solutionTitle+'</strong>　'+items[0].practice+'</p>':''}`);
 const frame=$('.swipe'),slider=$('#split');
 frame.prepend(before,after);
 frame.classList.toggle('low',home.state.dementiaSim);
 frame.style.width='min(100%, '+(before.width/before.height*(items.length===1?52:60))+'dvh)';
 dialog.style.setProperty('--frame', (before.width/before.height*(items.length===1?52:60))+'dvh');
 slider.oninput=()=>{
   frame.style.setProperty('--split',slider.value+'%');
   $('.before').hidden=slider.value<20;
   $('.after').hidden=slider.value>80;
   slider.setAttribute('aria-valuetext','改造前 '+slider.value+'%，改造後 '+(100-slider.value)+'%');
 };
 slider.oninput();
 document.querySelectorAll('[data-split]').forEach(b=>b.onclick=()=>{
   slider.value=b.dataset.split;slider.oninput();
 });
 slider.focus({preventScroll:true});
}

export function checklist(modal,home){
 dialog.className='checklist';
 modal('我家的改造檢核表',`
  <p>勾選想和家人優先討論的項目。預覽不會自動勾選，關閉網頁後不保留紀錄。</p>
  <div class="checkhead">
   <div class="row"><strong id="chosen" role="status"></strong><label><input type="checkbox" id="filter">只看優先項目</label></div>
   <div class="checklist-actions">
    <button id="copy-chk" class="primary">${icon('copy')}複製清單</button>
    <button id="print-chk">${icon('print')}列印／存 PDF</button>
   </div>
   <div id="copy-status" role="status"></div>
  </div><div id="checkrows"></div>`);
 const preview=document.body.classList.contains('text-guide')?'已讀':'已試套';
 const filtered=()=>HOTSPOTS.filter(h=>!$('#filter').checked||priorities.has(h.id));
 const title=()=>$('#filter').checked?'優先討論清單':'全屋檢核表';
 const groups=()=>order.map(id=>[roomName(id),filtered().filter(h=>h.roomId===id)]).filter(([,list])=>list.length);
 function render(){
   $('#copy-status').replaceChildren();
   $('#chosen').textContent='優先討論 '+priorities.size+' 項';
   $('#checkrows').innerHTML=groups().map(([name,list])=>
     `<section class="chk-room"><h3>${name}</h3>`+list.map(h=>
       `<label class="chk-row"><input type="checkbox" value="${h.id}" ${priorities.has(h.id)?'checked':''}>
       <span><b>${h.title} ${home.state.resolved.has(h.id)?'<small>'+preview+'</small>':''}</b>${h.practice}</span></label>`).join('')+'</section>').join('')||'<p>還沒有優先項目。取消「只看優先項目」即可從全屋清單勾選。</p>';
   $('#print-chk').disabled=$('#copy-chk').disabled=!filtered().length;
 }
 $('#filter').onchange=render;
 $('#checkrows').onchange=e=>{
   const input=e.target;
   if(input.checked)priorities.add(input.value);else priorities.delete(input.value);
   $('#chosen').textContent='優先討論 '+priorities.size+' 項';
   $('#copy-status').replaceChildren();
   if($('#filter').checked){
     const next=input.closest('label').nextElementSibling?.querySelector('input').value;
     render();
     ($('#checkrows input[value="'+next+'"]')||$('#filter')).focus();
   }
 };
 $('#copy-chk').onclick=async()=>{
   const status=$('#copy-status');
   const lines=['安居漫遊｜'+title(),'★ 優先討論　□ 待確認',''];
   groups().forEach(([name,list])=>{
    lines.push('【'+name+'】');
    list.forEach(h=>lines.push((priorities.has(h.id)?'★ ':'□ ')+h.title+'　'+h.solutionTitle+'。'+h.practice));
   });
   lines.push('', credit(), sharing, website);
   const text=lines.join('\n');
   try {
     await navigator.clipboard.writeText(text);
     status.textContent='清單已複製，可貼給家人討論。';
   }catch{
     const area=document.createElement('textarea');
     area.readOnly=true;area.value=text;area.setAttribute('aria-label','可手動複製的清單');
     status.replaceChildren('請手動複製以下文字。',area);
     area.select();
   }
 };
 // A normal document flow avoids clipped output from a scrollable modal.
 const print=document.createElement('article');
 print.id='paper';document.body.append(print);
 function prepare(){
  print.innerHTML='<h1>安居漫遊｜'+title()+'</h1><p>★ 表示優先討論。請到家中實際確認後再勾選方框。</p>'+
    groups().map(([name,list])=>'<section><h2>'+name+'</h2>'+list.map(h=>
     '<div>□　<b>'+(priorities.has(h.id)?'★ ':'')+h.title+'</b>　'+h.practice+'</div>').join('')+'</section>').join('')+
    '<p>先與本人討論，再依需要尋求專業評估。台灣長照諮詢專線 1966。</p><p class="paper-rights">'+credit()+'｜'+sharing+'<br><a href="'+website+'">'+website+'</a></p>';
 }
 render();
 window.addEventListener('beforeprint',prepare);
 $('#print-chk').onclick=()=>{prepare();window.print()};
 dialog.addEventListener('close',()=>{
  window.removeEventListener('beforeprint',prepare);
  print.remove();
 },{once:true});
}
