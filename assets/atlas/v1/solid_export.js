// No prompt fragments or model output are interpreted as program text.
globalThis.AtlasSolidPython=async function(p,assetBase='/assets/atlas/v1/'){
 const res=await fetch(assetBase.replace(/\/?$/,'/')+'solid.py');
 if(!res.ok)throw Error('Could not read the solid solver.');
 const source=await res.text(), marker='_CASE_B64 = ""';
 if(source.split(marker).length!==2)throw Error('Unexpected solid solver revision');
 const bytes=new TextEncoder().encode(JSON.stringify(p,(k,v)=>{
  if(typeof v==='number'&&!Number.isFinite(v))throw Error('Invalid numerical input');
  return v;
 }));
 if(bytes.length>2000000)throw Error('Case exceeds 2 MB');
 let raw='';
 for(let i=0;i<bytes.length;i+=8192)raw+=String.fromCharCode(...bytes.subarray(i,i+8192));
 return source.replace(marker,'_CASE_B64 = "'+btoa(raw)+'"');
};
