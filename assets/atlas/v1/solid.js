/* Plane stress, linear triangular elements. See solid.txt for assumptions and tests. */
(function(scope){
'use strict';
function check(value,message){if(!value)throw new RangeError(message)}
const vector=n=>new Float64Array(n);
const finite=Number.isFinite;
function interval(a,value,zero){
 const r=a===undefined?[value,value]:a;
 check(Array.isArray(r)&&r.length===2&&r.every(finite)&&(zero?r[0]>=0:r[0]>0)&&r[0]<=value&&value<=r[1],'Ranges must bracket each nominal input.');
 return r
}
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
function topology(nx,ny,m){
 const n=nx*ny, start=m.indexOf(1);
 check(start>=0,'No active cells.');
 for(let y=0;y<ny-1;y++)for(let x=0;x<nx-1;x++){
  const k=y*nx+x;
  check(m[k]!==m[k+nx+1]||m[k+1]!==m[k+nx]||m[k]===m[k+1],'Corners touch without a full edge. Redraw or change the grid.');
 }
 const seen=new Uint8Array(n),q=[start];seen[start]=1;
 for(let j=0;j<q.length;j++){
  const k=q[j],x=k%nx;
  for(const a of [x?k-1:-1,x+1<nx?k+1:-1,k-nx,k+nx])if(m[a]&&!seen[a]){seen[a]=1;q.push(a)}
 }
 check(q.length===m.reduce((a,v)=>a+v,0),'The mask must be one edge-connected object.');
 // Index along shorter rows for a small factorization bandwidth.
 const id=(x,y)=>nx<ny?y*(nx+1)+x:x*(ny+1)+y;
 const tags=new Int32Array((nx+1)*(ny+1)),cells=[],edges=[];
 for(let k=0;k<n;k++)if(m[k]){
  const x=k%nx,y=Math.floor(k/nx),a=id(x,y),b=id(x+1,y),c=id(x+1,y+1),d=id(x,y+1);
  tags[a]=tags[b]=tags[c]=tags[d]=1;
  cells.push({k,nodes:[a,b,c,d]});
  if(!x||!m[k-1])edges.push({k,s:'left',a,d,x,y:y+.5});
  if(x===nx-1||!m[k+1])edges.push({k,s:'right',a:b,d:c,x:x+1,y:y+.5});
  if(!m[k-nx])edges.push({k,s:'top',a,d:b,x:x+.5,y});
  if(!m[k+nx])edges.push({k,s:'bottom',a:d,d:c,x:x+.5,y:y+1});
 }
 let count=0;
 for(let k=0;k<tags.length;k++)if(tags[k])tags[k]=2*count++;
 for(const c of cells)c.nodes=c.nodes.map(v=>tags[v]);
 for(const e of edges){e.a=tags[e.a];e.d=tags[e.d]}
 function patch(side,point){
  const size=Math.max(nx,ny),weights=vector(2*count),cells=new Set();
  let pool=edges,band,score;
  if(point!=null){
   check(Array.isArray(point)&&point.length===2&&point.every(u=>finite(u)&&u>=0&&u<=1),'Patch coordinates must be normalized to the object box.');
   score=e=>Math.hypot(e.x-point[0]*nx,e.y-point[1]*ny);
   band=Math.max(1,.065*size);
  }else{
   pool=edges.filter(e=>e.s===side);
   check(pool.length>0,'Use left, right, top or bottom for each boundary.');
   score=e=>side==='left'?e.x:side==='right'?-e.x:side==='top'?e.y:-e.y;
   band=Math.max(.25,.04*size);
  }
  let least=Infinity;
  for(const e of pool)least=Math.min(least,score(e));
  let length=0;
  for(const e of pool)if(score(e)<=least+band+1e-12){
   weights[e.a]+=.5;weights[e.d]+=.5;cells.add(e.k);length++;
  }
  for(let i=0;i<weights.length;i+=2)weights[i]/=length;
  return {weights,cells:[...cells],length};
 }
 return {cells,dof:count*2,patch}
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
// Shared geometry, prescribed patches and input checks. The two triangles
// in each square run from top left to bottom right (corners 0 and 2).
function setup(p){
 const {nx,ny,mask,dx_mm:h,thickness_mm:t,E_MPa:E,nu,force_N:F,displacement_mm:u,mode,angle_deg}=p;
 check([nx,ny].every(a=>Number.isInteger(a)&&a>=2&&a<=80),'Grid sides must be integers between 2 and 80.');
 check(Array.isArray(mask)&&mask.length===nx*ny&&Array.from(mask).every(a=>a===1||a===0),'Expected a flat binary mask.');
 check([h,t,E].every(a=>finite(a)&&a>0)&&finite(nu)&&nu>-1&&nu<.5,'Use positive spacing, thickness and Young’s modulus, with -1 < nu < 0.5.');
 const force=mode==='force';
 check((force||mode==='displacement')&&finite(angle_deg)&&finite(force?F:u)&&(force?F:u)>0,'Provide a positive load and an angle in degrees.');
 const tr=interval(p.thickness_range_mm,t),er=interval(p.E_range_MPa,E);
 const fr=force?interval(p.force_range_N,F,true):null;
 const factors=force?[fr[0]/F*t/tr[1],fr[1]/F*t/tr[0]]:er.map(v=>v/E);
 const {cells,dof,patch}=topology(nx,ny,mask);
 const S=patch(p.support,p.support_xy),L=patch(p.load,p.load_xy);
 const sw=S.weights,lw=L.weights,rad=angle_deg*Math.PI/180,direction=[Math.cos(rad),Math.sin(rad)];
 const scale=force?F/(E*t):u;
 check(finite(scale)&&scale>0,'Invalid numerical scale.');
 let free=false;
 for(let i=0;i<dof;i+=2){
  check(!sw[i]||!lw[i],'Load and support overlap. Choose distinct patches.');
  if(!sw[i]&&(force||!lw[i]))free=true;
 }
 check(free,'No free nodes.');
 const preview={load_cells:L.cells,support_cells:S.cells,triangles:2*cells.length,nodes:dof/2};
 return {nx,ny,h,t,E,nu,force,factors,cells,dof,sw,lw,direction,scale,preview};
}
function prepare(p){return setup(p).preview}
function solve(p){
 const {nx,ny,h,t,E,nu,force,factors,cells,dof,sw,lw,direction,scale,preview}=setup(p);
 const stride=2*(Math.min(nx,ny)+2)+2, matrix=vector(stride*dof);
 const fixed=new Uint8Array(dof),rhs=vector(dof),applied=vector(dof);
 // Solve at unit resultant (or unit translation) with unit thickness and modulus.
 for(let i=0;i<dof;i+=2){
  for(let a=0;a<2;a++){
   const j=i+a;
   if(sw[i]||(!force&&lw[i])){
    fixed[j]=1;matrix[j*stride]=1;rhs[j]=sw[i]?0:direction[a];
   }else if(lw[i])rhs[j]=applied[j]=direction[a]*lw[i];
  }
 }
 const models=elements(nu),idx=new Int32Array(6);
 function index(c,el){
  for(let j=0;j<3;j++){const i=c.nodes[el.index[j]];idx[2*j]=i;idx[2*j+1]=i+1}
 }
 for(const c of cells)for(const el of models){
  index(c,el);
  for(let r=0;r<6;r++){
   const i=idx[r];if(fixed[i])continue;
   for(let s=0;s<6;s++){
    const j=idx[s],v=el.K[r][s];
    if(fixed[j])rhs[i]-=v*rhs[j];else if(j<=i)matrix[i*stride+i-j]+=v;
   }
  }
 }
 const U=cholesky(matrix,rhs,stride),balance=vector(dof),field=()=>Array(nx*ny).fill(0);
 const stress_MPa=field(),low_MPa=field(),high_MPa=field(),ux_mm=field(),uy_mm=field();
 let peak=0,maxDisp=0,maxStrain=0;
 for(const c of cells){
  const k=c.k;
  for(const el of models){
   index(c,el);
   let x=0,y=0,xy=0,ex=0,ey=0,gxy=0;
   for(let j=0;j<6;j++){
    const z=U[idx[j]];
    x+=el.C[0][j]*z;y+=el.C[1][j]*z;xy+=el.C[2][j]*z;
    ex+=el.B[0][j]*z;ey+=el.B[1][j]*z;gxy+=el.B[2][j]*z;
   }
   maxStrain=Math.max(maxStrain,.5*(Math.abs(ex+ey)+Math.hypot(ex-ey,gxy))*scale/h);
   stress_MPa[k]+=.5*Math.sqrt(x*x-x*y+y*y+3*xy*xy)*E*scale/h;
   for(let j=0;j<6;j++)balance[idx[j]]+=.5*(el.B[0][j]*x+el.B[1][j]*y+el.B[2][j]*xy);
  }
  peak=Math.max(peak,stress_MPa[k]);low_MPa[k]=stress_MPa[k]*factors[0];high_MPa[k]=stress_MPa[k]*factors[1];
  for(const j of c.nodes){ux_mm[k]+=.25*U[j]*scale;uy_mm[k]+=.25*U[j+1]*scale}
 }
 let rx=0,ry=0,r2=0,work_displacement_mm=0;
 for(let i=0;i<dof;i+=2){
  work_displacement_mm+=lw[i]*(direction[0]*U[i]+direction[1]*U[i+1])*scale;
  maxDisp=Math.max(maxDisp,Math.hypot(U[i],U[i+1])*scale);
  if(sw[i]){rx+=balance[i];ry+=balance[i+1]}
  if(!fixed[i])r2+=(balance[i]-applied[i])**2+(balance[i+1]-applied[i+1])**2;
 }
 const reaction=Math.hypot(rx,ry),residual=Math.sqrt(r2)/Math.max(reaction,1e-30);
 check([reaction*E*t*scale,maxDisp,peak,peak*factors[1],maxStrain].every(finite)&&residual<1e-6,'Numerical precision insufficient for this case.');
 return {stress_MPa,low_MPa,high_MPa,ux_mm,uy_mm,peak_MPa:peak,peak_range_MPa:factors.map(v=>v*peak),
  support_vector_N:[rx*E*t*scale,ry*E*t*scale],reaction_N:reaction*E*t*scale,max_displacement_mm:maxDisp,residual,
  max_abs_principal_strain:maxStrain,work_displacement_mm,...preview}
}
scope.AtlasSolid={prepare,solve};
if(typeof module==='object'&&module.exports)module.exports=scope.AtlasSolid;
})(globalThis);
