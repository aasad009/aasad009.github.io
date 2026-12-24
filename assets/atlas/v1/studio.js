/* Local scene editor. Only an explicit model request transmits selected frames. */
(function(scope){
'use strict';
const A=scope.AtlasMasks,S=scope.AtlasScene;
const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const onload=(v,name)=>new Promise((yes,no)=>{v.addEventListener(name,yes,{once:true});v.onerror=()=>no(Error('Could not decode this media file.'))});
const clamp=x=>Math.max(0,Math.min(1,x)),sleep=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
const point=p=>Array.isArray(p)&&p.length===2&&p.every(v=>Number.isFinite(v)&&v>=0&&v<=1);
function download(name,obj,type='application/json'){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([typeof obj==='string'?obj:JSON.stringify(obj)],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
const local=()=>['127.0.0.1','localhost','[::1]'].includes(location.hostname);
async function modelInfo(){
 if(!local())return null;
 try{const r=await fetch('/atlas-vision');if(r.ok){const m=await r.json();if(m.enabled)return m.model}}catch{}
 return null
}
async function agent(prompt,frames,assembly=false){
 const r=await fetch('/atlas-vision',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...(assembly?{assembly:true}:{}),prompt,frames:frames.map(f=>f.img.toDataURL('image/jpeg',.86)),width:frames[0]?.img.width||0,height:frames[0]?.img.height||0})});
 const data=await r.json();if(!r.ok)throw Error(data.error||'Vision request failed');return data
}
function studio({host,file,files=[],connected=false,query='',preset='',draft,all,L,esc,path,volume,exit}){
 const $=id=>host.querySelector('#vs-'+id),msg=t=>{$('msg').textContent=t},invalidate=()=>{assemblyResult=null;result=null;showOutput(false);if(view==='stress'||view==='span')view='mask'};
 const button=(id,t,main='')=>`<button type="button" id="vs-${id}" class="${main}">${t}</button>`;
 const field=(id,title,v)=>`<label>${title}<input id="vs-${id}" type="number" dir="ltr" step="any" value="${v}"></label>`;
 const opt=arr=>arr.map(([x,t])=>`<option value="${esc(x)}">${esc(t)}</option>`).join('');
 const select=(id,title,arr)=>`<label>${title}<select id="vs-${id}">${opt(arr)}</select></label>`;
 const sides=[['left',L('Left','چپ')],['right',L('Right','راست')],['top',L('Top','بالا')],['bottom',L('Bottom','پایین')]];
 const measured=all.filter(r=>['Tensile modulus','Effective Young’s modulus'].includes(r.quantity));
 const names=[...new Set(measured.map(r=>r.site))];
 host.innerHTML=`<section class="vs">
 <div class="vsh"><div><div class="over">${L('Image · Video · Text','عکس · ویدیو · متن')}</div><h2>${L('Mechanics studio','استودیوی مکانیک')}</h2></div>
 <div class="vbuttons">${button('back',L('← New case','مسئلهٔ جدید'))}${button('replace',L('Open media','باز کردن فایل'))}<input hidden type="file" id="vs-file" accept="image/*,video/*"></div></div>
 <div class="vgrid"><div class="vleft"><div hidden id="vs-movie"></div><div id="vs-static">
 <div class="vview"><div class="vbuttons" id="vs-views">${[['mask',L('Source','تصویر')],['solid',L('3D model','مدل سه‌بعدی')],['stress',L('Stress','تنش')],['span',L('Uncertainty','عدم قطعیت')]].map(([k,t])=>button(k,t)).join('')}${button('orbit','↺')}</div>
 <div id="vs-holder"><canvas id="vs-img" aria-label="Object and field overlay"></canvas><canvas id="vs-render" width="1040" height="640" hidden aria-label="Drag to rotate the extruded model"></canvas></div>
 <div class="vlegend" id="vs-legend" dir="ltr"></div><div id="vs-readout" dir="auto"></div>
 <div class="vbuttons" id="vs-frames"></div><div id="vs-scrub" hidden><input type="range" id="vs-time" min="0" step=".02" value="0"><output id="vs-at"></output></div></div>
 <div class="vbuttons" id="vs-pick">${button('auto',L('Re-detect','شناسایی مجدد'))+button('trace',L('Trace outline','رسم مرز'))+button('close',L('Finish trace','اتمام رسم'))+button('fix',L('Set support','تعیین تکیه‌گاه'))+button('pull',L('Set load','تعیین بار'))+button('inspect',L('Inspect','بررسی'))}</div>
 <p id="vs-msg" role="status"></p>
 <div id="vs-output" hidden><div class="vstats" id="vs-stats"></div><p id="vs-warn"></p></div>
 <div class="vbuttons" id="vs-export">${button('py',L('Python ↓','پایتون ↓'),'primary')+button('obj','OBJ ↓')+button('request','Agent JSON ↓')+button('case','Case JSON ↓')+button('json',L('Fields ↓','میدان‌ها ↓'))+button('pic','PNG ↓')}</div>
 <details><summary>${L('Geometry, solver and export notes','هندسه، حلگر و خروجی')}</summary><p>${L('Orbit with drag and zoom with the wheel. The 3D surface is a constant-depth extrusion. Static plane stress assumes a thin, flat, linearly elastic body under in-plane load. Each frame is independent. The mesh follows the sampled outline. Refine it to check local peaks.','برای چرخش بکشید. مدل حجم با ضخامت ثابت است. حل تنش صفحه‌ای ایستا، خطی و درون صفحه است. هر فریم مستقل است. شبکه را برای بررسی قله‌ها ریزتر کنید.')}</p>
 <p>${L('Run the exported Python to write VTK, DXF, STL, GLB and CSV to a new directory.','با اجرای پایتون فایل‌های VTK، DXF، STL، GLB و CSV را بسازید.')}</p><pre dir="ltr">python -m pip install numpy scipy
python atlas_solid.py --out new_results</pre><a href="${path}solid.txt" target="_blank">${L('Formulation and checks ↗','روش و آزمون‌ها ↗')}</a></details>
 </div></div><div class="vpanel">
 <div class="over">${L('Prepared case · Initial state','مسئله آماده · حالت اولیه')}</div>
 <h3 id="vs-pose">${L('Model at t = 0','مدل در t = 0')}</h3><div id="vs-method" hidden>${select('methodsel',L('Video analysis','تحلیل ویدیو'),[['dic',L('Track surface strain · DIC','کرنش سطحی · DIC')],['patch',L('Patch transformer · experimental','ترنسفورمر موضعی · آزمایشی')],['beam',L('Beam transformer · experimental','ترنسفورمر تیر · آزمایشی')],['fe',L('Forward static simulation','حل ایستای مستقیم')]])}
 <small id="vs-help"></small><div id="vs-beamlinks" hidden><a href="${path}beam_estimate.mp4" target="_blank">${L('Watch comparison','ویدیوی مقایسه')} ↗</a> · <a href="${path}beam.txt" target="_blank">${L('Beam benchmark','آزمون تیر')} ↗</a></div><a href="${path}dic.txt" target="_blank">DIC ↗</a> <a href="${path}model.txt" target="_blank">${L('Transformer tests','آزمون مدل')} ↗</a></div><div id="vs-summary"></div>
 <div id="vs-counts"></div>
 <p id="vs-advice"></p>
 <small id="vs-notice">${L('Calculate uses the displayed assumptions for a static snapshot. Verify scale, thickness and load.','محاسبه برای یک لحظهٔ ایستا از فرض‌های نمایش داده شده استفاده می‌کند. مقیاس، ضخامت و بار را بررسی کنید.')}</small>
 <label><textarea id="vs-revtext" rows="2" dir="auto" placeholder="${L('Describe a revision, e.g. set force to 20 N','تغییر را شرح دهید، مثلاً ۲۰ نیوتن')}"></textarea></label>
 <label id="vs-connect"><input id="vs-via" type="checkbox"> ${L('Use connected model for revisions · send text and frames to OpenAI','ارسال متن و فریم به OpenAI برای اصلاح با مدل متصل')}</label>
 <div class="vbuttons vcmd">${button('solve',L('Calculate','محاسبه'),'primary')+button('revise',L('Revise','اصلاح'))}</div><p role="status" id="vs-error"></p>
 <details id="vs-manual"><summary>${L('Object, model and boundary settings','تنظیم جسم، مدل و قیود')}</summary>
 <h3>${L('1  ·  Object and frame','۱ · جسم و فریم')}</h3>
 <div id="vs-group" hidden><div class="vpairs">${select('axis',L('Compression','فشار'),[['x',L('Horizontal','افقی')],['y',L('Vertical','عمودی')]])+field('k',L('Interface · N/mm','تماس · N/mm'),1000)}</div>${button('reverse',L('Reverse order','ترتیب معکوس'))}</div>
 <div id="vs-select"></div>
 <label>${L('Target and instructions','هدف و توضیحات')}<textarea id="vs-prompt" rows="2" dir="auto" maxlength="1500" placeholder="${L('Which object should be analyzed?','کدام جسم بررسی شود؟')}">${esc(query)}</textarea></label>
 <div class="vbuttons">${button('focus',L('Find target','یافتن هدف'))+button('detect',L('Segment with DETR','تفکیک با DETR'))}</div>
 <small>${L('DETR downloads external model files and runs locally. General object labels only. Inspect the mask for missed edges, holes and occlusion.','مدل DETR از اینترنت دریافت می‌شود و محلی اجرا می‌شود. مرز، حفره و پوشیدگی را بررسی کنید.')}</small>
 <details id="vs-ai"><summary>${L('Vision agent · propose geometry and constraints','عامل بینایی · پیشنهاد هندسه و قیود')}</summary>
 <p id="vs-status"></p><div class="vbuttons">${button('agent',L('Send frames to model','ارسال فریم به مدل'),'primary')+button('instruction',L('Copy agent prompt','کپی دستور عامل'))}</div>
 <a href="${path}vision.txt" target="_blank">${L('Connect a multimodal model ↗','اتصال مدل چندرسانه‌ای ↗')}</a>
 <label>${L('Or paste a vision agent’s JSON proposal','یا پیشنهاد JSON عامل را وارد کنید')}<textarea id="vs-draft" rows="2" dir="ltr"></textarea></label>
 ${button('apply',L('Review proposal','بررسی پیشنهاد'))}</details>
 <h3>${L('2  ·  Geometry and material','۲ · هندسه و ماده')}</h3>
 <div class="vpairs">${field('w',L('Object width · mm','عرض · mm'),100)+field('t',L('Thickness · mm','ضخامت · mm'),4)}
 ${select('res',L('Grid · longest side','شبکه · طول'),[[28,'28'],[44,'44'],[64,'64']])+field('dt',L('Thickness ± %','ضخامت ± %'),10)}</div>
 ${select('material',L('Reference for this object','مرجع این شیء'),[['',L('Custom · illustrative values','دلخواه · مقادیر نمونه')],...names.map(s=>[s,s])])}
 <div id="vs-ref"></div><div id="vs-registration" hidden><canvas id="vs-template" width="390" height="160"></canvas><small id="vs-pair"></small></div>
 <div class="vpairs">${field('e','E · MPa',2000)+field('nu','ν',.3)+field('lo','E min · MPa',1500)+field('hi','E max · MPa',2500)}</div>
 <h3>${L('3  ·  Constraints and loading','۳ · قیود و بار')}</h3>
 <div class="vpairs">${select('support',L('Fixed edge','لبه ثابت'),sides)+select('load',L('Loaded edge','لبه بار'),sides)+select('mode',L('Control','کنترل'),[['force',L('Force','نیرو')],['displacement',L('Displacement','جابه‌جایی')]])+field('deg',L('Direction ° ↻','جهت ° ↻'),0)+field('f',L('Force · N','نیرو · N'),10)+field('df',L('Force ± %','نیرو ± %'),20)+field('disp',L('Travel · mm','حرکت · mm'),.1)}</div>
 <div id="vs-bc"></div>
 <small>${L('0° right, 90° down. Cyan marks the fixed support. Orange marks the load. Reset either with its edge menu.','صفر به راست، ۹۰ به پایین. تکیه‌گاه آبی و بار نارنجی است. برای بازنشانی از فهرست استفاده کنید.')}</small>
 </details>
 </div></div></section>`;

 let multi=files.length>1||preset==='assembly',assemblyResult=null,blocked=false,order=[],notes=[],focused=null;
 const perBody=['w','t','dt','e','nu','lo','hi','material','res'];
 const remember=()=>{if(multi&&current()){current().settings=Object.fromEntries(perBody.map(k=>[k,$(k).value]));current().mat=mat;current().registration=registration;current().ref=$('ref').innerHTML}};
 function recall(){
  if(!multi)return;const f=current();if(!f)return;
  for(const [k,v] of Object.entries(f.settings))set(k,v);
  mat=f.mat||null;registration=f.registration||null;
  $('ref').innerHTML=f.ref||'';expose('registration',!!registration);paintRef(null);
 }
 const unsupported=s=>/\b(?:impact\w*|dynam\w*|colli\w*|hit\w*|drop\w*|fall\w*|grasp\w*|slip\w*|slide\w*|sliding|injur\w*|break\w*|twist\w*|rotat\w*|torsion|friction|damage|jump\w*|shock\w*|explod\w*|fracture|crush\w*|swing\w*)\b|برخورد|ضربه|آسیب|رها شدن|سقوط|چرخش|اصطکاک/i.test(s);
 function interaction(q){
  if(!multi)return false;
  const force=q.match(/(\d*\.?\d+)\s*(?:n\b(?!\/)|نیوتن)/i),travel=q.match(/(\d*\.?\d+)\s*mm\s*(?:travel|compression)/i);
  blocked=unsupported(q)||!/(?:compress|squeeze|push|press|stack|sandwich|against|فشار|فشرد)/i.test(q)||/\b(no|not|avoid|without)\b/i.test(q);
  if(force){set('f',+force[1]);set('mode','force')}if(travel){set('disp',+travel[1]);set('mode','displacement')}
  if(/vertical|down|top|bottom|عمودی|پایین/i.test(q))set('axis','y');
  if(/horizontal|left|right|افقی/i.test(q))set('axis','x');
  const match=q.match(/(?:press|push)\s+(?:object\s*)?([1-4])\s+(?:into|against|onto)\s+(?:object\s*)?([1-4])/i);
  if(match&&frames.length===2&&[+match[1],+match[2]].sort().join()==='1,2')order=[+match[2]-1,+match[1]-1];
  return !blocked
 }
 function config(){
  remember();if(blocked)throw Error(L('Describe guided compression, for example “press object 2 against object 1 at 20 N”. Other interactions need a different solver.','فشردن محوری را شرح دهید. برهم‌کنش‌های دیگر نیازمند حلگر دیگری هستند.'));
  const saved=index,bs=[];
  try{
   for(let i of order){
    index=i;recall();if(!obj())throw Error(L('Select an outline for object ','مرز جسم را مشخص کنید ')+(i+1));
    const b=values();b.metadata.object_number=i+1;b.metadata.human_proxy=!!current().human;b.metadata.object_name=current().title||'Profile '+(i+1);bs.push(b)
   }
  }finally{index=saved;recall()}
  const p=bs[0];return {bodies:bs,mode:p.mode,force_N:p.force_N,force_range_N:p.force_range_N,displacement_mm:p.displacement_mm,axis:$('axis').value,contact_stiffness_N_mm:input('k')}
 }
 function comboRender(three){
  const cfg=config(),bs=AtlasAssembly.prepare(cfg),rs=assemblyResult?.fields||bs.map(AtlasSolid.prepare),n=order.indexOf(index);
  params=bs[n];result=assemblyResult?.fields[n]||null;
  if(three)scene.many(bs,rs,cfg.axis,view);else paintImage();
  const sum=k=>rs.reduce((a,r)=>a+r[k],0);
  $('counts').textContent=sum('triangles')+' '+L('triangles','مثلث')+' · '+sum('nodes')+' '+L('nodes','گره')+' · '+(bs.length-1)+' '+L(bs.length===2?'interface':'interfaces','سطح تماس')+' · '+cfg.contact_stiffness_N_mm+' N/mm';
  $('summary').textContent=bs.map((p,i)=>`${i+1}  ·  ${p.metadata.object_name} · ${+p.metadata.human_proxy?L('Human proxy · ','مدل سادهٔ انسان · '):''}${p.metadata.template.name} · E ${p.E_MPa} [${p.E_range_MPa.join('–')}] MPa · ${(p.nx*p.dx_mm).toFixed(1)} × ${p.thickness_mm} mm`).join('\n')+'\n'+(cfg.axis==='x'?L('Left fixed · compression from right','چپ ثابت، فشار از راست'):L('Bottom fixed · compression from above','پایین ثابت، فشار از بالا'))+' · '+(cfg.mode==='force'?cfg.force_N+' N':cfg.displacement_mm+' mm');
  if(result&&view!=='solid'){
   const a=three?rs:[result],max=Math.max(...a.flatMap(r=>view==='span'?r.high_MPa.map((x,i)=>x-r.low_MPa[i]):r.stress_MPa));$('legend').innerHTML='0 <i></i> '+max.toPrecision(4)+' MPa · '+(view==='span'?'max − min':'von Mises')
  }
 }
 async function openMulti(){
  frames=[];const initial=Object.fromEntries(perBody.map(k=>[k,$(k).value]));
  if(files.length){
   for(const src of files){
    if(!src.type.startsWith('image/')||src.type.includes('svg')||src.size>50*1024**2)throw Error('Choose two to four raster images under 50 MB each.');
    const pic=new Image(),u=URL.createObjectURL(src);pic.src=u;
    try{await pic.decode();frames.push(sample(pic))}finally{URL.revokeObjectURL(u)}
   }
  }else{
   for(let i=0;i<2;i++){
    const img=canvas(960,560),g=img.getContext('2d');
    g.fillStyle='#e3e9ed';g.fillRect(0,0,960,560);g.fillStyle=i?'#765985':'#217484';
    if(i)g.fillRect(325,50,310,460);
    else{g.beginPath();g.rect(100,125,760,310);g.moveTo(569,280);g.arc(480,280,89,0,Math.PI*2);g.fill('evenodd')}
    frames.push(sample(img))
   }
   set('prompt',L('Compress object 2 against object 1 horizontally at 20 N.','جسم دوم را با ۲۰ نیوتن به جسم اول فشار بده.'))
  }
  order=frames.map((_,i)=>i);
  frames.forEach((f,i)=>{guess(f);f.title=files.length?L('Photo ','عکس ')+(i+1):L('Plate','صفحه');f.settings={...initial};if(!files.length&&i){Object.assign(f.settings,{w:'28',e:'750',lo:'500',hi:'1000'});f.title=L('Pad','پد')}});
  for(let id of ['fix','pull','support','load','deg'])$(id).closest('label')?$(id).closest('label').hidden=true:expose(id,false);
  expose('group',true);expose('replace',false);
  interaction(AtlasCases.normalize(qval()));
  activeFrame(0);if(connected&&files.length)await ask()
 }
 function applyMulti(d){
  if(d?.task!=='assembly'||!Array.isArray(d.bodies)||d.bodies.length!==frames.length||!Array.isArray(d.order)||d.order.some(n=>!Number.isInteger(n))||[...d.order].sort().join()!==frames.map((_,i)=>i).join()||!['x','y'].includes(d.axis))throw Error('Invalid assembly proposal.');
  const items=d.bodies.map((b,i)=>b.frame===i&&b.outline?.length?polygon(frames[i],b.outline,'vision',String(b.object||'').slice(0,75)):null);
  remember();order=d.order;set('axis',d.axis);
  blocked=d.supported!==true||unsupported(qval())||items.some(a=>!a);
  if(Number.isFinite(d.force_N)&&d.force_N>0)set('f',d.force_N);
  for(let i=0;i<items.length;i++){
   const b=d.bodies[i],a=items[i],f=frames[i];f.chosen=-1;
   if(a){f.objects.unshift(a);f.chosen=0;f.title=a.label||f.title}
   f.human=b.human===true;
   for(const [id,k] of [['w','width_mm'],['t','thickness_mm']])if(Number.isFinite(b[k])&&b[k]>0)f.settings[id]=b[k];
   const rows=measured.filter(r=>r.site===b.template);
   if(rows.length){
    const first=rows[0],fac=first.unit==='Pa'?1e-6:1,e=first.value*fac,s=(first.spread?.value||0)*fac;
    Object.assign(f.settings,{material:first.site,e,lo:Math.min(e-s,...rows.map(r=>r.value*fac)),hi:Math.max(e+s,...rows.map(r=>r.value*fac))});
    f.mat={name:first.site,source_id:rows.map(r=>r.id),doi:first.src.doi,scope:first.limits,assumed:true}
   }
  }
  $('advice').textContent=[...(d.assumptions||[]),...(d.questions||[])].join(' · ').slice(0,950);activeFrame(order[0])
 }

 const movie=AtlasMovie.create($('movie'),L);
 let scan=0;
 function backToSetup(){movie.stop();scan++;expose('movie',false);expose('static',true)}
 const beamMode=()=>!!video&&$('methodsel').value==='beam';
 const inverse=()=>!!video&&$('methodsel').value!=='fe';
 $('methodsel').onchange=()=>{backToSetup();reset();draw()};
 async function runMovie(){
  const ref=frames[0],region=ref.objects[ref.chosen];
  if(!region)throw Error(L('Choose an object in the first frame.','جسم را در فریم نخست انتخاب کنید.'));
  const mask=region.mask,w=ref.data.width,h=ref.data.height,beam=beamMode(),patch=$('methodsel').value==='patch';
  if(patch&&!scope.AtlasPatch)throw Error('Patch model unavailable.');
  const settings={w,h,E_MPa:input('e'),nu:input('nu'),E_range_MPa:[input('lo'),input('hi')],patch,beam,benchmark:!beam&&(preset==='video'||patch),method:beam?'Paired raw-frame transformer with Euler-Bernoulli field reconstruction. Axial stress proxy E × strain, positive in tension.':patch?'Patch transformer axial stress proxy E × strain. DIC texture and motion filter.':'2D DIC and plane stress. Maximum signed principal stress.',reference_time_s:0,original_size_px:[ref.width,ref.height],width_mm_assumed:input('w'),limitations:'Single-view surface estimate. No inferred prestress. Range varies E only. Unobserved pixels omitted.'};
  if(beam)settings.limitations='Assumed initially unstressed, uniform left-clamped beam and fixed 8:3 framing. Two end loading modes. Range varies E only. Field values are interpolated. The selected outline is not used.';
  const id=++scan,n=13,rows=[];
  $('solve').disabled=true;
  try{
   for(let i=0;i<n;i++){
    if(scan!==id||!active)return;
    msg((beam?L('Estimating bending ','تخمین خمش '):L('Tracking surface motion ','ردیابی سطح '))+(i+1)+' / '+n);await sleep();
    const target=i?await seek(Math.max(0,video.duration-.03)*i/(n-1)):ref;
    if(scan!==id||!active)return;
    rows.push(AtlasMovie.evaluate(ref,target,mask,settings))
   }
   if(!rows.slice(1).some(r=>r.valid))throw Error(rows.at(-1).reason||L('No reliable motion. Use a well-lit speckled sample.','حرکت قابل اعتماد شناسایی نشد.'));
   expose('movie',true);expose('static',false);
   const r=rows.at(-1);
   $('counts').textContent=L('Final sample · ','نمونه پایانی · ')+r.valid+' / '+r.total+L(' accepted patches',' نقطهٔ معتبر')+(r.valid?' · εxx '+(100*r.median_strain).toFixed(3)+'% · '+r.median_MPa.toFixed(3)+' MPa':'');
   $('pose').textContent=L('Video estimate · 13 frames','برآورد ویدیو · ۱۳ فریم');
   if(beam){
    const peak=Math.max(...rows.flatMap(f=>f.points.map(p=>Math.abs(p.axial_MPa))));
    $('counts').textContent=rows.filter(f=>f.valid).length+' / '+rows.length+L(' frames · Peak |σxx| at cell centers ',' فریم · بیشینه قدر مطلق تنش ')+peak.toFixed(3)+' MPa'
   }
   msg(beam?L('Select any cell to inspect the local estimate.','برای بررسی برآورد موضعی یک سلول را انتخاب کنید.'):L('Select a surface patch to inspect the estimate.','برای بررسی برآورد یک ناحیه را انتخاب کنید.'));
   movie.show(rows,settings,()=>{backToSetup();draw()});$('movie').scrollIntoView({block:'nearest'})
  }finally{if(active)$('solve').disabled=false}
 }
 const scene=S.create($('render'),(k,i)=>{if(multi&&order[i]!==index){remember();activeFrame(order[i],true)}if(params)read(k)});
 const input=id=>$(id).tagName==='SELECT'?Number($(id).value):$(id).valueAsNumber,set=(id,x)=>{$(id).value=String(x)};
 let frames=[],index=0,result=null,params=null,view='mask',mode='inspect',points=[],support=null,load=null,video,url,worker,token=0,mat=null,registration=null,selectedCell=null,active=true;
 const current=()=>frames[index],obj=()=>current()?.objects[current().chosen],qval=()=>$('prompt').value.trim();
 const error=e=>{const reason=e.message||String(e);msg(reason);$('error').textContent=reason};
 const expose=(id,visible)=>$(id).hidden=!visible;
 function showOutput(on){for(let id of ['output','json','pic'])expose(id,on);$('stress').disabled=$('span').disabled=!on}
 function reset(){backToSetup();invalidate();$('error').textContent='';selectedCell=null;params=null}
 function clear(){reset();support=load=null;points=[];mode='inspect';view='mask'}
 const click=(id,fn)=>$(id).onclick=async()=>{try{await fn()}catch(e){error(e)}};
 click('back',exit);click('replace',()=>$('file').click());
 $('file').onchange=()=>{if($('file').files[0])open($('file').files[0]).catch(error)};
 set('res',44);set('load','right');
 function sample(source,time=0){
  const width=source.videoWidth||source.naturalWidth||source.width,height=source.videoHeight||source.naturalHeight||source.height;
  if(!width||!height||width/height>15||height/width>15)throw Error('Check frame aspect ratio.');
  const ratio=Math.min(1,1100/Math.max(width,height)),img=canvas(Math.round(width*ratio),Math.round(height*ratio)),ctx=img.getContext('2d');
  ctx.fillStyle='#fafafa';ctx.fillRect(0,0,img.width,img.height);ctx.drawImage(source,0,0,img.width,img.height);
  const scale=Math.min(1,360/Math.max(img.width,img.height)),small=canvas(Math.round(img.width*scale),Math.round(img.height*scale)),s=small.getContext('2d');
  s.drawImage(img,0,0,small.width,small.height);
  const data=s.getImageData(0,0,small.width,small.height);
  return {img,data,time,width,height,objects:A.detect(data.data,data.width,data.height),chosen:-1}
 }
 function guess(f,last){
  const c=f.objects;
  const from=last&&A.associate(last,c);
  if(from){f.chosen=c.indexOf(from);return}
  if(last||!c.length||c[0].edge||c[0].noisy)return;
  if(c.length===1||c[0].rank>2.6*c[1].rank)f.chosen=0
 }
 async function seek(t){
  if(Math.abs(video.currentTime-t)>.0001){const ready=onload(video,'seeked');video.currentTime=t;await ready}
  return sample(video,t)
 }
 async function open(source){
  const id=++token;worker?.terminate();worker=null;$('detect').disabled=false;
  if(url)URL.revokeObjectURL(url);video=null;url=null;frames=[];index=0;clear();registration=null;
  msg(L('Finding objects…','در حال یافتن اشیا…'));
  if(source&&source.size>256*1024**2)throw Error('Choose a clip under 256 MB.');
  if(source)url=URL.createObjectURL(source);
  if(source?.type.startsWith('video/')||(!source&&['video','beam'].includes(preset))){
   video=document.createElement('video');video.muted=true;video.playsInline=true;video.preload='auto';
   const loaded=onload(video,'loadeddata');video.src=url||path+(preset==='beam'?'beam.webm':'coupon.webm');await loaded;
   const duration=video.duration;if(!Number.isFinite(duration)||duration<=0)throw Error('This video cannot be sampled.');
   $('time').max=Math.max(0,duration-.02);
   for(let pct of [0,.35,.64,.93]){if(id!==token)return;frames.push(await seek(pct*duration))}
  }else if(source){
   if(!source.type.startsWith('image/')||source.type.includes('svg'))throw Error('Use a standard raster image or video.');
   const img=new Image();img.src=url;await img.decode();frames.push(sample(img))
  }else{
   const c=canvas(960,560),g=c.getContext('2d');g.fillStyle='#e8eff1';g.fillRect(0,0,960,560);g.fillStyle='#39788a';
   if(preset==='plate'){g.beginPath();g.roundRect(105,145,750,270,22);g.moveTo(553,280);g.arc(480,280,73,0,Math.PI*2);g.fill('evenodd')}
   else{const rect=qval().match(/(\d+\.?\d*)\s*(?:mm)?\s*[x×]\s*(\d+\.?\d*)\s*mm/i);let ratio=rect?+rect[2]/+rect[1]:.32;
    if(!Number.isFinite(ratio)||ratio<.08||ratio>12)throw Error('Use an aspect ratio between 1:12 and 12:1.');
    const w=Math.min(760,430/ratio);g.fillRect((960-w)/2,(560-w*ratio)/2,w,w*ratio);if(rect)set('w',+rect[1])}
   frames.push(sample(c))
  }
  if(id!==token||!active)return;
  for(let i=0;i<frames.length;i++)guess(frames[i],i?frames[i-1].objects[frames[i-1].chosen]:null);
  if(url&&!video){URL.revokeObjectURL(url);url=null}
  expose('method',!!video);
  if(video&&(preset==='beam'||/\b(?:bending beam|cantilever|beam transformer)\b/i.test(qval())))set('methodsel','beam');
  if(video&&['video','beam'].includes(preset)&&!source){set('e',1000);set('lo',800);set('hi',1200)}
  activeFrame(0);if(draft){applyProposal(draft);draft=null}
 }


 function activeFrame(i,preserve=false){
  const old=assemblyResult,was=view;
  index=i;clear();const f=current();if(!f)return;recall();if(preserve&&old){assemblyResult=old;result=old.fields[order.indexOf(i)];showOutput(true)}in3d=!!obj();view=in3d?'solid':'mask';if(!obj())$('manual').open=true;if(preserve&&old)view=was;
  expose('scrub',!!video);if(video){set('time',f.time);$('at').textContent=f.time.toFixed(2)+' s'}
  $('frames').innerHTML=video?frames.map((o,j)=>`<button type="button" data-f="${j}" aria-pressed="${i===j}">${o.time.toFixed(2)} s · ${o.chosen<0?'?':'✓'}</button>`).join(''):'';
  if(multi)$('frames').innerHTML=order.map((k,i)=>`<button type="button" data-f="${k}" aria-pressed="${index===k}">${i+1} · ${esc(frames[k].title)} ${frames[k].chosen<0?'?':''}</button>`).join('');
  $('frames').querySelectorAll('button').forEach(b=>b.onclick=()=>{remember();activeFrame(+b.dataset.f,true)});
  $('select').innerHTML=select('part',L('Detected objects','اشیای شناسایی‌شده'),[['-1',L('Select an object or trace it','جسم را انتخاب یا رسم کنید')],...f.objects.map((a,j)=>[j,(a.label||L('Object','جسم'))+' '+(j+1)+' · '+a.source+' · '+Math.round(a.area*100/a.w/a.h)+'%'])]);
  set('part',f.chosen);$('part').onchange=()=>{f.chosen=+$('part').value;activeFrame(i)};
  msg(obj()?L('Check the colored outline against the original. Select a point for its template correspondence.','مرز رنگی را با تصویر بررسی کنید. برای دیدن تطابق روی یک نقطه بزنید.'):L('Uncertain target. Choose an object or trace its outline.','جسم نامشخص است. آن را انتخاب یا مرزش را رسم کنید.'));
  if(f.proposal&&obj()===f.proposal.item){load=f.proposal.load;support=f.proposal.support}
  draw()
 }
 $('time').oninput=()=>$('at').textContent=input('time').toFixed(2)+' s';
 $('time').onchange=async()=>{try{
  const time=input('time'),f=await seek(time),prev=obj();guess(f,prev?.color?prev:null);frames[4]=f;activeFrame(4)
 }catch(e){error(e)}};
 function polygon(f,list,source,label){
  const pts=A.validate(list),c=canvas(f.data.width,f.data.height),g=c.getContext('2d');
  g.beginPath();for(const [x,y] of pts)g.lineTo(x*c.width,y*c.height);g.closePath();g.fill();
  const a=A.stats(Uint8Array.from(g.getImageData(0,0,c.width,c.height).data.filter((_,i)=>i%4===3),v=>+(v>128)),c.width,c.height);
  if(!a||a.area<12)throw Error('Outline too small.');
  Object.assign(a,{source,label,outline:pts});return a
 }
 function controls(){
  const disp=$('mode').value==='displacement';
  $('disp').parentNode.hidden=!disp;$('f').parentNode.hidden=$('df').parentNode.hidden=disp;
  const xy=pt=>'('+pt.map(x=>Math.round(x*100)+'%').join(', ')+')';
  const side=k=>$(k).selectedOptions[0]?.textContent;
  const caption=(support?xy(support):side('support'))+' → '+(load?xy(load):side('load'));
  $('bc').textContent=caption;
  const activeObj=obj();
  $('pose').textContent=result?L('Calculated field','میدان محاسبه‌شده'):L('Model at t = 0','مدل در t = 0');
  if(video&&index>0&&!result)$('pose').textContent=L('Snapshot','تصویر')+' · '+current().time.toFixed(2)+' s';
  for(const id of ['request','case','fix','pull'])expose(id,!inverse()&&(!(id==='fix'||id==='pull')||!multi));
  $('notice').textContent=inverse()?L('Assumes an initially stress-free plane. Tracking estimates changes at the surface only. Python export needs Node.js and FFmpeg.','سطح اولیه بدون تنش فرض می‌شود. فقط تغییرات سطح بررسی می‌شود.'):L('Calculate uses the displayed assumptions for a static snapshot. Verify scale, thickness and load.','فرض‌ها برای حل ایستا هستند. مقیاس، ضخامت و بار را بررسی کنید.');
  $('revtext').placeholder=inverse()?L('Revise the modulus, e.g. use 850 MPa','مثلاً مدول ۸۵۰ MPa'):L('Describe a revision, e.g. set force to 20 N','تغییر را شرح دهید، مثلاً ۲۰ نیوتن');
  $('summary').textContent=(activeObj?.label||L('Profile','مقطع'))+' · '+input('w')+' × '+(activeObj?(input('w')*activeObj.bbox[3]/activeObj.bbox[2]).toFixed(1):'?')+' × '+input('t')+' mm\n'+($('material').value||L('Assumed material','مادهٔ فرضی'))+' · E '+input('e')+' ['+input('lo')+'–'+input('hi')+'] MPa · ν '+input('nu')+'\n'+caption+' · '+(disp?input('disp')+' mm':input('f')+' N ± '+input('df')+'%')+' · '+input('deg')+'°';
  if(video){
   $('help').textContent=inverse()?L('From the first frame to the last, 13 samples. Use fixed camera, flat specimen and visible texture. The preview mesh is for forward analysis. Video estimates use surface patches.','۱۳ نمونه از فریم نخست تا پایان. دوربین ثابت و نمونهٔ صاف و بافت‌دار لازم است. شبکه برای تحلیل مستقیم است.'):L('Static load case on the selected frame.','بار ایستا روی فریم انتخاب شده.');
   if(inverse())$('summary').textContent=L('Reference frame 0 · Plane stress · No applied force inferred','فریم مرجع صفر · تنش صفحه‌ای · نیروی اعمالی نامشخص')+'\nE '+input('e')+' ['+input('lo')+'–'+input('hi')+'] MPa · ν '+input('nu');
  }
  expose('beamlinks',beamMode());
  if(beamMode()){
   $('help').textContent=L('Match the demo framing. Bright beam on black, fixed camera, 8:3 video. Start straight at mid-height, from 10% to 90% of the width. The model uses the entire frame.','قاب ویدیو مانند نمونه باشد. تیر روشن روی زمینهٔ سیاه، نسبت ۸ به ۳، دوربین ثابت، طول تیر از ۱۰ تا ۹۰ درصد عرض تصویر در خط میانی.');
   $('summary').textContent=L('Clamped left · End force and moment · 13 frames','تیر یکسرگیردار · نیرو و گشتاور انتهایی · ۱۳ فریم')+'\nE '+input('e')+' ['+input('lo')+'–'+input('hi')+'] MPa';
   $('notice').textContent=L('Synthetic benchmark only. The network estimates bending strain. Stress assumes a uniform linear elastic beam. Camera movement invalidates the estimate.','فقط برای آزمون مصنوعی. مدل کرنش خمشی را برآورد می‌کند. تیر الاستیک خطی و همگن فرض می‌شود. حرکت دوربین نتیجه را نامعتبر می‌کند.');
  }
  $('solve').disabled=!activeObj;
 }
 function values(){
  const a=obj();if(!a)throw Error('Choose one clear object first.');
  const grid=A.mesh(a,input('res'),input('w')),f=current(),[x,y,w,h]=A.bounds(a),range=(k,d)=>[1-input(d)/100,1+input(d)/100].map(v=>v*input(k));
  if(![...['t','e','lo','hi','f','disp'].map(input)].every(v=>v>0)||![input('nu'),input('deg')].every(Number.isFinite)||input('nu')<=-1||input('nu')>=.5||!(input('dt')>=0&&input('dt')<100&&input('df')>=0&&input('df')<=100)||input('lo')>input('e')||input('hi')<input('e'))throw Error('Check dimensions, material bounds and loads.');
  const meta={frame_width_px:f.width,frame_height_px:f.height,time_s:f.time,bbox_px:[x*f.width,y*f.height,w*f.width,h*f.height],outline_normalized:a.outline||[],segmentation:a.source,projection:'front silhouette',pixel_to_mm:input('w')/(w*f.width),template:mat||{assumed:true,name:'Custom homogeneous plane stress'},model_limitations:'Single static extrusion, assumed scale and out-of-plane depth. No internal interfaces or time-dependent contact. Review all parameters.'};
  if(registration)meta.template_mapping={group:registration.name,grid:'knee',method:'Box-scaled superior projection. Pixel to normalized x,y to grid i,j. Only occupied columns have a counterpart.',bbox_ij:registration.box,top_k:registration.depths,source:'BodyParts3D 3.0, DBCLS. CC BY-SA 2.1 JP. https://creativecommons.org/licenses/by-sa/2.1/jp/'};
  return {...grid,thickness_mm:input('t'),thickness_range_mm:range('t','dt'),E_MPa:input('e'),E_range_MPa:[input('lo'),input('hi')],nu:input('nu'),force_N:input('f'),force_range_N:range('f','df'),displacement_mm:input('disp'),angle_deg:input('deg'),mode:$('mode').value,support:$('support').value,load:$('load').value,support_xy:support,load_xy:load,metadata:meta}
 }
 function paintImage(){
  const f=current(),a=obj(),c=$('img');c.width=f.img.width;c.height=f.img.height;
  const ctx=c.getContext('2d'),W=c.width,H=c.height;ctx.drawImage(f.img,0,0);
  if(a&&mode!=='trace'){
   if(result&&['stress','span'].includes(view)){
    const {nx,ny,mask}=params,[u,v,w,h]=A.bounds(a),vals=plotValues(),max=Math.max(...vals)||1;
    ctx.globalAlpha=.9;
    for(let i=0;i<mask.length;i++)if(mask[i]){ctx.fillStyle=S.heat(vals[i]/max);ctx.fillRect((u+i%nx*w/nx)*W,(v+Math.floor(i/nx)*h/ny)*H,w*W/nx+.3,h*H/ny+.3)}
    ctx.globalAlpha=1
   }else{
    const q=canvas(a.w,a.h),g=q.getContext('2d'),d=g.createImageData(a.w,a.h);
    for(let k=0;k<a.mask.length;k++)if(a.mask[k]){
     const edge=!a.mask[k-1]||!a.mask[k+1]||!a.mask[k-a.w]||!a.mask[k+a.w];
     d.data.set(edge?[255,183,67,255]:[10,205,176,85],k*4)
    }
    g.putImageData(d,0,0);ctx.drawImage(q,0,0,W,H)
   }
   if(!inverse())for(const key of ['support','load']){
    const fixed=key==='support',pair=(fixed?support:load)||({left:[0,.5],right:[1,.5],top:[.5,0],bottom:[.5,1]})[$(key).value];
    const [x,y]=A.map(a,pair);ctx.save();ctx.translate(x*W,y*H);ctx.scale(W/820,W/820);
    ctx.fillStyle=fixed?'#65edff':'#ffb55e';ctx.strokeStyle='#0d2732';ctx.lineWidth=2.5;
    if(fixed){ctx.fillRect(-6,-19,12,38);ctx.strokeRect(-6,-19,12,38)}
    else{ctx.rotate(input('deg')*Math.PI/180);ctx.beginPath();for(let [sx,sy] of [[0,0],[-17,-12],[-17,-4],[-58,-4],[-58,4],[-17,4],[-17,12]])ctx.lineTo(sx,sy);ctx.closePath();ctx.fill();ctx.stroke()}
    ctx.restore()
   }
  }
  if(mode==='trace'){ctx.lineWidth=3;ctx.strokeStyle='#ff931e';ctx.beginPath();for(let [x,y] of points){ctx.lineTo(x*W,y*H);ctx.fillStyle='#fff2b9';ctx.fillRect(x*W-4,y*H-4,8,8)}ctx.stroke()}
  if(selectedCell&&a){const [x,y]=A.map(a,selectedCell);ctx.strokeStyle='white';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x*W,y*H,8,0,Math.PI*2);ctx.stroke()}
 }
 let in3d=false;
 function plotValues(){return view==='span'?result.high_MPa.map((x,i)=>x-result.low_MPa[i]):result.stress_MPa}
 function draw(){
  if(!current())return;
  controls();expose('close',mode==='trace');
  for(let k of ['trace','fix','pull','inspect'])$(k).setAttribute('aria-pressed',k===mode);
  const three=(in3d||view==='solid')&&!!obj()&&mode!=='trace';
  for(let k of ['solid','mask','stress','span'])$(k).setAttribute('aria-pressed',k==='solid'?three:k===view);
  expose('img',!three);expose('render',three);expose('orbit',three);
  $('legend').innerHTML=result&&['stress','span'].includes(view)?`0 <i></i> ${Math.max(...plotValues()).toPrecision(4)} MPa · ${view==='span'?'max − min':'von Mises'}`:`<b>■</b> ${L('Fixed','ثابت')} &nbsp; <em>➜</em> ${L('Load','بار')}`;
  if(inverse())$('legend').textContent=beamMode()?L('Full frame · Beam transformer','ترنسفورمر تیر · تصویر کامل'):L('t = 0 · Reference surface · Image tracking','سطح مرجع · ردیابی تصویری');
  $('readout').textContent=three?L('Drag to orbit · Scroll to zoom · Click to inspect','برای چرخش بکشید و برای بررسی کلیک کنید'):L('Select the profile to inspect a point','برای بررسی نقطه روی جسم بزنید');
  let prep;
  $('counts').textContent='';
  for(let id of ['obj','request','case','py'])$(id).disabled=true;
  if(obj()){
   try{
    if(multi){comboRender(three);for(let id of ['obj','request','case','py'])$(id).disabled=false;return}
    if(unsupported(qval())&&!inverse())throw Error(L('This request exceeds the static model. Revise the description to a supported load case.','این درخواست از مدل ایستا فراتر است. توضیح را اصلاح کنید.'));
    params=values();prep=AtlasSolid.prepare(params);
    $('counts').textContent=beamMode()?L('2 strain coefficients · 64 × 8 display grid','۲ ضریب کرنش · شبکه نمایشی ۶۴ در ۸'):inverse()?L('13 frames · Unknown initial stress · Relative surface estimates','۱۳ فریم · تنش آغازین نامعلوم'):prep.triangles+' '+L('triangles','مثلث')+' · '+prep.nodes+' '+L('nodes','گره')+' · '+L('1 material','۱ ماده')+' · '+prep.support_cells.length+' '+L('fixed','مقید')+' / '+prep.load_cells.length+' '+L('loaded cells','سلول بارگذاری');
    for(let id of ['obj','request','case','py'])$(id).disabled=false;
   }catch(e){
    $('solve').disabled=true;expose('img',true);expose('render',false);paintImage();error(e);return
   }
  }
  if(three){scene.draw(params,result||prep,view,inverse())}else paintImage()
 }
 function read(k){
  if(!params||!params.mask[k])return;
  const uv=[(k%params.nx+.5)/params.nx,(Math.floor(k/params.nx)+.5)/params.ny];
  if(['fix','pull'].includes(mode)){place(uv);return}
  selectedCell=uv;const [x,y]=A.map(obj(),uv),f=current();
  const d=result?' · '+result.stress_MPa[k].toPrecision(4)+' MPa ['+result.low_MPa[k].toPrecision(3)+', '+result.high_MPa[k].toPrecision(3)+']':'';
  $('readout').textContent='px ('+Math.round(x*f.width)+', '+Math.round(y*f.height)+') ↔ '+L('cell ','سلول ')+k+d;
  if(!in3d&&view!=='solid')paintImage();
  if(registration)paintRef(uv)
 }
 function place(uv){
  if(!point(uv))throw Error('Pick a point on the object.');
  if(mode==='fix')support=uv;else load=uv;
  reset();mode='inspect';msg(L('Boundary moved. Review the new proposal.','قید جابه‌جا شد. پیشنهاد را بررسی کنید.'));draw()
 }
 $('img').onclick=e=>{try{
  const c=e.target.getBoundingClientRect(),p=[clamp((e.clientX-c.left)/c.width),clamp((e.clientY-c.top)/c.height)];
  if(mode==='trace'){if(points.length>=128)throw Error('Maximum 128 points.');points.push(p);paintImage();return}
  if(!obj())return;
  const q=A.map(obj(),p,true);if(!point(q))return;
  if(mode==='fix'||mode==='pull'){place(q);return}
  params=values();const k=Math.min(params.ny-1,Math.floor(q[1]*params.ny))*params.nx+Math.min(params.nx-1,Math.floor(q[0]*params.nx));read(k)
 }catch(e){error(e)}};
 for(let k of ['mask','solid','stress','span'])click(k,()=>{
  if(k==='solid'){in3d=true;view='solid'}
  else{view=k;if(k==='mask'){in3d=false;if(result)view='stress'}}
  mode='inspect';points=[];draw()
 });
 click('orbit',()=>scene.reset());
 for(let id of ['trace','fix','pull','inspect'])click(id,()=>{
  mode=id;points=[];if(id==='trace'){in3d=false;view='mask';invalidate()}
  msg(id==='trace'?L('Click around the edge, then finish the trace.','نقاط مرز را انتخاب و رسم را تمام کنید.'):id==='inspect'?L('Choose a point on the model.','یک نقطه روی مدل انتخاب کنید.'):L('Click the desired boundary on the image or 3D surface.','محل قید را روی تصویر یا مدل انتخاب کنید.'));draw()
 });
 click('close',()=>{const f=current();f.objects.unshift(polygon(f,points,'trace',''));f.chosen=0;activeFrame(index)});
 click('auto',()=>{const f=current();f.chosen=-1;f.objects=A.detect(f.data.data,f.data.width,f.data.height);guess(f);activeFrame(index)});


 function paintRef(uv){
  if(!registration)return;
  const {box:[x,y,w,h],depths}=registration,c=$('template'),g=c.getContext('2d'),sx=c.width/w,sy=c.height/h;
  g.fillStyle='#0a2636';g.fillRect(0,0,c.width,c.height);
  g.fillStyle='#70cfc4';for(let k=0;k<depths.length;k++)if(depths[k]!==null)g.fillRect(k%w*sx,(k/w|0)*sy,sx+.1,sy+.1);
  if(uv){
   const i=Math.min(w-1,Math.floor(uv[0]*w)),j=Math.min(h-1,Math.floor(uv[1]*h)),z=depths[i+j*w];
   g.strokeStyle='#ffb667';g.lineWidth=3;g.beginPath();g.arc((i+.5)*sx,(j+.5)*sy,7,0,7);g.stroke();
   $('pair').textContent=z===null?L('Outside this reference mask','خارج از مرجع'):'IJK · '+[x+i,y+h-1-j,z].join(' / ')
  }else $('pair').textContent=L('Select either view. Bounding boxes are aligned without specimen registration.','هر دو نما قابل انتخاب‌اند. تطابق با کادر است و ثبت نمونه نیست.')
 }
 $('template').onclick=e=>{if(!registration||!obj())return;try{
  const r=e.target.getBoundingClientRect(),u=(e.clientX-r.left)/r.width,v=(e.clientY-r.top)/r.height;
  const [,,w,h]=registration.box;
  paintRef([u,v]);if(registration.depths[Math.floor(u*w)+Math.floor(v*h)*w]===null)return;
  const p=params=values(),k=Math.floor(u*p.nx)+Math.floor(v*p.ny)*p.nx;
  if(!p.mask[k]){$('pair').textContent=L('Outside the selected object','خارج از جسم');return}
  read(k)
 }catch(e){error(e)}};
 async function chooseMat(name){
  set('material',name);reset();registration=null;mat=null;expose('registration',false);
  const rows=measured.filter(r=>r.site===name);
  if(!rows.length){
   set('e',2000);set('lo',1500);set('hi',2500);
   $('ref').textContent=L('Editable scenario values. Appearance does not establish stiffness.','مقادیر نمونه قابل ویرایش‌اند. سفتی از ظاهر مشخص نمی‌شود.');draw();return
  }
  const r=rows[0],factor=r.unit==='Pa'?1e-6:1,mid=factor*r.value,amount=(r.spread?.value||0)*factor;
  const vals=rows.map(v=>v.value*factor),lo=Math.min(...vals,mid-amount),hi=Math.max(...vals,mid+amount);
  set('e',mid);set('lo',lo);set('hi',hi);
  mat={name,source_id:rows.map(v=>v.id),doi:r.src.doi,scope:r.limits,assumed:true,quantity:r.quantity,reference_E_MPa:mid,scenario_MPa:[lo,hi]};
  $('ref').innerHTML=`<a href="https://doi.org/${esc(r.src.doi)}" target="_blank" rel="noopener">${esc(r.src.citation)} ↗</a><p>${rows.length>1?L('One donor, ramp and hold tensile slopes. The range expresses protocol sensitivity.','شیب کششی یک اهداکننده در دو مرحله، دامنه حساسیت به پروتکل است.'):L('Effective modulus with a reported ± value of unspecified type.','مدول مؤثر با مقدار ± گزارش‌شده با نوع نامشخص.')} ${L('Uniform analogy only. Accuracy unknown.','صرفاً تشابه یکنواخت با دقت نامعلوم.')}</p>`;
  draw();const g=r.maps.find(v=>v.grid==='knee'&&v.site===name);
  if(!g)return;
  const v=await volume('knee');if(!active||$('material').value!==name)return;
  const [nx,ny,nz]=v.dims,depth=new Int16Array(nx*ny).fill(-1);
  let left=nx,right=0,top=0,bottom=ny;
  for(let k=0;k<v.mask.length;k++)if(g.labels.includes(v.mask[k])){
   const i=k%nx,j=Math.floor(k/nx)%ny;depth[j*nx+i]=Math.floor(k/(nx*ny));left=Math.min(left,i);right=Math.max(right,i);top=Math.max(j,top);bottom=Math.min(j,bottom)
  }
  if(left>right)return;
  const depths=[];for(let y=top;y>=bottom;y--)for(let x=left;x<=right;x++)depths.push(depth[y*nx+x]===-1?null:depth[y*nx+x]);
  registration={name,box:[left,bottom,right-left+1,top-bottom+1],depths};expose('registration',true);paintRef(null)
 }
 function proposeText(q){
  const s=AtlasCases.normalize(q),setters={};
  if(unsupported(s)&&!inverse())return false;
  function take(id,re){const m=s.match(re);if(m)setters[id]=Number(m[1]??m[2])}
  take('w',/(?:width|عرض)\s*(?:of|to|=|به)?\s*([\d.]+)\s*mm\b|([\d.]+)\s*mm\s*wide/);
  take('t',/(?:thickness|ضخامت)\s*(?:of|to|=|به)?\s*([\d.]+)\s*mm\b|([\d.]+)\s*mm\s*thick/);
  take('e',/([\d.]+)\s*mpa\b/);take('f',/([\d.]+)\s*(?:n\b(?!\/)|نیوتن)/);take('disp',/(?:displacement|travel|جابجایی)\s*(?:of|to|=|به)?\s*([\d.]+)\s*mm\b/);
  take('deg',/(-?[\d.]+)\s*(?:deg|°|درجه)/);
  take('nu',/(?:nu\b|poisson(?:'s)?(?: ratio)?|ν)\s*(?:of|to|=)?\s*([\d.]+)/);
  if(/\b(?:double|halve) (?:the )?(?:force|load)\b/.test(s))setters.f=input('f')*(s.includes('double')?2:.5);
  if(/(?:^|\s)[−-]\s*\d+\s*(?:n\b|mm|mpa)/i.test(s)||/\b(?:not|without|except)\b/.test(s))return false;
  if(setters.f!==undefined)setters.mode='force';
  if(setters.disp!==undefined)setters.mode='displacement';
  if(setters.e!==undefined){setters.lo=.75*setters.e;setters.hi=1.25*setters.e;set('material','');mat=registration=null;expose('registration',false);$('ref').textContent=L('Custom E, illustrative ±25%','مدول دلخواه، فرض ±۲۵٪')}
  if(/downward|downwards|down\b|پایین/.test(s))setters.deg=90;
  if(/upward|upwards|بالا/.test(s))setters.deg=-90;
  const fixed=s.match(/\b(?:fix|clamp|support)\w*\s+(?:(?:at|on|the|to|edge)\s+)*(left|right|top|bottom)/);
  const loaded=s.match(/\b(?:load|pull|force)\s+(?:(?:at|on|the|to|edge)\s+)*(left|right|top|bottom)/);
  if(fixed){support=null;setters.support=fixed[1]}
  if(loaded){load=null;setters.load=loaded[1]}
  const name=names.find(n=>s.includes(n.toLowerCase()));
  if(Object.keys(setters).length||name){
   reset();if(name)chooseMat(name).catch(error);
   for(const [k,v] of Object.entries(setters))set(k,v);
   draw();msg(L('Applied the recognized inputs shown in the summary. Other values are unchanged.','مقادیر شناسایی‌شده در خلاصه اعمال شد. بقیهٔ مقادیر بدون تغییر است.'));return true
  }
  return false
 }
 function applyProposal(d){
  if(multi)return applyMulti(d);
  if(!d||d.task!=='solid')throw Error('Choose a solid-profile draft.');
  const plans=[];
  for(let i=0;i<Math.min(4,frames.length);i++){
   const track=d.tracks?.find(t=>t?.frame===i),list=track?.outline||(i===0?d.outline:[]);
   plans.push(!list?.length||track?.occluded||track?.visible===false?null:polygon(frames[i],list,'vision',String(track?.object||d.object||'').slice(0,75)))
  }
  for(let [i,a] of plans.entries()){
   const f=frames[i];f.chosen=-1;f.proposal=null;
   if(!a)continue;
   f.objects.unshift(a);f.chosen=0;
   const pin=p=>i===0&&point(p)?A.map(a,p,true).map(clamp):null;
   f.proposal={item:a,support:pin(d.support_xy),load:pin(d.load_xy)}
  }
  for(let [id,k] of Object.entries({w:'width_mm',t:'thickness_mm',f:'force_N',deg:'angle_deg'}))if(Number.isFinite(d[k])&&(id==='deg'||d[k]>0))set(id,d[k]);
  if(names.includes(d.template))chooseMat(d.template).catch(error);
  activeFrame(0);
  $('advice').textContent=[d.object,...(Array.isArray(d.assumptions)?d.assumptions:[]),...(Array.isArray(d.questions)?d.questions:[])].filter(s=>typeof s==='string').join(' · ').slice(0,1100);
  if(!obj())$('manual').open=true
 }
 function chooseTarget(){
  const query=AtlasCases.normalize(qval()),f=current();if(!f)return false;
  const key=query.match(/\bobject\s*(\d+)/);
  let j=key?+key[1]-1:-1;
  if(!key){
   const possible=f.objects.filter(a=>a.label&&query.includes(a.label.toLowerCase()));
   if(possible.length===1)j=f.objects.indexOf(possible[0]);
  }
  if(j>=0&&j<f.objects.length){f.chosen=j;activeFrame(index);return true}
  return false
 }
 click('focus',()=>{if(!chooseTarget())msg(L('Select an object number, use the vision agent, or trace a boundary.','شمارهٔ جسم را انتخاب کنید یا مرز را رسم کنید.'))});
 click('detect',()=>{
  if(!frames.length)return;
  worker?.terminate();worker=new Worker(path+'detect-worker.js',{type:'module'});
  $('detect').disabled=true;msg(L('Loading DETR and segmenting sampled frames…','دریافت مدل و تفکیک فریم‌ها…'));
  const end=()=>{worker?.terminate();worker=null;$('detect').disabled=false;clearTimeout(timer)};
  const fail=()=>{end();msg(L('Local neural segmentation unavailable. Contrast and manual outlines remain available.','تفکیک عصبی در دسترس نیست. روش کنتراست و رسم دستی فعال‌اند.'))};
  const timer=setTimeout(fail,150000);worker.onerror=fail;
  worker.onmessage=({data:d})=>{
   if(d.error)return fail();
   if(d.done){end();activeFrame(index);return}
   const f=frames[d.index],parts=[];
   for(const a of d.masks){
    if(a.bytes.length!==a.w*a.h)continue;
    const group=A.components(a.bytes,a.w,a.h,.005)[0];if(!group||group.area>.94*a.w*a.h)continue;
    parts.push({...group,source:'DETR',label:a.label})
   }
   if(parts.length){
    const named=parts.filter(a=>a.label&&qval().toLowerCase().includes(a.label.toLowerCase()));
    const good=named.length===1?named[0]:!qval()&&parts.length===1?parts[0]:null;
    f.objects.unshift(...parts);f.chosen=good&&!good.edge?parts.indexOf(good):-1;
   }
  };
  worker.postMessage({frames:frames.slice(0,4).map((f,i)=>({bytes:f.data.data,w:f.data.width,h:f.data.height,index:i}))})
 });
 click('instruction',async()=>{
  const msgText=await (await fetch(path+'vision_prompt.txt')).text().then(s=>s.split('--- ASSEMBLY PROMPT ONLY ---')[multi?1:0])+'\n\n'+qval();
  try{await navigator.clipboard.writeText(msgText);msg(L('Prompt copied. Attach the same media in a vision chat and paste the JSON here.','دستور کپی شد. تصویر را در گفتگو پیوست و پاسخ JSON را وارد کنید.'))}
  catch{download('vision_prompt.txt',msgText,'text/plain')}
 });
 click('apply',()=>applyProposal(JSON.parse($('draft').value)));
 async function ask(){
  const id=token;$('agent').disabled=true;msg(L('Requesting a vision proposal…','در حال دریافت پیشنهاد…'));
  try{const answer=await agent(qval(),frames.slice(0,4),multi);if(active&&id===token)applyProposal(answer)}
  finally{$('agent').disabled=false}
 }
 click('agent',ask);


 click('solve',async()=>{
  $('error').textContent='';if(inverse()){backToSetup();return runMovie()}
  const p=values();$('solve').disabled=true;
  msg(L('Solving triangular elements…','محاسبهٔ المان‌های مثلثی…'));
  try{
   const snap=obj();await sleep();if(!active||obj()!==snap)return;
   if(multi)assemblyResult=AtlasAssembly.solve(config());
   const res=multi?assemblyResult.fields[order.indexOf(index)]:AtlasSolid.solve(p);
   result=res;params=p;view='stress';mode='inspect';showOutput(true);
   const f=x=>Number(x.toPrecision(4)).toString();
   $('stats').innerHTML=[[L('Peak von Mises','بیشینه تنش'),f(res.peak_MPa)+' MPa'],[L('Scenario range','بازهٔ سناریو'),res.peak_range_MPa.map(f).join(' – ')+' MPa'],[L('Max displacement','بیشینه جابه‌جایی'),f(res.max_displacement_mm)+' mm'],[L('Reaction','واکنش'),f(res.reaction_N)+' N']].map(([t,v])=>`<span>${t}<bdi>${v}</bdi></span>`).join('');
   $('warn').textContent=(res.max_abs_principal_strain>.05?L('Large strain warning. The linear approximation may be unreliable. ','کرنش بزرگ است. تقریب خطی ممکن است معتبر نباشد. '):'')+(p.mode==='force'?L('Stress bounds vary force and thickness. Under uniform force control E scales displacement, leaving stress unchanged.','بازهٔ تنش از نیرو و ضخامت است. در کنترل نیرو، مدول یکنواخت روی جابه‌جایی اثر می‌گذارد.'):L('Stress bounds vary E at prescribed travel.','تنش با مدول در جابه‌جایی تجویزشده تغییر می‌کند.'))+' '+L('These are scenario limits. Geometry, segmentation, support and model errors remain unquantified.','این بازهٔ سناریویی است. خطای هندسه، تفکیک، قیود و مدل نامعلوم است.');
   if(multi){
    const r=assemblyResult;
    $('stats').innerHTML=[[L('Peak across objects','اوج تنش'),f(r.peak_MPa)+' MPa'],[L('Resultant','برآیند'),f(r.force_N)+' N'],[L('Total travel','حرکت کل'),f(r.total_travel_mm)+' mm'],[L('Closure per interface','فشردگی تماس'),f(r.interface_travel_mm)+' mm']].map(([t,v])=>`<span>${t}<bdi>${v}</bdi></span>`).join('');
    $('warn').textContent=L('Aligned, guided compression with elastic separators. No sliding, opening or resolved local contact pressure. Human profiles are illustrative only.','فشار هدایت‌شده با رابط فنری، بدون لغزش یا جدایش. نیمرخ انسان صرفاً نمونه است.')+' '+(r.fields.some(x=>x.max_abs_principal_strain>.05)?L('Large strain warning.','هشدار کرنش بزرگ.'):'');
   }
   msg(L('Calculated · relative equilibrium residual ','محاسبه شد · خطای نسبی تعادل ')+res.residual.toExponential(2));draw();$('holder').scrollIntoView({block:'nearest'})
  }finally{$('solve').disabled=false}
 });
 click('obj',()=>download('profile.obj',S.obj(values()),'text/plain'));
 async function exportPython(){
  if(inverse()){
   const r=frames[0],a=r.objects[r.chosen];if(!a)throw Error('Select a reference outline first.');
   const patch=$('methodsel').value==='patch';
   download('surface.py',await AtlasSurfacePython({w:r.data.width,h:r.data.height,E_MPa:input('e'),E_range_MPa:[input('lo'),input('hi')],nu:input('nu'),patch,beam:beamMode(),benchmark:!beamMode()&&(preset==='video'||patch)},a.mask,path),'text/x-python');
  }else download('atlas_solid.py',multi?await AtlasAssemblyPython(config(),path):await AtlasSolidPython(values(),path),'text/x-python');
 }
 click('py',exportPython);
 host.querySelector('#mv-py').onclick=()=>exportPython().catch(error);
 click('request',()=>download('request.json',{action:'solve',case:{version:'1.0',kind:multi?'series_contact':'plane_stress',parameters:multi?config():values()}}));
 click('case',()=>download('profile.json',multi?config():values()));
 click('json',()=>download('fields.json',multi?{case:config(),...assemblyResult}:{case:params,...result}));
 click('pic',()=>{if(in3d)paintImage();const a=document.createElement('a');a.href=$('img').toDataURL();a.download='overlay.png';a.click()});
 click('revise',async()=>{
  const q=$('revtext').value.trim();if(!q){$('revtext').focus();msg(L('Describe one change first.','یک تغییر بنویسید.'));return}
  if($('via').checked){set('prompt',qval()+'\n'+q);await ask()}
  else{
   if(!multi&&unsupported(qval())&&!unsupported(q)&&!inverse())set('prompt',q);
   if(multi&&unsupported(q)){blocked=true;reset();draw();return}
   const change=multi&&/(compress|squeeze|push|press|stack|against|فشار)/i.test(q)&&interaction(AtlasCases.normalize(q));
   if(change){reset();draw()}
   const changed=change||chooseByRevision(q)||proposeText(q);
   if(!changed){$('error').textContent=L('I couldn’t apply that revision. Try “set force to 20 N”, “fix the left edge”, “E 35 MPa” or choose a model below.','تغییر انجام نشد. مقدار با واحد وارد کنید یا مدل را انتخاب کنید.');return}
  }
  set('revtext','')
 });
 function chooseByRevision(q){
  const i=+q.match(/(?:object|جسم)\s*(\d+)/i)?.[1]-1;
  if(Number.isInteger(i)&&current()?.objects[i]){current().chosen=i;activeFrame(index);return true}return false
 }
 $('revtext').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();$('revise').click()}};
 for(let id of ['w','t','res','dt','e','lo','hi','nu','f','df','deg','disp','mode','support','load']){
  $(id).oninput=()=>{
   if(id==='support')support=null;if(id==='load')load=null;
   if(mat&&['e','lo','hi'].includes(id))mat.edited=true;
   reset();try{draw()}catch(e){$('solve').disabled=true;error(e)}
  }
 }
 $('material').onchange=()=>chooseMat($('material').value).catch(error);
 modelInfo().then(m=>{
  $('status').textContent=m?m+' · '+L('Sending uses your configured API. Up to four frames and the description go to OpenAI.','با انتخاب ارسال، توضیحات و حداکثر چهار فریم به OpenAI ارسال می‌شود.'):L('This static site uses local geometry tools. To use multimodal inference, run the local server or import a proposal.','این سایت ابزار محلی دارد. برای تحلیل چندرسانه‌ای سرور محلی را اجرا یا پیشنهاد را وارد کنید.');
  expose('agent',!!m);expose('connect',!!m);$('via').checked=!!(connected&&m)
 });
 expose('agent',false);expose('connect',false);
 $('ref').textContent=L('Unspecified inputs use illustrative assumptions. Select an analogue only if defensible.','مقادیر نامشخص فرضی‌اند. تنها در صورت اعتبار مرجع مشابه را انتخاب کنید.');
 showOutput(false);$('solve').disabled=true;
 click('reverse',()=>{order.reverse();remember();activeFrame(index)});
 for(const k of ['axis','k'])$(k).oninput=()=>{reset();draw()};
 if(multi){
   $('advice').textContent=L('Aligned compression only. Each outline is a uniform proxy, including human profiles. Scale, stiffness and contacts are assumptions unless specified.','فقط فشار محوری. نیمرخ‌ها از جمله انسان مدل یکنواخت و فرضی‌اند.');
   $('obj').textContent=L('Active OBJ ↓','جسم فعال OBJ ↓');
   openMulti().catch(error)
 }else open(file).then(async()=>{
  if(query)proposeText(query);
  if(connected&&file)await ask();
  if(!obj())$('manual').open=true
 }).catch(error);
 return ()=>{movie.stop();active=false;token++;worker?.terminate();if(url)URL.revokeObjectURL(url)}
}
scope.AtlasStudio={studio,agent,modelInfo}
})(globalThis);

