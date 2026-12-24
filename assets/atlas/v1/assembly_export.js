// Generate an offline script with the reviewed inputs embedded as data.
globalThis.AtlasAssemblyPython=async function(c,assetBase='/assets/atlas/v1/'){
 const read=async name=>{
  const r=await fetch(assetBase.replace(/\/?$/,'/')+name);
  if(!r.ok)throw Error('Could not load '+name);
  return r.text()
 };
 const [assembly,solid]=await Promise.all(['assembly.py','solid.py'].map(read));
 const marker='_ASSEMBLY_B64 = ""',imp='from solid import _grid, _solve, _export, validate as _solid_validate';
 const end=solid.indexOf('def solve(case=CASE, out=None):');
 if(end<0||!assembly.includes(imp)||!assembly.includes(marker))throw Error('Unexpected solver revision.');
 const bytes=new TextEncoder().encode(JSON.stringify(c,(k,v)=>{
  if(typeof v==='number'&&!Number.isFinite(v))throw Error('Invalid numerical input');
  return v
 }));
 if(bytes.length>2000000)throw Error('Case exceeds 2 MB');
 let raw='';
 for(let i=0;i<bytes.length;i+=8192)raw+=String.fromCharCode(...bytes.subarray(i,i+8192));
 return assembly.replace(imp,()=>solid.slice(0,end)+'_solid_validate = validate\n')
  .replace(marker,'_ASSEMBLY_B64 = "'+btoa(raw)+'"')
};
