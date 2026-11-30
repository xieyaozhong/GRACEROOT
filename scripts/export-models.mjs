/**
 * Rebuild the downloadable concept GLBs with the same geometry as the live viewer.
 * Prerequisites: npm install --no-save @napi-rs/canvas (or set GRACEROOT_CANVAS_MODULE
 * to an installed module's index.js). Run: node scripts/export-models.mjs
 * This does not use a browser or require WebGL.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';

const canvasModule=await import(process.env.GRACEROOT_CANVAS_MODULE||'@napi-rs/canvas');
globalThis.document={createElement(tag){if(tag!=='canvas')throw new Error('Unsupported element: '+tag);return canvasModule.createCanvas(1,1);}};
globalThis.HTMLCanvasElement=canvasModule.CanvasElement;
globalThis.ImageData=canvasModule.ImageData;
globalThis.FileReader=class {
  readAsArrayBuffer(blob){blob.arrayBuffer().then(value=>{this.result=value;this.onloadend?.();}).catch(error=>this.onerror?.(error));}
  readAsDataURL(blob){blob.arrayBuffer().then(value=>{this.result=`data:${blob.type};base64,${Buffer.from(value).toString('base64')}`;this.onloadend?.();}).catch(error=>this.onerror?.(error));}
};
const {createProduct,disposeProduct,PRODUCT_META}=await import('../product-models.js');
const destination=new URL('../assets/models/',import.meta.url);
await mkdir(destination,{recursive:true});
for(const id of ['grace','niaier','yanyu']) {
  const product=createProduct(id);product.updateMatrixWorld(true);
  const binary=await new GLTFExporter().parseAsync(product,{binary:true,maxTextureSize:2048});
  const data=Buffer.from(binary);
  if(data.readUInt32LE(0)!==0x46546c67||data.readUInt32LE(4)!==2||data.readUInt32LE(8)!==data.length)throw new Error('Invalid GLB header');
  const document=JSON.parse(data.subarray(20,20+data.readUInt32LE(12)).toString('utf8').trim());
  if(!document.meshes?.length||!document.images?.length)throw new Error('Missing geometry or texture');
  const path=new URL(PRODUCT_META[id].file,destination);
  await writeFile(path,data);
  console.log(JSON.stringify({file:fileURLToPath(path),bytes:data.length,meshes:document.meshes.length,materials:document.materials.length,images:document.images.length}));
  disposeProduct(product);
}
