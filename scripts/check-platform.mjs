import { readFile, access, readdir } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
import {calculateCommission} from '../partners.js';
import {Converter} from '../vendor/opencc/t2cn.js';
const pages=['index.html','shop.html','inquiry.html','partners.html'];
const documents=new Map();
for(const name of pages){
 const html=await readFile(name,'utf8');
 const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(ids.length,new Set(ids).size,`Duplicate IDs: ${name}`);
 assert.equal((html.match(/<h1(?:\s|>)/g)||[]).length,1,`One h1: ${name}`);
 documents.set(name,{html,ids});
}
for(const [name,{html}] of documents){
 for(const [,target] of html.matchAll(/(?:src|href)="([^"]+)"/g)){
  if(/^(https?:|data:)/.test(target))continue;
  const url=new URL(target,`https://example.test/${name}`);
  const file=decodeURIComponent(url.pathname.slice(1));
  await access(file);
  if(url.hash&&documents.has(file))assert.ok(documents.get(file).ids.includes(decodeURIComponent(url.hash.slice(1))),`Missing anchor ${target} in ${name}`);
 }
 for(const [,target] of html.matchAll(/(?:aria-controls|aria-describedby|aria-labelledby|for)="([^"]+)"/g)) {
  for(const id of target.split(/\s+/))assert.ok(documents.get(name).ids.includes(id),`Missing reference ${id} in ${name}`);
 }
}
for(const script of (await readdir('.')).filter(f=>f.endsWith('.js')))execFileSync(process.execPath,['--check',script]);
const {PRODUCTS}=await import('../product-catalog.js');
const modelFiles=Object.values(PRODUCTS).map(item=>item.file);
for(const filename of modelFiles){
 const buffer=await readFile(`assets/models/${filename}`);
 assert.equal(buffer.readUInt32LE(0),0x46546c67);assert.equal(buffer.readUInt32LE(4),2);assert.equal(buffer.readUInt32LE(8),buffer.length);
 const gltf=JSON.parse(buffer.subarray(20,20+buffer.readUInt32LE(12)).toString());
 assert.ok(gltf.meshes?.length&&gltf.materials?.length&&gltf.images?.length);
}
assert.deepEqual(calculateCommission(200000,1000,50000),{original:200,reversal:50,remaining:150});
assert.deepEqual(calculateCommission(10100,700,5000),{original:7,reversal:3,remaining:4});
assert.deepEqual(calculateCommission(10100,700,10100),{original:7,reversal:7,remaining:0});
assert.deepEqual(calculateCommission(0,10000,0),{original:0,reversal:0,remaining:0});
assert.throws(()=>calculateCommission(100,1000,101),RangeError);
assert.throws(()=>calculateCommission(100,10001,0),RangeError);
const convert=Converter({from:'tw',to:'cn'});
assert.equal(convert('綠維康生技，合作資料未傳送。'),'绿维康生技，合作资料未传送。');
console.log(`Passed: 4 pages, local links and ARIA references, JS syntax, ${modelFiles.length} GLBs, commission/refund cases and Chinese converter.`);
