/* Framewise inference and annotated media replay. All frame pixels stay in this browser. */
(function(scope){
'use strict';
const med=a=>{if(!a.length)return null;const v=[...a].sort((x,y)=>x-y);return (v[(v.length-1)>>1]+v[v.length>>1])/2};
const fmt=(v,k=3)=>Number.isFinite(v)?String(Number(v.toFixed(k))):'—';
const delay=ms=>new Promise(r=>setTimeout(r,ms));
function bendingColor(t){
 const c=t<.5?[26,109,233]:[224,57,32],r=Math.min(1,Math.abs(2*t-1));
 return 'rgb('+c.map(x=>Math.round(242+(x-242)*r)).join(',')+')'
}
function create(host,L){
 const $=id=>host.querySelector('#mv-'+id);
 host.innerHTML=`<div class="vbuttons"><button id="mv-return">${L('← Setup','بازگشت')}</button><button id="mv-play"></button><button id="mv-py">Python ↓</button><button id="mv-data">JSON ↓</button><button id="mv-download">WebM ↓</button></div>
 <canvas id="mv-stage" dir="ltr" width="960" height="656"></canvas>
 <div id="mv-range" dir="ltr"><input type="range" min="0" value="0" id="mv-pos" step="1"><output id="mv-at"></output></div>
 <div id="mv-point" dir="ltr"></div><div id="mv-readout"></div>
 <p id="mv-notes"></p>`;
 let stopped=true,iteration=0,frame=0,rows=[],settings,max=1,min=0,rect,recording=false,recorder;
 const c=$('stage'),g=c.getContext('2d');
 function paint(i){
  frame=i;const r=rows[i],f=r.img,W=c.width,H=520,scale=Math.min(W/f.width,H/f.height),w=f.width*scale,h=f.height*scale;
  const x=(W-w)/2,y=(H-h)/2;rect={x,y,w,h};
  g.fillStyle='#071c29';g.fillRect(0,0,W,c.height);
  g.drawImage(f,x,y,w,h);
  if(settings.beam){g.fillStyle='#b4cdd6';g.font='600 18px sans-serif';g.textAlign='left';g.fillText('FIXED',24,51);g.fillText('FREE',871,51);
    g.fillStyle='#66a8ff';g.fillText('−  Compression',319,51);g.fillStyle='#ff8367';g.fillText('+  Tension',523,51)}
  const cellX=w/settings.w,cellY=h/settings.h,beam=settings.beam,color=beam?bendingColor:AtlasScene.heat,dy=r.stepY||r.step;
  g.save();g.globalAlpha=.84;
  for(const p of r.points){
   const cx=x+(p.x+p.u)*cellX,cy=y+(p.y+p.v)*cellY;
   g.fillStyle=color((p.principal_MPa-min)/(max-min||1));g.fillRect(cx-cellX*r.step/2,cy-cellY*dy/2,cellX*r.step+.5,cellY*dy+.5)
  }
  g.restore();g.fillStyle='#d9ecf2';g.textAlign='left';g.font='600 21px sans-serif';
  g.fillText((beam?'Beam transformer · axial stress':settings.patch?'Patch transformer · axial proxy':'DIC · maximum in-plane principal stress')+'  /  MPa',22,555);
  g.textAlign='right';g.fillText('t = '+r.time.toFixed(2)+' s',935,555);
  g.textAlign='left';g.font='18px sans-serif';
  if(r.valid){g.fillText(fmt(min),22,592);for(let k=0;k<340;k++){g.fillStyle=color(k/339);g.fillRect(110+k,578,1.5,12)}
   g.fillStyle='#b5dee1';g.fillText(fmt(max),463,592);g.fillText(beam?'Root, top '+fmt(r.top_edge_strain[0]*settings.E_MPa)+' MPa':'Median '+fmt(r.median_MPa)+' MPa',627,592)}
  else{g.fillStyle='#ffba71';g.fillText('Insufficient image evidence for a field',22,592)}
  g.fillStyle='#abced4';g.fillText(beam?'E '+settings.E_MPa+' MPa    ·    Beam theory    ·    Fixed camera    ·    Model estimate':'E '+settings.E_MPa+' MPa   ·   ν '+settings.nu+'   ·   '+r.valid+' / '+r.total+' patches   ·   Surface estimate only',22,631);
  $('pos').value=i;$('at').textContent=(i+1)+' / '+rows.length;
  $('readout').textContent=beam?(r.valid?L('Predicted top strain','کرنش پیش‌بینی‌شده در بالا')+' · '+L('Root','گیردار')+' '+fmt(100*r.top_edge_strain[0])+'% · '+L('Tip','نوک')+' '+fmt(100*r.top_edge_strain[1])+'%':L('Frame rejected','فریم رد شد')):L('Median axial strain ','میانه کرنش محوری ')+(r.valid?fmt(100*r.median_strain)+'%':'—')+(r.transformer_strain==null?'':L('   ·   Coupon transformer ','  ·  ترنسفورمر نمونه ')+fmt(100*r.transformer_strain)+'%   ·   Eε ≈ '+fmt(settings.E_MPa*r.transformer_strain)+' MPa');
 }
 const stop=()=>{iteration++;stopped=true;$('play').textContent=L('▶ Play','▶ پخش')};
 const play=async()=>{stop();const n=iteration;stopped=false;$('play').textContent=L('Pause','مکث');
  if(frame===rows.length-1)frame=0;
  while(n===iteration){paint(frame);await delay(225);if(n===iteration)frame=(frame+1)%rows.length}
 };
 $('play').onclick=()=>{if(!recording)stopped?play():stop()};
 $('pos').oninput=()=>{if(!recording){stop();paint(+$('pos').value);$('point').textContent=''}};
 c.onclick=e=>{
  if(recording)return;
  stop();const b=c.getBoundingClientRect(),x=((e.clientX-b.left)*c.width/b.width-rect.x)/rect.w*settings.w,y=((e.clientY-b.top)*c.height/b.height-rect.y)/rect.h*settings.h;
  const r=rows[frame],dist=p=>Math.hypot(p.x+p.u-x,p.y+p.v-y),p=r.points.filter(v=>dist(v)<r.step*.74).sort((a,b)=>dist(a)-dist(b))[0];
  $('point').textContent=p?`(${p.x}, ${p.y}) px · εxx ${fmt(p.exx*100)}% · ${fmt(p.principal_MPa)} MPa [${fmt(p.low_MPa)}, ${fmt(p.high_MPa)}]`+(settings.beam?'':' · match '+fmt(p.quality)):L('No supported estimate at this point','در این نقطه برآوردی موجود نیست')
 };
 function save(name,blob){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),7000)}
 $('data').onclick=()=>save('surface_fields.json',new Blob([JSON.stringify({settings,frames:rows.map(({img,...r})=>r)})],{type:'application/json'}));
 $('download').hidden=!scope.MediaRecorder||!c.captureStream||!MediaRecorder.isTypeSupported('video/webm');
 $('download').onclick=async()=>{
  if(recording)return;
  stop();recording=true;const k=iteration;const stream=c.captureStream(20),chunks=[];
  try{
   $('download').disabled=true;recorder=new MediaRecorder(stream,{mimeType:'video/webm',videoBitsPerSecond:3500000});
   recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};const end=new Promise(r=>recorder.onstop=r);recorder.start();
   for(let i=0;i<rows.length&&k===iteration;i++){paint(i);await delay(225)}
   recorder.stop();await end;if(k===iteration&&chunks.length)save('surface_stress.webm',new Blob(chunks,{type:'video/webm'}));
  }catch(e){$('point').textContent=String(e)}
  finally{stream.getTracks().forEach(t=>t.stop());recording=false;$('download').disabled=false}
 };
 return {stop,show(results,meta,back){
  stop();rows=results;settings=meta;frame=0;
  const all=rows.flatMap(r=>r.points.map(p=>p.principal_MPa));
  min=Math.min(0,...all);max=Math.max(0,...all);if(settings.beam){max=Math.max(-min,max,.0001);min=-max}if(min===max)max=min+1;
  $('pos').max=rows.length-1;$('return').onclick=()=>{stop();back()};
  $('point').textContent=L('Select a patch for its modulus sensitivity range.','یک نقطه را برای بررسی دامنهٔ حساسیت انتخاب کنید.');
  $('notes').textContent=settings.beam?L('A transformer infers two strains from the full image pair. Beam theory fills in the field. Select a cell to see sensitivity to E. The interval excludes camera motion, geometry and model error.','ترنسفورمر دو مقدار کرنش را از جفت تصاویر به دست می‌آورد. میدان از نظریهٔ تیر محاسبه می‌شود. بازه فقط حساسیت به مدول را نشان می‌دهد.'):L('Fixed camera and a flat, textured specimen required. Uncolored areas lack accepted measurements. The range varies E only. It excludes tracking, perspective, pre-stress and model error. The transformer assumes a synthetic uniaxial test.','دوربین ثابت و نمونهٔ تخت و بافت‌دار لازم است. نقاط بی‌رنگ بدون برآورد معتبرند. دامنه تنها تابع مدول است و خطای ردیابی، پرسپکتیو، پیش‌تنش و مدل را پوشش نمی‌دهد. مدل برای کشش تک‌محورهٔ مصنوعی است.');
  play()
 }}
}
function evaluate(ref,target,mask,settings){
 const {w,h,E_MPa,E_range_MPa}=settings,a=ref.data.data,b=target.data.data;
 if(settings.beam){
  const r=scope.AtlasBeam.infer(a,b,w,h,settings);
  return {...r,time:target.time,img:target.img,median_MPa:r.valid?0:null,median_strain:r.valid?0:null,transformer_strain:null}
 }
 const r=AtlasDIC.infer({...settings,a,b,mask});
 if(settings.patch&&scope.AtlasPatch){
  const d=AtlasPatch.radius;
  r.points=r.points.filter(p=>p.x>=d&&p.y>=d&&p.x<w-d&&p.y<h-d).map(p=>{
   const exx=AtlasPatch.predict(a,b,w,h,p.x,p.y),pair=E_range_MPa.map(e=>e*exx);
   return {x:p.x,y:p.y,u:p.u,v:p.v,quality:p.quality,exx,principal_MPa:E_MPa*exx,low_MPa:Math.min(...pair),high_MPa:Math.max(...pair)}
  }).filter(p=>Number.isFinite(p.exx));r.valid=r.points.length
 }
 let estimate=null;if(settings.benchmark&&scope.AtlasTransformer){try{estimate=AtlasTransformer.predict(a,b,w,h)}catch{estimate=null}}
 return {...r,time:target.time,img:target.img,median_MPa:med(r.points.map(p=>p.principal_MPa)),median_strain:med(r.points.map(p=>p.exx)),transformer_strain:estimate}
}
scope.AtlasMovie={create,evaluate}
})(globalThis);