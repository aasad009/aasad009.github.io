/* CC0-1.0. Paired grayscale bending transformer. See beam.txt for domain limits. */
(function(scope){
'use strict';
function pool(pix,w,h){
 if(!pix||pix.length!==w*h*4||w<64||h<24||Math.abs(w/h-8/3)>.05)throw Error('Beam model requires an 8:3 video. See the example framing.');
 const gray=new Float64Array(1536),sx=64/w,sy=24/h;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const k=(y*w+x)*4,v=pix[k]*.299+pix[k+1]*.587+pix[k+2]*.114;
  const u=x*sx,r=y*sy;
  for(let j=Math.floor(r);j<Math.min(24,r+sy);j++)for(let i=Math.floor(u);i<Math.min(64,u+sx);i++){
   gray[j*64+i]+=v*(Math.min(i+1,u+sx)-Math.max(i,u))*(Math.min(j+1,r+sy)-Math.max(j,r))
  }
 }
 return gray.map(x=>Math.round(x))
}
function predict(a,b){
 const W=scope.AtlasBeamWeights;
 if(!W)throw Error('Beam weights unavailable');
 const linear=(x,key)=>W[key+'.weight'].map((row,i)=>{
   let s=W[key+'.bias']?.[i]||0;for(let j=0;j<x.length;j++)s+=x[j]*row[j];return s
 });
 const add=(x,y)=>x.map((u,j)=>u+y[j]);
 const tokens=Array.from({length:16},(_,i)=>Array.from({length:96},(_,k)=>(k>>2)*64+4*i+(k%4)));
 function block(z){
  const stem=tokens.map((indices,i)=>add(linear(indices.map(j=>a[j]/200-.1).concat(indices.map(j=>(z[j]-a[j])/200)),'stem'),W.pe[i]));
  const qkv=stem.map(x=>linear(x,'qkv'));
  const feat=qkv.map((q,i)=>{
   const context=[];
   for(let d=0;d<24;d+=8){
    const s=qkv.map(k=>{let t=0;for(let j=d;j<d+8;j++)t+=q[j]*k[j+24];return t/Math.sqrt(8)});
    const max=Math.max(...s),v=s.map(z=>Math.exp(z-max)),total=v.reduce((u,z)=>u+z,0);
    for(let j=d;j<d+8;j++)context.push(v.reduce((u,z,n)=>u+z*qkv[n][48+j],0)/total)
   }
   const x=add(stem[i],linear(context,'proj'));
   return add(x,linear(linear(x,'mlp.0').map(Math.tanh),'mlp.2'))
  });
  return linear(feat.flat(),'out')
 }
 const x=block(b),z=block(a);
 return [(.012*(x[0]-z[0])),(.005*(x[1]-z[1]))]
}
const profile=([root,tip],t)=>root*(1-t)+tip*t;
function shape([root,tip],t){
 const k=51.2**2/2,D=(root-tip)*k/3,M=tip*k/2;
 return D/2*t*t*(3-t)+M*t*t
}
// These guards only flag obvious mismatches. They cannot validate the physics.
function fit(gray,edges){
 let difference=0,signal=0;
 for(let i=0;i<64;i++){
  const t=(i+.5-6.4)/51.2,mid=12+shape(edges,t);
  const side=Math.max(0,Math.min(1,Math.min(i+1-6.4,57.6-i)));
  for(let j=0;j<24;j++){
   const cover=side*Math.max(0,Math.min(1,2.5-Math.abs(j+.5-mid)));
   const p=gray[j*64+i]/200;
   difference+=Math.abs(Math.max(0,Math.min(1,(p-.14)*1.16))-cover);signal+=cover
  }
 }
 return difference/signal
}
function infer(a,b,w,h,settings){
 const x=pool(a,w,h),y=pool(b,w,h);
 if(fit(x,[0,0])>.22)throw Error('Use a bright horizontal beam at mid-height between 10% and 90% of the frame width, on black. Match the example.');
 const edges=predict(x,y),error=fit(y,edges);
 const width=.8*w/64,height=h/48;
 const data={top_edge_strain:edges,image_mismatch:error,points:[],step:width,stepY:height,total:512,valid:0};
 if(error>.27||Math.abs(shape(edges,1))>7.8||Math.abs(edges[0])>.021||Math.abs(edges[1])>.006) return {...data,reason:'Image or bending outside model range.'};
 const E=settings.E_MPa,R=settings.E_range_MPa;
 if(!(E>0&&R?.[0]>0&&R[0]<=E&&R[1]>=E&&[E,...R].every(Number.isFinite)))throw Error('Check the modulus range');
 for(let i=0;i<64;i++){
  const t=(i+.5)/64,v=shape(edges,t)*h/24;
  for(let j=0;j<8;j++){
   const eta=1-(j+.5)/4,exx=eta*profile(edges,t),pair=R.map(e=>e*exx);
   data.points.push({x:w*(.1+.8*t),y:h*(.5-eta/12),u:0,v,quality:null,exx,axial_MPa:E*exx,principal_MPa:E*exx,low_MPa:Math.min(...pair),high_MPa:Math.max(...pair)})
  }
 }
 data.valid=data.points.length;
 return data
}
scope.AtlasBeam={pool,predict,infer,shape,profile,fit}
})(globalThis);
