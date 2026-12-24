/* Whole-frame mechanics playback. Media stays on this device. */
(function(scope){
'use strict';
const sequential=[[37,44,130],[20,143,242],[15,210,185],[249,224,68],[242,62,30]],diverging=[[38,84,224],[74,184,251],[242,241,237],[255,159,63],[214,33,42]];
function palette(colors){
 return Array.from({length:256},(_,j)=>{
  const t=4*j/255,k=Math.min(3,Math.floor(t));
  return colors[k].map((v,i)=>Math.round(v+(colors[k+1][i]-v)*(t-k)))
 })
}
const seq=palette(sequential),div=palette(diverging);
const finite=Number.isFinite,fmt=x=>finite(x)?Number(x.toPrecision(3)).toString():'—';
const stamp=v=>(Math.floor(v/60)||0)+':'+String(Math.floor(v%60)||0).padStart(2,'0');
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const canvas=()=>document.createElement('canvas');
function save(data,name){
 const a=document.createElement('a');a.href=URL.createObjectURL(typeof data==='string'?new Blob([data]):data);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),20000)
}
const size=10,keys=['x','y','u','v','q','exx','eyy','exy','rotation','acceleration'];
function pack(r,time){
 const data=new Float32Array(size*r.valid);let j=0;
 for(const p of r.points)for(const k of keys)data[j++]=p[k]??NaN;
 return {time,dt:r.dt,cu:r.camera_u,cv:r.camera_v,data}
}
function get(row,i,settings,scale){
 const a=row.data,metric=settings.metric;
 if(metric==='speed'){
  const x=settings.stabilize?row.cu:0,y=settings.stabilize?row.cv:0;
  return x==null||y==null?NaN:Math.hypot(a[i+2]-x,a[i+3]-y)*scale/row.dt
 }
 if(metric==='confidence')return a[i+4]*100;
 if(metric==='acceleration')return a[i+9]*scale;
 if(metric==='rotation')return a[i+8]*180/Math.PI;
 const x=a[i+5],y=a[i+6],z=a[i+7],d=x+y,span=Math.hypot(x-y,2*z);
 if(metric==='principal')return 50*(d+span);
 if(metric==='minor')return 50*(d-span);
 if(metric==='divergence')return d*100;
 if(metric==='shear')return span*100;
 const nu=settings.nu,k=settings.E/(1-nu*nu),xx=k*(x+nu*y),yy=k*(y+nu*x),xy=k*(1-nu)*z;
 return Math.sqrt(xx*xx-xx*yy+yy*yy+3*xy*xy)
}
function start({host,path,L,esc,preset='',home}){
 const I=AtlasChat.icon,$=id=>host.querySelector('#mo-'+id);
 const metrics={
  speed:[L('Speed','سرعت'),'px/s','Apparent speed'],acceleration:[L('Acceleration','شتاب'),'px/s²','Apparent acceleration'],
  principal:[L('Major strain','کرنش بیشینه'),'%','Major strain'],minor:[L('Minor strain','کرنش کمینه'),'%','Minor strain'],
  shear:[L('Shear strain','کرنش برشی'),'%','Maximum shear strain'],divergence:[L('Dilation','اتساع'),'%','Strain trace'],
  rotation:[L('Rotation','چرخش'),'°','In-plane rotation'],vm:[L('von Mises proxy','تخمین فون‌مایزز'),'MPa','von Mises proxy'],
  confidence:[L('Tracking quality','کیفیت ردیابی'),'%','Match quality']
 };
 const samples={bouncing:[L('Two moving bodies','دو جسم متحرک'),'multibody.mp4','motion-preview.jpg'],stretch:[L('Tension test','کشش'),'coupon.webm','strip-preview.jpg']};
 let v,rec,stream,dead=false,mode='start',objectURL='',w,h,scale=1,flow,rows=[],timeline=null,currentRow=null,count=0,prev=-1,target=24,callback=0,epoch=0,handle=0,downloadWhenDone=false,blob=null,source='',requestReplay=false,activeKey='',cancelled=false;
 let writer=null,renderId=0,second=null,exact=false;
 const small=canvas(),ctx=small.getContext('2d',{willReadFrequently:true}),heat=canvas(),hg=heat.getContext('2d');
 const cfg={metric:'speed',limit:300,opacity:.72,E:1000,nu:.3,stabilize:false,step:8,fps:24};
 const choose=L('Choose video','انتخاب ویدیو');
 host.innerHTML=`<div class="mov">
  <input id="mo-file" type="file" accept="video/*" hidden>
  <div id="mo-home">
   <h2>${L('See the mechanics of motion','مکانیک حرکت را ببینید')}</h2>
   <p>${L('Turn a video into animated heatmaps of speed, strain and rotation.','ویدیو را به نقشه‌های متحرک سرعت، کرنش و چرخش تبدیل کنید.')}</p>
   <button id="mo-choose">${I('video',22)}<span>${L('Drop a video here','ویدیو را اینجا رها کنید')}</span><b>${choose} ${I('up',17)}</b></button>
   <div class="ac-demos">${Object.entries(samples).map(([key,a])=>`<button data-motion="${key}"><img src="${path+a[2]}" alt=""><span>${a[0]}</span></button>`).join('')}</div>
   <div class="mo-private">${L('Processed on this device','پردازش روی همین دستگاه')}</div>
  </div>
  <section id="mo-view" hidden>
   <div class="mo-title"><button id="mo-back">${I('plus',18)}${L('New video','ویدیو جدید')}</button><strong id="mo-name"></strong><button id="mo-export" disabled>${L('Save video','ذخیره ویدیو')} ↓</button></div>
   <div class="mo-fields">${Object.entries(metrics).map(([k,a])=>`<button data-metric="${k}" aria-pressed="${k==='speed'}">${a[0]}</button>`).join('')}</div>
   <div id="mo-screen"><canvas id="mo-frame" aria-label="${L('Video heatmap. Select a point to inspect it.','برای نمایش مقدار یک نقطه را انتخاب کنید.')}"></canvas>
   <div class="mo-timeline"><button id="mo-play" disabled aria-label="${L('Play or pause','پخش یا توقف')}">▶</button><input id="mo-seek" type="range" min="0" step="0.01" max="1" value="0" disabled aria-label="${L('Video time','زمان ویدیو')}"><output id="mo-time"></output></div></div>
   <div class="mo-note"><span id="mo-progress" role="status"></span><span id="mo-probe"></span></div>
   <div id="mo-caution"></div>
   <div id="mo-material" hidden>${L('Assumed uniform elasticity','الاستیسیتهٔ همگن فرضی')} <label>E <input id="mo-e" type="number" min="0.001" max="1000000" value="1000" step="any"> MPa</label><label>ν <input id="mo-nu" type="number" min="-0.9" max="0.499" step=".01" value="0.3"></label></div>
   <div class="mo-adjust">
    <label>${L('Overlay','پوشش')} <input type="range" id="mo-alpha" min="0" max="100" value="72"></label>
    <label id="mo-cam"><input type="checkbox" id="mo-stable"> ${L('Subtract median motion','کسر حرکت میانه')}</label>
    <button id="mo-original" aria-pressed="false">${L('Original','تصویر اصلی')}</button>
    <button id="mo-python" disabled>Python ↓</button>
   </div>
   <details><summary>${L('How to read the heatmaps','روش خواندن نقشه‌ها')}</summary>
    <p>${L('The tracker compares successive images across the entire frame. A small transformer scores neighboring tracks before fitting the local strain and rotation. Untracked areas keep the original image. All motion is projected onto the camera plane.','ردیاب فریم‌های متوالی را مقایسه می‌کند. ترنسفورمر پیش از تخمین کرنش و چرخش، حرکت همسایه‌ها را وزن‌دهی می‌کند. مناطق فاقد داده رنگ نمی‌گیرند.')}</p>
    <p id="mo-detail"></p>
    <p>${L('Speed and acceleration are in source pixels. Strain and rotation are relative to the preceding analyzed frame. Dilation is the strain trace. Color limits use a high percentile, so extreme values saturate. Camera movement, occlusion and perspective can dominate. The model has no human tissue or injury validation.','سرعت و شتاب بر حسب پیکسل و کرنش و چرخش نسبت به فریم قبلی‌اند. حرکت دوربین، پرسپکتیو و انسداد می‌توانند نتایج را تغییر دهند. مدل برای بافت انسانی تأیید نشده است.')}</p>
    <p>${L('Exports are silent. The Python export renders an MP4 from your original file and can save numerical fields for every processed frame.','خروجی بدون صداست. پایتون از فایل اصلی ویدیوی MP4 و داده‌های هر فریم را می‌سازد.')}</p>
    <div class="mo-links"><a href="${path}video_model.txt" target="_blank">${L('Transformer tests','آزمون مدل')} ↗</a><a href="${path}multibody_check.txt" target="_blank">${L('Two-body check','آزمون دو جسم')} ↗</a><a href="${path}video_export.txt" target="_blank">${L('Python guide','پایتون')} ↗</a><a href="${path}train_field.py" download>${L('Training code','کد آموزش')} ↓</a></div>
   </details>
  </section><p id="mo-error" role="alert"></p></div>`;
 const c=$('frame'),msg=t=>{$('progress').textContent=t};
 const buttons=[...host.querySelectorAll('[data-metric]')];
 const signed=()=>['principal','minor','divergence','rotation'].includes(cfg.metric);
 const orig=()=>$('original').getAttribute('aria-pressed')==='true';
 const hideUnknown=()=>{if($('probe'))$('probe').textContent=''};
 const warning=()=>{
  const m=cfg.metric;
  $('cam').hidden=m!=='speed';$('material').hidden=m!=='vm';
  $('caution').textContent=m==='vm'?L('Illustrative inter-frame stress change. Assumes an elastic, flat surface with a single modulus. Absolute stress and internal loads are unknown.','تخمین تغییر تنش با فرض سطح تخت الاستیک با مدول یکسان. تنش مطلق و بارهای داخلی نامشخص‌اند.'):
   m==='confidence'?L('Image matching quality only. This is not a probability of correct strain.','فقط کیفیت تطبیق تصویر را نشان می‌دهد.'):
   m==='speed'||m==='acceleration'?L('Apparent motion in the image plane. Uncolored areas lack reliable tracks.','حرکت ظاهری در صفحه تصویر. نواحی بدون ردیابی معتبر بی‌رنگ‌اند.'):L('Apparent change between analyzed frames. Perspective and rigid motion can look like deformation.','تغییر ظاهری بین فریم‌ها. پرسپکتیو و حرکت می‌توانند شبیه تغییر شکل دیده شوند.')
 };
 function at(t){
  let l=0,r=rows.length;
  while(l<r){const m=(l+r)>>1;if(rows[m].time<=t+.001)l=m+1;else r=m}
  return rows[l-1]||null
 }
 function limits(){
  if(cfg.metric==='confidence'){cfg.limit=100;return}
  const nums=[];
  for(let j=0;j<rows.length;j+=Math.max(1,Math.floor(rows.length/75))){
   const r=rows[j];for(let i=0;i<r.data.length;i+=size){
    const a=Math.abs(get(r,i,cfg,scale));if(finite(a))nums.push(a)
   }
  }
  const min={speed:2,acceleration:5,principal:.2,minor:.2,shear:.35,divergence:.25,rotation:.2,vm:cfg.E*.001};
  if(nums.length)cfg.limit=Math.max(min[cfg.metric],nums.sort((a,b)=>a-b)[Math.floor((nums.length-1)*.985)]);
  else cfg.limit=min[cfg.metric]
 }
 function paint(row,time,video=v,out=c,layer=out.getContext('2d')){
  if(!video||video.readyState<2)return;
  const g=layer,W=out.width,H=out.height-timeline,sgn=signed(),lut=sgn?div:seq;
  g.fillStyle='#0d141e';g.fillRect(0,0,W,out.height);g.drawImage(video,0,0,W,H);
  let valid=0;
  if(row&&heat.width&&heat.height&&!orig()){
   const m=hg.createImageData(heat.width,heat.height),pix=m.data,a=row.data;
   for(let i=0;i<a.length;i+=size){
    const val=get(row,i,cfg,scale);
    if(!finite(val))continue;
    const idx=4*((a[i]-flow.left)/cfg.step+(a[i+1]-flow.top)/cfg.step*heat.width);
    const j=clamp(Math.round(255*(sgn?.5+.5*val/cfg.limit:val/cfg.limit)),0,255);
    const rgb=lut[j];pix[idx]=rgb[0];pix[idx+1]=rgb[1];pix[idx+2]=rgb[2];pix[idx+3]=255;valid++
   }
   hg.putImageData(m,0,0);g.globalAlpha=cfg.opacity;g.imageSmoothingEnabled=true;
   g.drawImage(heat,(flow.left+.5-cfg.step/2)*W/w,(flow.top+.5-cfg.step/2)*H/h,flow.nx*cfg.step*W/w,flow.ny*cfg.step*H/h);
   g.globalAlpha=1
  }
  const [_,unit,desc]=metrics[cfg.metric],font=W<720?Math.max(12,Math.floor(W*.028)):Math.floor(W*.019);
  g.textAlign='left';g.fillStyle='#f0f5fa';g.font='500 '+font+'px system-ui';
  const y=H+timeline*.61;
  const caption=orig()?'Original':(cfg.stabilize&&cfg.metric==='speed'?'Relative speed':desc)+'  /  '+unit;
  g.fillText(caption,W*.025,y,W*.385);
  g.textAlign='right';
  if(valid){
   const n=cfg.limit;g.fillText(sgn?'−'+fmt(n):'0',W*.516,y,W*.09);
   for(let i=0;i<256;i++){g.fillStyle='rgb('+lut[i].join(',')+')';g.fillRect(W*(.54+.30*i/256),H+timeline*.425,W*.30/256+1,timeline*.18)}
   g.fillStyle='#f0f5fa';g.fillText(fmt(n),W*.973,y,W*.11)
  }else if(!orig())g.fillText(!row||row.dt<=0?'Reference frame':'Insufficient tracks',W*.97,y,W*.53);
  if(video!==v)return;
  currentRow=row;
  $('seek').value=time;$('time').textContent=stamp(time)+' / '+stamp(v.duration)
 }
 function updateInfo(){
  const valid=rows.reduce((n,r)=>n+r.data.length/size,0);
  msg(valid?L('Select a point to inspect','برای بررسی یک نقطه را انتخاب کنید'):L('No trackable texture. Try a clearer clip.','ویدیو با بافت واضح‌تری بارگذاری کنید.'));
  $('detail').textContent=rows.length+L(' analyzed frames · ',' فریم · ')+w+' × '+h+' px · '+cfg.step+L(' px grid · About ',' پیکسل · حدود ')+fmt(rows.length/v.duration)+' fps. '+L('Motion is measured over local windows. Multiple moving bodies can share the frame. No identities are assigned.','حرکت در پنجره‌های محلی اندازه‌گیری می‌شود. هویت مشخص نمی‌شود.')
 }
 function stopRec(){
  renderId++;writer?.abort();writer=null;exact=false;
  if(second){second.removeAttribute('src');second.load();second=null}
  if(rec&&rec.state!=='inactive'){rec.onstop=null;rec.stop()}
  stream?.getTracks().forEach(t=>t.stop());stream=null;rec=null;downloadWhenDone=false
 }
 function finishRec(){
  if(rec?.state==='recording'){rec.stop();return}
 }
 function invalidate(){
  stopRec();blob=null;cancelled=true;
  $('export').textContent=L('Save video','ذخیره ویدیو')+' ↓';$('export').disabled=mode!=='play'||orig();
  if(mode==='play')updateInfo()
 }
 function record(){
  if(!window.MediaRecorder||!c.captureStream)return false;
  const mime=['video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm','video/mp4'].find(m=>MediaRecorder.isTypeSupported(m));
  if(!mime)return false;
  try{
   const chunks=[];stream=c.captureStream(30);
   const current=rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:5000000});
   rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
   rec.onstop=()=>{
    if(current!==rec||dead)return;
    const b=new Blob(chunks,{type:mime});
    stream?.getTracks().forEach(t=>t.stop());rec=null;stream=null;
    if(b.size>300){blob=b;$('export').textContent=L('Download','دریافت')+' ↓';if(downloadWhenDone)saveVideo();downloadWhenDone=false;updateInfo()}
   };
   rec.start(500);return true
  }catch{stopRec();return false}
 }
 function ready(video,event){
  return new Promise((resolve,reject)=>{
   const abort=()=>{clear();reject(Error('Frame unavailable'))};
   const ok=()=>{clear();resolve()};
   function clear(){clearTimeout(timer);video.removeEventListener(event,ok);video.removeEventListener('error',abort);video.removeEventListener('emptied',abort)}
   const timer=setTimeout(abort,16000);
   video.addEventListener(event,ok);video.addEventListener('error',abort);video.addEventListener('emptied',abort)
  })
 }
 async function seek(video,t){
  if(t===video.currentTime&&video.readyState>=2)return;
  const pending=ready(video,'seeked');video.currentTime=t;await pending
 }
 // Playback callbacks can skip frames on a slow device. Analyze timestamps
 // in order without a real-time deadline. CFR MP4 rates come from stts.
 async function analyze(clip,rate){
  if(dead||clip!==v)return;
  target=Math.min(rate,30,Math.max(.25,Math.ceil(7200/v.duration)));
  if(rate>target)target=rate/Math.ceil(rate/target);
  cfg.fps=target;
  const len=Math.max(1,Math.round(v.duration*target));
  cfg.step=clamp(Math.ceil(Math.sqrt(w*h*len/2000000)),8,48);
  flow=AtlasFlow.create(w,h,cfg.step);heat.width=flow.nx;heat.height=flow.ny;
  mode='analyze';
  for(let j=0;j<len;j++){
   const t=j/target;
   if(dead||clip!==v)return;
   const sourceTime=j?Math.min(v.duration-.0001,t+.15/rate):0;
   await seek(clip,sourceTime);
   if(dead||clip!==v)return;
   tick(t);rows[rows.length-1].sourceTime=sourceTime;
   msg(L('Tracking motion','ردیابی حرکت')+' · '+(j+1)+' / '+len)
  }
  if(!dead&&clip===v)finish()
 }
 async function encode(){
  if(!v||exact||rec||mode!=='play'||orig())return;
  const id=++renderId,clip=v;
  exact=true;
  try{
   const encoder=await scope.AtlasWebM?.create(c.width,c.height,cfg.fps);
   if(id!==renderId||dead){encoder?.abort();return}
   if(!encoder)throw Error('Encoding not supported');
   writer=encoder;
   const output=canvas();output.width=c.width;output.height=c.height;
   const src=second=document.createElement('video');
   src.muted=true;src.playsInline=true;src.preload='auto';
   const initialized=ready(src,'loadeddata');src.src=clip.src;await initialized;
   for(let j=0;j<rows.length;j++){
    if(id!==renderId||dead)return;
    const r=rows[j];await seek(src,r.sourceTime);
    if(id!==renderId||dead)return;
    paint(r,r.time,src,output);await encoder.add(output,r.time);
    if(id===renderId&&!dead)msg(L('Rendering video','ساخت ویدیو')+' · '+(j+1)+' / '+rows.length)
   }
   const result=await encoder.finish(clip.duration);
   if(id!==renderId||dead)return;
   writer=null;exact=false;blob=result;second=null;src.removeAttribute('src');src.load();
   $('export').textContent=L('Download','دریافت')+' ↓';if(downloadWhenDone)saveVideo();downloadWhenDone=false;updateInfo()
  }catch(e){
   if(dead||id!==renderId)return;
   const auto=downloadWhenDone;stopRec();downloadWhenDone=auto;resume(true)
  }
 }
 function saveVideo(){if(blob)save(blob,'mechanics-'+cfg.metric+(blob.type.startsWith('video/mp4')?'.mp4':'.webm'))}
 function tick(t){
  if(dead||!v||v.readyState<2)return;
  if(mode==='analyze'){
   if(prev>=0&&t-prev<.91/target)return;
   ctx.drawImage(v,0,0,w,h);
   const rgba=ctx.getImageData(0,0,w,h).data;
   const r=flow.push(rgba,t);
   if(r.valid)AtlasField.apply(r,cfg.step,rgba,w,h);
   prev=t;const row=pack(r,t);rows.push(row);count++;
   if(count===3||count%12===0)limits();
   paint(row,t);msg(L('Tracking motion','ردیابی حرکت')+' · '+Math.min(100,Math.round(100*t/v.duration))+'%')
  }else if(mode==='play'){
   paint(at(t),t);
   if(rec?.state==='recording')msg(L('Rendering video','ساخت ویدیو')+' · '+Math.min(100,Math.round(100*t/v.duration))+'%')
  }
 }
 function loop(id){
  if(dead||!v||id!==epoch||v.ended||v.paused)return;
  if(v.requestVideoFrameCallback){
   callback=v.requestVideoFrameCallback((_,meta)=>{
    if(id!==epoch||!v)return;tick(meta.mediaTime);loop(id)
   })
  }else handle=requestAnimationFrame(()=>{if(id===epoch&&v){tick(v.currentTime);loop(id)}})
 }
 function cancelLoop(){if(v?.cancelVideoFrameCallback&&callback)v.cancelVideoFrameCallback(callback);cancelAnimationFrame(handle);callback=0;handle=0}
 function launch(){
  if(!v)return;hideUnknown();
  cancelLoop();const id=++epoch;
  v.play().then(()=>{if(id===epoch){$('play').textContent='Ⅱ';loop(id)}}).catch(()=>{if(id===epoch){$('play').disabled=false;$('play').textContent='▶';msg(L('Press play to continue','برای ادامه پخش کنید'))}})
 }
 function resume(encode=false){
  if(!v)return;
  v.playbackRate=1;v.currentTime=0;
  if(encode&&!orig()&&!record()){
   $('export').disabled=true;msg(L('Use Python to render an MP4 in this browser.','برای خروجی از پایتون استفاده کنید.'))
  }
  launch()
 }
 function finish(){
  if(!v||dead)return;
  cancelLoop();
  if(mode==='analyze'){
   
   mode='play';limits();
   $('play').disabled=$('seek').disabled=$('python').disabled=false;
   $('export').disabled=orig()||!rows.some(r=>r.data.length);
   updateInfo();resume(false);if(!$('export').disabled&&v.duration<=30)encode()
  }else{
   if(rec)finishRec();
   if(matchMedia('(prefers-reduced-motion:reduce)').matches){$('play').textContent='▶';return}
   resume(false)
  }
 }
 function cancel(){++epoch;cancelLoop();stopRec();if(v){v.onended=v.onerror=v.onloadeddata=v.onseeked=null;v.pause();v.removeAttribute('src');v.load();v=null}
  if(objectURL)URL.revokeObjectURL(objectURL);objectURL='';rows=[]
 }
 function fail(text){$('error').textContent=text;msg('');cancel()}
 function open(input){
  cancel();blob=null;prev=-1;count=0;currentRow=null;mode='load';cfg.limit=300;hideUnknown();$('error').textContent='';
  $('home').hidden=true;$('view').hidden=false;
  const file=typeof input!=='string',src=file?(objectURL=URL.createObjectURL(input)):path+samples[input][1];
  source=file?input.name:samples[input][0];activeKey=file?'':input;
  $('name').textContent=source;$('time').textContent='';$('seek').value=0;
  $('play').disabled=$('seek').disabled=$('python').disabled=$('export').disabled=true;
  $('export').textContent=L('Save video','ذخیره ویدیو')+' ↓';
  msg(L('Opening video…','در حال گشودن ویدیو…'));
  const fps=file&&scope.AtlasVideoTimes?AtlasVideoTimes.fps(input).catch(()=>null):Promise.resolve(file?null:24);
  const clip=v=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';
  v.onerror=()=>fail(L('This browser could not decode the file. Try a local MP4 or WebM.','امکان پخش این ویدیو نیست. فایل دیگری انتخاب کنید.'));
  v.onloadeddata=()=>{
   if(dead||v!==clip||mode!=='load')return;
   if(!(v.duration>0&&finite(v.duration)))return fail(L('This video needs a finite duration.','مدت ویدیو مشخص نیست.'));
   const W=v.videoWidth,H=v.videoHeight;
   scale=Math.max(1,Math.max(W,H)/320);w=Math.round(W/scale);h=Math.round(H/scale);
   if(Math.min(w,h)<32)return fail(L('Use a larger frame or less extreme aspect ratio.','تصویر بزرگتری انتخاب کنید.'));
   const resize=Math.max(1,Math.max(W,H)/1440);
   c.width=Math.max(480,2*Math.round(W/resize/2));timeline=Math.round(c.width*.066/2)*2;
   c.height=2*Math.round(c.width*H/W/2)+timeline;
   c.style.width='min(100%,'+(c.width/c.height*59)+'dvh)';
   small.width=w;small.height=h;
   $('seek').max=v.duration;
   if(activeKey)history.replaceState(null,'','#'+activeKey);else history.replaceState(null,'',location.pathname);
   mode='scanning';
   fps.then(rate=>analyze(clip,rate>0?rate:24)).catch(e=>{if(v===clip&&!dead)fail(L('Video frames could not be read. Try a locally saved MP4.','فریم‌ها خوانده نشدند. MP4 را امتحان کنید.'))})
  };
  v.onended=()=>{if(mode==='play')finish()};
  v.onseeked=()=>{if(v===clip&&mode==='play'&&v.paused)paint(at(v.currentTime),v.currentTime)};
  v.src=src;warning();window.scrollTo(0,0)
 }
 function upload(f){if(!f)return;if(!(f.type.startsWith('video/')||/\.(mp4|m4v|mov|webm|ogv)$/i.test(f.name))){$('error').textContent=L('Choose a video file.','یک ویدیو انتخاب کنید.');return}open(f)}
 $('choose').onclick=()=>$('file').click();$('file').onchange=e=>{upload(e.target.files[0]);e.target.value=''};
 const over=e=>{if(!e.dataTransfer?.types.includes('Files'))return;e.preventDefault();$('choose').classList.add('overfile')};
 const drop=e=>{if(!e.dataTransfer?.files.length)return;e.preventDefault();$('choose').classList.remove('overfile');upload(e.dataTransfer.files[0])};
 const leave=()=>{$('choose').classList.remove('overfile')};
 window.addEventListener('dragover',over);window.addEventListener('drop',drop);window.addEventListener('dragleave',leave);
 host.querySelectorAll('[data-motion]').forEach(b=>b.onclick=()=>open(b.dataset.motion));
 $('back').onclick=home;
 function adjust(){
  if(!v)return;
  hideUnknown();invalidate();limits();warning();paint(at(v.currentTime),v.currentTime)
 }
 buttons.forEach(b=>b.onclick=()=>{cfg.metric=b.dataset.metric;buttons.forEach(q=>q.setAttribute('aria-pressed',b===q));$('original').setAttribute('aria-pressed','false');adjust()});
 $('original').onclick=()=>{$('original').setAttribute('aria-pressed',!orig());adjust()};
 $('alpha').oninput=e=>{cfg.opacity=+e.target.value/100;adjust()};
 $('stable').onchange=e=>{cfg.stabilize=e.target.checked;adjust()};
 for(const [id,k] of [['e','E'],['nu','nu']])$(id).onchange=()=>{
  const x=$(id).valueAsNumber;
  if(finite(x)&&x>=+$(id).min&&x<=+$(id).max)cfg[k]=x;else $(id).value=cfg[k];
  adjust()
 };
 $('play').onclick=()=>{
  if(!v)return;
  if(v.paused){if(v.ended)v.currentTime=0;launch()}else{if(rec)invalidate();cancelLoop();++epoch;v.pause();$('play').textContent='▶'}
 };
 $('seek').oninput=e=>{if(!v)return;if(rec)invalidate();if(!v.paused)$('play').click();hideUnknown();v.currentTime=+e.target.value};
 c.onclick=e=>{
  if(mode!=='play'||!v||!currentRow||orig())return;
  if(!v.paused)$('play').click();
  const rect=c.getBoundingClientRect(),x=(e.clientX-rect.left)/rect.width*w,y=(e.clientY-rect.top)/rect.height*h*c.height/(c.height-timeline);
  const row=currentRow,a=row.data;let nearest=cfg.step*.8,n=-1;
  for(let i=0;i<a.length;i+=size){const t=Math.hypot(a[i]+.5-x,a[i+1]+.5-y);if(t<nearest){n=i;nearest=t}}
  const val=n<0?NaN:get(row,n,cfg,scale);
  $('probe').textContent=!finite(val)?L('No tracked sample','نمونه نامشخص'):fmt(val)+' '+metrics[cfg.metric][1]+' · '+L('quality ','کیفیت ')+fmt(100*a[n+4])+'%'
 };
 $('export').onclick=()=>{
  if(blob)return saveVideo();
  if(!v||orig()||mode!=='play')return;
  downloadWhenDone=true;
  if(!rec&&!exact)encode();
  if(rec||exact)$('export').textContent=L('Saving…','ذخیره…')
 };
 $('python').onclick=async()=>{
  try{save(await AtlasVideoPython(cfg,path),'overlay.py')}
  catch(e){$('error').textContent=e.message}
 };
 if(Object.hasOwn(samples,preset))open(preset);
 return ()=>{dead=true;cancel();window.removeEventListener('dragover',over);window.removeEventListener('dragleave',leave);window.removeEventListener('drop',drop)}
}
scope.AtlasMotion={start}
})(globalThis);
