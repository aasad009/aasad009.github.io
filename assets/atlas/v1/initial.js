/* Orthographic reference scenes. Only the prescribed input geometry is drawn.
 * Knee projection derived from BodyParts3D © The Database Center for Life Science.
 * CC BY-SA 2.1 Japan. See knee.txt and https://creativecommons.org/licenses/by-sa/2.1/jp/
 */
(function(root){
'use strict';
const grids=new Map(), pending=new WeakMap();
const pi=Math.PI,cos=Math.cos,sin=Math.sin;
const aqua='#7af0dd',gold='#ffbe69',blue='#82bfff',ice='#e3f4ff',muted='#a5c4d2';
const fmt=n=>Number(n.toPrecision(4)).toString();
function prepare(d){
 const w=d.dims[0],h=d.spacing_mm,labels=d.labels;
 const groups=[7,8].map((code,j)=>{
  const cells=[];
  for(let i=0;i<labels.length;i++)if(labels[i]===code)cells.push([i%w,Math.floor(i/w),i]);
  const mean=k=>cells.reduce((s,q)=>s+q[k],0)/cells.length;
  const ox=mean(0),oy=mean(1);
  const faces=[],rims=[],wires=[],pins=[];
  const X=a=>(a-86.5)*h,Y=b=>(b-82)*h;
  const gap=(x,y)=>.5*h*h*((x-ox)**2/d.radii_mm[0]+(y-oy)**2/d.radii_mm[1]);
  for(const [x,y,i] of cells){
   const points=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]].map(([u,v])=>[X(x+u),Y(y+v),0]);
   faces.push(points);
   for(const [side,n] of [-w,1,w,-1].entries()){
    const a=points[side],b=points[(side+1)%4];
    const edge=labels[i+n]!==code;
    if(edge)rims.push([a,b]);
    if(edge||(side===0&&y%5===0)||(side===3&&x%5===0)){
     wires.push([a,b].map(([u,v])=>[u,v,gap(u/h+86.5,v/h+82)]));
    }
   }
   if(x%7===0&&y%7===0)pins.push([X(x),Y(y),0]);
  }
  return {faces,rims,wires,pins,center:[X(ox),Y(oy),0],color:j?blue:aqua}
 });
 return {groups,spacing:h,n:groups.reduce((s,g)=>s+g.faces.length,0)}
}
async function grid(base){
 const file=base.replace(/\/?$/,'/')+'contact.json';
 if(!grids.has(file)){
  const task=fetch(file).then(r=>{if(!r.ok)throw Error('Could not open knee projection');return r.json()}).then(prepare);
  grids.set(file,task);task.catch(()=>grids.delete(file));
 }
 return grids.get(file)
}
root.AtlasInitial=async function(canvas,reviewedCase,assetBase='/assets/atlas/v1/'){
 const id={};pending.set(canvas,id);
 const ctx=canvas.getContext('2d'),p=reviewedCase.parameters,knee=reviewedCase.kind==='knee_contact';
 canvas.width=900;canvas.height=440;canvas.tabIndex=0;
 canvas.style.cursor='grab';canvas.style.touchAction='none';
 canvas.setAttribute('aria-label',knee?'Knee spring grid and prescribed normal forces. Drag or use arrows to orbit.':'Mass and attachment schematic. Drag or use arrows to orbit.');
 canvas.onpointerdown=canvas.onpointermove=canvas.onpointerup=canvas.onpointercancel=canvas.onkeydown=canvas.ondblclick=null;
 const proj=knee?await grid(assetBase):null;
 if(pending.get(canvas)!==id)return;
 let yaw,pitch,drag,zoom;
 function reset(){yaw=knee?-.28:-.46;pitch=knee?.72:.41;zoom=1;draw()}
 function line2(a,b,color,width=1){
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke()
 }
 function label(x,y,s,color=ice,size=20,align='left'){
  ctx.font='550 '+size+'px system-ui,sans-serif';ctx.fillStyle=color;ctx.textAlign=align;
  ctx.fillText(s,x,y)
 }
 function draw(){
  const scale=(knee?6.4:7.4)*zoom,ca=cos(yaw),sa=sin(yaw),cp=cos(pitch),sp=sin(pitch);
  const point=([x,y,z])=>[450+scale*(x*ca-y*sa),(knee?239:209)-scale*((x*sa+y*ca)*sp+z*cp),scale*((x*sa+y*ca)*cp-z*sp)];
  function poly(points,fill,stroke,width=1){
   const q=points.map(point);ctx.beginPath();q.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();
   if(fill){ctx.fillStyle=fill;ctx.fill()}
   if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}
  }
  function lines(edges,color,width=1){
   ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=width;
   for(const [a,b] of edges){const u=point(a),v=point(b);ctx.moveTo(u[0],u[1]);ctx.lineTo(v[0],v[1])}
   ctx.stroke()
  }
  function arrow(a,b,color){
   const u=point(a),v=point(b),angle=Math.atan2(v[1]-u[1],v[0]-u[0]);
   line2(u,v,color,4);
   for(const side of [-1,1])line2(v,[v[0]-13*cos(angle+side*.5),v[1]-13*sin(angle+side*.5)],color,4);
  }
  const gr=ctx.createRadialGradient(450,185,0,450,190,505);gr.addColorStop(0,'#173d4b');gr.addColorStop(1,'#061723');
  ctx.fillStyle=gr;ctx.fillRect(0,0,900,440);ctx.lineCap='round';ctx.lineJoin='round';
  ctx.save();ctx.beginPath();ctx.rect(0,50,900,315);ctx.clip();
  const base=knee?-5:-15;
  for(let k=-65;k<=65;k+=5)lines([[[-65,k,base],[65,k,base]],[[k,-65,base],[k,65,base]]],'#89cbdd18');
  if(knee){
   // The fixed-base stem length and arrow lengths are symbolic.
   for(const g of [...proj.groups].sort((u,v)=>point(v.center)[2]-point(u.center)[2])){
    const {color,faces,pins,rims,wires,center:[x,y]}=g;
    const atBase=([a,b])=>[a,b,base];
    lines(rims.map(pair=>pair.map(atBase)),color+'94',1.2);
    lines(pins.map(a=>[atBase(a),a]),color+'88',1.2);
    ctx.beginPath();
    for(const face of faces){
     for(let i=0;i<4;i++){const q=point(face[i]);if(i)ctx.lineTo(q[0],q[1]);else ctx.moveTo(q[0],q[1])}
     ctx.closePath()
    }
    ctx.fillStyle=color+'85';ctx.fill();ctx.lineWidth=.58;ctx.strokeStyle='#03212f9c';ctx.stroke();
    lines(rims,color,1.8);lines(wires,'#ffeecc85',1.1);
    arrow([x,y,20],[x,y,.25],gold);
    const q=point([x,y,21]);
    if(q[1]>75&&q[1]<350)label(q[0],q[1]-4,fmt(reviewedCase.loads.force_N/2)+' N',gold,19,'center')
   }
  }else{
   function box(x,y,z,a,b,c,fill,stroke){
    const xyz=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[x+u*a/2,y+v*b/2]);
    const pts=[-1,1].flatMap(sign=>xyz.map(([u,v])=>[u,v,z+sign*c/2]));
    const quads=[[0,1,2,3],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[4,5,6,7]]
      .map(ids=>ids.map(i=>pts[i]));
    const depth=q=>q.reduce((s,v)=>s+point(v)[2],0);
    quads.sort((u,v)=>depth(v)-depth(u)).forEach(f=>poly(f,fill,stroke,1.5))
   }
   box(0,0,-13,32,20,3,'#3b535f','#91acbd');
   box(0,0,-10,27,16,3,'#267770',aqua);
   const coil=[];
   for(let i=0;i<=112;i++){
    const t=i/112,phase=t*14*pi;
    coil.push([-6+2.5*cos(phase),2.5*sin(phase),-7+14*t])
   }
   lines([[[-6,0,-8.5],coil[0]],...coil.slice(1).map((v,i)=>[coil[i],v]),[coil[112],[-6,0,9]]],aqua,2.7);
   lines([[[6,0,-9],[6,0,9]]],blue,5);
   box(6,0,-1,4.8,4.8,9,'#29587c',blue);
   box(0,0,12,24,13,7,'#507a8e','#bde5f1');
   const mass=point([0,0,15.5]);
   label(mass[0],mass[1]+7,fmt(p.mass_kg)+' kg',ice,21,'center');
   if(p.shear_N)arrow([15,0,-10],[31,0,-10],gold);
   if(p.preload_N)arrow([-19,0,6],[-19,0,-9],gold);
   if(p.amplitude_m_s2){arrow([22,0,-5],[22,0,10],aqua);arrow([22,0,10],[22,0,-5],aqua)}
  }
  ctx.restore();
  label(24,32,'t = 0   /   REFERENCE',aqua,19);
  label(876,32,'Drag to orbit    ·    Double-click to reset',muted,17,'right');
  if(knee){
   label(24,75,'Medial   •   7',aqua,20);label(876,75,'Lateral   •   8',blue,20,'right');
   label(450,387,proj.n.toLocaleString('en-US')+' cells   ·   '+proj.spacing+' mm pitch   ·   Fixed bases',ice,21,'center');
   label(450,417,'Wire = gap profile    /    Normal load '+fmt(reviewedCase.loads.force_N)+' N    /    50 : 50 split',gold,18,'center');
  }else{
   label(24,77,'Spring',aqua,20);label(24,105,fmt(p.stiffness_N_m)+' N/m',ice,19);
   label(876,77,'Damper',blue,20,'right');label(876,105,fmt(p.damping_Ns_m)+' N·s/m',ice,19,'right');
   label(24,279,'Preload',gold,19);label(24,305,fmt(p.preload_N)+' N',ice,19);
   label(876,279,'Shear',gold,19,'right');label(876,305,fmt(p.shear_N)+' N',ice,19,'right');
   label(450,386,'Pad '+fmt(p.area_mm2)+' mm²    ·    Axial drive ±'+fmt(p.amplitude_m_s2)+' m/s² at '+fmt(p.frequency_hz)+' Hz',aqua,20,'center');
   label(450,417,'Single moving mass    /    Schematic    /    No spatial mesh',muted,18,'center')
  }
 }
 function orbit(dx,dy){yaw+=dx;pitch=Math.min(1.35,Math.max(.09,pitch+dy));draw()}
 let locked=false;canvas.onpointerdown=e=>{locked=true;drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId);canvas.style.cursor='grabbing'};
 canvas.onpointermove=e=>{if(!drag)return;orbit((e.clientX-drag[0])*.012,(e.clientY-drag[1])*.009);drag=[e.clientX,e.clientY]};
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=()=>{drag=null;canvas.style.cursor='grab'};
 canvas.ondblclick=()=>{locked=true;reset()};
 canvas.onkeydown=e=>{
  locked=true;const k=e.key;
  if(k==='Home')reset();
  else if(k==='+'||k==='-'||k==='='){zoom=Math.max(.6,Math.min(1.65,zoom*(k==='-'?.9:1.1)));draw()}
  else if(['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(k))orbit(k==='ArrowLeft'?-.15:k==='ArrowRight'?.15:0,k==='ArrowDown'?.1:k==='ArrowUp'?-.1:0);
  else return;
  e.preventDefault()
 };
 reset();
 if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
  const start=performance.now(),endYaw=yaw,endPitch=pitch;
  function sweep(now){
   if(locked||pending.get(canvas)!==id||!canvas.isConnected||!canvas.offsetWidth)return;
   const f=Math.max(0,1-(now-start)/1750);
   yaw=endYaw-.88*f*f;pitch=endPitch+.22*f;draw();
   if(f>0)requestAnimationFrame(sweep)
  }
  requestAnimationFrame(sweep)
 }
}
})(globalThis);
