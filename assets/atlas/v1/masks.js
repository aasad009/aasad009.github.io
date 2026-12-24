/* Component masks, frame association and square-cell calibration. */
(function(scope){
'use strict';
const med=a=>a.sort((x,y)=>x-y)[a.length>>1];
function stats(mask,w,h){
 let l=w,t=h,r=-1,b=-1,area=0,edges=0;
 for(let k=0;k<mask.length;k++)if(mask[k]){
  const x=k%w,y=Math.floor(k/w);
  l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y);area++;
  if(!x||!y||x===w-1||y===h-1)edges++;
 }
 if(!area)return null;
 return {mask,w,h,bbox:[l,t,r-l+1,b-t+1],area,edge:!!edges};
}
function components(src,w,h,limit=.001){
 const mask=Uint8Array.from(src),q=new Int32Array(mask.length),out=[];
 for(let i=0;i<mask.length;i++)if(mask[i]){
  let n=1;q[0]=i;mask[i]=0;
  for(let j=0;j<n;j++){
   const k=q[j],x=k%w;
   for(let z of [x?k-1:-1,x<w-1?k+1:-1,k-w,k+w])if(mask[z]){mask[z]=0;q[n++]=z}
  }
  if(n>=mask.length*limit){out.push(q.slice(0,n));out.sort((a,b)=>b.length-a.length);if(out.length>12)out.pop()}
 }
 return out.map(ids=>{const m=new Uint8Array(mask.length);for(let k of ids)m[k]=1;return stats(m,w,h)});
}
function detect(rgba,w,h,factor=1){
 const border=[[],[],[]],pad=Math.max(1,Math.round(Math.min(w,h)*.035));
 function edge(k){const x=k%w,y=Math.floor(k/w);return x<pad||x>=w-pad||y<pad||y>=h-pad}
 for(let k=0;k<w*h;k++)if(edge(k))for(let c=0;c<3;c++)border[c].push(rgba[4*k+c]);
 const bg=border.map(med),d=new Float32Array(w*h),noise=[];
 for(let k=0;k<w*h;k++){
  d[k]=Math.hypot(...bg.map((u,c)=>u-rgba[k*4+c]));if(edge(k))noise.push(d[k])
 }
 let hist=Array(443).fill(0),sum=0;for(let u of d){hist[Math.floor(u)]++;sum+=Math.floor(u)}
 let threshold=0,best=0,N=0,S=0;
 for(let t=0;t<443;t++){
  N+=hist[t];S+=hist[t]*t;if(!N||N===w*h)continue;
  const score=N*(w*h-N)*(S/N-(sum-S)/(w*h-N))**2;
  if(score>best){threshold=t;best=score}
 }
 const cut=Math.max(17,threshold+1,med(noise)*2.4)*factor;
 const m=Uint8Array.from(d,u=>+(u>=cut));
 const seeds=components(m,w,h,.004).filter(v=>v.area<w*h*.92);
 for(let a of seeds){
  const [x,y,bw,bh]=a.bbox;
  a.centroid=[(x+bw/2)/w,(y+bh/2)/h];
  a.color=[0,1,2].map(c=>a.mask.reduce((s,v,i)=>s+v*rgba[4*i+c],0)/a.area);
  a.rank=a.area*(a.edge?.22:1)*(1.3-Math.hypot(a.centroid[0]-.5,a.centroid[1]-.5));
  a.source='contrast';a.noisy=med(noise)>45;
 }
 return seeds.sort((a,b)=>b.rank-a.rank)
}
function associate(last,candidates){
 if(!last||!candidates.length)return null;
 const dist=v=>Math.abs(Math.log(v.area/last.area))+.85*Math.hypot(...v.centroid.map((x,i)=>x-last.centroid[i]))+Math.hypot(...v.color.map((x,i)=>x-last.color[i]))/145;
 const options=candidates.filter(v=>!v.edge).map(v=>[dist(v),v]).sort((a,b)=>a[0]-b[0]);
 if(!options.length||options[0][0]>.75||(options.length>1&&options[1][0]-options[0][0]<.2))return null;
 return options[0][1]
}
function mesh(a,res,width){
 if(!a||!Number.isFinite(width)||width<=0)throw Error('Check the outline and width in mm.');
 const [l,t,b,h]=a.bbox,step=Math.max(b,h)/res,nx=Math.round(b/step),ny=Math.round(h/step);
 if(Math.min(nx,ny)<3)throw Error('The object is too narrow. Use a closer view or a finer grid.');
 const mask=[];
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
  let hits=0;
  for(let di of [.17,.5,.83])for(let dj of [.17,.5,.83]){
   hits+=a.mask[(t+Math.floor((j+dj)*h/ny))*a.w+l+Math.floor((i+di)*b/nx)];
  }
  mask.push(+(hits>=5))
 }
 if(components(mask,nx,ny,0).length!==1)throw Error('Disconnected outline. Select one object, redraw or change the grid.');
 return {nx,ny,mask,dx_mm:width/nx};
}
function bounds(a){const [l,t,b,h]=a.bbox;return [l/a.w,t/a.h,b/a.w,h/a.h]}
function map(a,pt,inverse=false){const [x,y,w,h]=bounds(a);return inverse?[(pt[0]-x)/w,(pt[1]-y)/h]:[x+w*pt[0],y+h*pt[1]]}
function validate(pts){
 if(!Array.isArray(pts)||pts.length<3||pts.length>128||!pts.every(p=>Array.isArray(p)&&p.length===2&&p.every(v=>Number.isFinite(v)&&v>=0&&v<=1)))throw Error('Invalid normalized polygon');
 const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 for(let i=0;i<pts.length;i++)for(let j=i+2;j<pts.length;j++){
  const a=pts[i],b=pts[(i+1)%pts.length],c=pts[j],d=pts[(j+1)%pts.length];
  if(cross(a,b,c)*cross(a,b,d)<0&&cross(c,d,a)*cross(c,d,b)<0)throw Error('Outline crosses itself.');
 }
 return pts
}
scope.AtlasMasks={stats,components,detect,associate,mesh,bounds,map,validate}
})(globalThis);
