/* Local, current-frame optical flow and incremental image-plane kinematics.
   Load directly, with importScripts, or with require(). See flow.txt. */
(function(scope){
'use strict';
const sq=x=>x*x, clamp=x=>Math.max(0,Math.min(1,x));
function level(w,h,z){
 const pitch=w+1,s=new Float64Array(pitch*(h+1)),ss=new Float64Array(s.length);
 for(let y=0;y<h;y++){
  let t=0,u=0;
  for(let x=0;x<w;x++){
   const k=(y+1)*pitch+x+1,v=z[y*w+x];
   t+=v;u+=v*v;s[k]=s[k-pitch]+t;ss[k]=ss[k-pitch]+u
  }
 }
 return {w,h,z,s,ss}
}
function frame(bytes,w,h){
 const z=new Float32Array(w*h);
 for(let k=0,i=0;k<z.length;k++,i+=4)z[k]=(.299*bytes[i]+.587*bytes[i+1]+.114*bytes[i+2])*bytes[i+3]/255;
 const levels=[level(w,h,z)];
 for(let l=1;l<=2;l++){
  const a=levels[l-1].z,m=w>>1,n=h>>1,b=new Float32Array(m*n);
  for(let y=0;y<n;y++)for(let x=0;x<m;x++){
   const k=2*(y*w+x),u=y?w:0,v=x?1:0;
   b[y*m+x]=(4*a[k]+2*(a[k-u]+a[k+w]+a[k-v]+a[k+1])+a[k-u-v]+a[k-u+1]+a[k+w-v]+a[k+w+1])/16
  }
  levels.push(level(m,n,b));w=m;h=n
 }
 return levels
}
function box(s,i,W,D){return s[i]+s[i+W+D]-s[i+W]-s[i+D]}
// Search previous frame at progressively finer scales. Integral sums normalize
// offsets and exposure changes. Only consider fully visible templates.
function search(A,B,x,y,r,u,v,d){
 const {w,h,z}=A,W=2*r+1,N=W*W,D=(w+1)*W;
 if(x<r||x>=w-r||y<r||y>=h-r)return null;
 const t=(y-r)*(w+1)+x-r,m=box(A.s,t,W,D)/N,p=box(A.ss,t,W,D)-m*m*N;
 if(p<N*1.5)return null;
 const i0=(y-r)*w+x-r;
 let best=-1,U=0,V=0,second=-1;
 const lo=Math.max(u-d,r-x),hi=Math.min(u+d,w-r-x-1);
 for(let j=Math.max(v-d,r-y);j<=Math.min(v+d,h-r-y-1);j++){
  for(let i=lo;i<=hi;i++){
   const a=t+j*(w+1)+i,s=box(B.s,a,W,D),q=box(B.ss,a,W,D)-s*s/N;
   if(q<N*1.5)continue;
   let c=0;
   const offset=j*w+i,b=B.z;
   for(let row=i0;row<i0+W*w;row+=w){
    for(let k=row;k<row+W;k++)c+=z[k]*b[k+offset]
   }
   const score=(c-m*s)/Math.sqrt(p*q)-.00008*(i*i+j*j);
   if(score>best){second=best;best=score;U=i;V=j}
   else if(score>second)second=score
  }
 }
 return {u:U,v:V,score:best,margin:best-second}
}
// Fixed-template Lucas-Kanade translation with local brightness-offset removal.
function refine(A,B,x,y,u,v){
 const {w,h,z}=A,b=B.z,r=4,N=81,k0=(y-r)*w+x-r,end=k0+9*w;
 if(x<=r||x>=w-r-1||y<=r||y>=h-r-1)return null;
 let xx=0,xy=0,yy=0,sx=0,sy=0,mean=0,amp=0;
 for(let row=k0;row<end;row+=w)for(let k=row;k<row+9;k++){
  const gx=(z[k+1]-z[k-1])*.5,gy=(z[k+w]-z[k-w])*.5;
  xx+=gx*gx;xy+=gx*gy;yy+=gy*gy;sx+=gx;sy+=gy;mean+=z[k];amp+=z[k]*z[k]
 }
 mean/=N;amp-=mean*mean*N;xx-=sx*sx/N;xy-=sx*sy/N;yy-=sy*sy/N;
 const det=xx*yy-xy*xy,texture=det/(xx+yy+1)/N;
 if(!(texture>1.1&&amp>9*N&&det>.005*(xx+yy)**2))return null;
 const u0=u,v0=v;
 let corr=0;
 for(let it=0;it<5;it++){
  const i=Math.floor(u),j=Math.floor(v),fx=u-i,fy=v-j;
  if(x+i<r||x+i>=w-r-1||y+j<r||y+j>=h-r-1)return null;
  const offset=j*w+i,aa=(1-fx)*(1-fy),ab=fx*(1-fy),ba=(1-fx)*fy,bb=fx*fy;
  let px=0,py=0,sum=0,sq=0,cov=0;
  for(let row=k0;row<end;row+=w)for(let k=row;k<row+9;k++){
   const l=k+offset,t=aa*b[l]+ab*b[l+1]+ba*b[l+w]+bb*b[l+w+1],e=z[k]-t;
   px+=e*(z[k+1]-z[k-1])*.5;py+=e*(z[k+w]-z[k-w])*.5;
   sum+=t;sq+=t*t;cov+=z[k]*t
  }
  const energy=sq-sum*sum/N;
  if(!(energy>6*N))return null;
  corr=(cov-mean*sum)/Math.sqrt(amp*energy);
  if(it===4)break;
  px-=sx*(mean-sum/N);py-=sy*(mean-sum/N);
  const du=(yy*px-xy*py)/det,dv=(xx*py-xy*px)/det;
  if(du*du+dv*dv<.00015)break;
  u+=du*.8;v+=dv*.8;
  if(Math.abs(u-u0)>1.5||Math.abs(v-v0)>1.5)return null
 }
 return corr>.71?{u,v,corr:Math.min(1,corr),texture}:null
}
function track(A,B,x,y){
 const c=search(A[2],B[2],x>>2,y>>2,3,0,0,3);
 const seeded=c&&c.score>.58;
 const m=search(A[1],B[1],x>>1,y>>1,3,seeded?2*c.u:0,seeded?2*c.v:0,seeded?1:4);
 if(!m||m.score<.43)return null;
 const p=search(A[0],B[0],x,y,4,m.u*2,m.v*2,1);
 if(!p||p.score<.5)return null;
 const a=refine(A[0],B[0],x,y,p.u,p.v);
 if(!a)return null;
 const b=refine(B[0],A[0],x+p.u,y+p.v,-p.u,-p.v);
 if(!b)return null;
 const mismatch=Math.hypot(a.u+b.u,a.v+b.v);
 if(mismatch>.65)return null;
 const q=clamp((Math.min(a.corr,b.corr)-.7)/.27)*Math.min(1,Math.sqrt(a.texture/12))*(1-.7*mismatch);
 if(q<.18)return null;
 return {x,y,u:(b.u-a.u)/2,v:(b.v-a.v)/2,q}
}
// Reweighted local affine regression on the CURRENT grid. Recover the forward
// deformation gradient by inverting the fitted current-to-previous gradient.
function strain(p,grid,index,nx,ny,step){
 const x=index%nx,y=Math.floor(index/nx);
 let a=0,b=0,c=0,d=0,u=0,v=0;
 for(let pass=0;pass<3;pass++){
  let w=0,X=0,Y=0,U=0,V=0,xx=0,xy=0,yy=0,xu=0,xv=0,yu=0,yv=0,count=0,res=0;
  for(let j=Math.max(-2,-y);j<=Math.min(2,ny-1-y);j++)for(let i=Math.max(-2,-x);i<=Math.min(2,nx-1-x);i++){
   const s=grid[index+j*nx+i];if(!s)continue;
   const dx=i*step,dy=j*step,du=s.u-p.u,dv=s.v-p.v,r2=i*i+j*j;
   const err=sq(du-u-a*dx-b*dy)+sq(dv-v-c*dx-d*dy);
   if(err>(pass?.72:1.2+.033*r2*step*step))continue;
   const z=s.q*s.q/((1+.24*r2)*(1+err/(pass?.09:.5+.015*r2*step*step)));
   count++;w+=z;X+=dx*z;Y+=dy*z;U+=du*z;V+=dv*z;res+=err*z;
   xx+=dx*dx*z;xy+=dx*dy*z;yy+=dy*dy*z;xu+=dx*du*z;yu+=dy*du*z;xv+=dx*dv*z;yv+=dy*dv*z
  }
  if(count<6||w<.7)return;
  if(pass===2&&(res/w>.12||u*u+v*v>.27))return;
  xx-=X*X/w;xy-=X*Y/w;yy-=Y*Y/w;xu-=X*U/w;yu-=Y*U/w;xv-=X*V/w;yv-=Y*V/w;
  const det=xx*yy-xy*xy;
  if(!(det>.04*(xx+yy)**2&&det>.045*(step*step*w)**2))return;
  a=(yy*xu-xy*yu)/det;b=(xx*yu-xy*xu)/det;c=(yy*xv-xy*yv)/det;d=(xx*yv-xy*xv)/det;
  u=(U-X*a-Y*b)/w;v=(V-X*c-Y*d)/w
 }
 const det=(1-a)*(1-d)-b*c;
 if(!(det>.5&&det<2))return;
 const angle=Math.atan2(c-b,2-a-d),C=Math.cos(angle)/det,S=Math.sin(angle)/det;
 const exx=(1-d)*C-b*S-1,eyy=c*S+(1-a)*C-1,exy=(1-d)*S+b*C;
 const avg=(exx+eyy)/2,r=Math.hypot((exx-eyy)/2,exy);
 if(Math.abs(avg)+r>.33)return;
 p.exx=exx;p.eyy=eyy;p.exy=exy;p.principal=avg+r;p.minor=avg-r;
 p.divergence=2*avg;p.shear=2*r;p.rotation=angle
}
function median(list){
 const a=list.sort((a,b)=>a-b),n=a.length;
 return n<6?null:(a[(n-1)>>1]+a[n>>1])/2
}
function create(w,h,step=8){
 if(!Number.isInteger(w)||!Number.isInteger(h)||w<1||h<1||w*h>1048576||!Number.isInteger(step)||step<3)throw RangeError('Check video dimensions and grid spacing.');
 const nx=Math.max(0,1+Math.floor((w-13)/step)),ny=Math.max(0,1+Math.floor((h-13)/step));
 const left=(w-1-(nx-1)*step)>>1,top=(h-1-(ny-1)*step)>>1,total=nx*ny;
 let prev=null,time=null,last=null,priorDt=0;
 function push(rgba,t){
  if(rgba?.length!==4*w*h||!Number.isFinite(t)||(prev&&!(t>time)))throw RangeError('Provide matching RGBA frames with increasing timestamps in seconds.');
  const now=frame(rgba,w,h),points=[],dt=prev?t-time:0,grid=new Array(total);
  let strain_valid=0;
  if(prev)for(let k=0;k<total;k++){
   const x=left+(k%nx)*step,y=top+Math.floor(k/nx)*step;
   const p=track(now,prev,x,y);if(!p)continue;
   p.speed=Math.hypot(p.u,p.v)/dt;
   p.acceleration=p.exx=p.eyy=p.exy=p.principal=p.minor=p.divergence=p.rotation=p.shear=null;
   if(priorDt){
    const X=(x-p.u-left)/step,Y=(y-p.v-top)/step,i=Math.floor(X),j=Math.floor(Y);
    let U=0,V=0,W=0;
    for(let a=i;a<=i+1;a++)for(let b=j;b<=j+1;b++){
     const s=a>=0&&a<nx&&b>=0&&b<ny&&last[b*nx+a];if(!s)continue;
     const z=(1-Math.abs(X-a))*(1-Math.abs(Y-b));
     U+=z*s.u;V+=z*s.v;W+=z
    }
    if(W>.55)p.acceleration=2*Math.hypot(p.u/dt-U/W/priorDt,p.v/dt-V/W/priorDt)/(dt+priorDt)
   }
   grid[k]=p;points.push(p)
  }
  for(let k=0;k<total;k++)if(grid[k]){
   strain(grid[k],grid,k,nx,ny,step);
   if(grid[k].exx!==null)strain_valid++
  }
  prev=now;time=t;last=grid;priorDt=dt;
  return {points,dt,step,left,top,nx,ny,total,valid:points.length,strain_valid,
   camera_u:median(points.map(p=>p.u)),camera_v:median(points.map(p=>p.v))}
 }
 return {push,left,top,nx,ny,step}
}
scope.AtlasFlow={create};
if(typeof module==='object'&&module.exports)module.exports=scope.AtlasFlow;
})(globalThis);
