/* Local scene fallback for downsampled frames. Color regions are candidate
   profiles only. A connected color patch need not be a physical object. */
(function(scope){
'use strict';

function size(data,w,h,channels){
 if(!Number.isInteger(w)||!Number.isInteger(h)||w<=0||h<=0||data?.length!==w*h*channels)
  throw new RangeError('Check image dimensions and channel count.');
 return w*h
}
function binary(ids,n){
 const mask=new Uint8Array(n);
 for(const k of ids)mask[k]=1;
 return mask
}
function components(mask,w,h,minCells=16){
 const n=size(mask,w,h,1),seen=new Uint8Array(n),queue=new Int32Array(n),out=[];
 if(!Number.isFinite(minCells)||minCells<0)throw new RangeError('Check minimum region size.');
 function enqueue(k){
  if(mask[k]&&!seen[k]){seen[k]=1;queue[end++]=k}
 }
 let end=0;
 for(let k=0;k<n;k++)if(mask[k]&&!seen[k]){
  end=0;enqueue(k);
  for(let i=0;i<end;i++){
   const j=queue[i],x=j%w;
   if(x)enqueue(j-1);
   if(x+1<w)enqueue(j+1);
   if(j>=w)enqueue(j-w);
   if(j+w<n)enqueue(j+w)
  }
  if(end>=minCells)out.push(queue.slice(0,end))
 }
 return out.sort((a,b)=>b.length-a.length).map(ids=>binary(ids,n))
}

function detect(bytes,w,h){
 const n=size(bytes,w,h,4);
 if(Math.min(w,h)<3||n<16)return [];
 const opaque=k=>bytes[4*k+3]>=96;
 const rgb=new Float32Array(3*n);
 // Bilateral smoothing attenuates pixel noise without averaging across contours.
 for(let k=0;k<n;k++)if(opaque(k)){
  const x=k%w,y=Math.floor(k/w);
  let weight=0;
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
   const j=k+dy*w+dx;
   if(x+dx<0||x+dx>=w||y+dy<0||y+dy>=h||!opaque(j))continue;
   let d=0;
   for(let c=0;c<3;c++)d+=(bytes[4*k+c]-bytes[4*j+c])**2;
   const a=(dx?1:2)*(dy?1:2)/(1+(d/(3*32*32))**2);
   for(let c=0;c<3;c++)rgb[3*k+c]+=bytes[4*j+c]*a;
   weight+=a
  }
  for(let c=0;c<3;c++)rgb[3*k+c]/=weight
 }
 function distance(i,j){
  i*=3;j*=3;
  return Math.sqrt(((rgb[i]-rgb[j])**2+(rgb[i+1]-rgb[j+1])**2+(rgb[i+2]-rgb[j+2])**2)/3)
 }
 // Adaptive graph segmentation. Only shared edges can join regions.
 const edges=[],parent=new Int32Array(n),count=new Int32Array(n),cut=new Float32Array(n);
 for(let k=0;k<n;k++)if(opaque(k)){
  parent[k]=k;count[k]=1;cut[k]=90;
  if(k%w&&opaque(k-1))edges.push([k,k-1,distance(k,k-1)]);
  if(k>=w&&opaque(k-w))edges.push([k,k-w,distance(k,k-w)])
 }
 function root(i){
  while(i!==parent[i]){parent[i]=parent[parent[i]];i=parent[i]}
  return i
 }
 edges.sort((a,b)=>a[2]-b[2]);
 for(const clean of [false,true])for(const [i,j,d] of edges){
  if(d>55)break;
  let a=root(i),b=root(j);
  if(a===b)continue;
  if(count[a]<count[b])[a,b]=[b,a];
  if(clean?count[b]>=12:d>Math.min(cut[a],cut[b]))continue;
  parent[b]=a;count[a]+=count[b];
  cut[a]=Math.max(9,d+90/count[a]**.86)
 }
 // Pixels matching a dominant frame border may also occur in holes.
 const borderPixels=[];
 for(let k=0;k<n;k++)if(opaque(k)&&(k<w||k>=n-w||k%w===0||k%w===w-1))borderPixels.push(k);
 const background=[0,1,2].map(c=>borderPixels.map(k=>rgb[k*3+c]).sort((a,b)=>a-b)[borderPixels.length>>1]);
 const matches=k=>[0,1,2].every(c=>Math.abs(rgb[3*k+c]-background[c])<14);
 const uniformBorder=borderPixels.filter(matches).length>1.25*(w+h);
 const groups=new Map(),minCells=Math.max(16,Math.ceil(n*.0035));
 for(let k=0;k<n;k++)if(opaque(k)){
  const id=root(k);
  if(count[id]<minCells||count[id]>.77*n)continue;
  if(!groups.has(id))groups.set(id,[]);
  groups.get(id).push(k)
 }
 const noisy=edges.length&&edges[edges.length>>1][2]>50;
 const ranked=[];
 for(const [id,ids] of groups){
  if(uniformBorder&&ids.filter(matches).length>.8*ids.length)continue;
  let l=w,r=-1,t=h,b=-1,border=0,rim=0,inner=0,inside=0,contrast=0,blue=0,pale=0;
  for(const k of ids){
   const x=k%w,y=Math.floor(k/w);
   l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
   const R=rgb[3*k],G=rgb[3*k+1],B=rgb[3*k+2];
   blue+=B>120&&B>R+25&&B>G+6&&G>R+8?1:0;
   pale+=Math.min(R,G,B)>182&&Math.max(R,G,B)-Math.min(R,G,B)<38?1:0;
   for(const j of [x?k-1:-1,x+1<w?k+1:-1,k-w,k+w]){
    if(j<0||j>=n){border++;continue}
    if(!opaque(j)){rim++;contrast+=128;continue}
    if(root(j)===id){inner++;inside+=distance(k,j)}
    else{rim++;contrast+=distance(k,j)}
   }
  }
  const area=ids.length,bw=r-l+1,bh=b-t+1,perimeter=rim+border;
  if(Math.min(bw,bh)<3||!rim||border>.48*perimeter)continue;
  if((l===0)+(r===w-1)+(t===0)+(b===h-1)>=3)continue;
  if(bw>.86*w&&(b===h-1||t===0))continue;
  if(t<.13*h&&bw>.27*w&&(blue>.55*area||t===0&&pale>.72*area))continue;
  // Require boundary evidence beyond local texture. Penalize winding, narrow
  // fragments, diffuse background fields and extensive contact with the crop.
  const edge=contrast/rim,texture=inside/Math.max(1,inner),shape=perimeter**2/area;
  if((noisy&&(area<32||texture>18))||texture>36||edge<Math.max(14,texture*1.6+6)||shape>310||area<.12*bw*bh)continue;
  const score=area*(1-border/perimeter)*Math.min(1,edge/48)/Math.sqrt(shape);
  ranked.push({ids,score})
 }
 return ranked.sort((a,b)=>b.score-a.score).slice(0,18).map(p=>binary(p.ids,n))
}
scope.AtlasRegions={components,detect};
if(typeof module==='object'&&module.exports)module.exports=scope.AtlasRegions;
})(globalThis);
