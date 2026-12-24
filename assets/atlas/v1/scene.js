/* Extruded grid surfaces in physical mm, with orthographic orbit controls. */
(function(scope){
'use strict';
function geometry(p){
 const {nx,ny,mask,dx_mm:h,thickness_mm:t}=p,pts=[],indices=new Map,faces=[];
 function v(i,j,z){const k=(ny+1)*(nx+1)*z+j*(nx+1)+i;if(!indices.has(k)){indices.set(k,pts.length);pts.push([i*h,(ny-j)*h,z*t])}return indices.get(k)}
 for(let k=0;k<mask.length;k++)if(mask[k]){
  const i=k%nx,j=(k/nx)|0;
  const sides=[j?mask[k-nx]:0,i?mask[k-1]:0,j+1<ny?mask[k+nx]:0,i+1<nx?mask[k+1]:0];
  const rect=z=>[v(i+1,j,z),v(i,j,z),v(i,j+1,z),v(i+1,j+1,z)],a=rect(0),b=rect(1);
  faces.push([k,b,1],[k,[...a].reverse(),-1]);
  for(let u=0;u<4;u++)if(!sides[u]){const q=(u+1)%4;faces.push([k,[a[u],a[q],b[q],b[u]],0])}
 }
 return {pts,faces};
}
function obj(p){
 const {pts,faces}=geometry(p);
 return ['# Human Mechanical Atlas. Units mm. +y upward.','o profile',...pts.map(v=>'v '+v.join(' ')),...faces.map(f=>'f '+f[1].map(i=>i+1).join(' '))].join('\n')+'\n'
}
const colors=[[31,71,130],[20,152,187],[50,210,170],[221,232,112],[253,152,59],[236,64,53]];
function heat(x){
 const m=Math.min(4.9999,Math.max(0,x*5)),k=Math.floor(m);
 return 'rgb('+colors[k].map((a,c)=>Math.round(a+(colors[k+1][c]-a)*(m-k))).join(',')+')'
}
function create(canvas,pick){
 const ctx=canvas.getContext('2d'),W=canvas.width,H=canvas.height,doc=canvas.ownerDocument;
 const reduced=scope.matchMedia?.('(prefers-reduced-motion: reduce)');
 let hideBC=false,assembly=null,ax=.29,ay=-.41,zoom=1,drag,geo,p,r,mode='solid',polys=[];
 let motion=null,introduce=true,lastField=null;
 function background(ctx){
  ctx.strokeStyle='#5590a52b';ctx.lineWidth=1;
  for(let k=0;k<Math.max(W,H);k+=42){ctx.beginPath();ctx.moveTo(k,0);ctx.lineTo(k,H);ctx.moveTo(0,k);ctx.lineTo(W,k);ctx.stroke()}
 }
 function render(target=ctx,layer=mode,grid=true){
  if(!geo)return;
  const ctx=target,mode=layer;
  const h=p.dx_mm,X=p.nx*h,Y=p.ny*h,Z=p.thickness_mm;
  const scale=zoom*Math.min(W/(X+.55*Y+Z),H/(Y+.45*X+Z))*.91;
  const ca=Math.cos(ax),sa=Math.sin(ax),cb=Math.cos(ay),sb=Math.sin(ay);
  function project([x,y,z]){
   x-=X/2;y-=Y/2;z-=Z/2;
   let u=x*cb+z*sb,w=z*cb-x*sb;
   return [W/2+u*scale,H/2-(y*ca-w*sa)*scale,(y*sa+w*ca)*scale]
  }
  const vs=geo.pts.map(project);
  ctx.clearRect(0,0,W,H);
  if(grid)background(ctx);
  polys=[];
  const vals=r?.stress_MPa&&(mode==='span'?r.high_MPa.map((a,i)=>a-r.low_MPa[i]):r.stress_MPa),max=vals&&Math.max(...vals);
  const supports=new Set(r?.support_cells||[]),loads=new Set(r?.load_cells||[]);
  for(const [k,ids,side] of geo.faces){
   const pts=ids.map(i=>vs[i]),[a,b,c]=pts;
   if((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])>0)continue;
   const path=new Path2D;path.moveTo(...a.slice(0,2));for(const q of pts.slice(1))path.lineTo(q[0],q[1]);path.closePath();
   const part=geo.parts?.[k]||0;
   const paint=mode!=='solid'&&vals?heat(vals[k]/(max||1)):supports.has(k)?'#65e2fb':loads.has(k)?'#ffb565':side?['#74c7bb','#b3a4e3','#a0c9ec','#dc9d83'][part]:'#327884';
   if(side&&mode==='solid'){path.moveTo(pts[1][0],pts[1][1]);path.lineTo(pts[3][0],pts[3][1])}
   polys.push({path,k,paint,side,z:pts.reduce((s,q)=>s+q[2],0)})
  }
  polys.sort((a,b)=>a.z-b.z);
  for(const f of polys){
   ctx.fillStyle=f.paint;ctx.fill(f.path);ctx.strokeStyle=mode==='solid'?'#05253172':f.paint;ctx.lineWidth=.9;ctx.stroke(f.path);
   if(!f.side){ctx.fillStyle='#06162743';ctx.fill(f.path)}
  }
  if(assembly){
   let offset=0;
   for(let i=0;i<assembly.length;i++){
    const q=assembly[i],horizontal=p.support==='left',len=(horizontal?q.nx:q.ny)*q.dx_mm;
    const [x,y]=project(horizontal?[offset+len/2,Y/2,q.thickness_mm]:[X/2,offset+len/2,q.thickness_mm]);
    ctx.fillStyle='#071b2ecc';ctx.beginPath();ctx.arc(x,y,16,0,7);ctx.fill();ctx.fillStyle='white';ctx.textAlign='center';ctx.font='bold 18px sans-serif';ctx.fillText(i+1,x,y+6);offset+=len
   }
  }
  if(!hideBC)for(const key of ['support','load']){
   const pos=p[key+'_xy']||({left:[0,.5],right:[1,.5],top:[.5,0],bottom:[.5,1]})[p[key]];
   let k=null,best=Infinity;
   for(let i=0;i<p.mask.length;i++)if(p.mask[i]){
    const d=Math.hypot(i%p.nx+.5-p.nx*pos[0],Math.floor(i/p.nx)+.5-p.ny*pos[1]);if(d<best){best=d;k=i}
   }
   if(k===null)continue;
   const cx=(k%p.nx+.5)*h,cy=Y-(Math.floor(k/p.nx)+.5)*h;
   const on=key==='load';const [x,y]=assembly?project(p.support==='left'?[on?X:0,Y/2,Z]:[X/2,on?Y:0,Z]):project([cx,cy,Z]);
   ctx.fillStyle=on?'#ffad4d':'#66e0ff';ctx.strokeStyle='#071d2c';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,10,0,Math.PI*2);ctx.fill();ctx.stroke();
   if(on){
    const a=p.angle_deg*Math.PI/180,b=project([cx+Math.cos(a),cy-Math.sin(a),Z]),dir=Math.atan2(b[1]-y,b[0]-x);
    ctx.save();ctx.translate(x,y);ctx.rotate(dir);ctx.beginPath();ctx.moveTo(-70,0);ctx.lineTo(-15,0);ctx.moveTo(-29,-10);ctx.lineTo(-15,0);ctx.lineTo(-29,10);ctx.strokeStyle='#ffad4d';ctx.lineWidth=6;ctx.stroke();ctx.restore()
   }else{ctx.fillRect(x-8,y-7,16,14)}
  }
  return vs
 }
 function visible(){
  return !reduced?.matches&&!doc?.hidden&&!canvas.hidden&&canvas.isConnected!==false&&
   (canvas.checkVisibility?canvas.checkVisibility({visibilityProperty:true}):!canvas.getClientRects||canvas.getClientRects().length>0)
 }
 function stop(keepCamera=false){
  if(!motion)return;
  scope.cancelAnimationFrame(motion.id);
  doc?.removeEventListener('visibilitychange',finish);
  reduced?.removeEventListener?.('change',finish);
  if(!keepCamera&&motion.camera)[ax,ay,zoom]=motion.camera;
  motion=null
 }
 function finish(){stop();if(canvas.isConnected!==false)render()}
 function animate(duration,step,camera){
  const state=motion={camera};
  function tick(now){
   if(motion!==state)return;
   if(!visible())return finish();
   state.start??=now;
   const t=(now-state.start)/duration;
   if(t>=1)return finish();
   if(t>0)step(t);
   state.id=scope.requestAnimationFrame(tick)
  }
  doc?.addEventListener('visibilitychange',finish);
  reduced?.addEventListener?.('change',finish);
  step(0);state.id=scope.requestAnimationFrame(tick)
 }
 function orbit(){
  const camera=[ax,ay,zoom];
  animate(1450,t=>{
   // Ease the orthographic camera into the inspection view. Vertices stay fixed.
   const f=(1-t)**3*(1+3*t);
   ax=camera[0]+.19*f;ay=camera[1]-.56*f;zoom=camera[2]*(1-.13*f);
   render()
  },camera)
 }
 function sweep(){
  // Clip two complete projections at the same pose. Never interpolate the stresses.
  const layer=()=>Object.assign(doc.createElement('canvas'),{width:W,height:H});
  const mesh=layer(),field=layer();
  render(mesh.getContext('2d'),'solid',false);
  const vs=render(field.getContext('2d'),mode,false);
  const slope=p.nx>=p.ny?.32:2.4;
  let lo=Infinity,hi=-Infinity;
  for(const [x,y] of vs){
   const u=x+slope*y;
   lo=Math.min(lo,u);hi=Math.max(hi,u)
  }
  const edge=24*Math.hypot(1,slope);
  animate(1050,t=>{
   const f=t*t*(3-2*t),u=lo-edge+(hi-lo+2*edge)*f;
   ctx.clearRect(0,0,W,H);ctx.drawImage(mesh,0,0);
   ctx.save();ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(u,0);ctx.lineTo(u-slope*H,H);ctx.lineTo(0,H);ctx.closePath();
   ctx.clip();ctx.drawImage(field,0,0);ctx.restore();
   const d=edge/(1+slope*slope),light=ctx.createLinearGradient(u-d,-d*slope,u+d,d*slope);
   for(const [at,color] of [[0,'#70f6ed00'],[.45,'#70f6ed59'],[.5,'#edffffe6'],[.55,'#70f6ed65'],[1,'#70f6ed00']])light.addColorStop(at,color);
   ctx.save();ctx.globalCompositeOperation='source-atop';ctx.fillStyle=light;ctx.fillRect(0,0,W,H);
   ctx.globalCompositeOperation='destination-over';background(ctx);ctx.restore()
  })
 }
 function show(field){
  stop();
  const start=introduce&&mode==='solid',reveal=mode==='stress'&&field&&field!==lastField;
  introduce=false;
  if(field)lastField=field;
  if(!drag&&scope.requestAnimationFrame&&visible()){
   if(start)return orbit();
   if(reveal&&doc?.createElement)return sweep()
  }
  render()
 }
 canvas.onpointerdown=e=>{if(motion){stop(true);render()}canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,ax,ay}};
 canvas.onpointermove=e=>{if(!drag)return;ay=drag.ay+(e.clientX-drag.x)*.01;ax=drag.ax+(e.clientY-drag.y)*.01;render()};
 canvas.onpointercancel=()=>drag=null;
 canvas.onpointerup=e=>{
  const d=drag;drag=null;if(!d||Math.hypot(e.clientX-d.x,e.clientY-d.y)>5)return;
  const rect=canvas.getBoundingClientRect();
  for(let i=polys.length-1;i>=0;i--)if(ctx.isPointInPath(polys[i].path,(e.clientX-rect.left)*W/rect.width,(e.clientY-rect.top)*H/rect.height)){const k=polys[i].k;pick(geo.local?.[k]??k,geo.parts?.[k]);break}
 };
 canvas.onwheel=e=>{e.preventDefault();stop(true);zoom=Math.min(6,Math.max(.4,zoom*Math.exp(-e.deltaY*.001)));render()};
 return {many(bodies,results,axis,m){
   hideBC=false;assembly=bodies;const x=axis==='x',dims=bodies.map(q=>[q.nx*q.dx_mm,q.ny*q.dx_mm,q.thickness_mm]);
   const dim=k=>k===(x?0:1)?dims.reduce((s,d)=>s+d[k],0):Math.max(...dims.map(d=>d[k])),X=dim(0),Y=dim(1),Z=dim(2);
   p={nx:X,ny:Y,dx_mm:1,mask:[],thickness_mm:Z,angle_deg:x?180:90,support:x?'left':'bottom',load:x?'right':'top'};
   geo={pts:[],faces:[],parts:[],local:[]};r={support_cells:[],load_cells:[]};
   let offset=0,n=0;
   bodies.forEach((q,i)=>{
    const g=geometry(q),base=geo.pts.length,[w,h,d]=dims[i],a=results[i];
    for(const [u,v,z] of g.pts)geo.pts.push([u+(x?offset:(X-w)/2),v+(x?(Y-h)/2:offset),z+(Z-d)/2]);
    for(const [k,ids,side] of g.faces)geo.faces.push([k+n,ids.map(id=>base+id),side]);
    for(let j=0;j<q.mask.length;j++){geo.parts.push(i);geo.local.push(j)}
    for(const key of ['support_cells','load_cells'])r[key].push(...a[key].map(k=>k+n));
    for(const key of ['stress_MPa','high_MPa','low_MPa'])if(a[key]){r[key]??=[];r[key].push(...a[key])}
    offset+=x?w:h;n+=q.mask.length;
   });mode=m;show(results[0]?.stress_MPa);
  },draw(params,result,m,inverse=false){hideBC=inverse;assembly=null;p=params;r=inverse?null:result;mode=m;geo=geometry(p);show(r?.stress_MPa)},
  replay(){stop();introduce=true},
  reset(){stop();ax=.29;ay=-.41;zoom=1;render()}};
}
scope.AtlasScene={geometry,obj,heat,create}
})(globalThis);
