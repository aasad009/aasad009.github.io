/* Two-frame, translation-subset digital image correlation. See dic.txt. */
(function(scope){
'use strict';
const R=8,W=2*R+1,N=W*W,STEP=8,SEARCH=12;
const finite=Number.isFinite;
function requireValue(test,reason){if(!test)throw RangeError(reason)}
function image(bytes,w,h){
 const z=new Float32Array(w*h),s=new Float64Array((w+1)*(h+1)),q=new Float64Array(s.length);
 for(let y=0;y<h;y++){
  let sum=0,sq=0;
  for(let x=0;x<w;x++){
   const k=y*w+x,i=4*k,j=(y+1)*(w+1)+x+1;
   const v=bytes[i+3]?(.299*bytes[i]+.587*bytes[i+1]+.114*bytes[i+2]):0;
   z[k]=v;sum+=v;sq+=v*v;
   s[j]=s[j-w-1]+sum;q[j]=q[j-w-1]+sq;
  }
 }
 return {z,s,q,w,h};
}
function sumBox(t,k,pitch){
 const d=pitch*W;
 return t[k]+t[k+d+W]-t[k+d]-t[k+W];
}
// Refine the zero-mean normalized match by iterative subpixel translation.
// The template gradients are fixed. Each update refits brightness and gain.
function refine(A,B,x,y,u,v){
 const {w,h}=A,values=new Float64Array(N),gx=new Float64Array(N),gy=new Float64Array(N);
 let xx=0,yy=0,xy=0,level=0,amp=0,j=0;
 for(let dy=-R;dy<=R;dy++)for(let dx=-R;dx<=R;dx++){
  const k=(y+dy)*w+x+dx;
  const a=A.z[k],p=(A.z[k+1]-A.z[k-1])*.5,q=(A.z[k+w]-A.z[k-w])*.5;
  values[j]=a;gx[j]=p;gy[j]=q;xx+=p*p;yy+=q*q;xy+=p*q;level+=a;amp+=a*a;j++;
 }
 const det=xx*yy-xy*xy;
 if(!(det>.025*(xx+yy)**2&&xx+yy>4*N))return null;
 level/=N;amp-=level*level*N;
 const u0=u,v0=v;
 let corr=0;
 for(let iter=0;iter<9;iter++){
  const tx=Math.floor(x+u),ty=Math.floor(y+v),cx=x+u-tx,cy=y+v-ty;
  if(tx<R||ty<R||tx+R+1>=w||ty+R+1>=h)return null;
  let sum=0,sq=0,cov=0;
  j=0;
  const residual=new Float64Array(N);
  for(let dy=-R;dy<=R;dy++)for(let dx=-R;dx<=R;dx++){
   const k=(ty+dy)*w+tx+dx,z=B.z;
   const b=(1-cy)*((1-cx)*z[k]+cx*z[k+1])+cy*((1-cx)*z[k+w]+cx*z[k+w+1]);
   sum+=b;sq+=b*b;cov+=b*(values[j]-level);residual[j++]=b;
  }
  const energy=sq-sum*sum/N;
  if(!(energy>9*N))return null;
  corr=cov/Math.sqrt(amp*energy);
  if(iter===8)break;
  const gain=Math.sqrt(amp/energy);
  let px=0,py=0;
  for(j=0;j<N;j++){
   const e=(values[j]-level)-gain*(residual[j]-sum/N);
   px+=gx[j]*e;py+=gy[j]*e;
  }
  const du=(yy*px-xy*py)/det,dv=(xx*py-xy*px)/det;
  if(Math.hypot(du,dv)<.0008)break;
  u+=.8*du;v+=.8*dv;
  if(Math.max(Math.abs(u-u0),Math.abs(v-v0))>1.15)return null;
 }
 return corr>.76?{u,v,corr:Math.min(1,corr)}:null
}
function correlate(A,B,x,y){
 const {w,h}=A,k=(y-R)*(w+1)+x-R;
 const sum=sumBox(A.s,k,w+1),energy=sumBox(A.q,k,w+1)-sum*sum/N;
 if(!(energy>25*N))return null;
 const scores=new Float32Array((2*SEARCH+1)**2);
 let best=-1,u=0,v=0;
 for(let dy=Math.max(-SEARCH,R+1-y);dy<=Math.min(SEARCH,h-R-2-y);dy++){
  for(let dx=Math.max(-SEARCH,R+1-x);dx<=Math.min(SEARCH,w-R-2-x);dx++){
   const j=k+dy*(w+1)+dx;
   const total=sumBox(B.s,j,w+1),squared=sumBox(B.q,j,w+1)-total*total/N;
   if(!(squared>16*N))continue;
   let dot=0;
   for(let row=y-R;row<=y+R;row++){
    const m=row*w+x-R,n=m+dy*w+dx;
    for(let col=0;col<W;col++)dot+=A.z[m+col]*B.z[n+col];
   }
   const score=(dot-sum*total/N)/Math.sqrt(energy*squared);
   scores[(dy+SEARCH)*(2*SEARCH+1)+dx+SEARCH]=score;
   if(score>best){best=score;u=dx;v=dy}
  }
 }
 if(best<.61||Math.max(Math.abs(u),Math.abs(v))>=SEARCH)return null;
 for(let dy=-SEARCH;dy<=SEARCH;dy++)for(let dx=-SEARCH;dx<=SEARCH;dx++){
  if(Math.max(Math.abs(u-dx),Math.abs(v-dy))>2&&scores[(dy+SEARCH)*(2*SEARCH+1)+dx+SEARCH]>best-.055)return null;
 }
 const fit=refine(A,B,x,y,u,v);
 return fit&&{...fit,ix:u,iy:v};
}
function match(A,B,x,y){
 const f=correlate(A,B,x,y);
 if(!f)return null;
 const b=correlate(B,A,x+f.ix,y+f.iy);
 if(!b)return null;
 const err=Math.hypot(f.u+b.u,f.v+b.v);
 if(err>.52)return null;
 return {x,y,u:(f.u-b.u)/2,v:(f.v-b.v)/2,quality:Math.min(f.corr,b.corr)*(1-.35*err/.52)};
}
// Fit two affine displacement components with a shared 2D spatial covariance.
function fit(samples){
 if(samples.length<9)return null;
 let x=0,y=0,u=0,v=0,w=0;
 for(const a of samples){const q=a.quality**2;w+=q;x+=q*a.x;y+=q*a.y;u+=q*a.u;v+=q*a.v}
 x/=w;y/=w;u/=w;v/=w;
 let xx=0,xy=0,yy=0,xu=0,xv=0,yu=0,yv=0;
 for(const a of samples){
  const q=a.quality**2,i=a.x-x,j=a.y-y;
  xx+=q*i*i;xy+=q*i*j;yy+=q*j*j;
  xu+=q*i*(a.u-u);xv+=q*i*(a.v-v);yu+=q*j*(a.u-u);yv+=q*j*(a.v-v);
 }
 const d=xx*yy-xy*xy;
 if(!(d>.048*(xx+yy)**2&&d>.18*(w*STEP*STEP)**2))return null;
 const ux=(yy*xu-xy*yu)/d,uy=(xx*yu-xy*xu)/d,vx=(yy*xv-xy*yv)/d,vy=(xx*yv-xy*xv)/d;
 const error=a=>Math.hypot(a.u-u-ux*(a.x-x)-uy*(a.y-y),a.v-v-vx*(a.x-x)-vy*(a.y-y));
 return {ux,uy,vx,vy,error};
}
function infer({a,b,w,h,mask,E_MPa:E,E_range_MPa:range=[E,E],nu}){
 requireValue([w,h].every(n=>Number.isInteger(n)&&n>=W+2&&n<=1200)&&w*h<=400000,'Use matching reference and target images up to 400,000 pixels.');
 requireValue(a&&b&&a.length===w*h*4&&b.length===a.length&&mask&&mask.length===w*h,'Expected two matching RGBA images and a binary reference mask.');
 requireValue(finite(E)&&E>0&&finite(nu)&&nu>-1&&nu<.5&&Array.isArray(range)&&range.length===2&&range.every(finite)&&range[0]>0&&range[0]<=E&&E<=range[1],'Check modulus, its range, and Poisson ratio.');
 const A=image(a,w,h),B=image(b,w,h),points=[],grid=new Map();
 let total=0,large=0;
 for(let y=R+1;y<h-R-1;y+=STEP)for(let x=R+1;x<w-R-1;x+=STEP){
  if(!mask[y*w+x])continue;
  let count=0;
  for(let dy=-R;dy<=R;dy++)for(let dx=-R;dx<=R;dx++)if(mask[(y+dy)*w+x+dx])count++;
  if(count<.985*N)continue;
  total++;
  const m=match(A,B,x,y);
  if(m)grid.set(y*w+x,m)
 }
 for(const m of grid.values()){
  let samples=[];
  for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){
   const x=m.x+dx*STEP,y=m.y+dy*STEP;
   if(x<0||x>=w||y<0||y>=h)continue;
   const value=grid.get(y*w+x);
   if(value)samples.push(value);
  }
  let g=fit(samples);if(!g)continue;
  const clean=samples.filter(a=>g.error(a)<=.32);
  if(clean.length<.75*samples.length)continue;
  g=fit(clean);if(!g||g.error(m)>.24)continue;
  const rms=Math.sqrt(clean.reduce((s,a)=>s+g.error(a)**2,0)/clean.length);
  if(rms>.18)continue;
  const exx=g.ux,eyy=g.vy,exy=.5*(g.uy+g.vx),spin=.5*(g.vx-g.uy);
  if(Math.abs(spin)>.075||.5*Math.abs(exx+eyy)+Math.hypot(.5*(exx-eyy),exy)>.08){large++;continue}
  const unit=(exx+eyy)/(2*(1-nu))+Math.hypot(.5*(exx-eyy),exy)/(1+nu);
  if(!finite(unit*range[1]))continue;
  points.push({...m,exx,eyy,exy,principal_MPa:E*unit,low_MPa:Math.min(unit*range[0],unit*range[1]),
   high_MPa:Math.max(unit*range[0],unit*range[1]),quality:m.quality*(1-.3*rms/.18)});
 }
 const fail=reason=>({points:[],step:STEP,valid:0,total,reason});
 if(large>points.length*.2)return fail('Large in-plane rotation or strain. Select closer frames.');
 if(points.length<Math.max(6,.2*total))return fail('Insufficient reliable texture or motion exceeds the search range. Use closer frames and a larger speckled area.');
 return {points,step:STEP,valid:points.length,total}
}
scope.AtlasDIC={infer};
if(typeof module==='object'&&module.exports)module.exports=scope.AtlasDIC;
})(globalThis);
