/* Run with Node 18+ using node video_checks.cjs. No external dependencies.
   Both stages consume the same synthetic RGBA frames. The learned stage sees
   measured tracks and image data, never the synthetic displacement labels.
   This checks incremental projected kinematics. It cannot validate stresses. */
'use strict';
const assert=require('node:assert/strict');
const {performance}=require('node:perf_hooks');
const {create}=require('./flow.js');
require('./field_model.js');
const {apply}=globalThis.AtlasField;

const w=320,h=180,n=w*h,step=8,dt=.05;
let seed=33;
const rand=()=>((seed=seed*16807%2147483647)/2147483647);
const z=Float64Array.from({length:n},()=>rand()*255);
const texture=Float64Array.from(z,(v,i)=>(4*v+(z[i-1]||0)+(z[i+1]||0)+(z[i-w]||0)+(z[i+w]||0))/8);
function frame(backward,image=texture){
 const rgba=new Uint8ClampedArray(n*4);
 for(let k=0;k<n;k++){
  const [X,Y]=backward(k%w,Math.floor(k/w));
  const x=Math.floor(X),y=Math.floor(Y),i=y*w+x,u=X-x,v=Y-y;
  const t=x<0||y<0||x>=w-1||y>=h-1 ? 95 :
   (1-v)*((1-u)*image[i]+u*image[i+1])+v*((1-u)*image[i+w]+u*image[i+w+1]);
  rgba[k*4]=rgba[k*4+1]=rgba[k*4+2]=t;rgba[k*4+3]=255
 }
 return rgba
}
const shift=(u,v)=>frame((x,y)=>[x-u,y-v]);
const ref=shift(0,0),blank=frame(()=>[-1,-1]);
const median=list=>list.length?list.sort((a,b)=>a-b)[list.length>>1]:null;
const round=v=>v===null?null:+v.toFixed(6);
const rows=[];
function summarize(test,model,r,include=()=>true){
 const points=r.points.filter(include),fields=points.filter(p=>p.exx!==null);
 assert.equal(r.valid,r.points.length);
 assert.equal(r.strain_valid,r.points.filter(p=>p.exx!==null).length);
 for(const p of points){
  assert(p.q>=0&&p.q<=1);
  assert.equal((p.x-r.left)%step,0);assert.equal((p.y-r.top)%step,0);
  for(const value of Object.values(p))assert(value===null||Number.isFinite(value))
 }
 for(const p of fields){
  assert(Math.abs(p.divergence-p.exx-p.eyy)<1e-9);
  assert(Math.abs(p.shear-p.principal+p.minor)<1e-9)
 }
 const out={test,model,tracks:points.length,strains:fields.length};
 for(const key of ['u','v','speed','exx','eyy','exy','principal','minor','rotation']){
  out[key]=round(median(points.map(p=>p[key]).filter(Number.isFinite)))
 }
 rows.push(out);
 return out
}
function run(name,img,truth,start=ref,sections=null){
 const f=create(w,h,step);
 assert.equal(f.push(start,0).valid,0);
 const r=f.push(img,dt);
 assert.equal(r.total,819);
 for(const model of ['flow','attention']){
  if(model==='attention')apply(r,step,img,w,h);
  const summary=summarize(name,model,r);
  if(truth===null){
   assert.equal(summary.tracks,0);assert.equal(summary.strains,0);continue
  }
  assert(r.strain_valid>r.total*.7,'insufficient coverage for '+name);
  const verify=(record,expected)=>{
   for(const [k,target] of Object.entries(expected)){
    const tolerance=k==='u'||k==='v'?.05:k==='speed'?.1:.002;
    assert(Number.isFinite(record[k])&&Math.abs(record[k]-target)<tolerance,
      [name,model,k,record[k],target].join(' '))
   }
  };
  verify(summary,truth);
  if(sections)for(const [label,include,expected] of sections){
   const section=summarize(label,model,r,include);
   assert(section.strains>250);verify(section,expected)
  }
 }
}
run('blank',blank,null,blank);
run('scene cut',frame((x,y)=>[x,y],Float64Array.from({length:n},()=>rand()*255)),null);
const zero={exx:0,eyy:0,exy:0,principal:0,minor:0};
run('static',ref,{...zero,u:0,v:0,speed:0});
const moved=shift(3,-2);
run('integer',moved,{...zero,u:3,v:-2,speed:Math.hypot(3,2)/dt});
run('subpixel',shift(2.45,-1.6),{...zero,u:2.45,v:-1.6});
run('large',shift(10,7),{...zero,u:10,v:7});
run('two bodies',frame((x,y)=>x<160?[x-4,y-1]:[x+3,y+2]),zero,ref,[
 ['left body',p=>p.x<145,{...zero,u:4,v:1}],
 ['right body',p=>p.x>175,{...zero,u:-3,v:-2}]
]);
run('stretch',frame((x,y)=>[(x-160)/1.025+160,(y-90)/.99+90]),
 {exx:.025,eyy:-.01,exy:0,principal:.025,minor:-.01,rotation:0});
const c=Math.cos(.04),s=Math.sin(.04);
run('rotation',frame((x,y)=>[160+c*(x-160)+s*(y-90),90-s*(x-160)+c*(y-90)]),
 {...zero,rotation:.04});
const tracker=create(w,h,step);
tracker.push(ref,0);
const second=tracker.push(shift(2,-1),dt);
assert(second.points.every(p=>p.acceleration===null));
assert.equal(second.camera_u,2);assert.equal(second.camera_v,-1);
const third=tracker.push(shift(5,-2),2*dt);
assert(Math.abs(median(third.points.map(p=>p.acceleration).filter(Number.isFinite))-400)<.01);
console.log('Medians for 819 grid sites. Two-body subsets exclude the central boundary.');
console.table(rows);
const timer=create(w,h,step),flow=[],combined=[];
for(let k=0;k<30;k++){
 const rgba=k%2?moved:ref,t=performance.now();
 const result=timer.push(rgba,k*dt);
 flow.push(performance.now()-t);
 apply(result,step,rgba,w,h);
 combined.push(performance.now()-t)
}
console.log('All synthetic checks passed. Median ms/frame in this run, excluding decode and rendering',
 {flow:round(median(flow)),combined:round(median(combined))});
