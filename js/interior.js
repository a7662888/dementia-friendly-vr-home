import { oakSurface, linenSurface } from './textures.js';
import * as T from '../vendor/three/build/three.module.js';
import { mergeGeometries } from '../vendor/three/addons/utils/BufferGeometryUtils.js';

function texture(draw, size = 512) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  draw(c.getContext('2d'), size);
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

// Hand-drawn mountain prints and the view through the window share a palette.
function hills(outside) {
  return texture(ctx => {
    const sky = ctx.createLinearGradient(0, 0, 0, 380);
    sky.addColorStop(0, outside ? '#8dc9ee' : '#ffedd4');
    sky.addColorStop(1, '#fff5db');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = outside ? '#fffedc' : '#d67848';
    ctx.beginPath();
    ctx.arc(324, 141, outside ? 23 : 49, 0, Math.PI*2);
    ctx.fill();
    ['#b6c6bc','#93afa4','#5f8e86','#375e59','#284743'].forEach((color, i) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      for (let x=0; x<=512; x++) {
        const y = 218 + 52*i + 37*Math.sin(x*.012+i*3) + 14*Math.sin(x*.035+i)+4*Math.sin(x*.094+i);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(512,512);
      ctx.lineTo(0,512);
      ctx.fill();
    });
    if (outside) {
      for(let i=0; i<1200; i++) {
        const x = (i*79)%512;
        const y = 380 + Math.sin(x*.032)*35 + Math.sin(i*1.321)*45 + i*.12;
        ctx.fillStyle = ['#42674e','#6f9558','#86ab60','#afc777'][i%4];
        ctx.beginPath();
        ctx.arc(x,y,3+i%9,0,Math.PI*2);
        ctx.fill();
      }
    }
  });
}

// Round a subdivided box by pushing its corners out from a smaller core.
function padded(w,h,d,r) {
  const g = new T.BoxGeometry(w,h,d,12,12,12);
  const p = g.attributes.position;
  const hi = new T.Vector3(w/2-r,h/2-r,d/2-r);
  const lo = hi.clone().negate();
  const v = new T.Vector3(), c = new T.Vector3();
  for (let i=0;i<p.count;i++) {
    v.fromBufferAttribute(p,i);
    c.copy(v).clamp(lo,hi);
    v.sub(c).setLength(r).add(c);
    p.setXYZ(i,v.x,v.y,v.z);
  }
  g.computeVertexNormals();
  return g;
}

export function furnish(home) {
  const {scene,morphTargets: targets} = home;
  const pi = Math.PI;
  const dark = '#614534', brass = '#ba8c51', cream = '#f6edda', sage = '#56796e', oak = '#bd8d61';
  const batch = [], textiles=[];
  const linen=linenSurface();
  const wood=oakSurface();
  function fabric(material) {
    material.map=linen;
    material.bumpMap=linen;
    material.bumpScale=.0015;
    material.roughness=.93;
    return material;
  }
  function part(g, color, x,y,z) {
    const tint = new T.Color(color);
    const a = new Float32Array(3*g.attributes.position.count);
    for (let i=0; i<a.length; i+=3) tint.toArray(a,i);
    g.setAttribute('color', new T.BufferAttribute(a,3));
    g.translate(x,y,z);
    (g.parameters.widthSegments===12? textiles:batch).push(g);
  }
  const box = (x,y,z,w,h,d,color) => part(new T.BoxGeometry(w,h,d),color,x,y,z);
  const cyl = (x,y,z,r,b,h,color) => part(new T.CylinderGeometry(r,b,h,24),color,x,y,z);
  function plane(x,y,z,w,h,material,rx=0,ry=0) {
    const m = new T.Mesh(new T.PlaneGeometry(w,h),material);
    m.rotation.set(rx,ry,0);
    m.position.set(x,y,z);
    scene.add(m);
    return m;
  }

  // Start with the existing meshes so their interactions and collision bounds stay intact.
  const original = scene.children.slice();
  const at = (x,y,z) => original.find(o => o.isMesh && o.position.x===x && o.position.y===y && o.position.z===z);
  const sofa=at(-4.2,.19,-3.7);
  if(sofa) {
    fabric(sofa.material);
    sofa.geometry=padded(2.5,.38,.94,.06);
  }
  const coffee=at(-3.6,.42,-1.6), dining=at(2.4,.76,-1.6);
  if(coffee) {
    coffee.material.map=wood;
    coffee.geometry=padded(1.35,.06,.78,.024);
  }
  if(dining) dining.geometry=padded(1.55,.06,1,.026);
  const side=at(-5.85,.29,-3.75);
  if(side) {
    side.material.map=wood;
    side.geometry=padded(.55,.58,.55,.024);
    for(let i=0;i<2;i++) {
      box(-5.85,.18+i*.241,-3.47,.507,.22,.019,'#86593e');
      cyl(-5.85,.18+i*.241,-3.451,.018,.018,.034,brass);
    }
  }
  const benchtop=at(-4.8,.47,4.7);
  if(benchtop) {
    benchtop.geometry=padded(1.1,.06,.4,.023);
    fabric(benchtop.material);
  }
  const fridge=at(6.45,1.025,-3.45);
  if(fridge) fridge.geometry=padded(.85,2.05,.82,.039);
  const mattress=targets['bed-exit'].mattressMat;
  fabric(mattress);
  const headboard=at(1.3,.54,4.82);
  if(headboard) {
    headboard.geometry=padded(2,1.08,.14,.058);
    fabric(headboard.material);
    for(let i=0;i<6;i++) part(padded(.322,.475,.052,.021),'#83725e',.47+i*.332,.815,4.746);
  }
  targets['wardrobe-cues'].wardDoorMat.map=wood;
  const lintel = home.cutawayWallGroups.find(o => o.position.x===3.1 && o.position.z===2.55);
  if (lintel && lintel.children[0].position.y===.325) lintel.children[0].position.y=2.475;
  // A downward-facing ceiling vanishes from above and casts no shadow.
  const ceilingMap=texture((ctx,n)=>{
    ctx.fillStyle='#fffdf8';
    ctx.fillRect(0,0,n,n);
    for(let i=0;i<4;i++) {
      const grad=ctx.createLinearGradient(0,0,0,48);
      grad.addColorStop(0,'rgba(90,65,46,.39)');
      grad.addColorStop(.3,'rgba(90,65,46,.12)');
      grad.addColorStop(1,'rgba(90,65,46,0)');
      ctx.fillStyle=grad;
      ctx.fillRect(0,0,n,48);
      ctx.translate(n,0);ctx.rotate(pi/2);
    }
  });
  plane(0,2.8,0,14,10,new T.MeshStandardMaterial({map:ceilingMap,roughness:1}),pi/2);
  box(0,2.74,-4.87,13.8,.12,.08,cream);
  box(-6.87,2.74,0,.08,.12,9.8,cream);
  box(-6.87,.06,-1,.06,.12,7.8,cream);
  box(-6.87,.06,4.6,.06,.12,.6,cream);

  // Contact shadows are baked into one transparent floor texture.
  const ao = texture((ctx,n) => {
    const scale = n/14;
    ctx.scale(scale,scale);
    ctx.translate(7,7);
    ctx.fillStyle = '#261605';
    for(const {minX,maxX,minZ,maxZ} of home.colliders) {
      const w=maxX-minX,d=maxZ-minZ;
      if(w>2&&d>2) continue;
      if ((minX===-4.3&&maxX===-2.9)||minX===1.25) continue;
      ctx.globalAlpha=.29;
      ctx.shadowColor='#261605';
      ctx.shadowBlur=scale*.23;
      ctx.fillRect(minX+.03,minZ+.03,w-.06,d-.06);
      ctx.globalAlpha=.18;
      ctx.shadowBlur=scale*.08;
      ctx.fillRect(minX+.03,minZ+.03,w-.06,d-.06);
    }
    ctx.shadowBlur=0;
    for(const [x,z,w,d] of [[-3.6,-1.6,1.4,.88],[2.4,-1.6,1.74,1],[-4.2,-3.71,1.84,.91],[-6.45,-4.45,.45,.35],[-2.58,-4.16,.36,.26]]) {
      ctx.save();
      ctx.translate(x,z);
      ctx.scale(w,d);
      const fall=ctx.createRadialGradient(0,0,0,0,0,1);
      fall.addColorStop(0,'rgba(40,25,8,.68)');
      fall.addColorStop(1,'rgba(40,25,8,0)');
      ctx.globalAlpha=.66;
      ctx.fillStyle=fall;
      ctx.fillRect(-1,-1,2,2);
      ctx.restore();
    }
  },1024);
  plane(0,.003,0,14,14,new T.MeshBasicMaterial({transparent:true,map:ao,depthWrite:false}),-pi/2);

  // Repeat the ambient occlusion plane above the tile, and darken each foot on the rug.
  const tileAO=ao.clone();
  tileAO.repeat.set(3.9/14,4.5/14);
  tileAO.offset.set(10.1/14,2/14);
  plane(5.05,.016,2.75,3.9,4.5,new T.MeshBasicMaterial({transparent:true,map:tileAO,depthWrite:false}),-pi/2);
  const shade=texture((ctx,n)=>{
    const gradient=ctx.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2);
    gradient.addColorStop(0,'rgba(24,13,4,.7)');
    gradient.addColorStop(.5,'rgba(24,13,4,.27)');
    gradient.addColorStop(1,'rgba(24,13,4,0)');
    ctx.fillStyle=gradient;
    ctx.fillRect(0,0,n,n);
  },128);
  const shadowMat=new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false});
  for(const x of [-4.18,-3.02]) for(const z of [-1.92,-1.28]) plane(x,.029,z,.28,.27,shadowMat,-pi/2);
  for(const [x,z,w,d] of [[-4,-1.74,.25,.22],[-3.65,-1.51,.23,.21],[-3.31,-1.56,.42,.33]]) plane(x,.451,z,w,d,shadowMat,-pi/2);
  // A recessed garden view, wooden sill and pleated cotton curtains.
  const garden = plane(-7.23,1.56,-1.8,4.6,2.2,new T.MeshBasicMaterial({map:hills(true)}),0,pi/2);
  garden.onBeforeRender = () => garden.material.color.set(home.state.lighting==='day'?'#ffffff':home.state.lighting==='night'?'#253253':'#ffa275');
  box(-6.92,.84,-1.8,.22,.07,3.1,oak);
  box(-6.77,2.49,-1.8,.05,.05,3.91,dark);
  for (const z of [-3.32,-.28]) {
    const g = new T.PlaneGeometry(.66,2.41,80,4);
    const p = g.attributes.position;
    for(let i=0;i<p.count;i++) {
      const x=p.getX(i);
      p.setZ(i,.039*Math.sin(55*x)+.012*Math.sin(22*x));
      p.setX(i,x*(1-.08*p.getY(i)));
    }
    g.computeVertexNormals();
    const drape = new T.Mesh(g,new T.MeshStandardMaterial({color:'#c2a585',side:T.DoubleSide}));
    fabric(drape.material);
    drape.rotation.y=pi/2;
    for(let i=0;i<5;i++) part(new T.TorusGeometry(.046,.007,6,12).rotateY(pi/2),brass,-6.77,2.475,z-.22+.11*i);
    drape.position.set(-6.74,1.26,z);
    scene.add(drape);
  }
  const glare=targets['glare-lighting'].glarePatch;
  glare.material.map=texture(ctx=>{
    ctx.filter='blur(10px)';
    ctx.fillStyle='rgba(255,244,198,.65)';
    ctx.transform(.82,.1,-.1,.85,60,8);
    ctx.fillRect(12,10,485,232);
    ctx.fillRect(12,261,485,232);
  });
  glare.material.depthWrite=false;

  // Built-in wall panelling, framed prints and a low picture ledge.
  box(-3.55,.56,-4.866,6.6,1.12,.075,'#96aca0');
  box(-3.55,1.12,-4.834,6.6,.04,.15,oak);
  for(let i=0;i<15;i++) box(-6.72+i*.45,.57,-4.819,.018,1.05,.022,'#849b90');
  const print = new T.MeshStandardMaterial({map:hills(false)});
  const botanical = new T.MeshStandardMaterial({map:texture(ctx=>{
    ctx.fillStyle='#f4e5cb';
    ctx.fillRect(0,0,512,512);
    for(let i=-1;i<=1;i++){
      ctx.save();
      ctx.translate(254,543);
      ctx.rotate(i*.48-.09);
      ctx.strokeStyle='#557368';
      ctx.lineWidth=5;
      ctx.beginPath();
      ctx.moveTo(0,0);
      ctx.lineTo(0,-348);
      ctx.stroke();
      for(let j=0;j<7;j++){
        const sign=j%2?1:-1;
        ctx.beginPath();
        ctx.fillStyle=['#57766d','#91a184','#708c6d'][j%3];
        ctx.ellipse(sign*36,-110-j*45,61,25,sign*(-.86),0,2*pi);
        ctx.fill();
      }
      ctx.restore();
    }
  })});
  const south = home.cutawayWallGroups.find(o=>o.position.z===5);
  for(const [x,z,a,w,h] of [[-5.53,-4.87,0,1.14,1.06],[-2.27,-4.87,0,.94,1.06],[1.3,4.87,pi,1.27,.82],[-4.85,4.87,pi,1.02,.79]]) {
    const dir=Math.cos(a);
    const frame = home._box(w,h,.068,new T.MeshStandardMaterial({color:dark}),x,1.81,z,false);
    const mat = home._box(w-.046,h-.046,.012,new T.MeshStandardMaterial({color:cream}),x,1.81,z+dir*.035,false);
    const art = plane(x,1.81,z+dir*.043,w-.19,h-.19,x===-2.27||x===-4.85?botanical:print,0,a);
    if(south && z>0) [frame,mat,art].forEach(item=>south.attach(item));
  }

  // Upholstered seats, sloping back cushions, contrasting throw pillows.
  for(const x of [-4.85,-3.55]) {
    const cushion=at(x,.54,-3.86);
    if(cushion) cushion.visible=false;
    part(padded(.48,.45,.21,.097).rotateX(-.22).rotateZ(x< -4?.16:-.16),x< -4?'#d99c52':'#f2dbc0',x,.683,-3.62);
  }
  for(const x of [-5.34,-3.06]) {
    const arm=at(x,.5,-3.7);
    if(arm) arm.geometry=padded(.22,.4,.94,.082);
  }
  for(let i=0;i<3;i++) {
    const x=-4.2+(i-1)*.685;
    part(padded(.68,.146,.734,.064),'#799387',x,.411,-3.58);
    part(padded(.688,.626,.231,.099).rotateX(-.12),'#658376',x,.682,-3.856);
  }
  box(-4.2,.063,-3.224,2.43,.095,.021,dark);
  // Coffee table books, tea cup and hand-thrown vase.
  box(-3.31,.466,-1.56,.255,.032,.185,'#455f63');
  box(-3.31,.467,-1.557,.249,.023,.185,cream);
  part(new T.BoxGeometry(.21,.018,.16).rotateY(-.17),'#b06646',-3.3,.491,-1.57);
  cyl(-3.65,.456,-1.51,.084,.07,.012,cream);
  cyl(-3.65,.509,-1.51,.051,.041,.096,sage);
  cyl(-3.65,.558,-1.51,.044,.044,.002,dark);
  part(new T.TorusGeometry(.028,.007,6,20),sage,-3.599,.509,-1.51);
  function plant(x,y,z,s) {
    cyl(x,y+.096*s,z,.102*s,.075*s,.192*s,'#be7651');
    cyl(x,y+.19*s,z,.092*s,.092*s,.01*s,dark);
    for(let i=0;i<14;i++) {
      const a=i*2.4, l=(.18+(i%5)*.045)*s;
      const leaf = new T.SphereGeometry(1,10,6).scale(.059*s,l,.017*s);
      leaf.translate(0,l*.83,0).rotateX(.39+i*.064).rotateY(a);
      part(leaf,['#3e6244','#638556','#80a161'][i%3],x,y+.165*s,z);
    }
  }
  plant(-4,.45,-1.74,.58);
  plant(-6.45,0,-4.45,2.02);
  const oldPot=at(-6.45,.18,-4.45);
  if(oldPot) oldPot.visible=false;
  plant(5.7,.925,-4.56,.78);
  for(const o of original) if(o.geometry?.parameters.radius===.18 && o.position.x < -6) o.visible=false;
  // Reading lamp with a pleated shade.
  cyl(-2.58,.036,-4.16,.196,.216,.072,dark);
  cyl(-2.58,.87,-4.16,.019,.019,1.65,brass);
  cyl(-2.58,1.66,-4.16,.194,.299,.36,cream);
  cyl(-2.58,1.49,-4.16,.298,.298,.012,brass);
  home._addCollider(-2.78,-2.38,-4.36,-3.96);

  // Cabinet fronts and pulls, backsplash, chairs and pendant.
  for(let i=0;i<6;i++) {
    const x=2.52+i*.69;
    box(x,.48,-4.002,.677,.764,.043,sage);
    box(x,.743,-3.967,.197,.021,.031,brass);
  }
  box(4.5,1.365,-4.89,4.61,.875,.022,'#c4cec4');
  for(let i=1;i<15;i++) box(2.2+i*.307,1.365,-4.875,.006,.875,.009,cream);
  for(let i=1;i<4;i++) box(4.5,.93+i*.218,-4.875,4.61,.006,.009,cream);
  for(const x of [1.48,3.32]) {
    for(const dx of [-.18,.18]) for(const dz of [-.18,.18]) cyl(x+dx,.21,-1.6+dz,.024,.017,.42,dark);
    part(padded(.39,.053,.425,.024),sage,x,.483,-1.6);
  }
  cyl(2.4,2.5,-1.6,.009,.009,.6,dark);
  cyl(2.4,2.12,-1.6,.082,.308,.218,'#ac6847');
  cyl(2.4,2.008,-1.6,.303,.299,.012,cream);
  box(6.43,1.38,-3.033,.81,.014,.02,'#444b4a');
  box(6.12,1.11,-3.012,.032,.42,.047,'#444b4a');
  box(2.9,.942,-4.42,.684,.006,.421,'#728186');
  cyl(2.9,.947,-4.42,.045,.045,.006,'#42474a');
  for (const x of [3.96,4.44]) cyl(x,.967,-4.42,.13,.13,.014,'#303338');
  // Hollow the cabinet carcasses so the glass-door comparisons reveal their contents.
  for (const [id,w,d] of [['glass-cabinet',1.4,.42],['wardrobe-cues',1.25,.56]]) {
    const body=home.clickableMeshes.find(o=>o.userData.hotspotId===id && o.geometry.parameters.width===w);
    if(!body) continue;
    const dir=id==='glass-cabinet'?1:-1;
    const {x,y,z}=body.position,h=body.geometry.parameters.height;
    body.scale.z=.06;
    body.position.z-=dir*d*.47;
    for(const sign of [-1,1]) {
      box(x+sign*(w/2-.013),y,z,.026,h,d,oak);
      box(x,y+sign*(h/2-.018),z,w,.036,d,oak);
      box(x+sign*.053,y-.1,z+dir*(d/2+.046),.018,.166,.039,dark);
    }
    box(x,id==='glass-cabinet'?1.96:.96,z,w,.039,d,oak);
  }

  // Entry door architrave, inset panels, handle and bench trim.
  for(const z of [2.885,4.315]) box(-6.87,1.12,z,.099,2.24,.078,dark);
  box(-6.87,2.225,3.6,.099,.084,1.51,dark);
  for(const y of [.55,1.61]) {
    box(-6.884,y,3.6,.039,.937,1.15,dark);
    box(-6.866,y,3.6,.028,.879,1.086,'#966746');
  }
  box(-6.829,1,3.088,.068,.22,.068,brass);
  box(-6.781,1,3.16,.04,.039,.178,brass);
  for(const x of [-5.076,-4.524]) {
    box(x,.22,4.468,.536,.369,.031,'#946644');
    box(x,.313,4.443,.146,.019,.031,brass);
  }
  // Bed linen at the foot leaves the pressure zone visible.
  part(padded(1.88,.142,.531,.066),sage,1.3,.573,2.782);
  part(padded(1.89,.075,.158,.034),'#adc2b9',1.3,.637,2.97);
  for(const x of [.92,1.68]) {
    const pillow=at(x,.58,4.48);
    if(pillow) {
      pillow.geometry=padded(.73,.185,.43,.09);
      pillow.material=fabric(pillow.material.clone());
    }
  }
  cyl(.02,.593,4.55,.032,.063,.146,brass);
  box(.02,.291,4.305,.46,.39,.032,cream);
  box(.02,.384,4.28,.113,.019,.031,dark);
  // Bathroom towel rail, basin, soap bottle and shower fixtures.
  const base=at(5.5,.19,3.85);
  if(base) base.geometry=padded(.44,.38,.55,.159);
  const tank=at(5.5,.65,4.18);
  if(tank) tank.geometry=padded(.46,.55,.22,.054);
  cyl(5.5,.929,4.18,.04,.04,.008,'#8a9898');
  cyl(5.5,.382,3.82,.132,.132,.01,'#d3dde2');
  box(6.2,.392,2,.04,.734,1.12,sage);
  box(6.166,.679,2,.039,.031,.219,brass);
  box(6.894,1.24,3.384,.023,2.44,1.361,'#b2c7c5');
  box(6.81,1.34,3.36,.045,.033,.77,dark);
  part(padded(.065,.624,.49,.031),sage,6.777,1.059,3.36);
  box(6.742,.818,3.36,.006,.023,.49,cream);
  cyl(6.51,.953,2,.204,.203,.005,'#ccd8d7');
  cyl(6.51,.957,2,.034,.034,.005,'#637776');
  cyl(6.51,.91,2.398,.044,.051,.18,sage);
  cyl(6.51,1.024,2.398,.018,.018,.051,brass);
  box(6.477,1.05,2.398,.094,.015,.018,brass);
  box(4.2,2.179,.721,.033,.028,.192,'#7a8686');
  box(4.2,1.183,.642,.31,.058,.097,'#7a8686');
  box(5.15,2.107,1.2,.045,.036,1.25,'#7a8686');
  box(5.15,1.064,1.82,.042,2.1,.032,'#7a8686');

  // Attach details to the animated parent, preserving its scale and pointer target.
  function attach(parent,geometry,color,x,y,z) {
    const m=new T.Mesh(geometry,new T.MeshStandardMaterial({color,roughness:.52}));
    m.position.set(x,y,z);
    parent.add(m);
    m.userData.hotspotId=parent.userData.hotspotId;
    if(m.userData.hotspotId) home.clickableMeshes.push(m);
    return m;
  }
  const ink='#263137';
  const {oldRemote,simpleRemote,photoPhone}=targets['tv-remote-phone'];
  oldRemote.geometry=padded(.06,.022,.2,.009);
  simpleRemote.geometry=padded(.075,.024,.16,.011);
  for(const [device,compact] of [[oldRemote,false],[simpleRemote,true]]) {
    const pad=texture((ctx,n)=>{
      ctx.fillStyle=compact?'#f7f4ee':'#23272b';
      ctx.fillRect(0,0,n,n);
      ctx.fillStyle='#bc3d2e';
      ctx.fillRect(45,34,115,58);
      for(let row=0;row<(compact?2:7);row++) {
        for(let col=0;col<(compact?2:3);col++) {
          const x=compact?44+col*224:36+col*152;
          const y=compact?115+row*190:110+row*55;
          ctx.fillStyle=compact?(col?'#156852':'#1f3e56'):'#858885';
          ctx.fillRect(x,y,compact?192:116,compact?166:37);
          ctx.fillStyle='white';
          ctx.font=compact?'bold 68px sans-serif':'bold 35px sans-serif';
          ctx.textAlign='center';
          ctx.fillText(compact?['音＋','台＋','音－','台－'][row*2+col]:String((row*3+col+1)%10),x+(compact?96:58),y+(compact?105:30));
        }
      }
    });
    const panel=attach(device,new T.PlaneGeometry(compact?.063:.053,compact?.146:.19),'white',0,compact?.0122:.0112,0);
    panel.rotation.x=-pi/2;
    panel.material.map=pad;
  }
  const phoneScreen=photoPhone.material.map;
  photoPhone.geometry=padded(.24,.045,.18,.014);
  photoPhone.material.map=null;
  const phonePad=attach(photoPhone,new T.PlaneGeometry(.222,.166),'white',0,.023,0);
  phonePad.rotation.x=-pi/2;
  phonePad.material.map=phoneScreen;
  const {oldKettle,oneCupKettle,detergentBottle,cabinetLatch}=targets['safe-kettle-lock'];
  attach(oldKettle,new T.TorusGeometry(.072,.014,8,20),ink,.102,0,0);
  attach(oldKettle,new T.CylinderGeometry(.092,.095,.017,24),ink,0,.11,0);
  attach(oldKettle,new T.CylinderGeometry(.032,.024,.033,20),ink,0,.129,0);
  attach(oldKettle,new T.CylinderGeometry(.025,.045,.12,16).rotateZ(.69),'#777d7b',-.11,.061,0);
  oneCupKettle.geometry=padded(.18,.26,.18,.028);
  attach(oneCupKettle,padded(.15,.188,.024,.011),ink,0,-.02,.087);
  attach(oneCupKettle,padded(.14,.024,.111,.01),ink,0,-.116,.13);
  attach(oneCupKettle,padded(.121,.042,.086,.02),ink,0,.071,.112);
  attach(oneCupKettle,new T.CylinderGeometry(.014,.014,.026,12),brass,0,.042,.14);
  attach(oneCupKettle,new T.CylinderGeometry(.041,.033,.084,20),sage,0,-.064,.142);
  attach(oneCupKettle,new T.TorusGeometry(.024,.006,8,16),sage,.034,-.064,.142);
  attach(oneCupKettle,new T.CylinderGeometry(.032,.031,.009,18),sage,0,.131,0);
  attach(detergentBottle,new T.CylinderGeometry(.026,.025,.038,16),ink,0,.134,0);
  attach(detergentBottle,new T.CylinderGeometry(.054,.058,.095,16),cream,0,-.004,0);
  attach(cabinetLatch,new T.CylinderGeometry(.018,.018,.016,16).rotateX(pi/2),cream,0,0,.021);
  const {smartDispenser,oldPillTray}=targets['smart-pillbox'];
  smartDispenser.geometry=padded(.22,.24,.22,.023);
  attach(smartDispenser,padded(.154,.04,.014,.005),ink,0,-.055,.106);
  attach(smartDispenser,padded(.181,.033,.102,.015),sage,0,-.102,.122);
  for(let i=0;i<7;i++) attach(oldPillTray,padded(.028,.012,.077,.005),i%2?'#6d9092':'#e8e2ce',-.093+i*.031,.022,0);
  const {looseKey,keyTray}=targets['key-finder'];
  looseKey.geometry=new T.BoxGeometry(.07,.009,.016);
  keyTray.geometry=padded(.32,.025,.22,.011);
  for(const [parent,x,y] of [[looseKey,0,0],[keyTray,.073,.024]]) {
    attach(parent,new T.TorusGeometry(.022,.006,8,20).rotateX(pi/2),brass,x-.047,y,0);
    attach(parent,new T.BoxGeometry(.074,.01,.014),brass,x,y,0);
    for(let i=0;i<3;i++) attach(parent,new T.BoxGeometry(.006,.009,.011),brass,x+.01*i,y,.01);
  }
  for(const dir of [-1,1]) {
    attach(keyTray,padded(.32,.024,.012,.005),sage,0,.014,.104*dir);
    attach(keyTray,padded(.012,.024,.212,.005),sage,.154*dir,.014,0);
  }

  const cloth=new T.Mesh(mergeGeometries(textiles),fabric(new T.MeshStandardMaterial({vertexColors:true})));
  cloth.receiveShadow=cloth.castShadow=true;
  scene.add(cloth);
  // Single draw call for the static, opaque details.
  const details = new T.Mesh(mergeGeometries(batch), new T.MeshStandardMaterial({vertexColors:true,roughness:.78}));
  details.receiveShadow=true;
  details.castShadow=true;
  scene.add(details);
}
