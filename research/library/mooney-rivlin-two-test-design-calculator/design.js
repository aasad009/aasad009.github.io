// SPDX-License-Identifier: MIT
// Original educational implementation, not the original authors' research software.
function row(mode,l,sigma){
  if(!Number.isFinite(l)||l<1||l>3||!Number.isFinite(sigma)||sigma<=0)throw Error("Stretch must be 1–3; stress SD must be positive.");
  if(mode!=="UT"&&mode!=="EB")throw Error("Mode must be UT or EB.");
  const a=2*(l-Math.pow(l,mode==="UT"?-2:-5))/sigma;
  return [a,a*(mode==="UT"?1/l:l*l)];
}

function pair(a,b){
  const cross=a[0]*b[1]-a[1]*b[0], det=cross*cross, x=a[0]**2+b[0]**2, y=a[1]**2+b[1]**2, z=a[0]*a[1]+b[0]*b[1], trace=x+y;
  if(!Number.isFinite(det)||!Number.isFinite(trace))throw Error("Numerical overflow.");
  if(trace===0||det<=1e-12*trace*trace)return null;
  const largest=(trace+Math.hypot(x-y,2*z))/2, smallest=det/largest;
  return {det,condition:Math.sqrt(largest/smallest),sd10:Math.sqrt(y/det),sd01:Math.sqrt(x/det),correlation:-z/Math.sqrt(x*y)};
}

function design(maxUT,maxEB,sigmaUT,sigmaEB,allowEB=true,steps=30){
  if(!Number.isInteger(steps)||steps<2||steps>100)throw Error("Use 2–100 grid intervals.");
  if(!Number.isFinite(maxUT)||maxUT<=1||maxUT>3)throw Error("UT maximum must exceed 1 and be at most 3.");
  if(allowEB&&(!Number.isFinite(maxEB)||maxEB<=1||maxEB>3))throw Error("EB maximum must exceed 1 and be at most 3.");
  const rows=[];
  for(const [mode,max,sigma] of [["UT",maxUT,sigmaUT],...(allowEB?[["EB",maxEB,sigmaEB]]:[])]){
    for(let i=1;i<=steps;i++){const stretch=1+(max-1)*i/steps;rows.push({mode,stretch,r:row(mode,stretch,sigma)});}
  }
  let best=null,ut=null;
  for(let i=0;i<rows.length;i++)for(let j=i+1;j<rows.length;j++){
    const a=rows[i],b=rows[j],m=pair(a.r,b.r);
    if(!m)continue;
    const d={tests:[{mode:a.mode,stretch:a.stretch},{mode:b.mode,stretch:b.stretch}],...m};
    if(!best||d.det>best.det)best=d;
    if(a.mode==="UT"&&b.mode==="UT"&&(!ut||d.det>ut.det))ut=d;
  }
  return {best,ut};
}

function selfTest(){
  const close=(a,b,t=1e-8)=>{if(Math.abs(a-b)>t*Math.max(1,Math.abs(b)))throw Error("Check failed: "+a+" vs "+b);};
  const W=(l,mode,c,d)=>{const [x,y,z]=mode==="UT"?[l,l**(-.5),l**(-.5)]:[l,l,l**(-2)];return c*(x*x+y*y+z*z-3)+d*(x*x*y*y+y*y*z*z+z*z*x*x-3);};
  for(const mode of ["UT","EB"])for(const l of [1.05,1.3,1.8]){
    const r=row(mode,l,1),h=1e-5;
    for(const [c,d,i] of [[1,0,0],[0,1,1]])close(r[i],(W(l+h,mode,c,d)-W(l-h,mode,c,d))/(2*h*(mode==="EB"?2:1)),1e-7);
  }
  if(pair([1,2],[2,4])!==null)throw Error("Singular case not rejected");
  const p=pair([1,1],[1,-1]);close(p.det,4);close(p.condition,1);close(p.sd10,Math.sqrt(.5));close(p.sd01,Math.sqrt(.5));close(p.correlation,0);
  const base=design(1.5,1.3,1,1), scaled=design(1.5,1.3,2,2), restricted=design(1.5,1.3,1,1,false);
  close(scaled.best.det,base.best.det/16);close(scaled.best.sd10,2*base.best.sd10);close(scaled.best.sd01,2*base.best.sd01);close(scaled.best.condition,base.best.condition);
  close(restricted.best.det,base.ut.det);
  if(base.best.det<base.ut.det)throw Error("Expanded feasible set lost optimum");
  return base;
}

const result=selfTest();
if(typeof module!=="undefined"&&module.exports){module.exports={row,pair,design,selfTest};if(require.main===module)console.log(JSON.stringify({selfTest:"PASS",...result},null,2));}
if(typeof window!=="undefined")window.MRDesign={row,pair,design,selfTest};
