/* BodyParts3D binary STL viewer. Loads only on explicit showStructure calls.
   Anatomy © The Database Center for Life Science, CC BY-SA 2.1 Japan.
   https://creativecommons.org/licenses/by-sa/2.1/jp/
   Conversion by Kevin Mattheus Moerman. https://doi.org/10.1093/nar/gkn613
   Archive https://doi.org/10.18908/lsdba.nbdc00837-000 */
(function(){
'use strict';
const started=new WeakMap(), limit=105000000;
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
const fa=n=>new Float32Array(n);
function locationOf(value) {
 const u=new URL(value);
 if(u.origin==='https://github.com' && u.pathname.includes('/BodyParts3D/blob/')){
  u.hostname='raw.githubusercontent.com';
  u.pathname=u.pathname.replace('/BodyParts3D/blob/','/BodyParts3D/');
 }
 const path=u.pathname.replace('/refs/heads/','/');
 if(u.origin!=='https://raw.githubusercontent.com'||u.username||u.password||
    !/^\/Kevin-Mattheus-Moerman\/BodyParts3D\/(main|[a-f0-9]{40})\/assets\/BodyParts3D_data\/stl\/[a-z0-9_.-]+\.stl$/i.test(path))throw Error('Invalid structure URL');
 return {url:u.origin+path,source:'https://github.com'+path.replace('/BodyParts3D/','/BodyParts3D/blob/')};
}
function decode(buffer){
 const data=new DataView(buffer);
 const n=data.getUint32(80,true);
 if(!n||n*50+84!==buffer.byteLength||buffer.byteLength>limit)throw Error('Incomplete STL');
 // Weld exactly matching vertices. Preserve all original triangle coordinates.
 let cap=1;while(cap<2*n+8)cap*=2;
 const faces=new Uint32Array(n*3),keys=new Uint32Array(cap);
 let p=fa(3*(Math.ceil(n*.75)+256)),count=0;
 const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
 for(let i=0,ptr=96;i<n;i++,ptr+=14){
  for(let j=0;j<3;j++,ptr+=12){
   const x=data.getFloat32(ptr,true),y=data.getFloat32(ptr+4,true),z=data.getFloat32(ptr+8,true);
   if(!Number.isFinite(x+y+z))throw Error('Non-finite coordinate');
   let h=Math.imul(data.getInt32(ptr,true),73856093)^Math.imul(data.getInt32(ptr+4,true),19349663)^Math.imul(data.getInt32(ptr+8,true),83492791);
   h=(h^(h>>>16))&(cap-1);
   while(keys[h]){
    const k=keys[h]-1;
    if(p[k]===x&&p[k+1]===y&&p[k+2]===z)break;
    h=(h+1)&(cap-1);
   }
   if(!keys[h]){
    if(count>=cap*.85)throw Error('Unsupported disconnected surface');
    const k=3*count++;
    if(k>=p.length){const q=fa(p.length*2);q.set(p);p=q;}
    p[k]=x;p[k+1]=y;p[k+2]=z;keys[h]=k+1;
    for(let a=0;a<3;a++){lo[a]=Math.min(lo[a],p[k+a]);hi[a]=Math.max(hi[a],p[k+a]);}
   }
   faces[i*3+j]=keys[h]-1;
  }
 }
 p=p.subarray(0,3*count);
 const center=lo.map((a,k)=>(a+hi[k])/2),span=Math.max(...lo.map((a,k)=>hi[k]-a));
 if(span<=0)throw Error('Empty geometry');
 for(let j=0;j<p.length;j+=3){p[j]-=center[0];p[j+1]-=center[1];p[j+2]-=center[2];}
 const norm=fa(p.length);
 for(let j=0;j<faces.length;j+=3){
  const a=faces[j],b=faces[j+1],c=faces[j+2];
  const ux=p[b]-p[a],uy=p[b+1]-p[a+1],uz=p[b+2]-p[a+2];
  const vx=p[c]-p[a],vy=p[c+1]-p[a+1],vz=p[c+2]-p[a+2];
  const x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;
  for(let m=j;m<j+3;m++){const i=faces[m];norm[i]+=x;norm[i+1]+=y;norm[i+2]+=z;}
 }
 for(let j=0;j<p.length;j+=3){
  const inv=1/(Math.hypot(norm[j],norm[j+1],norm[j+2])||1);
  norm[j]*=inv;norm[j+1]*=inv;norm[j+2]*=inv;
 }
 return {p,faces,norm,span,q:fa(p.length),shade:fa(count)};
}
function draw(canvas,ctx,mesh,yaw,pitch,zoom,drag){
 const {p,norm,faces,q,shade,span}=mesh,box=canvas.getBoundingClientRect();
 if(!box.width||!box.height)return;
 const r=Math.min(1400/Math.max(box.width,box.height),drag?.85:Math.max(1.5,Math.min(2,devicePixelRatio||1)));
 const W=Math.max(1,Math.round(box.width*r)),H=Math.max(1,Math.round(box.height*r));
 if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H;}
 const cs=Math.cos(yaw),sn=Math.sin(yaw),ca=Math.cos(pitch),sa=Math.sin(pitch);
 let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
 for(let j=0;j<p.length;j+=3){
  let x=p[j],y=-p[j+1],z=p[j+2],f=-sn*x+cs*y;
  const X=q[j]=cs*x+sn*y,Y=q[j+1]=sa*f-ca*z;
  q[j+2]=ca*f+sa*z;
  x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y);
  x=norm[j];y=-norm[j+1];z=norm[j+2];f=-sn*x+cs*y;
  const u=cs*x+sn*y,v=ca*z-sa*f,w=ca*f+sa*z;
  const rim=1-Math.abs(w),diff=Math.max(0,-.49*u+.68*v+.54*w);
  const spec=Math.max(0,-.31*u+.44*v+.842*w);
  shade[j/3]=.14+.64*diff+.27*Math.pow(spec,17)+.56*rim*rim+.22*Math.max(0,.82*u+.5*v);
 }
 const scale=.87*zoom*Math.min(W/Math.max(x1-x0,.36*span),H/Math.max(y1-y0,.36*span));
 const tx=(W-(x1+x0)*scale)*.5,ty=(H-(y1+y0)*scale)*.5;
 for(let j=0;j<p.length;j+=3){q[j]=q[j]*scale+tx;q[j+1]=q[j+1]*scale+ty;q[j+2]*=scale;}
 const depth=fa(W*H),lum=fa(W*H);depth.fill(-1e8);
 for(let j=0;j<faces.length;j+=3){
  const i=faces[j],b=faces[j+1],c=faces[j+2],x=q[i],y=q[i+1];
  const ax=q[b]-x,ay=q[b+1]-y,bx=q[c]-x,by=q[c+1]-y;
  const det=ax*by-ay*bx;if(Math.abs(det)<1e-9)continue;
  const left=Math.max(0,Math.ceil(x+Math.min(0,ax,bx))),right=Math.min(W-1,Math.floor(x+Math.max(0,ax,bx)));
  const top=Math.max(0,Math.ceil(y+Math.min(0,ay,by))),bottom=Math.min(H-1,Math.floor(y+Math.max(0,ay,by)));
  const z=q[i+2],dz=q[b+2]-z,ez=q[c+2]-z,l=shade[i/3],dl=shade[b/3]-l,el=shade[c/3]-l;
  for(let v=top;v<=bottom;v++){
   let a=((left-x)*by-(v-y)*bx)/det,h=((v-y)*ax-(left-x)*ay)/det;
   for(let u=left,k=v*W+left;u<=right;u++,k++,a+=by/det,h-=ay/det){
    if(a<-.0001||h<-.0001||a+h>1.0001)continue;
    const d=z+a*dz+h*ez;
    if(d>depth[k]){depth[k]=d;lum[k]=l+a*dl+h*el;}
   }
  }
 }
 const out=ctx.createImageData(W,H),rgb=out.data,step=Math.max(1,Math.round(W*.004)),v=step*W;
 const offsets=[-step,step,v,-v,3*(v+step),3*(step-v),3*(v-step),-3*(v+step)];
 for(let k=0,j=0;k<W*H;k++,j+=4){
  const z=depth[k];if(z< -1e7)continue;
  let ao=0,edge=0;
  for(let i=0;i<8;i++){
   const a=depth[k+offsets[i]]-z,s=i<4?step:step*3;
   if(a>s*.4)ao+=Math.min(1,a/s-.4);
   if(a< -3*s)edge+=i<4?.17:.03;
  }
  const a=clamp(lum[k]*(1-ao*.10)+edge,0,1.25),b=a*clamp(.86+.7*z/(scale*span),.55,1);
  rgb[j]=4+132*b*b*b+30*b;rgb[j+1]=46+191*b+25*b*b;rgb[j+2]=79+186*b;rgb[j+3]=255;
 }
 ctx.putImageData(out,0,0);
}
window.showStructure=function(canvas,url){
 started.get(canvas)?.destroy();
 const ctx=canvas.getContext('2d'),abort=new AbortController(),fa=document.documentElement.lang.startsWith('fa');
 const saved=[canvas.style.touchAction,canvas.style.cursor,canvas.style.display,canvas.getAttribute('tabindex')];
 let mesh=null,yaw=.51,pitch=.17,mag=1,drag=null,frame=0,done=false,warning,timer;
 function render(){
  frame=0;if(done||!mesh)return;
  draw(canvas,ctx,mesh,yaw,pitch,mag,drag);
 }
 function update(){if(!frame&&!done)frame=requestAnimationFrame(render);}
 function reset(){yaw=.51;pitch=.17;mag=1;update();}
 function zoom(factor){if(Number.isFinite(factor)&&factor>0){mag=clamp(mag*factor,.33,5);update();}}
 function up(){drag=null;canvas.style.cursor='grab';update();}
 const events={
  pointerdown(e){if(drag||e.button!==0)return;drag=[e.pointerId,e.clientX,e.clientY,yaw,pitch];canvas.setPointerCapture(e.pointerId);canvas.style.cursor='grabbing';},
  pointermove(e){if(drag&&drag[0]===e.pointerId){yaw=drag[3]+(e.clientX-drag[1])*.012;pitch=clamp(drag[4]+(e.clientY-drag[2])*.012,-1.57,1.57);update();}},
  pointerup:up,pointercancel:up,lostpointercapture:up,dblclick:reset,
  keydown(e){switch(e.key){
   case 'ArrowLeft':yaw-=.15;break;case 'ArrowRight':yaw+=.15;break;
   case 'ArrowUp':pitch=Math.max(-1.57,pitch-.15);break;case 'ArrowDown':pitch=Math.min(1.57,pitch+.15);break;
   case '+':case '=':zoom(1.18);break;case '-':zoom(.85);break;case 'Home':reset();break;default:return;
  }e.preventDefault();update();}
 };
 const observer=new ResizeObserver(update);
 function destroy(){
  if(done)return;done=true;started.delete(canvas);abort.abort();clearTimeout(timer);
  observer.disconnect();cancelAnimationFrame(frame);warning?.remove();mesh=null;
  for(const name in events)canvas.removeEventListener(name,events[name]);
  [canvas.style.touchAction,canvas.style.cursor,canvas.style.display]=saved;
  if(saved[3]===null)canvas.removeAttribute('tabindex');else canvas.setAttribute('tabindex',saved[3]);
  canvas.removeAttribute('aria-busy');ctx.clearRect(0,0,canvas.width,canvas.height);
 }
 async function load(){
  let resource;
  try{
   resource=locationOf(url);
   canvas.setAttribute('aria-busy','true');
   ctx.clearRect(0,0,canvas.width,canvas.height);
   timer=setTimeout(()=>abort.abort(),45000);
   const reply=await fetch(resource.url,{signal:abort.signal,credentials:'omit',referrerPolicy:'no-referrer',cache:'default'});
   if(!reply.ok||Number(reply.headers.get('content-length'))>limit)throw Error('Unavailable mesh');
   const buffer=await reply.arrayBuffer();
   if(done)return false;
   mesh=decode(buffer);
   canvas.style.touchAction='none';canvas.style.cursor='grab';
   if(saved[3]===null)canvas.tabIndex=0;
   for(const name in events)canvas.addEventListener(name,events[name]);
   observer.observe(canvas);render();return true;
  }catch(error){
   if(done)return false;
   warning=document.createElement('a');warning.className='atlas-structure-fallback';
   warning.href=resource?.source||'https://github.com/Kevin-Mattheus-Moerman/BodyParts3D';
   warning.target='_blank';warning.rel='noopener noreferrer';
   warning.textContent=fa?'نمای سه‌بعدی بارگیری نشد. مشاهدهٔ منبع در گیت‌هاب ↗':'3D preview unavailable. Open the source on GitHub ↗';
   warning.style.cssText='display:block;padding:1rem;color:inherit;text-decoration:underline;text-align:center';
   canvas.style.display='none';canvas.after(warning);return false;
  }finally{clearTimeout(timer);if(!done)canvas.removeAttribute('aria-busy');}
 }
 const api={destroy,reset,zoom};started.set(canvas,api);api.ready=load();return api;
};
})();
