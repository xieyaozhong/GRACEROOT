import * as THREE from './vendor/three.module.js';
import { RoundedBoxGeometry } from './vendor/addons/geometries/RoundedBoxGeometry.js';
import { PRODUCTS, defaultColors } from './product-catalog.js';

// Original concept packaging and OEM templates. Units are presentation units, not manufacturing dimensions.
// Materials carry a userData.role so colours can be changed live without rebuilding geometry.
const S = THREE.SRGBColorSpace;
const WHITE = new THREE.Color('#ffffff');
const mesh = (geometry, material, name, position = [0, 0, 0]) => {
  const item = new THREE.Mesh(geometry, material);
  item.name = name;
  item.position.set(...position);
  item.castShadow = true;
  item.receiveShadow = true;
  return item;
};
const standard = (color, roughness = .55, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...extra });
const physical = parameters => new THREE.MeshPhysicalMaterial(parameters);
const role = (material, name) => { material.userData.role = name; return material; };
const rounded = (w, h, d, radius = .035) => new RoundedBoxGeometry(w, h, d, 4, radius);
function lathe(profile, material, name, segments = 96) {
  return mesh(new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x, y)), segments), material, name);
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
const glassMaterial = (extra = {}) => role(physical({ color: '#ffffff', roughness: .07, transmission: .9, ior: 1.5, thickness: .25, transparent: true, envMapIntensity: 1.3, ...extra }), 'body');
const knurls = (group, material, radius, y, height, count) => {
  const geometry = rounded(.012, height, .01, .003);
  for (let i = 0; i < count; i++) {
    const angle = i * Math.PI * 2 / count;
    const rib = mesh(geometry, material, 'Cap grip knurl', [Math.sin(angle) * radius, y, Math.cos(angle) * radius]);
    rib.rotation.y = angle; group.add(rib);
  }
};
// A white-on-transparent print that the colour system tints for contrast.
function printTexture(draw, width = 1024, height = 1024) {
  return texture((ctx, w, h) => { ctx.clearRect(0, 0, w, h); ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#ffffff'; draw(ctx, w, h); }, width, height);
}
function swallow(ctx, x, y, size) {
  ctx.beginPath();
  ctx.moveTo(x - size, y - size * .35);
  ctx.quadraticCurveTo(x - size * .35, y - size * .2, x, y + size * .25);
  ctx.quadraticCurveTo(x + size * .45, y - size * .55, x + size * 1.05, y - size * .62);
  ctx.quadraticCurveTo(x + size * .5, y - size * .1, x + size * .1, y + size * .5);
  ctx.lineTo(x - size * .2, y + size * .95);
  ctx.lineTo(x - size * .12, y + size * .45);
  ctx.quadraticCurveTo(x - size * .55, y - size * .05, x - size, y - size * .35);
  ctx.fill();
}

function paperTexture() {
  return texture((ctx, w, h) => {
    ctx.fillStyle = '#eee9dc'; ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 7) { ctx.fillStyle = y % 3 ? '#ded8c9' : '#f8f4e9'; ctx.fillRect(0, y, w, 1); }
  }, 256, 1024);
}
// Neutral weave; the cloth colour comes from the material so it can change.
function clothTexture() {
  return texture((ctx, w, h) => {
    ctx.fillStyle = '#ececec'; ctx.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 4) { ctx.fillStyle = x % 8 ? '#ffffff' : '#d6d6d6'; ctx.fillRect(x, 0, 1, h); }
    for (let y = 0; y < h; y += 4) { ctx.fillStyle = 'rgba(255,255,255,.2)'; ctx.fillRect(0, y, w, 1); }
  }, 512, 512);
}
function stripeTexture() {
  return texture((ctx, w, h) => {
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 6) { ctx.fillStyle = '#d9d9d9'; ctx.fillRect(x, 0, 2, h); }
  }, 512, 64);
}
function paperLabel(draw, width = 1024, height = 720, paper = '#f5f0e3', rule = '#c8b78b') {
  return texture((ctx, w, h) => {
    ctx.fillStyle = paper; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = rule; ctx.lineWidth = 2; ctx.strokeRect(30, 30, w - 60, h - 60);
    draw(ctx, w, h);
  }, width, height);
}
function labelMap(id) {
  if (id === 'niaier') return paperLabel((ctx, w) => {
    lettering(ctx, 'Niaier', w / 2, 262, 'italic 146px Georgia', '#49342f');
    lettering(ctx, 'F E M I N I N E  C A R E', w / 2, 362, '25px Arial', '#665047');
    ctx.beginPath(); ctx.moveTo(w * .42, 425); ctx.lineTo(w * .58, 425); ctx.stroke();
    lettering(ctx, 'A moment for yourself.', w / 2, 506, 'italic 32px Georgia', '#665047');
    lettering(ctx, 'P A C K A G I N G  S T U D Y', w / 2, 630, '18px Arial', '#725c51');
  }, 1024, 720, '#f7f1e8', '#ccb7a7');
  if (id === 'spray') return paperLabel((ctx, w) => {
    lettering(ctx, 'Niaier', w / 2, 300, 'italic 150px Georgia', '#f3eee6');
    lettering(ctx, 'C O O L I N G  B O D Y  M I S T', w / 2, 410, '24px Arial', '#cfc8bd');
    ctx.strokeStyle = '#8f8a80'; ctx.beginPath(); ctx.moveTo(w * .43, 470); ctx.lineTo(w * .57, 470); ctx.stroke();
    lettering(ctx, 'P A C K A G I N G  S T U D Y', w / 2, 640, '18px Arial', '#a9a298');
  }, 1024, 800, '#2a2927', '#5d5850');
  if (id === 'serum') return paperLabel((ctx, w) => {
    lettering(ctx, 'YOUR BRAND', w / 2, 250, '84px Georgia', '#3b3a33');
    ctx.beginPath(); ctx.moveTo(w * .42, 320); ctx.lineTo(w * .58, 320); ctx.stroke();
    lettering(ctx, 'S E R U M', w / 2, 410, '34px Arial', '#5f5a4c');
    lettering(ctx, 'O E M  /  O D M  T E M P L A T E', w / 2, 600, '19px Arial', '#7a7360');
  }, 1024, 720, '#f4f0e6', '#c8bc9e');
  if (id === 'supplement') return paperLabel((ctx, w) => {
    ctx.strokeStyle = '#7f9273'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(w / 2, 170, 34, 60, .6, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(w / 2 - 30, 215); ctx.lineTo(w / 2 + 28, 128); ctx.stroke();
    lettering(ctx, 'YOUR BRAND', w / 2, 330, '86px Georgia', '#2f4a3f');
    lettering(ctx, 'D A I L Y  W E L L N E S S', w / 2, 420, '28px Arial', '#5b6a55');
    lettering(ctx, 'S U P P L E M E N T  ·  T E M P L A T E', w / 2, 620, '19px Arial', '#7a7f6c');
  }, 1400, 720, '#f6f3ea', '#b9c3ad');
  return paperLabel((ctx, w) => {
    lettering(ctx, 'YAN YU', w / 2, 236, '94px Georgia', '#51432e');
    lettering(ctx, '燕  遇', w / 2, 350, '62px "Noto Serif TC", "Microsoft JhengHei", serif', '#51432e');
    ctx.beginPath(); ctx.moveTo(w * .41, 415); ctx.lineTo(w * .59, 415); ctx.stroke();
    lettering(ctx, 'N E S T  &  W E L L N E S S', w / 2, 500, '23px Arial', '#67553c');
    lettering(ctx, 'P A C K A G I N G  S T U D Y', w / 2, 630, '18px Arial', '#746147');
  });
}

/* ---------- Brand concepts ---------- */
function makeNotebook() {
  const group = new THREE.Group(); group.name = 'GRACEROOT | Journal concept';
  const cover = role(standard('#eee9dc', .83), 'body');
  const cloth = role(standard('#2c4a3f', .88, { map: clothTexture() }), 'fabric');
  const gold = standard('#b89b59', .35, { metalness: .72 });
  const pages = standard('#ffffff', .9, { map: paperTexture() });
  group.add(mesh(rounded(1.88, 2.68, .085, .026), cover, 'Front cover', [0, 1.4, .205]));
  group.add(mesh(rounded(1.88, 2.68, .085, .026), cover, 'Back cover', [0, 1.4, -.205]));
  group.add(mesh(rounded(1.76, 2.55, .32, .018), pages, 'Layered paper block', [.025, 1.4, 0]));
  group.add(mesh(rounded(.24, 2.68, .49, .04), cloth, 'Woven cloth spine', [-.85, 1.4, 0]));
  const print = texture((ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = '#a98a4d'; ctx.lineWidth = 3;
    ctx.strokeRect(65, 80, w - 130, h - 160);
    ctx.beginPath(); ctx.moveTo(w / 2, 235); ctx.lineTo(w / 2, 485); ctx.moveTo(w / 2 - 75, 320); ctx.lineTo(w / 2 + 75, 320); ctx.stroke();
    lettering(ctx, 'GRACEROOT', w / 2, 670, '66px Georgia', '#29453b');
    lettering(ctx, '名 草 有 主', w / 2, 752, '31px "Microsoft JhengHei", serif', '#78806a');
    lettering(ctx, 'G R A C E  I N  E V E R Y D A Y', w / 2, 1000, '20px Arial', '#8c7955');
  }, 1024, 1400);
  group.add(mesh(new THREE.PlaneGeometry(1.59, 2.49), standard('#ffffff', .82, { map: print, transparent: true }), 'Printed cover and foil cross', [.075, 1.4, .249]));
  group.add(mesh(rounded(.025, .5, .008, .004), gold, 'Raised vertical gold cross', [.075, 1.97, .256]));
  group.add(mesh(rounded(.3, .025, .008, .004), gold, 'Raised horizontal gold cross', [.075, 2.05, .256]));
  const ribbon = mesh(rounded(.075, .22, .012, .005), standard('#a9905e', .7), 'Ribbon bookmark', [.47, .055, .035]);
  ribbon.rotation.z = .1; group.add(ribbon);
  return group;
}

function makeBottle() {
  const group = new THREE.Group(); group.name = 'Niaier | Pump-bottle concept';
  const body = role(physical({ color: '#cda597', roughness: .53, clearcoat: .22, clearcoatRoughness: .55 }), 'body');
  const pump = role(standard('#e8d4c6', .47), 'body-light');
  const metal = role(standard('#bca27b', .26, { metalness: .8 }), 'accent');
  group.add(lathe([[0, .04], [.39, .04], [.48, .06], [.535, .115], [.55, .22], [.55, 1.95], [.54, 2.08], [.5, 2.19], [.43, 2.25], [.28, 2.27], [.26, 2.34], [0, 2.34]], body, 'Soft-touch rounded bottle'));
  group.add(mesh(new THREE.CylinderGeometry(.272, .272, .2, 80), metal, 'Brushed collar', [0, 2.36, 0]));
  group.add(mesh(new THREE.CylinderGeometry(.24, .24, .018, 80), pump, 'Collar top insert', [0, 2.47, 0]));
  group.add(mesh(new THREE.CylinderGeometry(.075, .075, .22, 40), pump, 'Pump stem', [0, 2.575, 0]));
  group.add(mesh(rounded(.43, .16, .34, .055), pump, 'Pump actuator', [0, 2.75, 0]));
  group.add(mesh(rounded(.57, .105, .18, .045), pump, 'Dispensing spout', [.22, 2.745, 0]));
  group.add(mesh(new THREE.CylinderGeometry(.031, .031, .019, 20), standard('#5d4b40', .8), 'Nozzle opening', [.465, 2.685, 0]));
  group.add(mesh(new THREE.CylinderGeometry(.553, .553, 1.13, 80, 1, true, -.92, 1.84), standard('#ffffff', .9, { map: labelMap('niaier'), side: THREE.DoubleSide }), 'Curved ivory label', [0, 1.15, 0]));
  const seam = mesh(new THREE.TorusGeometry(.487, .009, 8, 80), role(standard('#c8a797', .6), 'body-dark'), 'Subtle base seam', [0, .087, 0]);
  seam.rotation.x = Math.PI / 2; group.add(seam);
  return group;
}

function makeSpray() {
  const group = new THREE.Group(); group.name = 'Niaier | Mist-spray concept';
  const glass = glassMaterial({ thickness: .3 });
  const liquid = physical({ color: '#d6ebdf', roughness: .08, transmission: .92, thickness: .8, ior: 1.33 });
  const head = role(standard('#2b2a28', .5), 'accent');
  group.add(lathe([[0, .03], [.36, .03], [.41, .07], [.43, .15], [.43, 2.0], [.42, 2.1], [.37, 2.18], [.21, 2.25], [.18, 2.28], [.18, 2.4], [0, 2.4]], glass, 'Clear slim bottle'));
  group.add(lathe([[0, .1], [.385, .1], [.395, .16], [.395, 1.72], [0, 1.72]], liquid, 'Illustrative contents'));
  group.add(mesh(new THREE.CylinderGeometry(.018, .018, 2.15, 12), standard('#ffffff', .2, { transparent: true, opacity: .45 }), 'Dip tube', [0, 1.3, 0]));
  group.add(mesh(new THREE.CylinderGeometry(.436, .436, 1.05, 80, 1, true, -1.05, 2.1), standard('#ffffff', .75, { map: labelMap('spray'), side: THREE.DoubleSide }), 'Wrapped label', [0, 1.02, 0]));
  group.add(mesh(new THREE.CylinderGeometry(.205, .205, .14, 64), head, 'Crimp collar', [0, 2.39, 0]));
  group.add(lathe([[0, 2.46], [.19, 2.46], [.2, 2.5], [.2, 2.74], [.17, 2.8], [0, 2.81]], head, 'Spray actuator', 64));
  const nozzle = mesh(new THREE.CylinderGeometry(.04, .04, .06, 24), standard('#1d1c1a', .6), 'Nozzle', [0, 2.66, .2]);
  nozzle.rotation.x = Math.PI / 2; group.add(nozzle);
  return group;
}

function makeJar() {
  const group = new THREE.Group(); group.name = 'YAN YU | Glass-jar concept';
  group.scale.y = .74;
  const glass = glassMaterial({ roughness: .08, transmission: .92, ior: 1.48, thickness: .18, envMapIntensity: 1.4 });
  const liquid = physical({ color: '#d8bc80', roughness: .25, transmission: .28, thickness: .6, ior: 1.34 });
  const metal = role(standard('#b99d60', .28, { metalness: .85 }), 'accent');
  group.add(lathe([[0, .04], [.53, .04], [.63, .075], [.69, .16], [.704, .3], [.704, 1.8], [.68, 1.91], [.62, 1.98], [.61, 2.07], [.55, 2.07], [.55, 1.98], [.6, 1.86], [.62, 1.77], [.62, .29], [.56, .18], [0, .18]], glass, 'Thick-walled glass vessel'));
  group.add(lathe([[0, .18], [.53, .18], [.61, .25], [.615, 1.63], [0, 1.63]], liquid, 'Pale golden illustrative contents'));
  // Fine organic threads are abstract material studies, not an ingredient claim.
  const threadMat = standard('#f1e0b4', .65, { transparent: true, opacity: .65 });
  for (let i = 0; i < 22; i++) {
    const angle = i * 2.39996, radius = .23 + (i % 4) * .075, y = .38 + (i % 6) * .19;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius),
      new THREE.Vector3(Math.cos(angle + .6) * radius, y + .07, Math.sin(angle + .6) * radius),
      new THREE.Vector3(Math.cos(angle + 1.1) * radius, y + .025, Math.sin(angle + 1.1) * radius)
    ]);
    group.add(mesh(new THREE.TubeGeometry(curve, 14, .009, 5, false), threadMat, 'Abstract fine content texture'));
  }
  group.add(mesh(new THREE.CylinderGeometry(.728, .728, .24, 96), metal, 'Metal lid', [0, 2.07, 0]));
  group.add(mesh(new THREE.CylinderGeometry(.699, .713, .04, 96), metal, 'Rounded lid top', [0, 2.21, 0]));
  const rim = mesh(new THREE.TorusGeometry(.704, .014, 8, 96), metal, 'Lid rolled rim', [0, 1.955, 0]); rim.rotation.x = Math.PI / 2; group.add(rim);
  knurls(group, metal, .73, 2.075, .155, 80);
  group.add(mesh(new THREE.CylinderGeometry(.709, .709, 1.12, 80, 1, true, -.84, 1.68), standard('#ffffff', .86, { map: labelMap('yanyu'), side: THREE.DoubleSide }), 'Curved cotton-paper label', [0, 1.12, 0]));
  const mark = printTexture((ctx, w, h) => {
    ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(w / 2, h / 2, w * .37, 0, Math.PI * 2); ctx.stroke();
    lettering(ctx, 'YAN YU', w / 2, h * .53, '64px Georgia', '#ffffff');
  }, 512, 512);
  const medallion = mesh(new THREE.CircleGeometry(.49, 64), role(standard('#ffffff', .5, { map: mark, transparent: true }), 'print-on-accent'), 'Lid brand mark', [0, 2.232, 0]);
  medallion.rotation.x = -Math.PI / 2; group.add(medallion);
  return group;
}

function makeMask() {
  const group = new THREE.Group(); group.name = 'YAN YU | Mask-sachet concept';
  const width = 1.5, height = 2.1;
  const foil = role(physical({ color: '#f1ead9', roughness: .36, metalness: .16, clearcoat: .4, clearcoatRoughness: .35 }), 'body');
  // A sealed sachet puffs in the middle and flattens toward the seals.
  const puff = (x, y) => (1 - Math.pow(Math.abs(2 * x / width), 4)) * (1 - Math.pow(Math.abs(2 * (y) / height), 3));
  const body = new THREE.BoxGeometry(width, height, .02, 30, 40, 1);
  const position = body.attributes.position;
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i), y = position.getY(i), z = position.getZ(i);
    position.setZ(i, Math.sign(z) * (.01 + .055 * Math.max(0, puff(x, y))));
  }
  body.computeVertexNormals();
  const sachet = new THREE.Group(); sachet.position.y = height / 2 + .02;
  sachet.add(mesh(body, foil, 'Pearl foil sachet'));
  const seal = role(standard('#e7dfcd', .5, { map: stripeTexture() }), 'body-dark');
  sachet.add(mesh(new THREE.BoxGeometry(width + .004, .15, .028), seal, 'Top crimp seal', [0, height / 2 - .075, 0]));
  sachet.add(mesh(new THREE.BoxGeometry(width + .004, .15, .028), seal, 'Bottom crimp seal', [0, -height / 2 + .075, 0]));
  const face = new THREE.PlaneGeometry(width * .86, height * .7, 24, 30);
  const facePosition = face.attributes.position;
  for (let i = 0; i < facePosition.count; i++) facePosition.setZ(i, .012 + .055 * Math.max(0, puff(facePosition.getX(i), facePosition.getY(i))));
  face.computeVertexNormals();
  const foilPrint = printTexture((ctx, w, h) => {
    lettering(ctx, '燕 遇', w / 2, h * .3, '150px "Noto Serif TC", "Microsoft JhengHei", serif', '#ffffff');
    lettering(ctx, 'Y A N  Y U', w / 2, h * .37, '36px Georgia', '#ffffff');
    swallow(ctx, w * .36, h * .52, 46); swallow(ctx, w * .6, h * .46, 36); swallow(ctx, w * .52, h * .62, 30);
    ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(w * .4, h * .76); ctx.lineTo(w * .6, h * .76); ctx.stroke();
    lettering(ctx, 'M A S K  ·  P A C K A G I N G  S T U D Y', w / 2, h * .82, '24px Arial', '#ffffff');
  }, 1024, 1250);
  sachet.add(mesh(face, role(standard('#ffffff', .3, { map: foilPrint, transparent: true, metalness: .8 }), 'foil'), 'Foil-stamped front', [0, -.02, 0]));
  sachet.rotation.x = -.12;
  group.add(sachet);
  return group;
}

/* ---------- OEM templates ---------- */
function makeDropper() {
  const group = new THREE.Group(); group.name = 'OEM | Dropper-bottle template';
  const glass = glassMaterial({ transmission: .82, thickness: .35 });
  const metal = role(standard('#bca27b', .28, { metalness: .82 }), 'accent');
  group.add(lathe([[0, .03], [.47, .03], [.52, .08], [.53, .16], [.53, 1.42], [.5, 1.6], [.4, 1.74], [.24, 1.82], [.2, 1.86], [.2, 2.0], [0, 2.0]], glass, 'Glass dropper bottle'));
  group.add(lathe([[0, .1], [.49, .1], [.495, 1.08], [0, 1.08]], physical({ color: '#ecd39c', roughness: .2, transmission: .45, thickness: .6, ior: 1.34 }), 'Illustrative contents'));
  group.add(mesh(new THREE.CylinderGeometry(.04, .025, 1.75, 20), standard('#ffffff', .1, { transparent: true, opacity: .4 }), 'Glass pipette', [0, 1.2, 0]));
  group.add(lathe([[0, 1.94], [.235, 1.94], [.25, 1.97], [.25, 2.24], [.235, 2.27], [0, 2.27]], metal, 'Metal collar', 64));
  group.add(lathe([[0, 2.27], [.19, 2.27], [.2, 2.34], [.19, 2.55], [.15, 2.68], [.08, 2.75], [0, 2.76]], standard('#2b2927', .72), 'Rubber bulb', 64));
  group.add(mesh(new THREE.CylinderGeometry(.535, .535, .78, 80, 1, true, -.9, 1.8), standard('#ffffff', .85, { map: labelMap('serum'), side: THREE.DoubleSide }), 'Paper label', [0, .8, 0]));
  return group;
}

function makeCream() {
  const group = new THREE.Group(); group.name = 'OEM | Cream-jar template';
  const body = role(physical({ color: '#f0ece4', roughness: .28, clearcoat: .6, clearcoatRoughness: .25 }), 'body');
  const cap = role(standard('#bca27b', .28, { metalness: .82 }), 'accent');
  group.add(lathe([[0, .02], [.76, .02], [.83, .05], [.86, .13], [.86, .76], [.84, .82], [.75, .85], [.73, .9], [0, .9]], body, 'Rounded jar body'));
  group.add(lathe([[0, .84], [.8, .84], [.865, .87], [.88, .93], [.88, 1.2], [.865, 1.25], [.8, 1.28], [0, 1.28]], cap, 'Wide screw lid'));
  const bodyPrint = printTexture((ctx, w, h) => {
    lettering(ctx, 'YOUR BRAND', w / 2, h * .48, '92px Georgia', '#ffffff');
    lettering(ctx, 'C R E A M  ·  O E M  T E M P L A T E', w / 2, h * .74, '26px Arial', '#ffffff');
  }, 1024, 360);
  group.add(mesh(new THREE.CylinderGeometry(.863, .863, .34, 96, 1, true, -.8, 1.6), role(standard('#ffffff', .4, { map: bodyPrint, transparent: true, side: THREE.DoubleSide }), 'print-on-body'), 'Front print', [0, .44, 0]));
  const lidPrint = printTexture((ctx, w, h) => {
    ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(w / 2, h / 2, w * .4, 0, Math.PI * 2); ctx.stroke();
    lettering(ctx, 'YOUR BRAND', w / 2, h * .53, '58px Georgia', '#ffffff');
  }, 512, 512);
  const top = mesh(new THREE.CircleGeometry(.62, 64), role(standard('#ffffff', .5, { map: lidPrint, transparent: true }), 'print-on-accent'), 'Lid mark', [0, 1.282, 0]);
  top.rotation.x = -Math.PI / 2; group.add(top);
  return group;
}

function makeSupplement() {
  const group = new THREE.Group(); group.name = 'OEM | Supplement-bottle template';
  const body = role(physical({ color: '#7c4b24', roughness: .42, clearcoat: .3, clearcoatRoughness: .5 }), 'body');
  const cap = role(standard('#eeebe4', .5), 'accent');
  group.add(lathe([[0, .03], [.6, .03], [.65, .08], [.66, .18], [.66, 1.62], [.64, 1.74], [.56, 1.84], [.46, 1.88], [.45, 1.98], [0, 1.98]], body, 'Wide-mouth bottle'));
  group.add(lathe([[0, 1.92], [.5, 1.92], [.525, 1.95], [.525, 2.35], [.505, 2.39], [0, 2.4]], cap, 'Screw cap', 72));
  knurls(group, cap, .528, 2.14, .3, 60);
  group.add(mesh(new THREE.CylinderGeometry(.664, .664, 1.12, 96, 1, true, -1.25, 2.5), standard('#ffffff', .85, { map: labelMap('supplement'), side: THREE.DoubleSide }), 'Wrapped label', [0, .86, 0]));
  return group;
}

function makeTube() {
  const group = new THREE.Group(); group.name = 'OEM | Squeeze-tube template';
  const body = role(physical({ color: '#f0ece4', roughness: .3, clearcoat: .5, clearcoatRoughness: .3, side: THREE.DoubleSide }), 'body');
  const cap = role(standard('#eeebe4', .45), 'accent');
  const length = 2.2, base = .62;
  // Round at the shoulder, pressed flat at the crimped end.
  const shape = geometry => {
    const position = geometry.attributes.position;
    for (let i = 0; i < position.count; i++) {
      const t = Math.min(1, Math.max(0, (position.getY(i) + length / 2) / length)), squash = Math.pow(t, 2.1);
      position.setX(i, position.getX(i) * (1 + .3 * squash));
      position.setZ(i, position.getZ(i) * (1 - .93 * squash));
    }
    geometry.translate(0, base + length / 2, 0);
    geometry.computeVertexNormals();
    return geometry;
  };
  group.add(mesh(shape(new THREE.CylinderGeometry(.46, .46, length, 72, 40, true, Math.PI, Math.PI * 2)), body, 'Tube body'));
  const tubePrint = printTexture((ctx, w, h) => {
    lettering(ctx, 'YOUR BRAND', w / 2, h * .52, '46px Georgia', '#ffffff');
    lettering(ctx, 'G E N T L E  C L E A N S E R', w / 2, h * .59, '16px Arial', '#ffffff');
    ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(w * .45, h * .66); ctx.lineTo(w * .55, h * .66); ctx.stroke();
    lettering(ctx, 'O E M  T E M P L A T E', w / 2, h * .72, '14px Arial', '#ffffff');
  }, 1024, 900);
  const print = shape(new THREE.CylinderGeometry(.463, .463, length, 72, 40, true, Math.PI, Math.PI * 2));
  print.scale(1.004, 1, 1.02);
  group.add(mesh(print, role(standard('#ffffff', .4, { map: tubePrint, transparent: true, side: THREE.DoubleSide }), 'print-on-body'), 'Tube print'));
  const crimp = role(standard('#e6e1d8', .45, { map: stripeTexture() }), 'body-dark');
  group.add(mesh(new THREE.BoxGeometry(.46 * 2 * 1.3 + .02, .2, .07), crimp, 'Crimp seal', [0, base + length + .06, 0]));
  group.add(lathe([[.2, .5], [.34, .52], [.43, .57], [.46, .62], [.46, .63], [0, .63]], body, 'Shoulder', 72));
  group.add(lathe([[0, 0], [.4, 0], [.43, .03], [.445, .1], [.445, .48], [.43, .52], [.2, .53], [0, .53]], cap, 'Flip-top cap', 72));
  const hinge = mesh(new THREE.TorusGeometry(.446, .006, 6, 72), role(standard('#d7d2c9', .5), 'accent-dark'), 'Cap parting line', [0, .38, 0]);
  hinge.rotation.x = Math.PI / 2; group.add(hinge);
  return group;
}

/* ---------- Colour system ---------- */
const FACTORIES = { grace: makeNotebook, niaier: makeBottle, 'niaier-spray': makeSpray, yanyu: makeJar, 'yanyu-mask': makeMask, 'oem-dropper': makeDropper, 'oem-cream': makeCream, 'oem-supplement': makeSupplement, 'oem-tube': makeTube };
const luminance = color => .2126 * color.r + .7152 * color.g + .0722 * color.b;

export function applyColors(product, colors) {
  const body = new THREE.Color(colors.body);
  const accent = new THREE.Color(colors.accent.hex);
  const metal = colors.accent.finish === 'metal';
  const seen = new Set();
  product.traverse(item => {
    for (const material of [].concat(item.material || [])) {
      if (seen.has(material)) continue;
      seen.add(material);
      switch (material.userData.role) {
        case 'body': material.color.copy(body); break;
        case 'body-light': material.color.copy(body).lerp(WHITE, .42); break;
        case 'body-dark': material.color.copy(body).multiplyScalar(.9); break;
        case 'fabric': material.color.copy(accent); break;
        case 'accent': material.color.copy(accent); material.metalness = metal ? .82 : 0; material.roughness = metal ? .28 : .48; break;
        case 'accent-dark': material.color.copy(accent).multiplyScalar(.78); material.metalness = metal ? .82 : 0; material.roughness = metal ? .3 : .5; break;
        case 'foil': material.color.copy(accent); material.metalness = metal ? .85 : 0; material.roughness = metal ? .3 : .55; break;
        case 'print-on-body': material.color.set(luminance(body) > .2 ? '#3a3934' : '#f3efe5'); break;
        case 'print-on-accent': material.color.set(luminance(accent) > .16 ? '#4c412e' : '#efe9db'); break;
      }
    }
  });
  product.userData.colors = { body: colors.body, accent: { ...colors.accent } };
}

export const PRODUCT_META = Object.fromEntries(Object.entries(PRODUCTS).map(([id, item]) => [id, { name: item.brand, title: item.chip, file: item.file }]));

export function createProduct(id, colors = defaultColors(id)) {
  const factory = FACTORIES[id];
  if (!factory) throw new Error('Unknown product: ' + id);
  const result = factory();
  result.userData = { brand: PRODUCTS[id].brand, concept: true, notice: 'Concept packaging or OEM template. Dimensions, contents and finishes are illustrative and are not manufacturing specifications.' };
  applyColors(result, colors);
  return result;
}
export function disposeProduct(product) {
  const materials = new Set(), geometries = new Set(), textures = new Set();
  product.traverse(item => { if (item.geometry) geometries.add(item.geometry); for (const mat of [].concat(item.material || [])) { materials.add(mat); for (const value of Object.values(mat)) { if (value?.isTexture) textures.add(value); } } });
  for (const item of geometries) item.dispose(); for (const item of textures) item.dispose(); for (const item of materials) item.dispose();
}
