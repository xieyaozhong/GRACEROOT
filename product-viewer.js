import * as THREE from './vendor/three.module.js';
import { OrbitControls } from './vendor/addons/controls/OrbitControls.js';
import { RoomEnvironment } from './vendor/addons/environments/RoomEnvironment.js';
import { GLTFExporter } from './vendor/addons/exporters/GLTFExporter.js';
import { createProduct, disposeProduct, applyColors, PRODUCT_META } from './product-models.js';

// Frame any product from its own bounds, so new templates need no hand-tuned camera.
const VIEW_DIRECTION = new THREE.Vector3(.42, .2, .88).normalize();
function framing(product) {
  const box = new THREE.Box3().setFromObject(product);
  const size = box.getSize(new THREE.Vector3()), center = box.getCenter(new THREE.Vector3());
  const extent = Math.max(size.y, size.x * 1.15, size.z * 1.15);
  return { target: new THREE.Vector3(0, center.y, 0), distance: extent * 2.4 + 1.1 };
}

// Card stills share the exact geometry and materials used by the interactive viewer.
export function mountProductPreview(container,id,colors) {
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.9;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;renderer.setClearColor(0,0);
  const canvas=renderer.domElement;canvas.setAttribute('aria-hidden','true');canvas.style.cssText='display:block;width:100%;height:100%;';container.appendChild(canvas);
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(32,1,.1,100),product=createProduct(id,colors);
  scene.add(product);
  const room=new RoomEnvironment(),generator=new THREE.PMREMGenerator(renderer),environment=generator.fromScene(room,.04);scene.environment=environment.texture;scene.environmentIntensity=.7;room.dispose();generator.dispose();
  scene.add(new THREE.HemisphereLight('#fff8ec','#d1c3af',.8));
  const light=new THREE.DirectionalLight('#fff4df',2.5);light.position.set(-3,8,4);light.castShadow=true;light.shadow.mapSize.set(512,512);light.shadow.camera.left=-3;light.shadow.camera.right=3;light.shadow.camera.top=4;light.shadow.camera.bottom=-3;light.shadow.normalBias=.025;light.shadow.radius=6;scene.add(light);
  const fill=new THREE.DirectionalLight('#ffffff',.8);fill.position.set(4,2,1);scene.add(fill);
  const rim=new THREE.DirectionalLight('#fff1da',1.5);rim.position.set(1,4,-4);scene.add(rim);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(100,100),new THREE.ShadowMaterial({opacity:.1}));floor.rotation.x=-Math.PI/2;floor.position.y=-.005;floor.receiveShadow=true;scene.add(floor);
  const view=framing(product);camera.position.copy(view.target).addScaledVector(VIEW_DIRECTION,view.distance*.92);camera.lookAt(view.target);
  let image=null,released=false,disposed=false;
  function releaseRenderer() {
    if(released)return;
    released=true;observer.disconnect();canvas.remove();
    disposeProduct(product);floor.geometry.dispose();floor.material.dispose();light.shadow.map?.dispose();environment.dispose();scene.clear();renderer.dispose();renderer.forceContextLoss();
  }
  const renderStill=()=>{
    if(released||disposed)return;
    const box=container.getBoundingClientRect();if(box.width<1||box.height<1)return;
    renderer.setSize(box.width,box.height,false);camera.aspect=box.width/box.height;camera.updateProjectionMatrix();renderer.render(scene,camera);
    image=document.createElement('img');image.alt='';image.setAttribute('aria-hidden','true');
    image.style.cssText='display:block;width:100%;height:100%;max-width:100%;object-fit:contain;';
    image.src=canvas.toDataURL('image/png');canvas.replaceWith(image);releaseRenderer();
  };
  const observer=new ResizeObserver(renderStill);observer.observe(container);renderStill();
  return {get canvas(){return image||canvas;},dispose(){disposed=true;releaseRenderer();image?.remove();}};
}

export async function initProductViewer({ container, product: initialProduct = 'niaier', colors: initialColors, onChange = () => {}, onReady = () => {}, onError = () => {} }) {
  if(!container) throw new Error('A product viewer container is required.');
  let renderer;
  try { renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'}); }
  catch(error) { onError(error); throw error; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.75));
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=.9;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=THREE.PCFShadowMap;
  renderer.setClearColor(0x000000,0);
  const canvas=renderer.domElement;
  canvas.className='product-canvas';
  canvas.setAttribute('aria-label','商品 3D 模型，可拖曳旋轉；鍵盤方向鍵旋轉，Home 重設，加號與減號縮放，亦可使用旁邊按鈕');
  canvas.setAttribute('role','img');
  canvas.tabIndex=0;
  canvas.style.cssText='display:block;width:100%;height:100%;touch-action:pan-y;';
  container.appendChild(canvas);
  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(31,1,.1,100);
  const controls=new OrbitControls(camera,canvas);
  canvas.style.touchAction='pan-y';
  controls.enableDamping=true;controls.dampingFactor=.075;controls.enablePan=false;
controls.minPolarAngle=.45;controls.maxPolarAngle=Math.PI*.51;
  controls.autoRotateSpeed=.55;controls.rotateSpeed=.65;controls.enableZoom=false;
  // Preserve vertical page scrolling on touch screens; rotate with a single horizontal gesture.
  controls.touches.ONE=THREE.TOUCH.ROTATE;controls.touches.TWO=THREE.TOUCH.DOLLY_ROTATE;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  let autoRotate=false,visible=true,disposed=false,currentId='niaier',product=null;
  const room=new RoomEnvironment();
  const pmrem=new THREE.PMREMGenerator(renderer);
  const environment=pmrem.fromScene(room,.04);
  scene.environment=environment.texture;
  scene.environmentIntensity=.7;
  room.dispose();pmrem.dispose();
  scene.add(new THREE.HemisphereLight('#fff8ec','#d1c3af',.8));
  const key=new THREE.DirectionalLight('#fff4df',2.5);key.position.set(-3,8,4);key.castShadow=true;
  key.shadow.mapSize.set(1024,1024);key.shadow.camera.left=-3;key.shadow.camera.right=3;key.shadow.camera.top=4;key.shadow.camera.bottom=-3;key.shadow.normalBias=.025;key.shadow.bias=-.0003;key.shadow.radius=5;scene.add(key);
  const fill=new THREE.DirectionalLight('#ffffff',.8);fill.position.set(4,2,1);scene.add(fill);
  const rim=new THREE.DirectionalLight('#fff1da',1.5);rim.position.set(1,4,-4);scene.add(rim);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(200,200),new THREE.ShadowMaterial({opacity:.1}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;floor.position.y=-.008;scene.add(floor);
  const shadowCanvas=document.createElement('canvas');shadowCanvas.width=256;shadowCanvas.height=256;
  const shadowContext=shadowCanvas.getContext('2d');const shadowGradient=shadowContext.createRadialGradient(128,128,18,128,128,122);shadowGradient.addColorStop(0,'rgba(50,39,23,.23)');shadowGradient.addColorStop(.45,'rgba(50,39,23,.10)');shadowGradient.addColorStop(1,'rgba(50,39,23,0)');shadowContext.fillStyle=shadowGradient;shadowContext.fillRect(0,0,256,256);
  const shadowTexture=new THREE.CanvasTexture(shadowCanvas);
  const contact=new THREE.Mesh(new THREE.PlaneGeometry(3.2,2.4),new THREE.MeshBasicMaterial({map:shadowTexture,transparent:true,depthWrite:false}));contact.rotation.x=-Math.PI/2;contact.position.y=.002;scene.add(contact);
  function reset() {
    const view=framing(product);
    controls.target.copy(view.target);
    controls.minDistance=view.distance*.62;controls.maxDistance=view.distance*1.45;
    camera.position.copy(view.target).addScaledVector(VIEW_DIRECTION,view.distance);
    controls.update();
  }
  function zoomIn(){const direction=camera.position.clone().sub(controls.target);direction.setLength(Math.max(controls.minDistance,direction.length()*.85));camera.position.copy(controls.target).add(direction);controls.update();}
  function zoomOut(){const direction=camera.position.clone().sub(controls.target);direction.setLength(Math.min(controls.maxDistance,direction.length()*1.18));camera.position.copy(controls.target).add(direction);controls.update();}
  function handleKeyDown(event) {
    if(event.altKey||event.ctrlKey||event.metaKey)return;
    const key=event.key;
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','+','=','-','_'].includes(key))return;
    event.preventDefault();
    if(key==='Home'){reset();return;}
    if(key==='+'||key==='='){zoomIn();return;}
    if(key==='-'||key==='_'){zoomOut();return;}
    const orbit=new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
    const step=event.shiftKey ? .2 : .1;
    if(key==='ArrowLeft')orbit.theta-=step;
    if(key==='ArrowRight')orbit.theta+=step;
    if(key==='ArrowUp')orbit.phi-=step;
    if(key==='ArrowDown')orbit.phi+=step;
    orbit.phi=THREE.MathUtils.clamp(orbit.phi,controls.minPolarAngle,controls.maxPolarAngle);
    camera.position.copy(controls.target).add(new THREE.Vector3().setFromSpherical(orbit));controls.update();
  }
  canvas.addEventListener('keydown',handleKeyDown);
  function setProduct(id,colors) {
    if(!PRODUCT_META[id]) return false;
    if(product){scene.remove(product);disposeProduct(product);}
    currentId=id;product=createProduct(id,colors);scene.add(product);reset();onChange(id);return true;
  }
  function setColors(colors) { if(product) applyColors(product,colors); }
  function resize() {
    const {width,height}=container.getBoundingClientRect();
    if(width<1||height<1)return;
    renderer.setSize(width,height,false);camera.aspect=width/height;
    camera.fov=width<420?35:31;camera.updateProjectionMatrix();
  }
  const resizeObserver=new ResizeObserver(resize);resizeObserver.observe(container);
  const intersectionObserver=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;},{rootMargin:'100px'});intersectionObserver.observe(container);
  function handleContextLoss(event){event.preventDefault();onError(new Error('3D rendering paused. Please reload the page.'));}
  canvas.addEventListener('webglcontextlost',handleContextLoss);
  function updateReducedMotion(){if(reduced.matches)autoRotate=false;}
  reduced.addEventListener('change',updateReducedMotion);
  let frame=0,last=0;
  function render(time) {
    if(disposed)return;
    frame=requestAnimationFrame(render);
    if(!visible||document.hidden||time-last<30)return;
    const delta=last?Math.min((time-last)/1000,.1):1/30;last=time;
    controls.autoRotate=autoRotate;controls.update(delta);renderer.render(scene,camera);
  }
  setProduct(initialProduct,initialColors);resize();renderer.render(scene,camera);onReady();frame=requestAnimationFrame(render);
  return {
    setProduct,
    setColors,
    setAutoRotate(value){autoRotate=Boolean(value);return autoRotate;},
    reset,
    zoomIn,
    zoomOut,
    async download(fileName) {
      const exportingId=currentId;
      const clone=product.clone(true);clone.rotation.set(0,0,0);clone.updateMatrixWorld(true);
      const exporter=new GLTFExporter();
      const result=await exporter.parseAsync(clone,{binary:true,onlyVisible:true,maxTextureSize:2048});
      const url=URL.createObjectURL(new Blob([result],{type:'model/gltf-binary'}));
      const anchor=document.createElement('a');anchor.href=url;anchor.download=fileName||PRODUCT_META[exportingId].file;document.body.append(anchor);anchor.click();anchor.remove();
      setTimeout(()=>URL.revokeObjectURL(url),10000);
      return {name:fileName||PRODUCT_META[exportingId].file,size:result.byteLength};
    },
    dispose(){
      disposed=true;cancelAnimationFrame(frame);resizeObserver.disconnect();intersectionObserver.disconnect();controls.dispose();reduced.removeEventListener('change',updateReducedMotion);canvas.removeEventListener('webglcontextlost',handleContextLoss);canvas.removeEventListener('keydown',handleKeyDown);
      if(product)disposeProduct(product);floor.geometry.dispose();floor.material.dispose();contact.geometry.dispose();contact.material.dispose();shadowTexture.dispose();environment.dispose();renderer.dispose();canvas.remove();
    }
  };
}
