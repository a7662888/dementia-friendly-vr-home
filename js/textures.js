import * as THREE from '../vendor/three/build/three.module.js';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
}

// Seeded grain keeps both halves of a comparison visually consistent.
function grainStream(seed) {
  return () => ((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
}

export function oakSurface(floor=false) {
  const n = floor ? 1024 : 512;
  const [canvas,ctx] = makeCanvas(n,n);
  const rgb = ctx.createImageData(n,n);
  const noise = grainStream(227);
  const rows = floor?12:1, cols=floor?2:1;
  const length = n/cols;
  for(let row=0; row<rows; row++) {
    const start = Math.floor(n*row/rows), end = Math.floor(n*(row+1)/rows);
    const offset = Math.floor(noise()*length);
    for(let plank=0; plank<cols; plank++){
      const base = 12*(noise()-.5), phase = noise()*22;
      const knot = .18 + noise()*.64;
      for(let x=0;x<length;x++) {
        const u=x/length, dx=(u-knot)*6;
        const bend = 3*Math.sin(9*u+phase) + 1.8*Math.sin(15*u+phase) + .45*Math.sin(31*u);
        const depth = 3.1/(dx*dx+.2);
        for(let y=start;y<end;y++) {
          const dy=y-start;
          const v=dy+bend+depth*Math.sin(.057*dy+phase);
          const rings=3.2*Math.sin(v*.73)+4.1*Math.sin(v*.22)+2.1*Math.sin(v*1.83);
          const seam = floor && (dy===0 || x===0) ? -33 : 0;
          const tone = base+rings+15*(noise()-.5)+seam;
          const i=(y*n+((x+plank*length+offset)%n))*4;
          rgb.data[i]= (floor?190:238)+tone;
          rgb.data[i+1]= (floor?152:236)+tone;
          rgb.data[i+2]= (floor?112:234)+tone;
          rgb.data[i+3]=255;
        }
      }
    }
  }
  ctx.putImageData(rgb,0,0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy=4;
  return tex;
}

export function createWoodFloorTexture() {
  const tex=oakSurface(true);
  tex.repeat.set(5,4);
  return tex;
}

export function linenSurface() {
  const [canvas,ctx]=makeCanvas(256,256);
  const rgb=ctx.createImageData(256,256);
  const noise=grainStream(825);
  const thread=Array.from({length:256},()=>noise()*17);
  for(let i=0;i<65536;i++) {
    const x=i%256,y=Math.floor(i/256);
    const alternate=((x>>2)^(y>>2))&1;
    const ridge=[-21,-7,5,1][(alternate?x:y)%4];
    const tone=219+ridge+thread[x]+thread[y]+(noise()-.5)*38;
    rgb.data.set([tone,tone,tone,255],4*i);
  }
  ctx.putImageData(rgb,0,0);
  const tex=new THREE.CanvasTexture(canvas);
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  tex.colorSpace=THREE.SRGBColorSpace;
  tex.anisotropy=4;
  return tex;
}

export function createPlasterWallTexture() {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#f2ede2';
  ctx.fillRect(0, 0, 256, 256);
  const noise=grainStream(208);
  for (let i = 0; i < 1800; i++) {
    const x = noise() * 256;
    const y = noise() * 256;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(210, 200, 184, 0.12)' : 'rgba(255, 255, 255, 0.16)';
    ctx.fillRect(x, y, 2, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createMarbleCounterTexture() {
  const [c, ctx] = makeCanvas(512, 256);
  ctx.fillStyle = '#f3f1ec';
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = 'rgba(165, 160, 152, 0.35)';
  for (let i = 0; i < 14; i++) {
    ctx.lineWidth = 1 + (i % 2);
    ctx.beginPath();
    ctx.moveTo((i * 41) % 512, 0);
    ctx.bezierCurveTo((i * 73) % 512, 85, (i * 119) % 512, 170, (i * 197) % 512, 256);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createTileTexture(isMatte = false) {
  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = isMatte ? '#ddd7cc' : '#f4f7f8';
  ctx.fillRect(0, 0, 512, 512);

  const step = 128;
  ctx.strokeStyle = isMatte ? '#bfb7aa' : '#cfd8dc';
  ctx.lineWidth = 4;
  for (let i = 0; i <= 512; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  if (isMatte) {
    ctx.fillStyle = 'rgba(130, 120, 105, 0.08)';
    for (let i = 0; i < 1500; i++) {
      ctx.fillRect((i * 53) % 512, (i * 97) % 512, 2, 2);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createWovenMatTexture() {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#c8aa82';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = 'rgba(155, 120, 78, 0.35)';
  ctx.lineWidth = 2;
  for (let y = 0; y < 256; y += 8) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }
  for (let x = 0; x < 256; x += 12) {
    ctx.strokeStyle = 'rgba(240, 224, 198, 0.25)';
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createPatternRugTexture() {
  const [canvas,ctx]=makeCanvas(768,512);
  const noise=grainStream(330);
  ctx.fillStyle='#984435';
  ctx.fillRect(0,0,768,512);
  for (const [inset,color,width] of [[8,'#392c31',13],[18,'#e2b77c',5],[39,'#402e2a',32],[60,'#f1c997',4],[68,'#593728',4]]) {
    ctx.strokeStyle=color;
    ctx.lineWidth=width;
    ctx.strokeRect(inset,inset,768-inset*2,512-inset*2);
  }
  function diamond(x,y,r,color) {
    ctx.beginPath(); ctx.fillStyle=color;
    ctx.moveTo(x,y-r); ctx.lineTo(x+r,y);ctx.lineTo(x,y+r);ctx.lineTo(x-r,y);
    ctx.closePath();ctx.fill();
  }
  for (let x=48;x<758;x+=32) for(const y of [39,473]) diamond(x,y,10,'#cb885a');
  for (let y=72;y<468;y+=32) for(const x of [39,729]) diamond(x,y,10,'#cb885a');
  for (let x=96;x<706;x+=48) for(let y=88;y<448;y+=48){
    const dark = ((x+y-184)/48)%2===0;
    diamond(x,y,23,dark?'#352e36':'#b96948');
    diamond(x,y,13,dark?'#eac89b':'#792f24');
    diamond(x,y,7,dark?'#984735':'#edd1a1');
  }
  for(let y=0;y<512;y+=2) {
    ctx.fillStyle='rgba(25,15,9,.12)';
    ctx.fillRect(0,y,768,1);
  }
  for(let i=0;i<18000;i++){
    ctx.fillStyle=i%2?'#fff3':'#24161033';
    ctx.fillRect(noise()*768,noise()*512,1,2);
  }
  const tex=new THREE.CanvasTexture(canvas);
  tex.anisotropy=4;
  tex.colorSpace=THREE.SRGBColorSpace;
  return tex;
}

export function createAnalogClockTexture() {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#faf7f0';
  ctx.beginPath();
  ctx.arc(128, 128, 120, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#70685d';
  ctx.lineWidth = 8;
  ctx.stroke();

  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(128 + Math.cos(a) * 95, 128 + Math.sin(a) * 95);
    ctx.lineTo(128 + Math.cos(a) * 108, 128 + Math.sin(a) * 108);
    ctx.strokeStyle = '#8b8378';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  ctx.strokeStyle = '#3c3732';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(128, 128);
  ctx.lineTo(175, 100);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(128, 128);
  ctx.lineTo(128, 52);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createDementiaCalendarClockTexture(mode='day') {
  const now=new Date();
  const [period,hour]={day:['上午','09:30'],sundowning:['傍晚','05:30'],night:['凌晨','02:30']}[mode];
  const [c, ctx] = makeCanvas(512, 340);
  ctx.fillStyle = '#14191f';
  ctx.fillRect(0, 0, 512, 340);
  ctx.strokeStyle = '#3a4654';
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, 496, 324);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#f8d36f';
  ctx.font = 'bold 54px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
  ctx.fillText('星期'+'日一二三四五六'[now.getDay()]+' · '+period, 256, 86);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 116px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
  ctx.fillText(hour, 256, 212);

  ctx.fillStyle = '#9fd3c7';
  ctx.font = 'bold 38px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
  ctx.fillText(now.getFullYear()+"年 "+(now.getMonth()+1)+"月 "+now.getDate()+"日", 256, 286);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createToiletSignTexture() {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#1d4d73';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 236, 236);

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(88, 44, 34, 62);
  ctx.fillRect(88, 108, 84, 16);
  ctx.beginPath();
  ctx.arc(130, 124, 36, 0, Math.PI, false);
  ctx.fill();
  ctx.fillRect(112, 150, 36, 24);

  ctx.font = 'bold 42px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('浴 廁', 128, 224);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createNostalgiaPhotoTexture() {
  const [c, ctx] = makeCanvas(256, 192);
  const grad = ctx.createLinearGradient(0, 0, 0, 192);
  grad.addColorStop(0, '#f4d9b5');
  grad.addColorStop(1, '#d8a675');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 192);

  ctx.fillStyle = '#7b553a';
  ctx.beginPath();
  ctx.arc(98, 86, 22, 0, Math.PI * 2);
  ctx.arc(158, 92, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(98, 154, 32, 46, 0, 0, Math.PI * 2);
  ctx.ellipse(158, 156, 28, 42, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#5b3c26';
  ctx.font = 'bold 18px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('全家福 · 溫暖回憶', 128, 30);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createTvScreenTexture() {
  const [c, ctx] = makeCanvas(512, 288);
  const grad = ctx.createLinearGradient(0, 0, 0, 288);
  grad.addColorStop(0, '#78b0c9');
  grad.addColorStop(0.58, '#b8d7c6');
  grad.addColorStop(1, '#587e52');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 288);

  // Soft distant hills
  ctx.fillStyle = '#4c7356';
  ctx.beginPath();
  ctx.moveTo(0, 220);
  ctx.quadraticCurveTo(140, 135, 290, 210);
  ctx.quadraticCurveTo(410, 145, 512, 195);
  ctx.lineTo(512, 288);
  ctx.lineTo(0, 288);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  ctx.font = 'bold 26px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('自然風景 · 舒緩放鬆頻道', 256, 254);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createCabinetLabelTexture() {
  const [c, ctx] = makeCanvas(256, 128);
  ctx.fillStyle = '#1d4d73';
  ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, 244, 116);

  // Cup icon
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(32, 34, 42, 46);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(74, 54, 12, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();

  ctx.font = 'bold 34px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('碗盤水杯', 102, 76);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createWardrobeLabelTexture() {
  const [c, ctx] = makeCanvas(256, 128);
  ctx.fillStyle = '#2b7a63';
  ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, 244, 116);

  // Shirt pictogram
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(42, 32);
  ctx.lineTo(68, 32);
  ctx.lineTo(84, 52);
  ctx.lineTo(74, 62);
  ctx.lineTo(68, 55);
  ctx.lineTo(68, 92);
  ctx.lineTo(42, 92);
  ctx.lineTo(42, 55);
  ctx.lineTo(36, 62);
  ctx.lineTo(26, 52);
  ctx.closePath();
  ctx.fill();

  ctx.font = 'bold 30px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('上衣外套', 102, 74);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createPillboxScreenTexture() {
  const [c, ctx] = makeCanvas(256, 128);
  ctx.fillStyle = '#122026';
  ctx.fillRect(0, 0, 256, 128);
  ctx.fillStyle = '#4ad295';
  ctx.font = 'bold 32px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('藥盒已上鎖', 128, 56);
  ctx.fillStyle = '#ffffff';
  ctx.font = '24px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
  ctx.fillText('等待下次提醒', 128, 96);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createInductionTopTexture() {
  const [c, ctx] = makeCanvas(512, 256);
  ctx.fillStyle = '#181c22';
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = '#4f5d6b';
  ctx.lineWidth = 4;
  ctx.strokeRect(12, 12, 488, 232);

  [145, 367].forEach((cx) => {
    ctx.strokeStyle = '#6c8296';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, 120, 62, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#3e9c82';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, 120, 38, 0, Math.PI * 2);
    ctx.stroke();
  });

  ctx.fillStyle = '#25313c';
  ctx.fillRect(180, 204, 152, 26);
  ctx.fillStyle = '#4ad295';
  ctx.beginPath();
  ctx.arc(210, 217, 5, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createGlowSpriteTexture() {
  const [c, ctx] = makeCanvas(128, 128);
  const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 60);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.35, 'rgba(255,255,255,0.65)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  return tex;
}

export function createPhotoPhoneTexture() {
  const [c, ctx] = makeCanvas(256, 192);
  ctx.fillStyle = '#f6f3ec';
  ctx.fillRect(0, 0, 256, 192);
  ctx.strokeStyle = '#186450';
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, 248, 184);

  const cards = [
    { x: 18, color: '#d87a56', label: '女兒' },
    { x: 96, color: '#3b739c', label: '兒子' },
    { x: 174, color: '#c0443a', label: '緊急' }
  ];
  cards.forEach(({ x, color, label }) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, 22, 64, 82);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x + 32, 52, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x + 32, 90, 20, 16, 0, Math.PI, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#203933';
    ctx.font = 'bold 22px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, x + 32, 134);
  });

  ctx.fillStyle = '#186450';
  ctx.font = 'bold 20px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('一鍵照片通話', 128, 170);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createFridgeBoardTexture() {
  const [c, ctx] = makeCanvas(256, 320);
  ctx.fillStyle = '#fffef9';
  ctx.fillRect(0, 0, 256, 320);
  ctx.strokeStyle = '#186450';
  ctx.lineWidth = 10;
  ctx.strokeRect(6, 6, 244, 308);

  ctx.fillStyle = '#186450';
  ctx.fillRect(10, 10, 236, 56);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 28px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('冰箱清點示例', 128, 48);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#203933';
  ctx.font = 'bold 24px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
  ctx.fillText('• 燉菜　製作 5/8', 26, 114);
  ctx.fillText('• 鮮奶　開封 5/8', 26, 162);
  ctx.fillText('• 水果　購入 5/7', 26, 210);

  ctx.fillStyle = '#c05522';
  ctx.font = 'bold 21px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
  ctx.fillText('每週日一起清點', 26, 276);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSwitchPlateTexture() {
  const [c, ctx] = makeCanvas(128, 192);
  ctx.fillStyle = '#186450';
  ctx.fillRect(0, 0, 128, 192);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(22, 26, 84, 140);
  ctx.fillStyle = '#e5f1eb';
  ctx.fillRect(30, 36, 68, 120);
  ctx.fillStyle = '#f5d76e';
  ctx.fillRect(48, 88, 32, 14);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
