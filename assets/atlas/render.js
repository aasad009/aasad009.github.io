/* Anatomical surfaces from scalar MRI / discrete label volumes.
   No paths or anatomical geometry are drawn by hand. */
(function(){
'use strict';
const clamp=(x,a,b)=>x<a?a:x>b?b:x;
const fa=n=>new Float32Array(n), ia=n=>new Int32Array(n);
window.atlas3d=function(canvas,{dims,spacing,image,mask,system},labels=[]){
 const ctx=canvas.getContext('2d'),brain=system==='brain', [nx,ny,nz]=dims,[dx,dy,dz]=spacing;
 const d=[1,nx,nx*ny], ox=[0,1,nx,nx+1,nx*ny,nx*ny+1,nx*ny+nx,nx*ny+nx+1];
 const n=nx*ny*nz, edge=[0,1,2,3,4,5,6,7,0,2,1,3,4,6,5,7,0,4,1,5,2,6,3,7];
 const angle=brain?1.02:0.80, elevation=brain?0.27:0.16;
 let yaw=angle,pitch=elevation,live=true,drag=null,raf=0,selected=null,bounds,broad=false,lastIds;
 let camcenter=[0,0,0],size=[0,0];
 const scratch=document.createElement('canvas'),sctx=scratch.getContext('2d');
 const illum=document.createElement('canvas'),ictx=illum.getContext('2d');
 function extract(ids){
  // Surface nets with a smoothed scalar field and area-weighted vertex normals.
  const v=[0,0,0],faces=[],classes=[0,0,0];
  let xmin=Infinity,xmax=-Infinity,ymin=Infinity,ymax=-Infinity,zmin=Infinity,zmax=-Infinity;
  const flags=new Uint8Array(256);
  if(ids)for(const id of ids) if(id>0) {
   if(brain)flags[id]=1;
   else if(id<=8){flags[id]=1;if(id===1)flags[5]=flags[6]=1;if(id===2)flags[7]=flags[8]=1;}
   else if(id===9||id===10)flags[id-4]=flags[id-2]=1;
  }
  if(ids&&!brain){
    // Restrict the highlight to the true surface mesh, never the depth of a locator.
    // Joint spaces light the two opposing bone margins without filling the gap.
    const selectedFaces=[], {classes, f}=base;
    for(let j=0;j<f.length;j+=3){
     const a=f[j],b=f[j+1],c=f[j+2];
     if(flags[classes[a]]+flags[classes[b]]+flags[classes[c]]>=2)selectedFaces.push(a,b,c);
    }
    return selectedFaces.length ? {...base,f:new Int32Array(selectedFaces),patch:true}:null;
  }
  const field=fa(n),work=fa(n),nodes=ia(n);
  let count=0;
  for(let i=0;i<n;i++){
   const t=mask[i];
   const a=ids?flags[t]:brain?(t?clamp((image[i]-82)/124,0,1):0):+(t>=1&&t<=8);
   if(a>0)count++;
   field[i]=a;
  }
  if(count===0)return null;
  // Each axis is filtered separately to retain the structures of small parcels.
  const smooth=ids ? 0.09 : (brain ? 0.105 : 0.16);
  for(let k=0;k<3;k++){
   const step=d[k],f=k===1?work:field,w=k===1?field:work;
   for(let i=step;i<n-step;i++)w[i]=f[i]+smooth*(f[i-step]+f[i+step]-2*f[i]);
  }
  const level=ids ? .47 : brain ? .566 : .50;
  const corner=fa(8);
  for(let z=0,p=0;z<nz-1;z++,p+=nx){
   for(let y=0;y<ny-1;y++,p++){
    for(let x=0;x<nx-1;x++,p++){
     const b=work[p]>level;
     if((work[p+1]>level)===b&&(work[p+nx]>level)===b&&(work[p+nx+1]>level)===b&&
      (work[p+ox[4]]>level)===b&&(work[p+ox[5]]>level)===b&&(work[p+ox[6]]>level)===b&&(work[p+ox[7]]>level)===b)continue;
     let u=0,h=0,w=0,q=0;
     for(let j=0;j<8;j++)corner[j]=work[p+ox[j]]-level;
     for(let j=0;j<24;j+=2){
      let a=edge[j],b=edge[j+1],aa=corner[a],bb=corner[b];
      if((aa>0)===(bb>0))continue;
      let s=aa/(aa-bb);
      u+=(a&1)+(j<8?s:0);h+=((a>>1)&1)+(j>=8&&j<16?s:0);w+=(a>>2)+(j>=16?s:0);q++;
     }
     const id=nodes[p]=v.length;
     let X=(x+u/q)*dx,Y=(y+h/q)*dy,Z=(z+w/q)*dz;
     v.push(X,Y,Z);
     if(!brain){
      let t=0;
      for(let m=0;m<8;m++){const b=mask[p+ox[m]];if(b<=8&&b>t)t=b;}
      classes.push(t,0,0);
     }
     xmin=Math.min(xmin,X);xmax=Math.max(xmax,X);ymin=Math.min(ymin,Y);ymax=Math.max(ymax,Y);zmin=Math.min(zmin,Z);zmax=Math.max(zmax,Z);
     for(let k=0;k<3;k++){
      if((work[p+d[k]]>level)===b)continue;
      const a=d[(k+1)%3],c=d[(k+2)%3];
      const i=nodes[p-a],j=nodes[p-a-c],l=nodes[p-c];
      if(i&&j&&l&&(k===0?y&&z:k===1?x&&z:x&&y)){
       if(b)faces.push(id,i,j,id,j,l);else faces.push(id,l,j,id,j,i);
      }
     }
    }
   }
  }
  if(!faces.length)return null;
  if(!ids) {
   camcenter=[(xmin+xmax)/2,(ymin+ymax)/2,(zmin+zmax)/2];
   bounds=[xmax-xmin,ymax-ymin,zmax-zmin];
  }
  let pos=new Float32Array(v),tmp=fa(v.length),norm=fa(v.length),hits=fa(v.length);
  for(let i=3;i<v.length;i+=3){pos[i]-=camcenter[0];pos[i+1]-=camcenter[1];pos[i+2]-=camcenter[2];}
  const f=new Int32Array(faces);
  // Mild non-shrinking smoothing keeps the stepped voxels from dominating.
  for(const a of (brain?[.45,-.18]:[.55,-.25,.40])){
   tmp.fill(0);hits.fill(0);
   for(let j=0;j<f.length;j+=3) {
    let p=f[j],q=f[j+1],r=f[j+2];hits[p]+=2;hits[q]+=2;hits[r]+=2;
    for(let k=0;k<3;k++,p++,q++,r++){tmp[p]+=pos[q]+pos[r];tmp[q]+=pos[p]+pos[r];tmp[r]+=pos[p]+pos[q];}
   }
   for(let i=3;i<v.length;i+=3)if(hits[i])for(let k=i;k<i+3;k++)pos[k]+=a*(tmp[k]/hits[i]-pos[k]);
  }
  for(let j=0;j<f.length;j+=3){
   let p=f[j],q=f[j+1],r=f[j+2];
   let ax=pos[q]-pos[p],ay=pos[q+1]-pos[p+1],az=pos[q+2]-pos[p+2],bx=pos[r]-pos[p],by=pos[r+1]-pos[p+1],bz=pos[r+2]-pos[p+2];
   const x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx;
   norm[p]+=x;norm[q]+=x;norm[r]+=x;norm[p+1]+=y;norm[q+1]+=y;norm[r+1]+=y;norm[p+2]+=z;norm[q+2]+=z;norm[r+2]+=z;
  }
  for(let j=3;j<v.length;j+=3){
   let inv=1/(Math.hypot(norm[j],norm[j+1],norm[j+2])||1);
   norm[j]*=inv;norm[j+1]*=inv;norm[j+2]*=inv;
  }
  if(!brain) {
   for(let pass=0;pass<3;pass++){
    tmp.fill(0);hits.fill(0);
    for(let j=0;j<f.length;j+=3) {
      let p=f[j],q=f[j+1],r=f[j+2];
      for(let k=0;k<3;k++,p++,q++,r++){tmp[p]+=norm[q]+norm[r];tmp[q]+=norm[p]+norm[r];tmp[r]+=norm[p]+norm[q];}
    }
    for(let j=3;j<v.length;j+=3){
     let inv=1/(Math.hypot(tmp[j],tmp[j+1],tmp[j+2])||1);
     norm[j]=tmp[j]*inv;norm[j+1]=tmp[j+1]*inv;norm[j+2]=tmp[j+2]*inv;
    }
   }
  }
  return {pos,norm,f,projected:tmp,light:hits,classes:new Uint8Array(classes)};
 }
 let base=extract(null),selection=null;
 function raster(mesh,W,H,S){
  const z=fa(W*H),lum=fa(W*H);
  z.fill(-1e6);
  if(!mesh)return {z,lum};
  const {pos:p,norm:v,f,projected:o,light:L}=mesh;
  const ca=Math.cos(yaw),sa=Math.sin(yaw),cb=Math.cos(pitch),sb=Math.sin(pitch);
  if(!mesh.patch)for(let i=3;i<p.length;i+=3){
   let x=p[i],y=p[i+1],h=p[i+2],a=-sa*x+ca*y;
   o[i]=W/2+(ca*x+sa*y)*S;o[i+1]=H/2-(cb*h-sb*a)*S;o[i+2]=(cb*a+sb*h)*S;
   x=v[i];y=v[i+1];h=v[i+2];a=-sa*x+ca*y;
   const X=ca*x+sa*y,Y=cb*h-sb*a,Z=cb*a+sb*h;
   let dif=Math.max(0,-.49*X+.69*Y+.53*Z),spec=Math.max(0,-.31*X+.44*Y+.842*Z);
   const rim=1-Math.abs(Z);
   L[i]=.1+.62*dif+.29*Math.pow(spec,17)+.65*rim*rim+.28*Math.max(0,.82*X+.5*Y);
  }
  for(let j=0;j<f.length;j+=3){
   const p=f[j],q=f[j+1],r=f[j+2],x=o[p],y=o[p+1],a=o[q]-x,b=o[q+1]-y,c=o[r]-x,d=o[r+1]-y;
   const det=a*d-b*c;
   if(mesh.patch?Math.abs(det)<=1e-8:det<=1e-8)continue;
   const x0=Math.max(0,Math.ceil(x+Math.min(0,a,c))),x1=Math.min(W-1,Math.floor(x+Math.max(0,a,c)));
   const y0=Math.max(0,Math.ceil(y+Math.min(0,b,d))),y1=Math.min(H-1,Math.floor(y+Math.max(0,b,d)));
   const i=1/det,z0=o[p+2],za=o[q+2]-z0,zb=o[r+2]-z0,l=L[p],la=L[q]-l,lb=L[r]-l;
   for(let v=y0;v<=y1;v++){
    let k=v*W+x0,aa=((x0-x)*d-(v-y)*c)*i,bb=((v-y)*a-(x0-x)*b)*i;
    for(let u=x0;u<=x1;u++,k++,aa+=d*i,bb-=b*i){
     if(aa<-.0001||bb<-.0001||aa+bb>1.0001)continue;
     const depth=z0+aa*za+bb*zb;
     if(depth>z[k]){z[k]=depth;lum[k]=l+aa*la+bb*lb;}
    }
   }
  }
  return {z,lum};
 }
 function render(){
  raf=0;
  if(!live||!base||!size[0]||!size[1])return;
  const ratio=drag ? .78 : Math.max(1.45,Math.min(2,window.devicePixelRatio||1));
  const W=Math.min(1380,Math.round(size[0]*ratio)),H=Math.round(W*size[1]/size[0]);
  const vertical=Math.abs(Math.sin(pitch));
  const extentZ=bounds[2]*(brain?1.08:1.04);
  const maxSpan=Math.max(bounds[0],bounds[1]);
  const extentY=brain?Math.hypot(extentZ*Math.cos(pitch),maxSpan*vertical):Math.max(extentZ,vertical*maxSpan*.73+Math.cos(pitch)*extentZ);
  const S=(brain ? .91 : .89)*Math.min(W/maxSpan,H/extentY);
  if(canvas.width!==W||canvas.height!==H){
   for(const c of [canvas,scratch,illum]){c.width=W;c.height=H;}
  }
  const {z,lum}=raster(base,W,H,S),marked=selected?raster(selected,W,H,S):null;
  const out=ctx.createImageData(W,H),rgba=out.data,hot=ictx.createImageData(W,H),gold=hot.data;
  const u=Math.max(1,Math.round(W*.0038)),v=Math.max(2,Math.round(W*.011));
  const p=u*W,q=v*W,r=2*q,steps=[-u,u,-p,p,-q-v,q+v,-q+v,q-v,-r,r,-2*v,2*v];
  const region=marked?.z,lit=marked?.lum,maxD=S*Math.max(...bounds);
  for(let k=0,j=0;k<W*H;k++,j+=4){
   let depth=z[k],hotDepth=region?region[k]:-1e6;
   if(depth>-1e5) {
    let ao=0,e=0;
    for(let f=0;f<12;f++){
     const w=z[k+steps[f]]-depth,r=f<4?u:f<8?v:2*v;
     if(w>r*.30)ao+=Math.min(1,w/r-.30);
     if(w< -2*r)e+=f<4?.19:.02;
    }
    let a=clamp(lum[k]*(1-.082*ao)+e*.75,0,1.25),g=clamp(.68+depth/maxD*.72,.40,1);
    if(marked)g*=.85;
    let b=a*g;
    rgba[j]=3+126*b*b*b+32*b;rgba[j+1]=38+186*b+24*b*b;rgba[j+2]=69+198*b;rgba[j+3]=Math.min(253,151+124*a+32*g);
   }
   if(hotDepth>-1e5){
    let f=lit[k],edge=0;
    if(region[k-u]<hotDepth-u*3||region[k+u]<hotDepth-u*3||region[k-p]<hotDepth-u*3||region[k+p]<hotDepth-u*3)edge=1;
    let occlusion=0;
    if(!drag)for(let m=0;m<8;m++){
     const d=region[k+steps[m]]-hotDepth,ref=m<4?u:v;
     if(d>ref*.3) occlusion+=Math.min(1,d/ref-.3);
    }
    const a=clamp(f*(1-occlusion*.09)+edge*.30,0,1.18), t=(depth>hotDepth+2?0.78:0.95)*(broad?.86:1);
    gold[j]=168+138*a;gold[j+1]=42+168*a;gold[j+2]=3+81*a*a;gold[j+3]=255*t;
   }
  }
  sctx.putImageData(out,0,0);ctx.clearRect(0,0,W,H);
  if(!drag){ctx.save();ctx.globalAlpha=.40;ctx.filter='blur('+Math.max(2,W*.026)+'px)';ctx.drawImage(scratch,0,0);ctx.restore();}
  ctx.drawImage(scratch,0,0);
  if(marked) {
   ictx.putImageData(hot,0,0);
   ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=drag ? 0 : broad ? .36 : .74;if(!drag)ctx.filter='blur('+Math.max(2,W*.025)+'px)';
   ctx.drawImage(illum,0,0);ctx.restore();ctx.drawImage(illum,0,0);
  }
  if(selection){
   const points=[];
   const ca=Math.cos(yaw),sa=Math.sin(yaw),cb=Math.cos(pitch),sb=Math.sin(pitch);
   for(let i=0;i<8;i++){
    const [x,y,h]=[0,1,2].map(k=>{const bit=(i>>k)&1;return (selection[bit][k]+bit-.5)*spacing[k]-camcenter[k]});
    points.push([W/2+(ca*x+sa*y)*S,H/2-(cb*h-sb*(-sa*x+ca*y))*S]);
   }
   ctx.save();ctx.beginPath();
   for(let i=0;i<8;i++)for(const k of [1,2,4])if(!(i&k)){ctx.moveTo(...points[i]);ctx.lineTo(...points[i+k])}
   ctx.lineWidth=3;ctx.strokeStyle='#382831aa';ctx.stroke();
   ctx.lineWidth=1.6;ctx.strokeStyle='#ffce82';ctx.stroke();ctx.restore();
  }
 }
 const invalidate=()=>{if(!raf&&live)raf=requestAnimationFrame(render);};
 function setLabels(ids){
  if(!live)return;
  const list=Array.from(ids||[],Number).filter(id=>id>0&&id<256);
  const key=list.join(',');
  if(key===lastIds)return;
  lastIds=key;
  broad=brain&&list.some(id=>id<=3);
  selected=list.length?extract(list):null;invalidate();
 }
 const resize=()=>{const box=canvas.getBoundingClientRect();if(box.width===size[0]&&box.height===size[1])return;size=[box.width,box.height];invalidate();};
 const ro=new ResizeObserver(resize);ro.observe(canvas);
 const down=e=>{if(!live||drag||e.button!==0)return;drag=[e.pointerId,e.clientX,e.clientY,yaw,pitch];canvas.setPointerCapture(e.pointerId);canvas.style.cursor='grabbing';};
 const move=e=>{if(!drag||e.pointerId!==drag[0])return;yaw=drag[3]+(e.clientX-drag[1])*.009;pitch=clamp(drag[4]+(e.clientY-drag[2])*.009,-1.52,1.52);invalidate();};
 const up=e=>{if(!drag||e.pointerId!==drag[0])return;drag=null;canvas.style.cursor='grab';invalidate();};
 const reset=()=>{yaw=angle;pitch=elevation;invalidate();};
 const listeners={pointerdown:down,pointermove:move,pointerup:up,pointercancel:up,lostpointercapture:up,dblclick:reset};
 const cursor=canvas.style.cursor,touch=canvas.style.touchAction;
 canvas.style.touchAction='none';canvas.style.cursor='grab';
 for(const type in listeners)canvas.addEventListener(type,listeners[type]);
 function destroy(){
  live=false;cancelAnimationFrame(raf);ro.disconnect();
  for(const type in listeners)canvas.removeEventListener(type,listeners[type]);
  canvas.style.cursor=cursor;canvas.style.touchAction=touch;
  selected=base=null;scratch.width=illum.width=0;ctx.clearRect(0,0,canvas.width,canvas.height);
 }
 setLabels(labels);resize();
 return {setLabels,reset,destroy,setBox(v){selection=v;invalidate()}};
};
})();
