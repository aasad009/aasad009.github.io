/* Human Mechanical Atlas v1 • Deterministic static knee pressure.
 * Equivalent to contact.py on the projected reference mask in contact.json.
 * These are illustrative normal contact loads on independent springs.
 * See contact.txt for assumptions, sensitivity bounds and limitations.
 * BodyParts3D, (c) The Database Center for Life Science licensed under
 * CC Attribution-Share Alike 2.1 Japan. Projected labels and derived maps
 * follow the same terms. https://creativecommons.org/licenses/by-sa/2.1/jp/
 */
(function(root){
'use strict';
const N=1024, primes=[2,3,5,7,11,13,17,19];
const names=['medial_fraction','radius_scale','medial_dx_mm','medial_dy_mm',
 'lateral_dx_mm','lateral_dy_mm','medial_k','lateral_k'];
const variations={split:[0],footprint:[1],center:[2,3,4,5],compliance:[6,7]};
function requireValue(ok,why){if(!ok)throw new RangeError(why);}
function round(value,places=3){
 const scale=10**places,a=value*scale,b=Math.floor(a);
 return (a-b===.5&&b%2===0?b:Math.round(a))/scale;
}
function radical(n,b){
 let result=0,w=1;
 while(n){w/=b;result+=(n%b)*w;n=Math.floor(n/b);}
 return result;
}
function quantile(sorted,q){
 const idx=(sorted.length-1)*q,lo=Math.floor(idx),u=idx-lo;
 return sorted[lo]*(1-u)+sorted[Math.ceil(idx)]*u;
}
// Subdivide the same pixels. The original footprint and centroid are preserved.
function panel(ids,nx,h,r){
 const n=ids.length*r*r,x=new Float64Array(n),y=new Float64Array(n);
 let mx=0,my=0;
 for(const i of ids){mx+=i%nx;my+=Math.floor(i/nx);}
 mx/=ids.length;my/=ids.length;
 let j=0;
 for(const i of ids){
  const cx=(i%nx-mx)*h,cy=(Math.floor(i/nx)-my)*h;
  for(let b=0;b<r;b++) for(let a=0;a<r;a++){
   x[j]=cx+((a+.5)/r-.5)*h;y[j]=cy+((b+.5)/r-.5)*h;j++;
  }
 }
 return {x,y,gap:new Float64Array(n),active:new Float64Array(n),area:(h/r)**2};
}
// Separate force equilibrium in each compartment. Eliminate tensile springs
// until every retained gap is strictly below the updated indentation.
function solve(panels,force,theta,radii,out){
 const [rx,ry]=radii;
 let error=0,peak=0,area=0,total=0,idx=0;
 for(let side=0;side<2;side++){
  const {x,y,gap,active,area:da}=panels[side],n=x.length;
  const target=force*(side?1-theta[0]:theta[0]),k=theta[6+side];
  const dx=theta[2+side*2],dy=theta[3+side*2],den=2*theta[1];
  let sum=0,m=n,delta=0;
  for(let j=0;j<n;j++){
   const a=x[j]-dx,b=y[j]-dy;
   const g=(a*a/rx+b*b/ry)/den;
   gap[j]=active[j]=g;sum+=g;
  }
  for(;;){
   delta=(target/(da*k)+sum)/m;
   let keep=0;sum=0;
   for(let j=0;j<m;j++){
    const g=active[j];
    if(g<delta){active[keep++]=g;sum+=g;}
   }
   if(keep===m)break;
   requireValue(keep>0,'Empty active set');
   m=keep;
  }
  let balance=0;
  for(let j=0;j<n;j++){
   const p=k*Math.max(0,delta-gap[j]);
   if(out)out[idx++]=p;
   if(p>0)area+=da;
   if(p>peak)peak=p;
   balance+=p;
  }
  total+=balance*da;
  error=Math.max(error,Math.abs(balance*da-target));
 }
 error=Math.max(error,Math.abs(total-force));
 requireValue(error<1e-8,'Failed normal load balance');
 return {peak,error,area};
}
function solveKnee(d,activityId,mass_kg){
 requireValue(Number.isFinite(mass_kg)&&mass_kg>=1&&mass_kg<=300,'Assumed mass must be 1–300 kg');
 requireValue(['K17-001','K17-005','K17-006'].includes(activityId),'Unsupported gait case');
 const c=d?.cases?.find(row=>row.id===activityId);
 requireValue(c&&Number.isFinite(c.bw)&&c.bw>0,'Missing published load');
 const [nx,ny]=d.dims,h=d.spacing_mm,radii=d.radii_mm;
 requireValue(nx===180&&ny===180&&d.labels.length===nx*ny&&h===.625,'Invalid v1 projected knee grid');
 requireValue(radii.length===2&&radii.every(r=>Number.isFinite(r)&&r>0)&&d.gravity_m_s2===9.80665,'Invalid model constants');
 const bounds=names.map(name=>d.bounds[name]),baseTheta=names.map(name=>d.baseline[name]);
 bounds.forEach(([a,b],i)=>{
  requireValue([a,b,baseTheta[i]].every(Number.isFinite)&&a<=baseTheta[i]&&baseTheta[i]<=b,'Invalid model parameter');
  if(i===0)requireValue(a>0&&b<1,'Invalid medial fraction');
  if(i===1||i>=6)requireValue(a>0,'Scale and stiffness must be positive');
 });
 const parts=[[],[]];
 for(let i=0;i<d.labels.length;i++){
  const code=d.labels[i];
  if(code===0)continue;
  requireValue(code===7||code===8,'Unexpected mask label');
  parts[code-7].push(i);
 }
 requireValue(parts[0].length===2184&&parts[1].length===2350,'Unexpected v1 mask extent');
 const makeGrid=r=>parts.map(ids=>panel(ids,nx,h,r)),panels=makeGrid(1),ids=parts[0].concat(parts[1]);
 const m=ids.length,baseline=new Float64Array(m),temporary=new Float64Array(m);
 const force=mass_kg*d.gravity_m_s2*c.bw;
 const state=solve(panels,force,baseTheta,radii,baseline);
 let error=state.error;
 // Store each pixel's scenario population contiguously for exact quantiles.
 const fields=new Float64Array(m*N),peaks=new Float64Array(N);
 const theta=baseTheta.slice();
 for(let i=0;i<N;i++){
  for(let k=0;k<8;k++){
   const [lo,hi]=bounds[k];theta[k]=lo+(hi-lo)*radical(i+1,primes[k]);
  }
  const run=solve(panels,force,theta,radii,temporary);
  error=Math.max(error,run.error);peaks[i]=run.peak;
  for(let j=0;j<m;j++)fields[j*N+i]=temporary[j];
 }
 peaks.sort();
 const blank=()=>Array(nx*ny).fill(0),base=blank(),low=blank(),high=blank();
 let roundedTotal=0;
 for(let j=0;j<m;j++){
  const values=fields.subarray(j*N,(j+1)*N).sort(),i=ids[j];
  base[i]=round(baseline[j]);roundedTotal+=base[i];
  low[i]=round(quantile(values,.05));high[i]=round(quantile(values,.95));
 }
 const fine=[2,4].map(r=>solve(makeGrid(r),force,baseTheta,radii).peak);
 const sensitivity={};
 for(const [group,axes] of Object.entries(variations)){
  let lo=Infinity,hi=0;
  const v=baseTheta.slice();
  for(let j=0;j<3**axes.length;j++){
   let n=j;
   for(const k of axes){
    const [a,b]=bounds[k];v[k]=a+(n%3)*(b-a)/2;n=Math.floor(n/3);
   }
   const peak=solve(panels,force,v,radii).peak;
   lo=Math.min(lo,peak);hi=Math.max(hi,peak);
  }
  sensitivity[group]=[round(lo),round(hi)];
 }
 return {
  id:c.id,activity:c.activity,bw:c.bw,mass_kg,gravity_m_s2:d.gravity_m_s2,
  force_N:round(force,6),peak_MPa:round(state.peak),
  peak_p05_MPa:round(quantile(peaks,.05)),peak_p95_MPa:round(quantile(peaks,.95)),
  area_mm2:round(state.area,2),balance_error_N:error,
  rounded_balance_error_N:round(Math.abs(roundedTotal*h*h-force),7),
  refined_peaks_MPa:fine.map(x=>round(x,6)),
  refinement_pct:round(100*Math.abs(fine[1]-state.peak)/fine[1],5),
  unbounded_analytic_peak_MPa:round(Math.sqrt(.5*force*baseTheta[6]/(Math.PI*Math.sqrt(radii[0]*radii[1]))),6),
  sensitivity_MPa:sensitivity,base,low,high,ensemble_n:N,spacing_mm:h,dims:[nx,ny],
  simulated:true,subject_specific:false,doi:d.doi,attribution:d.attribution,
  license:d.license,licenseURL:d.licenseURL,note:d.note
 };
}
root.solveKnee=solveKnee;
})(typeof window==='undefined'?globalThis:window);
