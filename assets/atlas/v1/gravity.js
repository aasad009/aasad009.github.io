/* Self-weight in a plane-stress profile. Banded factorization and element matrices from solid.js. */
(function(scope){
'use strict';
function check(value,message){if(!value)throw new RangeError(message)}
const vector=n=>new Float64Array(n);
const finite=Number.isFinite;
// Symmetric lower band, A[i,j] stored at i*stride+i-j. Factor in place.
function cholesky(A,b,stride){
 for(let i=0;i<b.length;i++){
  const r=i*stride,lo=Math.max(0,i-stride+1);
  for(let j=lo;j<i;j++){
   const addr=r+i-j,col=j*stride;
   let s=A[addr];
   for(let z=1;z<=j-lo;z++)s-=A[addr+z]*A[col+z];
   A[addr]=s/A[col];
  }
  let s=A[r],v=b[i];
  for(let j=1;j<=i-lo;j++){s-=A[r+j]**2;v-=A[r+j]*b[i-j]}
  check(s>1e-13&&finite(s),'Singular or ill-conditioned mesh. Check support and connectivity.');
  A[r]=Math.sqrt(s);b[i]=v/A[r];
 }
 for(let i=b.length-1;i>=0;i--){
  const r=i*stride;
  b[i]/=A[r];
  for(let z=1;z<=Math.min(i,stride-1);z++)b[i-z]-=A[r+z]*b[i];
 }
 return b
}
// Dimensionless local elasticity and strain-displacement matrices. All triangles have area 1/2.
function elements(nu){
 const D=[[1,nu,0],[nu,1,0],[0,0,(1-nu)/2]].map(row=>row.map(v=>v/(1-nu*nu)));
 return [
  [[0,1,2],[-1,1,0],[0,-1,1]],
  [[0,2,3],[0,1,-1],[-1,0,1]]
 ].map(([index,x,y])=>{
  const B=[x.flatMap(a=>[a,0]), y.flatMap(a=>[0,a]),x.flatMap((a,i)=>[y[i],a])];
  const C=D.map(row=>B[0].map((v,i)=>row.reduce((a,z,j)=>a+z*B[j][i],0)));
  const K=B[0].map((v,i)=>B[0].map((_,j)=>.5*B.reduce((a,row,k)=>a+row[i]*C[k][j],0)));
  return {index,C,K,B}
 })
}
// Assign corners [TL, TR, BR, BL]. Two pieces that only meet at a vertex
// have separate nodes there, even if they join via edges elsewhere.
function mesh(nx,ny,m){
 const cells=new Array(m.length),active=[];
 for(let k=0;k<m.length;k++)if(m[k]){
  cells[k]=new Int32Array(4);
  active.push(k)
 }
 check(active.length,'No occupied cells in mask.');
 const seen=new Uint8Array(m.length),queue=[active[0]];
 seen[queue[0]]=1;
 for(let i=0;i<queue.length;i++){
  const k=queue[i],x=k%nx;
  for(const j of [x?k-1:-1,x+1<nx?k+1:-1,k-nx,k+nx]){
   if(m[j]&&!seen[j]){seen[j]=1;queue.push(j)}
  }
 }
 check(queue.length===active.length,'Use one region connected through cell edges.');
 let dof=0;
 function vertex(x,y){
  const k=y*nx+x;
  const a=x<nx&&cells[k],b=x&&cells[k-1],c=x&&cells[k-1-nx],d=x<nx&&cells[k-nx];
  if(!(a||b||c||d))return;
  if(a)a[0]=dof;
  if(b)b[1]=dof;
  if(a&&c&&!b&&!d||b&&d&&!a&&!c)dof+=2;
  if(c)c[2]=dof;
  if(d)d[3]=dof;
  dof+=2
 }
 if(nx<=ny)for(let y=0;y<=ny;y++)for(let x=0;x<=nx;x++)vertex(x,y);
 else for(let x=0;x<=nx;x++)for(let y=0;y<=ny;y++)vertex(x,y);
 const top=Math.floor(active[0]/nx),bottom=Math.floor(active[active.length-1]/nx);
 const fixed=new Uint8Array(dof),support_cells=[];
 let stride=0;
 for(const k of active){
  const ids=cells[k];
  stride=Math.max(stride,Math.max(...ids)-Math.min(...ids)+2);
  if(!m[k+nx]&&bottom-Math.floor(k/nx)<=.04*(bottom-top+1)){
   support_cells.push(k);
   for(const i of [ids[2],ids[3]])fixed[i]=fixed[i+1]=1
  }
 }
 return {cells,active,dof,stride,fixed,support_cells}
}
function solve({nx,ny,mask,dx_mm:h,thickness_mm:t,E_MPa:E,nu,density_kg_m3:rho}={}){
 check([nx,ny].every(v=>Number.isInteger(v)&&v>=1&&v<=80),'Grid sides must be integers from 1 through 80.');
 check((Array.isArray(mask)||ArrayBuffer.isView(mask))&&mask.length===nx*ny&&Array.from(mask).every(v=>v===0||v===1),'Expected a flat binary mask with nx × ny entries.');
 check([h,t,E,rho].every(v=>finite(v)&&v>0),'Spacing, depth, Young’s modulus and density must be positive and finite.');
 check(finite(nu)&&nu>-1&&nu<.5,'Use -1 < nu < 0.5.');
 const {active,cells,dof,stride,fixed,support_cells}=mesh(nx,ny,mask);
 // Solve with one unit of weight per square and unit E and thickness.
 // The gravity of each triangle is shared equally by its three vertices.
 const stressScale=rho*9.80665e-9*h,cellWeight=stressScale*h*t,uScale=stressScale*h/E;
 check([stressScale,cellWeight,uScale].every(v=>v>0&&finite(v)),'The physical inputs exceed numerical range.');
 const matrix=vector(stride*dof),rhs=vector(dof),balance=vector(dof);
 const models=elements(nu),ids=new Int32Array(6);
 function index(k,el){
  for(let j=0;j<3;j++){
   const i=cells[k][el.index[j]];
   ids[2*j]=i;ids[2*j+1]=i+1
  }
 }
 for(let i=0;i<dof;i++)if(fixed[i])matrix[i*stride]=1;
 for(const k of active)for(const el of models){
  index(k,el);
  for(let a=0;a<6;a++){
   const i=ids[a];
   if(a%2)balance[i]-=1/6;
   if(fixed[i])continue;
   if(a%2)rhs[i]+=1/6;
   for(let b=0;b<6;b++){
    const j=ids[b];
    if(j<=i&&!fixed[j])matrix[i*stride+i-j]+=el.K[a][b]
   }
  }
 }
 const U=cholesky(matrix,rhs,stride),field=()=>Array(nx*ny).fill(0);
 const xx=field(),yy=field(),xy=field(),vm=field(),ux_mm=field(),uy_mm=field();
 let maxStrain=0,peak=0;
 for(const k of active){
  for(const el of models){
   index(k,el);
   let x=0,y=0,s=0,ex=0,ey=0,gxy=0;
   for(let j=0;j<6;j++){
    const u=U[ids[j]];
    x+=el.C[0][j]*u;y+=el.C[1][j]*u;s+=el.C[2][j]*u;
    ex+=el.B[0][j]*u;ey+=el.B[1][j]*u;gxy+=el.B[2][j]*u
   }
   maxStrain=Math.max(maxStrain,.5*(Math.abs(ex+ey)+Math.hypot(ex-ey,gxy))*stressScale/E);
   for(let j=0;j<6;j++)balance[ids[j]]+=.5*(el.B[0][j]*x+el.B[1][j]*y+el.B[2][j]*s);
   xx[k]+=.5*stressScale*x;yy[k]+=.5*stressScale*y;xy[k]+=.5*stressScale*s
  }
  vm[k]=Math.sqrt(xx[k]**2-xx[k]*yy[k]+yy[k]**2+3*xy[k]**2);
  peak=Math.max(peak,vm[k]);
  for(const i of cells[k]){ux_mm[k]+=.25*uScale*U[i];uy_mm[k]+=.25*uScale*U[i+1]}
 }
 let rx=0,ry=0,r2=0,maxDisp=0;
 for(let i=0;i<dof;i+=2){
  maxDisp=Math.max(maxDisp,uScale*Math.hypot(U[i],U[i+1]));
  if(fixed[i]){rx+=balance[i];ry+=balance[i+1]}
  else r2+=balance[i]**2+balance[i+1]**2
 }
 const weight_N=active.length*cellWeight,reaction_N=Math.hypot(rx,ry)*cellWeight,residual=Math.sqrt(r2)/active.length;
 check([peak,maxDisp,maxStrain,reaction_N,weight_N].every(finite)&&residual<1e-6&&Math.hypot(rx,ry+active.length)<1e-6*active.length,'Numerical equilibrium failed. Check grid aspect ratio and support.');
 return {xx,yy,xy,vm,support_cells,residual,reaction_N,triangles:2*active.length,
  weight_N,support_vector_N:[rx*cellWeight,ry*cellWeight],nodes:dof/2,ux_mm,uy_mm,
  max_displacement_mm:maxDisp,max_abs_principal_strain:maxStrain,peak_MPa:peak}
}
scope.AtlasGravity={solve};
if(typeof module==='object'&&module.exports)module.exports=scope.AtlasGravity;
})(globalThis);
