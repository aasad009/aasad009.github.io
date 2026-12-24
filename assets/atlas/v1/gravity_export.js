// Only numeric region parameters and masks are data. Ship the same local solver for offline use.
globalThis.AtlasGravityPython=async function(parameters,path='/assets/atlas/v1/'){
 if(!Array.isArray(parameters)||!parameters.length)throw Error('Select at least one region.');
 const regions=parameters.map(({nx,ny,ox,oy,mask,dx_mm,thickness_mm,E_MPa,nu,density_kg_m3})=>{
  if(![nx,ny].every(n=>Number.isInteger(n)&&n>=1&&n<=80)||
     ![ox,oy].every(Number.isSafeInteger)||
     !(Array.isArray(mask)||ArrayBuffer.isView(mask))||mask.length!==nx*ny||
     !Array.from(mask).every(v=>v===0||v===1)||!mask.includes(1)||
     ![dx_mm,thickness_mm,E_MPa,density_kg_m3].every(n=>Number.isFinite(n)&&n>0)||
     !Number.isFinite(nu)||nu<=-1||nu>=.5)throw Error('Invalid gravity region.');
  return {nx,ny,ox,oy,mask:Array.from(mask),dx_mm,thickness_mm,E_MPa,nu,density_kg_m3}
 });
 const response=await fetch(path.replace(/\/?$/,'/')+'gravity.js',{mode:'same-origin',redirect:'error'});
 if(!response.ok)throw Error('Could not load gravity.js');
 const source=await response.text();
 if(!source.includes('scope.AtlasGravity={solve}')||/^\s*</.test(source))throw Error('Unexpected gravity solver revision.');
 const worker=source+`
try{
 const regions=JSON.parse(require('node:fs').readFileSync(0,'utf8'));
 if(!Array.isArray(regions)||!regions.length)throw Error('Select at least one region.');
 const results=regions.map((parameters,i)=>{
  try{
   const {ox,oy}=parameters;
   if(![ox,oy].every(Number.isSafeInteger))throw Error('Invalid grid offsets.');
   return {parameters,ox,oy,...globalThis.AtlasGravity.solve(parameters)}
  }catch(err){throw Error('Region '+(i+1)+': '+err.message)}
 });
 process.stdout.write(JSON.stringify(results))
}catch(err){process.stderr.write(err.message);process.exitCode=1}
`;
 function encode(text){
  const data=new TextEncoder().encode(text);
  let raw='';
  for(let k=0;k<data.length;k+=8192)raw+=String.fromCharCode(...data.subarray(k,k+8192));
  return btoa(raw).match(/.{1,96}/g).join('\n')
 }
 return `#!/usr/bin/env python3
"""Static self-weight by region. Requires Python 3.10+ and Node.js 18+.
Run this file to print a JSON array or call solve() in Python.
Each mask is an independent homogeneous plane-stress profile with fixed bottom
edges. The calculation assumes small strains and displacements. Inspect the
geometry, scale and supports before interpreting the results.
"""

import base64
import json
import os
import subprocess

PARAMETERS = json.loads(base64.b64decode(b"""
${encode(JSON.stringify(regions))}
"""))
# Embedded gravity.js and Node adapter. The parameters enter through stdin.
_WORKER = base64.b64decode(b"""
${encode(worker)}
""").decode("utf-8")


def solve(parameters=None):
    """Return per-region dictionaries. xx, yy, xy and vm are flat arrays in MPa.

    Map local cell k to (ox + k % nx, oy + k // nx) on the global grid.
    Positive x points right, positive y points down. Tension is positive.
    Pass an edited copy of PARAMETERS to change the case.
    """
    regions = PARAMETERS if parameters is None else parameters
    env = {k: v for k, v in os.environ.items()
           if k.upper() not in ("NODE_OPTIONS", "NODE_PATH")}
    run = subprocess.run(
        ["node", "--input-type=commonjs", "-e", _WORKER],
        input=json.dumps(regions, allow_nan=False).encode("utf-8"),
        env=env, capture_output=True, timeout=240)
    if run.returncode:
        raise ValueError(run.stderr.decode("utf-8", errors="replace").strip()
                         or "The gravity solver stopped unexpectedly")
    return json.loads(run.stdout)


if __name__ == "__main__":
    try:
        print(json.dumps(solve(), allow_nan=False, separators=(",", ":")))
    except (ValueError, OSError, subprocess.SubprocessError) as err:
        raise SystemExit(str(err))
`
};
