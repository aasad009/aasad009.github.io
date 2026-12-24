/* Image to conditional static self-weight analysis. The pixels are observations of
   appearance. They do not specify forces, a depth field or a material model. */
(function(scope){
'use strict';
const wait=ms=>new Promise(r=>setTimeout(r,ms)),I=AtlasChat.icon;
const colors=['#35dfbf','#ffbe67','#6ba7ff','#f379a7','#b79aff'];
const fmt=x=>Number.isFinite(x)?Number(x.toPrecision(4)).toString():'—';
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function save(name,data){
 const u=URL.createObjectURL(data instanceof Blob?data:new Blob([typeof data==='string'?data:JSON.stringify(data)]));
 const a=document.createElement('a');a.download=name;a.href=u;a.click();setTimeout(()=>URL.revokeObjectURL(u),8000)
}
function start({host,file,query,connected,L,esc,path,exit,studio}){
 const $=id=>host.querySelector('#im-'+id);
 const label=query||(!file?L('Estimate gravity stress in this viaduct.','تنش وزن پل را برآورد کن.'):L('Analyze the scene in this photo.','این تصویر را تحلیل کن.'));
 const steps=[L('Image','تصویر'),L('Regions','ناحیه‌ها'),L('Mesh','شبکه'),L('Loads','بارها'),L('Stress','تنش')];
 const desc=[L('Reading the image','خواندن تصویر'),L('Separating candidate solid regions','تفکیک نواحی جامد'),L('Meshing the visible profiles','شبکه‌بندی مقاطع'),L('Applying gravity and assumed supports','مدل‌سازی گرانش و تکیه‌گاه‌ها'),L('Von Mises stress under self-weight','تنش فون‌مایزز ناشی از وزن')];
 const btn=(k,t)=>`<button type="button" id="im-${k}">${t}</button>`;
 host.innerHTML=`<div class="ac-scene"><div class="ac-user" dir="auto">${esc(label)}</div>
 <div class="im-title">${I('logo',22)} <strong id="im-head" role="status"></strong></div>
 <div id="im-desc"></div>
 <div class="im-card">
  <canvas id="im-view" width="1000" height="550" aria-label="${L('Scene estimate. Select a position to inspect the tensor.','برای بررسی تنش یک نقطه را انتخاب کنید.')}"></canvas>
  <div id="im-steps">${steps.map((s,i)=>`<button type="button" disabled data-frame="${i}">${s}</button>`).join('')}</div>
 </div>
 <div id="im-values" aria-live="polite"></div>
 <div id="im-scope"></div><div id="im-status"></div>
 <div id="im-more" hidden>
 <details><summary>${L('Assumptions and material sources','فرض‌ها و منابع مواد')}</summary>
 <div id="im-priors"></div>
 <p>${L('Each connected profile is an independent linear elastic sheet. The lowest edges are clamped. Gravity acts down in the image. No contacts, perspective correction or pre-stress. The displayed range varies density and scale only. It excludes segmentation, support and material model errors.','هر ناحیه ورق الاستیک مستقل با لبهٔ پایینی گیردار است. گرانش رو به پایین تصویر است. تماس، پرسپکتیو و پیش‌تنش لحاظ نشده‌اند. بازه فقط برای چگالی و مقیاس است.')}</p>
 <a target="_blank" href="${path}gravity.txt">${L('Solver checks','آزمون حلگر')} ↗</a> · <a href="${path}scene_materials.txt" target="_blank">${L('Density references','مراجع چگالی')} ↗</a></details>
 <div class="im-controls">${btn('replay',I('play',16)+L('Replay','پخش مجدد'))}
 <select id="im-field" aria-label="${L('Stress component','مؤلفه تنش')}"><option value="vm">von Mises</option><option value="xx">σxx</option><option value="yy">σyy</option><option value="xy">τxy</option><option value="span">${L('Scenario spread','پراکندگی')}</option></select>
 ${btn('py','Python ↓')+btn('data','JSON ↓')+btn('png','PNG ↓')}</div>
 </div>
 <div class="im-controls" id="im-nav">${file?btn('manual',L('Open object studio','استودیوی جسم')):''}${btn('new',L('New chat','گفتگوی جدید'))}</div>
 <div class="im-prompt" id="im-revise" hidden><input aria-label="${L('Revise assumptions','اصلاح فرض‌ها')}" placeholder="${L('Revise, e.g. concrete, image width 20 m','مثلاً بتن، عرض 20 m')}" dir="auto">${btn('send',I('up',20))}</div></div>`;
 const c=$('view'),g=c.getContext('2d'),head=$('head'),foot=$('desc'),note=$('status'),read=$('values');
 const stepsUI=Array.from(host.querySelectorAll('[data-frame]')),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let active=true,cycle=0,worker,src,xres,yres,w,h,bytes,objects=[],cells=[],materials,method='',regions=[],max=0,field='vm',loaded=false,current=0,untouched=0,last=null;
 let width=file?2:80,material='',fixedWidth=false;
 const abort=new AbortController();
 const err=e=>{if(active){head.textContent=L('Estimate unavailable','تخمین در دسترس نیست');note.textContent=e.message||String(e);foot.textContent='';if(src)image();$('more').hidden=true}};
 const parse=s=>{
  const m=s.toLowerCase().match(/\b(?:width\s*(?:of|=|is|to)?\s*)?(\d*\.?\d+)\s*(mm|cm|m|metres?|meters?)\b/);
  const names={timber:/\b(fir|timber|wood|wooden)\b|چوب/i,stone:/\b(limestone|stone|masonry)\b|سنگ/i,steel:/\bsteel\b|فولاد/i,brick:/\bbrick\b|آجر/i,concrete:/\bconcrete\b|بتن/i,sandstone:/\bsandstone\b/i};
  const mat=Object.keys(names).find(k=>names[k].test(s));if(!mat&&!m)return false;
  if(m){const z=Number(m[1])*(m[2]==='mm'?.001:m[2]==='cm'?.01:1);if(!(z>0&&z<=10000))return false;width=z;fixedWidth=true}
  if(mat)material=mat;return true
 };
 function image(){g.fillStyle='#101e2e';g.fillRect(0,0,c.width,c.height);g.drawImage(src,0,0,c.width,c.height)}
 function locate(i){return [(i%w)*c.width/w,Math.floor(i/w)*c.height/h]}
 function phase(k){
  current=k;head.textContent=desc[k];stepsUI.forEach((b,i)=>{b.setAttribute('aria-pressed',i===k);b.classList.toggle('im-done',i<k)});
  read.textContent='';
  foot.textContent=[
   (file?L('Uploaded image','تصویر بارگذاری‌شده'):L('Illustrated example','مثال ترسیمی'))+' · '+xres+' × '+yres,
   method+' · '+objects.length+L(' independent profiles',' مقطع مستقل'),
   fmt(width*1000/w)+' mm'+L(' per cell · ',' در هر سلول · ')+cells.length*2+L(' triangles',' مثلث'),
   L('Gravity ↓ 9.81 m/s² · Fixed lower edges','گرانش ۹٫۸۱ · لبه‌های پایینی گیردار'),
   method+' · '+L('Assumed image width ','عرض فرضی تصویر ')+fmt(width)+' m · '+fmt(100*cells.length/w/h)+'% '+L('modeled','مدل‌شده')
  ][k]
 }
 function paint(k,t=1){
  image();if(k===0)return;
  const dx=c.width/w,dy=c.height/h,scale=c.width/1200;
  g.fillStyle='rgba(1,10,24,'+(k===4?.21:.48)+')';g.fillRect(0,0,c.width,c.height);
  g.save();g.beginPath();g.rect(0,0,c.width*t,c.height);g.clip();
  for(const p of cells){
   const [x,y]=locate(p.i);
   if(k===4){
    const v=field==='span'?p.val.vm*p.span:p.val[field];
    const u=['vm','span'].includes(field)?v/(max||1):.5+.5*v/(max||1);
    g.globalAlpha=.9;g.fillStyle=AtlasScene.heat(Math.max(0,Math.min(1,u)));g.fillRect(x,y,dx+.6,dy+.6);g.globalAlpha=1
   }else{
    g.fillStyle=colors[p.region%colors.length];g.globalAlpha=k===1?.47:.19;g.fillRect(x,y,dx+.3,dy+.3);g.globalAlpha=1;
    if(k>=2){
     g.strokeStyle='#b3f3ffcd';g.lineWidth=.85*scale;g.strokeRect(x,y,dx,dy);g.beginPath();g.moveTo(x,y);g.lineTo(x+dx,y+dy);g.stroke();
     if(k===3&&p.support){g.fillStyle='#2efce3';g.fillRect(x,y+dy*.7,dx+.3,dy*.34)}
    }else{
     g.strokeStyle='#fbffff';g.lineWidth=1.3*scale;
     for(const [a,b,u,v,m] of [[0,0,1,0,-w],[0,1,1,1,w],[0,0,0,1,-1],[1,0,1,1,1]]){
      if(!objects[p.region].mask[p.i+m]){g.beginPath();g.moveTo(x+a*dx,y+b*dy);g.lineTo(x+u*dx,y+v*dy);g.stroke()}
     }
    }
   }
  }
  if(k===3){
   for(let x=2;x<w;x+=6){
    const p=cells.find(q=>q.i%w===x);if(!p)continue;
    const [a,b]=locate(p.i);g.save();g.translate(a+dx/2,Math.max(47*scale,b));g.scale(scale,scale);g.lineWidth=4;g.strokeStyle='#ffb335';
    g.beginPath();g.moveTo(0,-45);g.lineTo(0,-4);g.moveTo(-8,-15);g.lineTo(0,-4);g.lineTo(8,-15);g.stroke();g.restore()
   }
  }
  g.restore();
  if(t<1){g.fillStyle='#efffff';g.fillRect(t*c.width,0,2*scale,c.height)}
  if(k===4){
   const bar=Math.max(26,Math.min(56*scale,c.height*.11));g.fillStyle='#101a2bea';g.fillRect(0,c.height-bar,c.width,bar);
   g.fillStyle='#fff';g.textAlign='left';g.font='500 '+Math.min(21*scale,bar*.45)+'px system-ui';const y=c.height-.34*bar;
   const name=$('field').selectedOptions[0].textContent;
   g.fillText(name+'   /   kPa',20*scale,y);g.textAlign='right';g.fillText(['vm','span'].includes(field)?'0':fmt(-max*1000),c.width*.42,y);
   for(let j=0;j<260;j++){g.fillStyle=AtlasScene.heat(j/259);g.fillRect(c.width*(.45+.36*j/260),c.height-bar*.62,c.width*.36/260+1,bar*.25)}
   g.fillStyle='#fff';g.fillText(fmt(max*1000),c.width*.976,y)
  }
 }
 function probe(p){
  if(!p){read.textContent=L('Unmodeled area. No stress estimate.','ناحیه بدون مدل. تنش نامشخص است.');return}
  last=p;const v=p.val;
  read.innerHTML=`<b>${esc(objects[p.region].title)}</b><span>${L('Cell','سلول')} (${p.i%w}, ${Math.floor(p.i/w)})</span><span>σxx ${fmt(v.xx*1000)}</span><span>σyy ${fmt(v.yy*1000)}</span><span>τxy ${fmt(v.xy*1000)}</span><span>von Mises ${fmt(v.vm*1000)} kPa</span>`;
  read.dir='ltr'
 }
 function show(k){
  phase(k);paint(k);if(k===4)read.textContent=L('Select the overlay to inspect a local stress tensor.','برای بررسی تنش یک نقطه را انتخاب کنید.')
 }
 function range(){
  max=Math.max(...cells.map(p=>field==='span'?p.val.vm*p.span:Math.abs(p.val[field])));
 }
 function present(){
  loaded=true;
  $('more').hidden=$('revise').hidden=false;
  stepsUI.forEach(b=>b.disabled=false);
  $('scope').textContent=L('Illustrative plane stress. Each colored area uses an assumed material and fixed base. Uncolored areas are unknown.','تنش صفحه‌ای فرضی با ماده و تکیه‌گاه تخمینی. نواحی بی‌رنگ نامشخص‌اند.');
  $('priors').innerHTML=`<p>${method} · ${w} × ${h} · ${fmt(width*1000/w)} mm ${L('per cell','در هر سلول')} · E = 10 GPa · ν = 0.3 · ${L('assumed depth','عمق فرضی')} ${fmt(width*10)} mm</p>`+
   regions.map(r=>`<p><b>${esc(r.title)}</b> · <a target="_blank" rel="noopener" href="${esc(r.mat.url)}">${esc(r.mat.name)}</a> · ${r.mat.density_kg_m3} kg/m³<br>${esc(r.reason)} · ${r.result.triangles} ${L('triangles','مثلث')} · ${L('Equilibrium residual','خطای تعادل')} ${fmt(r.result.residual)}</p>`).join('')+
   `<p>${L('Scale and density sensitivity uses 0.5–2 times the image width and the full density range from fir timber to rolled steel. The spread is a scenario difference, not a confidence interval.','برای حساسیت، عرض نصف تا دو برابر و چگالی از چوب تا فولاد تغییر می‌کند. این یک بازهٔ آماری نیست.')}</p>`;
  note.textContent=untouched?L('Some candidate regions failed the geometry or small-strain checks and were excluded.','برخی نواحی در آزمون هندسه یا کرنش رد شدند.'):file&&query&&!material&&!fixedWidth?L('Only self-weight is modeled. No extra forces were inferred.','فقط وزن لحاظ شده است.'):'';
  read.textContent=L('Peak von Mises ','اوج تنش معادل ')+fmt(1000*Math.max(...cells.map(v=>v.val.vm)))+' kPa · '+L('Select a colored location to inspect its stress tensor.','برای بررسی تنش به ناحیه رنگی بزنید.')
 }
 function solve(){
  regions=[];const valid=[];untouched=0;last=null;
  for(const [index,o] of objects.entries()){
   const pts=cells.filter(p=>p.region===index),xs=pts.map(q=>q.i%w),ys=pts.map(q=>Math.floor(q.i/w));
   const ox=Math.min(...xs),oy=Math.min(...ys),nx=1+Math.max(...xs)-ox,ny=1+Math.max(...ys)-oy;
   if(!pts.length||nx<2||ny<2)continue;
   const mat=materials.find(m=>m.id===(material||o.material))||materials.find(m=>m.id==='concrete');
   const mask=Array(nx*ny).fill(0);
   pts.forEach((p,i)=>{mask[p.k=(ys[i]-oy)*nx+xs[i]-ox]=1});
   const p={nx,ny,mask,ox,oy,dx_mm:width*1000/w,thickness_mm:width*10,E_MPa:10000,nu:.30,density_kg_m3:mat.density_kg_m3};
   try{
    const r=AtlasGravity.solve(p);
    if(r.max_abs_principal_strain>.035)throw Error('Small strain exceeded');
    regions.push({title:o.title,reason:material?L('From your prompt','از توضیح شما'):o.reason,parameters:p,mat,result:r});
    const fixed=new Set(r.support_cells),span=(2*Math.max(...materials.map(m=>m.density_kg_m3))-.5*Math.min(...materials.map(m=>m.density_kg_m3)))/p.density_kg_m3;
    for(const cell of pts){
     const k=cell.k;cell.val={xx:r.xx[k],yy:r.yy[k],xy:r.xy[k],vm:r.vm[k]};cell.support=fixed.has(k);cell.span=span;valid.push(cell)
    }
   }catch{untouched++}
  }
  if(!valid.length)throw Error(L('No mechanically resolvable profiles. Try a clear side view on a contrasting background or trace the object in the studio.','ناحیه‌ای برای تحلیل یافت نشد. تصویر واضح‌تر یا مرزبندی دستی را امتحان کنید.'));
  cells=valid.sort((a,b)=>a.i-b.i);range()
 }
 async function run(){
  const id=++cycle;loaded=false;$('more').hidden=$('revise').hidden=true;note.textContent='';$('scope').textContent='';
  stepsUI.forEach(b=>b.disabled=true);cells=[];
  objects.forEach((o,region)=>o.mask.forEach((a,i)=>{if(a)cells.push({i,region})}));
  for(let k=1;k<=4;k++){
   if(!active||cycle!==id)return;
   if(k===3)solve();
   phase(k);
   const start=performance.now();
   if(!reduce)await new Promise(resolve=>{function animate(now){
    if(!active||cycle!==id||!c.isConnected)return resolve();
    const t=Math.min(1,Math.max(0,(now-start)/(k===4?930:630)));paint(k,t);
    if(t<1)requestAnimationFrame(animate);else resolve()
   }requestAnimationFrame(animate)});
   else paint(k);
   if(!reduce&&k<4)await wait(400)
  }
  if(active&&id===cycle)present()
 }
 function partition(list){
  const used=new Uint8Array(w*h);
  for(const v of list){
   const mask=v.mask.map((s,j)=>s&&!used[j]?1:0);
   for(const part of AtlasRegions.components(mask,w,h,16)){
    if(objects.length>=18)return;
    part.forEach((p,i)=>{if(p)used[i]=1});
    objects.push({...v,mask:part})
   }
  }
 }
 async function semantic(){
  const d=canvas(Math.round(c.width*384/Math.max(c.width,c.height)),Math.round(c.height*384/Math.max(c.width,c.height))),ctx=d.getContext('2d');
  ctx.drawImage(src,0,0,d.width,d.height);
  if(connected){
   const r=await fetch('/atlas-vision',{method:'POST',signal:abort.signal,headers:{'content-type':'application/json'},body:JSON.stringify({prompt:query,scenery:true,frames:[d.toDataURL('image/jpeg',.94)],width:d.width,height:d.height})});
   if(!r.ok)throw Error('Vision bridge unavailable');
   const data=await r.json();
   const list=data.regions.map(v=>{
    const m=canvas(w,h),p=m.getContext('2d');
    p.beginPath();v.outline.forEach(([x,y])=>p.lineTo(x*w,y*h));p.closePath();p.fill();
    const a=p.getImageData(0,0,w,h).data;
    return {title:v.object,reason:v.reason,material:v.material,mask:Uint8Array.from({length:w*h},(_,i)=>+(a[i*4+3]>140))}
   });
   partition(list);method=L('Vision proposal','پیشنهاد مدل بینایی');return
  }
  const rows=await new Promise((resolve,reject)=>{
   worker=new Worker(path+'detect-worker.js',{type:'module'});
   const timer=setTimeout(()=>reject(Error('timeout')),9500);
   worker.onmessage=e=>{clearTimeout(timer);resolve(e.data.masks||[])};worker.onerror=()=>{clearTimeout(timer);reject(Error('model'))};
   worker.postMessage({frames:[{w:d.width,h:d.height,bytes:ctx.getImageData(0,0,d.width,d.height).data}]})
  }).finally(()=>worker?.terminate());
  const list=[];
  for(const v of rows){
   const name=v.label.toLowerCase();
   if(/sky|cloud|water|river|sea\b|lake|snow|fog|person|animal|people|grass|sand|dirt|floor|road|wall-other|ground|pavement|mountain|hill|reflection|field|rug|food|dog|cat\b|horse/.test(name))continue;
   if(v.score!=null&&v.score<.75)continue;
   const m=Uint8Array.from({length:w*h},(_,i)=>v.bytes[Math.floor((Math.floor(i/w)+.5)*v.h/h)*v.w+Math.floor((i%w+.5)*v.w/w)]?1:0);
   if(m.reduce((x,y)=>x+y,0)>.85*w*h)continue;
   const mat=/wood|tree|chair|bench|table/.test(name)?'timber':/car|train|truck|bus|rail|metal|bicyc/.test(name)?'steel':/stone|rock/.test(name)?'stone':/brick/.test(name)?'brick':'concrete';
   list.push({mask:m,material:mat,title:v.label,reason:L('Class-based density scenario. Actual material is unknown.','فرض چگالی بر مبنای دسته. جنس واقعی ناشناخته است.')})
  }
  partition(list);method=L('Local DETR masks','تفکیک محلی DETR')
 }
 async function load(){
  parse(query);phase(0);
  if(file&&(file.size>50*1024**2||/svg/i.test(file.type)))throw Error('Use a raster image below 50 MB.');
  const pic=new Image(),url=file?URL.createObjectURL(file):path+'viaduct.svg';
  pic.src=url;
  try{await pic.decode()}finally{if(file)URL.revokeObjectURL(url)}
  if(!active)return;
  xres=pic.naturalWidth;yres=pic.naturalHeight;
  const ratio=xres/yres;
  if(ratio>5||ratio<.2||!xres||!yres)throw Error('Use a less extreme aspect ratio.');
  c.width=1200;c.height=Math.round(1200/ratio);c.style.width='min(100%,'+(58*ratio)+'vh)';c.style.margin='auto';src=canvas(c.width,c.height);src.getContext('2d').drawImage(pic,0,0,c.width,c.height);
  const scale=76/Math.max(xres,yres);w=Math.round(xres*scale);h=Math.round(yres*scale);
  const small=canvas(w,h),p=small.getContext('2d');p.imageSmoothingQuality='high';p.drawImage(src,0,0,w,h);
  bytes=p.getImageData(0,0,w,h).data;
  phase(0);image();
  const started=performance.now();
  materials=(await (await fetch(path+'scene_materials.json')).json()).filter(m=>m.id!=='water');
  if(!active)return;
  if(!file){
   method=L('Color mask · synthetic example','تفکیک رنگی · مثال مصنوعی');
   const mask=Uint8Array.from({length:w*h},(_,i)=>+(bytes[4*i]-bytes[4*i+2]>32));
   partition([{mask,title:L('Arch viaduct','پل قوسی'),material:'stone',reason:L('Limestone density as a proxy for an illustrative masonry profile','چگالی سنگ آهک برای مدل بنایی')}])
  }else{
   foot.textContent=connected?L('Requesting a vision proposal…','دریافت پیشنهاد مدل بینایی…'):L('Loading local segmentation. The model downloads on first use.','بارگذاری مدل برای تفکیک محلی…');
   try{await semantic()}catch{method=L('Vision unavailable','مدل بینایی در دسترس نیست')}
   if(!active)return;
   if(!objects.length){
    method=(connected?L('No vision masks · ','بدون تفکیک مدل بینایی · '):'')+L('Color regions · no semantic labels','نواحی رنگی · بدون برچسب معنایی');
    partition(AtlasRegions.detect(bytes,w,h).map((mask,i)=>({mask,material:'concrete',title:L('Region ','ناحیه ')+(i+1),reason:L('Color boundary only. Concrete is a reference scenario, actual material unknown.','فقط مرز رنگی. بتن فرضی است و جنس واقعی مشخص نیست.')})))
   }
  }
  if(!objects.length)throw Error(L('No distinct solid could be separated. Try a clear profile or trace a region in the object studio.','جسم مشخصی یافت نشد. مرز را در استودیو رسم کنید.'));
  if(!reduce)await wait(Math.max(0,850-performance.now()+started));
  if(active)await run()
 }
 c.onclick=e=>{
  if(!loaded||current!==4)return;
  const rect=c.getBoundingClientRect(),x=(e.clientX-rect.left)/rect.width,y=(e.clientY-rect.top)/rect.height,i=Math.floor(y*h)*w+Math.floor(x*w);
  const p=cells.find(n=>n.i===i);paint(4);probe(p);
  if(p){const [u,v]=locate(i);g.strokeStyle='#fff';g.lineWidth=3;g.strokeRect(u,v,c.width/w,c.height/h)}
 };
 $('replay').onclick=()=>{image();phase(0);run().catch(err)};
 stepsUI.forEach((b,k)=>b.onclick=()=>{if(loaded)show(k)});
 $('field').onchange=()=>{field=$('field').value;range();show(4)};
 $('new').onclick=exit;if(file)$('manual').onclick=studio;
 $('py').onclick=async()=>{try{save('scene_stress.py',await AtlasGravityPython(regions.map(z=>z.parameters),path))}catch(e){note.textContent=e.message}};
 $('data').onclick=()=>save('scene_stress.json',{type:'Conditional self-weight estimate',units:'MPa',image_size_px:[xres,yres],grid:[w,h],image_width_m:width,coordinates:'x right, y down. i=floor(x * nx / image width), j=floor(y * ny / image height). Local index = (j - oy) * region.nx + i - ox. Cells outside masks are unknown.',tensor:'[xx,xy,0;xy,yy,0;0,0,0]',method,regions});
 $('png').onclick=()=>{paint(4);c.toBlob(b=>save('scene_stress.png',b))};
 const input=$('revise').querySelector('input');
 $('send').title=L('Revise','اصلاح');
 $('send').onclick=()=>{const q=input.value.trim();if(!parse(q)){note.textContent=L('Specify image width in m or mm, or a material such as timber, steel or concrete.','عرض را به متر یا میلی‌متر یا جنس ماده را مشخص کنید.');return}
  host.dispatchEvent(new CustomEvent('atlas-revision',{detail:{text:q}}));input.value='';run().catch(err)};
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)$('send').click()};
 load().catch(err);
 return ()=>{active=false;cycle++;abort.abort();worker?.terminate()}
}
scope.AtlasScenery={start};
})(globalThis);
