import * as THREE from './vendor/three.module.js';
import { RoundedBoxGeometry } from './vendor/addons/geometries/RoundedBoxGeometry.js';

// Original concept packaging. Units are presentation units, not manufacturing dimensions.
const S = THREE.SRGBColorSpace;
const mesh = (geometry, material, name, position = [0, 0, 0]) => {
  const item = new THREE.Mesh(geometry, material);
  item.name = name;
  item.position.set(...position);
  item.castShadow = true;
  item.receiveShadow = true;
  return item;
};
const standard = (color, roughness = .55, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...extra });
const rounded = (w, h, d, radius = .035) => new RoundedBoxGeometry(w, h, d, 4, radius);
function lathe(profile, material, name) {
  return mesh(new THREE.LatheGeometry(profile.map(([x,y]) => new THREE.Vector2(x,y)), 96), material, name);
}
function texture(draw, width = 1024, height = 1024) {
  const canvas = document.createElement('canvas');
  canvas.width = width; canvas.height = height;
  draw(canvas.getContext('2d'), width, height);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = S;
  map.anisotropy = 8;
  return map;
}
function lettering(ctx, text, x, y, font, color = '#344339') {
  ctx.font = font; ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.fillText(text, x, y);
}
function paperTexture() {
  return texture((ctx,w,h) => {
    ctx.fillStyle='#eee9dc'; ctx.fillRect(0,0,w,h);
    for(let y=0;y<h;y+=7) { ctx.fillStyle=y%3?'#ded8c9':'#f8f4e9'; ctx.fillRect(0,y,w,1); }
  },256,1024);
}
function clothTexture() {
  return texture((ctx,w,h) => {
    ctx.fillStyle='#29453b';ctx.fillRect(0,0,w,h);
    for(let x=0;x<w;x+=4) {ctx.fillStyle=x%8?'#304c41':'#253f35';ctx.fillRect(x,0,1,h);}
    for(let y=0;y<h;y+=4) {ctx.fillStyle='rgba(170,180,150,.13)';ctx.fillRect(0,y,w,1);}
  },512,512);
}
function labelMap(id) {
  return texture((ctx,w,h) => {
    ctx.fillStyle=id==='niaier'?'#f7f1e8':'#f5f0e3';ctx.fillRect(0,0,w,h);
    ctx.strokeStyle=id==='niaier'?'#ccb7a7':'#c8b78b';ctx.lineWidth=2;
    ctx.strokeRect(30,30,w-60,h-60);
    if(id==='niaier') {
      lettering(ctx,'Niaier',w/2,262,'italic 146px Georgia','#49342f');
      lettering(ctx,'F E M I N I N E  C A R E',w/2,362,'25px Arial','#665047');
      ctx.beginPath();ctx.moveTo(w*.42,425);ctx.lineTo(w*.58,425);ctx.stroke();
      lettering(ctx,'A moment for yourself.',w/2,506,'italic 32px Georgia','#665047');
      lettering(ctx,'P A C K A G I N G  S T U D Y',w/2,630,'18px Arial','#725c51');
    } else {
      lettering(ctx,'YAN YU',w/2,236,'94px Georgia','#51432e');
      lettering(ctx,'燕  遇',w/2,350,'62px "Noto Serif TC", "Microsoft JhengHei", serif','#51432e');
      ctx.beginPath();ctx.moveTo(w*.41,415);ctx.lineTo(w*.59,415);ctx.stroke();
      lettering(ctx,'N E S T  &  W E L L N E S S',w/2,500,'23px Arial','#67553c');
      lettering(ctx,'P A C K A G I N G  S T U D Y',w/2,630,'18px Arial','#746147');
    }
  },1024,720);
}

function makeNotebook() {
  const group=new THREE.Group(); group.name='GRACEROOT | Journal concept';
  const ivory=standard('#eee9dc',.83);
  const cloth=standard('#ffffff',.88,{map:clothTexture()});
  const gold=standard('#b89b59',.35,{metalness:.72});
  const pages=standard('#ffffff',.9,{map:paperTexture()});
  group.add(mesh(rounded(1.88,2.68,.085,.026),ivory,'Ivory front cover',[0,1.4,.205]));
  group.add(mesh(rounded(1.88,2.68,.085,.026),ivory,'Ivory back cover',[0,1.4,-.205]));
  group.add(mesh(rounded(1.76,2.55,.32,.018),pages,'Layered paper block',[.025,1.4,0]));
  group.add(mesh(rounded(.24,2.68,.49,.04),cloth,'Woven forest-green spine',[-.85,1.4,0]));
  const cover=texture((ctx,w,h)=>{
    ctx.fillStyle='#eee9dc';ctx.fillRect(0,0,w,h);
    ctx.strokeStyle='#a98a4d';ctx.lineWidth=3;
    ctx.strokeRect(65,80,w-130,h-160);
    ctx.beginPath();ctx.moveTo(w/2,235);ctx.lineTo(w/2,485);ctx.moveTo(w/2-75,320);ctx.lineTo(w/2+75,320);ctx.stroke();
    lettering(ctx,'GRACEROOT',w/2,670,'66px Georgia','#29453b');
    lettering(ctx,'名 草 有 主',w/2,752,'31px "Microsoft JhengHei", serif','#78806a');
    lettering(ctx,'G R A C E  I N  E V E R Y D A Y',w/2,1000,'20px Arial','#8c7955');
  },1024,1400);
  group.add(mesh(new THREE.PlaneGeometry(1.59,2.49),standard('#ffffff',.82,{map:cover}),'Printed cover and foil cross',[.075,1.4,.249]));
  group.add(mesh(rounded(.025,.5,.008,.004),gold,'Raised vertical gold cross',[.075,1.97,.256]));
  group.add(mesh(rounded(.3,.025,.008,.004),gold,'Raised horizontal gold cross',[.075,2.05,.256]));
  const ribbon=mesh(rounded(.075,.22,.012,.005),standard('#a9905e',.7),'Ribbon bookmark',[.47,.055,.035]);
  ribbon.rotation.z=.1;group.add(ribbon);
  return group;
}

function makeBottle() {
  const group=new THREE.Group(); group.name='Niaier | Pump-bottle concept';
  const body=new THREE.MeshPhysicalMaterial({color:'#cda597',roughness:.53,clearcoat:.22,clearcoatRoughness:.55});
  const pump=standard('#e8d4c6',.47);
  const metal=standard('#bca27b',.26,{metalness:.8});
  group.add(lathe([[0,.04],[.39,.04],[.48,.06],[.535,.115],[.55,.22],[.55,1.95],[.54,2.08],[.5,2.19],[.43,2.25],[.28,2.27],[.26,2.34],[0,2.34]],body,'Soft-touch rounded bottle'));
  group.add(mesh(new THREE.CylinderGeometry(.272,.272,.2,80),metal,'Brushed champagne collar',[0,2.36,0]));
  group.add(mesh(new THREE.CylinderGeometry(.24,.24,.018,80),pump,'Collar top insert',[0,2.47,0]));
  group.add(mesh(new THREE.CylinderGeometry(.075,.075,.22,40),pump,'Pump stem',[0,2.575,0]));
  group.add(mesh(rounded(.43,.16,.34,.055),pump,'Pump actuator',[0,2.75,0]));
  group.add(mesh(rounded(.57,.105,.18,.045),pump,'Dispensing spout',[.22,2.745,0]));
  group.add(mesh(new THREE.CylinderGeometry(.031,.031,.019,20),standard('#5d4b40',.8),'Nozzle opening',[.465,2.685,0]));
  const label=mesh(new THREE.CylinderGeometry(.553,.553,1.13,80,1,true,-.92,1.84),standard('#ffffff',.9,{map:labelMap('niaier'),side:THREE.DoubleSide}),'Curved ivory label',[0,1.15,0]);
  group.add(label);
  group.add(mesh(new THREE.TorusGeometry(.487,.009,8,80),standard('#c8a797',.6),'Subtle base seam',[0,.087,0]));
  group.children[group.children.length-1].rotation.x=Math.PI/2;
  return group;
}

function makeJar() {
  const group=new THREE.Group();group.name='YAN YU | Glass-jar concept';
  group.scale.y=.74;
  const glass=new THREE.MeshPhysicalMaterial({color:'#fffdf5',roughness:.08,transmission:.92,ior:1.48,thickness:.18,transparent:true,opacity:1,envMapIntensity:1.4});
  const liquid=new THREE.MeshPhysicalMaterial({color:'#d8bc80',roughness:.25,transmission:.28,thickness:.6,ior:1.34});
  const metal=standard('#b99d60',.28,{metalness:.85});
  group.add(lathe([[0,.04],[.53,.04],[.63,.075],[.69,.16],[.704,.3],[.704,1.8],[.68,1.91],[.62,1.98],[.61,2.07],[.55,2.07],[.55,1.98],[.6,1.86],[.62,1.77],[.62,.29],[.56,.18],[0,.18]],glass,'Thick-walled clear glass vessel'));
  group.add(lathe([[0,.18],[.53,.18],[.61,.25],[.615,1.63],[0,1.63]],liquid,'Pale golden illustrative contents'));
  // Fine organic threads are abstract material studies, not an ingredient claim.
  const threadMat=standard('#f1e0b4',.65,{transparent:true,opacity:.65});
  for(let i=0;i<22;i++) {
    const angle=i*2.39996, radius=.23+(i%4)*.075, y=.38+(i%6)*.19;
    const curve=new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(angle)*radius,y,Math.sin(angle)*radius),
      new THREE.Vector3(Math.cos(angle+.6)*radius,y+.07,Math.sin(angle+.6)*radius),
      new THREE.Vector3(Math.cos(angle+1.1)*radius,y+.025,Math.sin(angle+1.1)*radius)
    ]);
    group.add(mesh(new THREE.TubeGeometry(curve,14,.009,5,false),threadMat,'Abstract fine content texture'));
  }
  group.add(mesh(new THREE.CylinderGeometry(.728,.728,.24,96),metal,'Champagne metal lid',[0,2.07,0]));
  group.add(mesh(new THREE.CylinderGeometry(.699,.713,.04,96),metal,'Rounded lid top',[0,2.21,0]));
  const rim=mesh(new THREE.TorusGeometry(.704,.014,8,96),metal,'Lid rolled rim',[0,1.955,0]);rim.rotation.x=Math.PI/2;group.add(rim);
  const ribGeometry=rounded(.012,.155,.01,.003);
  for(let i=0;i<80;i++) {
    const angle=i*Math.PI*2/80;
    const rib=mesh(ribGeometry,metal,'Lid grip knurl',[Math.sin(angle)*.73,2.075,Math.cos(angle)*.73]);rib.rotation.y=angle;group.add(rib);
  }
  group.add(mesh(new THREE.CylinderGeometry(.709,.709,1.12,80,1,true,-.84,1.68),standard('#ffffff',.86,{map:labelMap('yanyu'),side:THREE.DoubleSide}),'Curved cotton-paper label',[0,1.12,0]));
  const lidMark=texture((ctx,w,h)=>{
    ctx.fillStyle='#b99d60';ctx.fillRect(0,0,w,h);ctx.strokeStyle='#e8d8ac';ctx.lineWidth=2;ctx.beginPath();ctx.arc(w/2,h/2,w*.37,0,Math.PI*2);ctx.stroke();
    lettering(ctx,'YAN YU',w/2,h*.53,'64px Georgia','#645334');
  },512,512);
  const medallion=mesh(new THREE.CircleGeometry(.49,64),standard('#ffffff',.32,{metalness:.6,map:lidMark}),'Lid brand medallion',[0,2.231,0]);medallion.rotation.x=-Math.PI/2;group.add(medallion);
  return group;
}

export const PRODUCT_META = {
  grace:{name:'GRACEROOT',title:'日常恩典・筆記本',file:'graceroot-journal-concept.glb',height:2.74},
  niaier:{name:'Niaier',title:'溫柔日常・壓頭瓶',file:'niaier-pump-bottle-concept.glb',height:2.83},
  yanyu:{name:'YAN YU',title:'燕遇・玻璃罐',file:'yanyu-glass-jar-concept.glb',height:1.66}
};
export function createProduct(id) {
  const factory={grace:makeNotebook,niaier:makeBottle,yanyu:makeJar}[id];
  if(!factory) throw new Error('Unknown product: '+id);
  const result=factory();
  result.userData={brand:PRODUCT_META[id].name,concept:true,notice:'Concept packaging. Dimensions, contents and finishes are illustrative and are not manufacturing specifications.'};
  return result;
}
export function disposeProduct(product) {
  const materials=new Set(),geometries=new Set(),textures=new Set();
  product.traverse(item=>{if(item.geometry)geometries.add(item.geometry);for(const mat of [].concat(item.material||[])){materials.add(mat);for(const value of Object.values(mat)){if(value?.isTexture)textures.add(value);}}});
  for(const item of geometries)item.dispose();for(const item of textures)item.dispose();for(const item of materials)item.dispose();
}
