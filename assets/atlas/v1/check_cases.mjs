// Run node check_cases.mjs from this directory using Node 18 or newer.
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const fs=require('fs'),assert=require('assert');
global.window=global;
global.fetch=async p=>new Response(fs.readFileSync(p));
global.AtlasDevice=require('./device.js');
require('./case.js');require('./planner.js');require('./python.js');require('./knee.js');
const examples=[
 [
  "",
  "Estimate knee pressure for an 82 kg person going down stairs.",
  "فشار زانوی فرد ۸۲ کیلوگرمی هنگام پایین آمدن از پله را برآورد کن."
 ],
 [
  "",
  "Simulate an 80 kg person walking on a flat surface.",
  "راه رفتن فرد ۸۰ کیلوگرمی روی سطح صاف را شبیه‌سازی کن."
 ],
 [
  "",
  "Show knee stress for a 65 kg person descending a ramp.",
  "تنش زانو برای فرد ۶۵ کیلوگرمی هنگام پایین رفتن از رمپ."
 ],
 [
  "",
  "Attach a 250 g sensor to the forearm with 5 N preload, 2 Hz and friction coefficient 0.4.",
  "نصب حسگر ۲۵۰ گرم روی ساعد با پیش بار ۵ نیوتن و ۲ هرتز و ضریب اصطکاک ۰٫۴"
 ],
 [
  "",
  "Find published measurements of brain stiffness.",
  "مقالات مربوط به سفتی مغز را پیدا کن."
 ]
];
(async()=>{
const model=await loadPlanner('./');
const parse=(q,prev)=>AtlasCases.parse(q,model(q),prev);
assert.equal(examples.length,5);
for(const [i,e] of examples.entries())for(const q of e.slice(1)){
const plan=parse(q);console.log(q.slice(0,20),plan.intent,plan.fields);
assert.equal(plan.intent,['stairs','walk','ramp','attach','lookup'][i]);
if(i<4)assert.equal(plan.fields.mass_kg,[82,80,65,.25][i]);
}
let wear={intent:'attach',anchor:'FMA9663',fields:{mass_kg:.25}},stairs={intent:'stairs',fields:{mass_kg:82}};
for(const q of ['up a flight of stairs','بالا آمدن از پله','I want to run','80 kgf','70 kg/m²','preload 5 N/m','move it from forearm to wrist','attach it to my shoulder','do not walk'])assert.equal(parse(q,q.includes('stairs')?stairs:wear).intent,'unknown',q);
for(const [q,key,v] of [['make it 75 kg','mass_kg',75],['change preload to 8 N','preload_N',8],['change friction to 0.5','mu',.5],['تغییر پیش بار به ۸ نیوتن','preload_N',8],['mount stiffness 500 N/m','stiffness_N_m',500],['skin stiffness 3000 N/m','skin_stiffness_N_m',3000]]){let x=parse(q,wear);assert.equal(x.fields[key],v,q);assert(!x.anchor)}
assert.equal(parse('Move it to the wrist and use 8 N preload.',wear).anchor,'FMA24922');
assert.equal(parse('Make it 75 kg and switch to level walking.',stairs).intent,'walk');
assert.equal(parse('−5 kg',stairs).fields.mass_kg,-5);
assert.equal(parse('Find published data for skin.',{intent:'lookup'}).intent,'lookup');
const knee=AtlasCases.build('stairs',{mass_kg:82}),dev=AtlasCases.build('attach',{...AtlasCases.attachmentDefaults},{id:'FMA9663'});
const minimal=({version,kind,parameters,anchor})=>({version,kind,parameters,anchor});
assert.deepEqual(require('./example_request.json'),JSON.parse(JSON.stringify({action:'solve',case:minimal(knee)})));
for(const [name,c] of [['stairs',knee],['wearable',dev]])assert.equal(fs.readFileSync(name+'_example.py','utf8'),await AtlasPython(c,'./'));
const r=solveKnee(require('./contact.json'),'K17-005',82);
assert.equal(r.peak_MPa,6.733);assert.equal(r.peak_p05_MPa,5.765);assert.equal(r.peak_p95_MPa,9.661);
console.log("JS",r.peak_MPa,r.peak_p05_MPa,r.peak_p95_MPa,r.force_N);
})();