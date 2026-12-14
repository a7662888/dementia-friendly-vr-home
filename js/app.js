import {ROOMS,HOTSPOTS} from './catalog.js';
import {compareView,checklist} from './guide.js';
import {openFeedback} from './feedback.js?v=20261215';
import {DementiaHomeScene} from './scene.js';
import {icon} from './icons.js';

const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const room = id => ROOMS.find(r => r.id===id);
const spots = id => HOTSPOTS.filter(h=>h.roomId===id);
const spot = id => HOTSPOTS.find(h=>h.id===id);
const routes = [
  ['夜裡起床上廁所','night',['bed-exit','night-wayfinding','door-emergency-lock','white-toilet']],
  ['準備一頓早餐','day',['glass-cabinet','safe-kettle-lock','gas-stove','fridge-expiry','white-tableware']],
  ['傍晚回家休息','sundowning',['dark-mat','key-finder','clutter-rug','glare-lighting','clock-orientation']],
  ['安全沐浴與防燙','day',['scald-tap','mirror-agnosia','bathroom-radar','door-emergency-lock']],
  ['獨處時的安全與求助','day',['smoke-co-alarm','entry-grab-intercom','tv-remote-phone','smart-pillbox']],
  ['從起床到出門','day',['bed-outline','wardrobe-cues','wash-cue','chair-outline','quiet-talk','door-note']]
];
const goals = {
 living:'讓休息、看時間和日常提醒更容易。',
 bedroom:'從床邊出發，看看夜裡能否找到浴廁。',
 bathroom:'辨認設備、確認水溫，留意濕滑處。',
 kitchen:'從找餐具到用餐，逐步檢查操作動線。',
 entryway:'看看進出家門時，腳下與門邊有哪些提示。'
};
const panel = $('#content'), dialog=$('dialog');
let active='living', selected=null, route=null;
all('[data-icon]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon)));
// Keep the complete guide available on devices without a WebGL 2 context.
function textGuide(){
 const resolved=new Set();
 document.body.classList.add('text-guide');
 $('.progress').firstChild.textContent='閱讀進度 ';
 $('#canvas-wrap').textContent='此瀏覽器無法顯示 3D 場景，可選擇房間閱讀改造指南。';
 return {
   state:{resolved,perspective:'elder'}, registerPinElement(){},flyToRoom(){},flyToHotspot(){},setLighting(){},
   setResolved(id,on){if(on)resolved.add(id);else resolved.delete(id)},
   setAllResolved(on){HOTSPOTS.forEach(h=>this.setResolved(h.id,on))}
 };
}
let home;
try {
 home = new DementiaHomeScene($('#canvas-wrap'),{
  onHotspotClick(id){if(spot(id).roomId===active || overview()) openSpot(id)},
  onRoomChange(id){if(id!==active) showRoom(id,false)},
  onPinsChange: updateLocatorHints,
  onPoseChange(x,z,yaw){
    if(dialog.open && !$('#plan').hidden) $('#mm-player').setAttribute('transform',`translate(${x},${z}) rotate(${-yaw*180/Math.PI})`);
  }
});
 } catch(error) {
 console.error(error);
 home=textGuide();
}
const overview=()=>home.state.perspective==='overview';
const applied=id=>home.state.resolved.has(id);
const pressed=(b,value)=>b.setAttribute('aria-pressed',String(value));
const toggle=b=>{const on=b.getAttribute('aria-pressed')!=='true';pressed(b,on);return on};
const sourceLink=h=>`<a href="${h.url}" target="_blank" rel="noopener noreferrer">${h.source} ↗</a>`;
function hint(){
 $('#hint').textContent=home.state.dementiaSim?'低對比示意，個人視覺經驗各有不同':overview()?'拖曳旋轉 · 滾輪或雙指縮放':selected?'拖曳環顧 · 比較改造前後':'拖曳環顧 · 點地板移動 · 選編號看改造';
}
function perspective(on){
 pressed($('#overview'),on);
 $('#overview').innerHTML=icon(on?'eye':'layers')+(on?'回到室內':'全屋俯瞰');
 home.setPerspective(on?'overview':'elder');
 $('#mm-player').style.display=on?'none':'';
 hint();
}
function light(mode){
 all('[data-light]').forEach(b=>pressed(b,b.dataset.light===mode));
 home.setLighting(mode);
}
all('[data-light]').forEach(b=>b.onclick=()=>light(b.dataset.light));
$('#overview').onclick=()=>{
 if(selected && !overview())showRoom(active);
 perspective(!overview());
};
function updateLocatorHints(scene){
 if(!scene.pinElements || selected) return;
 const enabled=scene.state.perspective==='elder' && !$('#pins-layer').hidden;
 for(const row of all('#content .item')){
   const label=row.querySelector('.locate');
   const show=enabled && scene.pinElements.get(row.dataset.id)?.hidden;
   if(label.hidden===show) label.hidden=!show;
   if(show) row.setAttribute('aria-describedby','locate-note');
   else row.removeAttribute('aria-describedby');
 }
}
$('#pins').onclick=e=>{
 $('#pins-layer').hidden=!toggle(e.currentTarget);
 updateLocatorHints(home);
};
$('#sim').onclick=e=>{
 const on=toggle(e.currentTarget);
 home.setDementiaSim(on);
 $('#canvas-wrap').classList.toggle('low',on);
 hint();
};
function expand(on){
 document.body.classList.toggle('expanded',on);
 pressed($('#full'),on);
 $('#full').title=on?'縮小場景':'放大場景';
 $('#full').setAttribute('aria-label',$('#full').title);
 home.resize();
}
$('#full').onclick=()=>expand(!document.body.classList.contains('expanded'));
$('#reset').onclick=()=>selected?home.flyToHotspot(selected,true):showRoom(active);
$('dialog').addEventListener('close',()=>{
 if(dialog.open)return;
 dialog.className='';
 $('#info').replaceChildren();
});
for (const id of ['living','kitchen','bedroom','bathroom','entryway']){
 const b=document.createElement('button');
 b.dataset.roomId=id;
 b.innerHTML=icon(id)+room(id).shortName;
 b.onclick=()=>showRoom(id);
 $('#rooms').append(b);
}
HOTSPOTS.forEach(h=>{
 const pin=document.createElement('button');
 pin.className='pin';
 pin.textContent=spots(h.roomId).indexOf(h)+1;
 pin.dataset.title=h.title;
 pin.onmouseenter=pin.onfocus=()=>$('.item[data-id="'+h.id+'"]')?.classList.add('linked');
 pin.onmouseleave=pin.onblur=()=>$('.item[data-id="'+h.id+'"]')?.classList.remove('linked');
 pin.setAttribute('aria-label',h.title);
 pin.dataset.id=h.id;
 pin.onclick=()=>openSpot(h.id);
 $('#pins-layer').append(pin);
 home.registerPinElement(h.id,pin);
 const dot=document.createElementNS('http://www.w3.org/2000/svg','circle');
 dot.setAttribute('cx',h.anchor[0]); dot.setAttribute('cy',h.anchor[2]); dot.setAttribute('r','.16');
 dot.dataset.id=h.id;
 $('#mm-hotspots').append(dot);
});
function markRoom(){
 all('[data-room-id]').forEach(b=>pressed(b,b.dataset.roomId===active));
 all('.mm-room').forEach(r=>r.classList.toggle('active',r.dataset.room===active));
}
function progress(){
 hint();
 const total=HOTSPOTS.length,n=home.state.resolved.size;
 $('#count').textContent=n+' / '+total;
 $('#bar').max=total; $('#bar').value=n;
 $('#bulk').innerHTML=document.body.classList.contains('text-guide')?(n===total?'清除已讀':'全部標記已讀'):n===total?icon('reset')+'還原全屋':icon('magic')+'套用全屋改造';
 all('[data-id]').forEach(el=>{
   el.classList.toggle('done',applied(el.dataset.id));
   if(el.matches('.item')){
     el.querySelector('.num').textContent=el.dataset.number;
     el.querySelector('.status').innerHTML=applied(el.dataset.id)?icon('check'):icon('next');
     el.setAttribute('aria-label',spot(el.dataset.id).title+(applied(el.dataset.id)?(home.compare?'，已試套':'，已讀'):''));
   }
 });
 if(selected){
   const done=applied(selected);
   all('[data-color]').forEach(b=>pressed(b,b.dataset.color===(done?(home.plateColor||'#b6392f'):'')));
   $('#change').innerHTML=document.body.classList.contains('text-guide')?(done?'取消已讀':'標記已讀'):done?icon('reset')+'還原這一項':icon('magic')+'試試這項改造';
   $('#state').textContent=done?'改造後':'改造前';
 }
}
function showRoom(id,fly=true){
 selected=route=null; active=id;
 home.state.selectedHotspotId=null;
 if(!fly && home.resize) home.resize();
 if(fly){
   if(overview()) perspective(false);
   home.flyToRoom(id,true);
 }
 markRoom();
 const list=spots(id);
 panel.innerHTML=`<div class="roomtitle"><span>${icon(id)}</span><h2>${room(id).shortName}</h2>
   <button class="compare">${icon("split")}前後比較</button></div><p>${goals[id]}</p>
  <span id="locate-note" hidden>目前畫面沒有此編號，選取即可轉到該位置。</span><div class="row label">探索改造<small>${list.length} 項</small></div>
  ${list.map((h,i)=>`<button class="item" data-id="${h.id}" data-number="${i+1}"><span class="num"></span>${h.title}<span hidden class="locate" title="此編號未在畫面上顯示，點選即可定位">定位</span><span class="status"></span></button>`).join('')}`;
 $('.compare').onclick=()=>compareView(home,modal,overview()?HOTSPOTS:list,(overview()?'全屋':room(id).shortName)+'改造比較');
 all('#content .item').forEach(b=>{
   b.onclick=()=>openSpot(b.dataset.id);
   b.onmouseenter=b.onfocus=()=>$('.pin[data-id="'+b.dataset.id+'"]').classList.add('highlight');
   b.onmouseleave=b.onblur=()=>$('.pin[data-id="'+b.dataset.id+'"]').classList.remove('highlight');
 });
 all('.pin').forEach(p=>p.classList.remove('highlight'));
 panel.scrollTop=0;
 progress();
 updateLocatorHints(home);
}
function back(){
 const id=selected;
 showRoom(active);
 $('.item[data-id="'+id+'"]')?.focus();
}
function openSpot(id){
 if(document.body.classList.contains('expanded')) expand(false);
 if(overview()) {perspective(false);home.flyToRoom(active,true)}
 if(route && !route[2].includes(id)) route=null;
 const h=spot(id),cross=active!==h.roomId;
 selected=id;active=h.roomId;markRoom();
 home.flyToHotspot(id,cross);
 const seq=route?.[2]||spots(active).map(x=>x.id), i=seq.indexOf(id);
 panel.innerHTML=`<button id="back">${icon('back')}${room(active).shortName}改造清單</button>
 <div class="row label">${route?.[0]||'逐項探索'} · ${i+1} / ${seq.length}<small id="state" role="status"></small></div>
 <h2>${h.title}</h2>
 <div class="demo-actions"><button id="change" class="primary"></button><button class="compare">${icon("split")}前後比較</button></div>
 ${id==='white-tableware'?`<div class="choices" role="group" aria-label="比較餐具顏色"><button data-color="">白瓷</button><button data-color="#b6392f">磚紅</button><button data-color="#17466c">深藍</button></div>`:''}
 ${h.monologue?`<blockquote class="quote"><small>情境示例</small>${h.monologue}</blockquote>`:''}
 <p>${h.hazardDesc}</p>
 <h3>${h.solutionTitle}</h3><p>${h.solutionDesc}</p>
 <section class="practice"><b>回家試一試</b><p>${h.practice}</p></section>
 <details><summary>${h.evidence[0].code}與使用提醒</summary>
 ${h.techProducts.map(t=>`<p>${t}</p>`).join('')}
 ${h.evidence.map(e=>`<p>${e.detail}</p>`).join('')}<p class="reference">${sourceLink(h)} <small>需連網</small></p></details>
 <div class="stepper"><button id="prev" ${i?'':'disabled'}>${icon('back')}上一項</button>
 <button id="next">${i===seq.length-1?'完成探索':'下一項'}${icon('next')}</button></div>`;
 $('#back').onclick=back;
 $('.compare').onclick=()=>compareView(home,modal,[h],h.title);
 $('#prev').onclick=()=>openSpot(seq[i-1]);
 $('#next').onclick=()=>seq[i+1]?openSpot(seq[i+1]):back();
 all('[data-color]').forEach(b=>b.onclick=()=>{
   home.plateColor=b.dataset.color||'#b6392f';
   home.setResolved(id,!!b.dataset.color);
   progress();
 });
 $('#change').onclick=()=>{home.setResolved(id,!applied(id));progress()};
 panel.scrollTop=0;
 $('#back').focus({preventScroll:true});
 progress();
}
$('#bulk').onclick=()=>{home.setAllResolved(home.state.resolved.size!==HOTSPOTS.length);progress()};
function modal(title,html,map=false){
 home.keysPressed?.clear();
 $('#heading').textContent=title;
 $('#info').innerHTML=html;
 $('#plan').hidden=!map;
 dialog.showModal();
 dialog.scrollTop=0;
}
$('#close').onclick=()=>dialog.close();
if($('#copyright')) $('#copyright').onclick=()=>modal('版權與分享條款',$('#copyright-terms').innerHTML);
$('#feedback').onclick=()=>openFeedback(modal,{roomId:active});
$('#map').onclick=()=>modal('平面圖','<p>選擇房間即可前往。綠色圓點表示已試套。</p>',true);
all('.mm-room').forEach(r=>{
 r.setAttribute('role','button');r.setAttribute('tabindex','0');
 r.setAttribute('aria-label',room(r.dataset.room).shortName);
 r.onclick=()=>{dialog.close();showRoom(r.dataset.room)};
 r.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();r.onclick()}};
});
$('#tour').onclick=()=>{
 modal('情境導覽（6 種日常路線）','<p>選一段日常活動，跟著步驟逐一比較改造前後。</p>'+routes.map(([name,time,ids],i)=>`<button class="item" data-tour="${i}">${icon(['moon','sun','dusk','bathroom','living','entryway'][i])}${name} · ${ids.length} 步${icon('next')}</button>`).join(''));
 all('[data-tour]').forEach(b=>b.onclick=()=>{
   dialog.close();route=routes[b.dataset.tour];light(route[1]);openSpot(route[2][0]);
 });
};
$('#checklist').onclick=()=>checklist(modal,home);
$('#refs').onclick=()=>modal('實證與照護資源',`
 <p>先和本人討論想改善的活動，每次調整一處，觀察是否更容易使用。低對比濾鏡只示意一種視覺變化。改造進度僅記錄本次預覽，不能取代專業職能治療師或消防現場評估。</p>
 <h3>台灣長照資源</h3><p>可撥 <strong>1966</strong> 諮詢輔具與居家無障礙環境改善（購買前先確認申請流程），資格及給付依個別評估核定。</p>
 <a href="https://1966.gov.tw/LTC/cp-6453-69940-207.html" target="_blank" rel="noopener">衛福部長照專區 ↗</a> <small>需連網</small>
 <h3>怎麼看這些建議？</h3>
 <p>照護指引提供日常做法，個別研究只適用於其研究條件。例如，低頻火警聲的喚醒研究對象是聽損成人，無法保證每位失智者都能醒來。</p>
 <p>離床感應燈、照片電話、分次藥盒和床邊震動裝置都是示例。請先和本人確認使用意願與操作方式，再評估費用和需要誰協助。模型沒有實際偵測、通報或錄影功能。</p>
 <h3>設計指引與研究</h3><p>以下原文連結需連網開啟。</p>
 ${[...new Map(HOTSPOTS.map(h=>[h.url,h])).values()].map(h=>'<p>'+sourceLink(h)+'</p>').join('')}
 <h3>操作說明</h3><p>拖曳環顧 360°、點擊地板移動、方向鍵或 WASD 移動，Tab 選取按鈕，Enter 操作，Esc 關閉視窗或回到清單。</p>`);
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape'||dialog.open)return;
 if(document.body.classList.contains('expanded'))expand(false);
 else if(selected)back();
});
showRoom(active); hint();

