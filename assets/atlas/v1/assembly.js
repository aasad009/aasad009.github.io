/* Guided quasi-static series compression. See assembly.txt for assumptions. */
(function(scope){
'use strict';
const node=typeof module==='object'&&module.exports;
const getSolid=()=>scope.AtlasSolid||(node&&require('./solid.js'));
function check(ok,message){if(!ok)throw new RangeError(message)}
const positive=x=>Number.isFinite(x)&&x>0;
const sum=xs=>xs.reduce((a,b)=>a+b,0);
function prepare(c){
 check(c&&Array.isArray(c.bodies)&&c.bodies.length>=2&&c.bodies.length<=4,'Select two to four bodies.');
 const x=c.axis==='x',force=c.mode==='force';
 check(x||c.axis==='y','Choose the x or y axis.');
 check(force||c.mode==='displacement','Specify force or displacement control.');
 check(positive(c.contact_stiffness_N_mm),'Use a positive normal stiffness per interface in N/mm.');
 check(positive(force?c.force_N:c.displacement_mm),'Use positive compressive force or travel.');
 const F=force?c.force_N:1;
 const range=force&&c.force_range_N!==undefined?c.force_range_N:[F,F];
 return Array.from(c.bodies,p=>{
  const body={...p,support_xy:null,load_xy:null,support:x?'left':'bottom',load:x?'right':'top',
   angle_deg:x?180:90,mode:'force',force_N:F,force_range_N:range};
  getSolid().prepare(body);
  return body;
 })
}
function solve(c){
 const bodies=prepare(c),stiffness=c.contact_stiffness_N_mm,controlled=c.mode==='displacement';
 // Solve each body once. Linear displacements and stresses scale with the common force.
 const fields=bodies.map(p=>getSolid().solve(p));
 const comp=fields.map((r,i)=>r.work_displacement_mm/bodies[i].force_N);
 check(comp.every(positive),'Each body must have positive finite axial compliance.');
 const gap=(bodies.length-1)/stiffness,total=gap+sum(comp);
 const T=bodies.map(p=>p.thickness_range_mm||[p.thickness_mm,p.thickness_mm]);
 const E=bodies.map(p=>p.E_range_MPa||[p.E_MPa,p.E_MPa]);
 const trial=(i,e,t)=>comp[i]*(bodies[i].E_MPa/E[i][e])*(bodies[i].thickness_mm/T[i][t]);
 // Index 0 uses the more compliant corner of the admissible box.
 const F=controlled?c.displacement_mm/total:c.force_N;
 const range=controlled?[0,1].map(b=>c.displacement_mm/(gap+sum(comp.map((_,i)=>trial(i,b,b))))):
  bodies[0].force_range_N.slice();
 check(positive(total)&&positive(F)&&Number.isFinite(F*total)&&range.every(Number.isFinite),'Series compression outside numerical bounds.');
 if(controlled){
  for(let i=0;i<fields.length;i++){
   const r=fields[i];
   // The same thickness sets both force sharing and local stress per newton.
   // To minimize stress in body i, put its own thickness high but all others low.
   const stressScale=[0,1].map(b=>{
    const compliance=gap+sum(comp.map((_,j)=>trial(j,b,i===j?1-b:b)));
    return c.displacement_mm/compliance*bodies[i].thickness_mm/T[i][1-b];
   });
   r.low_MPa=r.stress_MPa.map(s=>s*stressScale[0]);
   r.high_MPa=r.stress_MPa.map(s=>s*stressScale[1]);
   r.peak_range_MPa=stressScale.map(s=>s*r.peak_MPa);
   for(const key of ['stress_MPa','ux_mm','uy_mm','support_vector_N'])r[key]=r[key].map(x=>x*F);
   for(const key of ['work_displacement_mm','peak_MPa','reaction_N','max_displacement_mm','max_abs_principal_strain'])r[key]*=F;
  }
 }
 check(fields.every(r=>[r.peak_MPa,...r.peak_range_MPa,r.max_displacement_mm,r.max_abs_principal_strain,r.reaction_N].every(Number.isFinite)),'Field outside numerical bounds.');
 return {fields,force_N:F,force_range_N:range,total_travel_mm:total*F,interface_travel_mm:F/stiffness,
  body_travel_mm:comp.map(v=>v*F),body_compliance_mm_N:comp,total_compliance_mm_N:total,
  peak_MPa:Math.max(...fields.map(r=>r.peak_MPa)),
  peak_range_MPa:[0,1].map(k=>Math.max(...fields.map(r=>r.peak_range_MPa[k])))}
}
scope.AtlasAssembly={prepare,solve};
if(node)module.exports=scope.AtlasAssembly;
})(globalThis);
