(()=>{
'use strict';
const root=document.querySelector('#hma'), $=id=>root.querySelector('#hm-'+id),
 fa=document.documentElement.lang==='fa', L=(en,ir)=>fa?ir:en,
 path='/assets/atlas/v1/', get=async file=>{const r=await fetch(path+file);if(!r.ok)throw Error(file);return r},
 json=async file=>(await get(file)).json(), uniq=a=>[...new Set(a)],
 esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),
 fmt=x=>Number(x).toLocaleString(fa?'fa':'en',{maximumFractionDigits:6}),
 btn=(act,s,more='')=>`<button type="button" data-do="${act}" ${more}>${s}</button>`,
 link=(href,s)=>`<a href="${esc(href)}" rel="noopener" target="_blank">${s} ↗</a>`,
 ext=(name,s)=>`<a href="${path+name}" download>${s} ↓</a>`,
 options=(list,prompt)=>`${prompt?`<option value="">${prompt}</option>`:''}${list.map(([k,v])=>`<option value="${esc(k)}">${esc(v)}</option>`).join('')}`,
 modes=[L('3D anatomy','نمای سه‌بعدی'),L('Axial','محوری'),L('Coronal','تاجی'),L('Sagittal','سهمی'),L('3 planes','سه صفحه')],
 regimes={static:L('Static','ایستا'),force_ramp:L('Force ramp','افزایش نیرو'),ramp_hold:L('Ramp and hold','افزایش و مکث'),dynamic:L('Dynamic','پویا'),harmonic:L('Harmonic','تناوبی'),context:L('Context','زمینه'),unspecified:L('Unspecified','نامشخص')};
let chat,resumeChat=null;
let structureView=null,d,papers,trans={},all,vol,render,system,xyz,mode=0,selected,sites,groups,filtered=[],curPage=0,tab='data',draw=false,ink=new Set(),pen=false,loadId=0;
const T=s=>fa&&trans[s]?trans[s]:s,t=s=>esc(T(s)),unknown=L('Unknown','نامشخص'),
 opt=(xs,p)=>options(uniq(xs).sort().map(x=>[x,T(x)]),p),
 val=r=>`<bdi>${r.value} ${r.unit==='1'?'':t(r.unit)}</bdi>`,
 spread=r=>r.spread?`${t(r.spread.kind)} <bdi>${r.spread.limits?.join(' – ')??r.spread.value}</bdi>`:L('Spread unknown','پراکندگی نامشخص'),
 spacing=g=>`<bdi>${g.spacing[0]} mm</bdi>`,
 axis=()=>3-mode, flat=([x,y,z])=>x+vol.dims[0]*(y+vol.dims[1]*z),
 gridLabel=()=>vol.mask[flat(xyz)], byId=id=>all.find(r=>r.id===id),
 panelTitle=L('Study records','داده‌های پژوهش‌ها'),
 dataTitle=L('Published results','نتایج منتشرشده'),
 indexTitle=L('Paper index','نمایهٔ مقالات');
async function boot(){
 [d,papers,trans]=await Promise.all([json('atlas.json'),json('papers.json'),fa?json('fa.json'):{}]);
 groups=Object.values(d.groups);
 all=d.observations.map(r=>{const test=d.tests[r.test],src=d.sources[test.source],subject=d.subjects[test.subject],maps=d.mappings.filter(m=>m.test===r.test&&m.voxel_group).map(m=>d.groups[m.voxel_group]);
   return {...r,test,src,subject,maps,site:test.site,series:Object.values(d.series).find(s=>s.observations.includes(r.id))};});
 const tabs={motion:L('Video mechanics','مکانیک ویدیو'),plan:L('Chat','گفتگو'),explore:L('Voxel explorer','کاوشگر'),anatomy:L('Body atlas','آناتومی'),data:L('Results','نتایج'),coverage:L('Coverage','پوشش'),gait:L('Gait','گام'),device:L('Attach','اتصال'),estimate:L('Estimate','برآورد'),papers:indexTitle,downloads:L('Data & API','داده و API')};
 chat=AtlasChat.setup({root,L,tabs,esc,newChat:()=>{previousPlan=null;turns=[];planText='';resumeChat=null;library('plan');$('request').focus()},resume:item=>{previousPlan=null;turns=[];planText='';resumeChat=item;library('plan')}});
 root.addEventListener('atlas-revision',e=>chat.revise(e.detail?.text),true);
 $('work').removeAttribute('aria-live');
 $('work').innerHTML=`
 <div class="lab" id="hm-lab">
  <div class="dark">
   <div class="rail">
    <div class="anatomy" dir="ltr">
     <img alt="" src="/assets/atlas/body.svg">
     ${['brain','knee'].map((s,i)=>btn(s,`<i></i><span>${i?L('Knee','زانو'):L('Brain','مغز')}</span>`,`class="pin ${s}"`)).join('')}
    </div>
    <small>${L('Anterior','نمای قدامی')}</small>
   </div>
   <div class="stage">
    <div class="toolbar" dir="ltr">${modes.map((s,i)=>btn('mode',s,`data-m="${i}"`)).join('')}</div>
    <div class="screen">
     <canvas id="hm-model" aria-label="${L('Drag to rotate anatomy','برای چرخش مدل را بکشید')}"></canvas>
     <canvas id="hm-slice" hidden aria-label="${L('Select a voxel','انتخاب وکسل')}"></canvas>
     <div id="hm-status" role="status"></div>
     <div id="hm-scale"></div>
     ${btn('reset','↺',`class="reset" aria-label="${L('Reset view','بازنشانی نما')}"`)}
    </div>
    <div id="hm-control"></div>
    <div class="gridline"><span id="hm-grid"></span>${btn('mountselection',L('Attach object','اتصال شیء'))}${btn('edit',L('Draw group','رسم گروه'),'id="hm-edit"')}</div>
   </div>
  </div>
  <aside>
   <div class="over">${L('Anatomical region','ناحیهٔ آناتومیک')}</div>
   <select id="hm-site" aria-label="${L('Region','ناحیه')}"></select>
   <div id="hm-location"></div><div id="hm-cards" tabindex="0"></div>
  </aside>
 </div>
 <div id="hm-editor" hidden></div>
 <div id="hm-bar"><div id="hm-totals">${btn('data',fmt(all.length)+' '+L('results','نتیجه'))}${btn('coverage',fmt(Object.keys(d.sources).length)+' '+L('studies','مطالعه'))}${btn('papers',fmt(papers.length)+' '+L('to screen','برای بررسی'))}</div><span>${L('Gold shows a reference region. Specimen locations are unregistered.','رنگ طلایی نشان‌دهندهٔ ناحیهٔ مرجع است. محل دقیق نمونه‌ها نامعلوم است.')}</span>${btn('method',L('Mapping guide','راهنمای نگاشت'))}</div>
 <div class="shelf" id="hm-shelf">
  <div id="hm-title"></div>
  <div id="hm-tools"></div><div id="hm-results"></div>
 </div>
 <dialog id="hm-popup"><div id="hm-content"></div></dialog>`;
 root.querySelector('.hm-fallback').hidden=true;
 root.addEventListener('click',e=>{const b=e.target.closest('button[data-do]');if(b)act(b.dataset.do,b)});
 $('site').onchange=()=>focusSite($('site').value);
 $('popup').onclick=e=>{if(e.target===$('popup'))$('popup').close()};
 $('popup').onclose=()=>{if(location.hash.startsWith('#result='))history.replaceState(null,'',location.pathname+location.search+(tab==='plan'?'':'#'+tab))};
 setupPen();
 const hash=location.hash.slice(1);
 let r=hash.startsWith('result=')?byId(hash.slice(7)):null;
 const open=['','motion','bouncing','stretch'].includes(hash)?'motion':r||['planes','knee','brain','explore'].includes(hash)?'explore':Object.hasOwn(tabs,hash)?hash:'plan';
 library(open,false);
 const region=r?.test.system.toLowerCase()||(hash==='knee'?'knee':'brain');
 if(hash==='walking'){$('builder').querySelector('[data-sample="1"]').click();return}
 if(['studio','plate','video','assembly','beam','scene'].includes(hash)){root.querySelector('[data-studio="'+hash+'"]')?.click();return}
 if(open!=='explore')return;
 await load(!['knee','brain'].includes(region)?'brain':region,r?.site);
 if(r)detail(r);
 else if(hash==='planes'&&vol){mode=4;update()}

}
const volumes={};
async function volume(s){
 if(volumes[s])return volumes[s];
 const g=d.grids[s];let bytes=new Uint8Array(await (await get(g.file)).arrayBuffer());
 if(bytes[0]===31&&bytes[1]===139){
   const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
   bytes=new Uint8Array(await new Response(stream).arrayBuffer());
 }
 const n=g.dims.reduce((a,b)=>a*b);
 if(bytes.length!==2*n)throw Error('Volume length');
 return volumes[s]={...g,system:s,image:bytes.subarray(0,n),mask:bytes.subarray(n)};
}
async function load(s,site){
 const ticket=++loadId;
 if(draw){if(ink.size&&!confirm(L('Discard this unsaved group?','گروه ذخیره‌نشده حذف شود؟')))return;endEdit()}
 const preserve=mode===4;roi=null;root.querySelectorAll('.plane').forEach(c=>c.remove());render?.destroy();render=null;vol=null;system=s;
 $('status').textContent=L('Loading volume…','در حال بارگذاری حجم…');
 $('model').hidden=false;$('slice').hidden=true;$('control').innerHTML='';
 root.querySelectorAll('.pin').forEach(b=>b.setAttribute('aria-pressed',b.dataset.do===s));
 sites=uniq(all.filter(r=>r.test.system.toLowerCase()===s).map(r=>r.site));
 const ordered=sites.sort((a,b)=>Number(!group(a))-Number(!group(b))||a.localeCompare(b));
 $('site').innerHTML=options(ordered.map(k=>[k,T(k)+(!group(k)?' · '+L('name only','فقط نام'):'')]));
 $('site').disabled=true;$('edit').disabled=true;
 try{
   const data=await volume(s);if(ticket!==loadId)return;vol=data;
   $('status').textContent='';render=window.atlas3d($('model'),vol,[]);
 }catch(e){if(ticket!==loadId)return;$('status').textContent=L('Volume unavailable. Browse the records below.','حجم در دسترس نیست. نتایج را در پایین ببینید.')}
 mode=vol&&!render?1:preserve&&vol?4:0;
 $('site').disabled=false;$('edit').disabled=!vol;
 focusSite(site||(s==='brain'?'Hippocampus':'Medial femoral cartilage'));
}
function group(site){return groups.find(g=>g.grid===system&&g.site===site)}
function focusSite(site){
 roi=null;
 if(!sites.includes(site))site=sites[0];if(draw&&!group(site)){if(ink.size&&!confirm(L('Discard this draft?','پیش‌نویس حذف شود؟'))){$('site').value=selected;return}endEdit()}selected=site;const g=group(site);
 xyz=g?[...g.anchor]:null;
 $('site').value=site;
 update();
}
function matches(){
 if(roi)return all.filter(r=>r.maps.some(g=>g.grid===system&&g.labels.some(n=>roiLabels.includes(n))));
 if(!xyz||!vol)return all.filter(r=>r.site===selected);
 const label=gridLabel();
 return all.filter(r=>r.maps.some(g=>g.grid===system&&g.labels.includes(label)&&(!group(selected)||g.voxel_count>=group(selected).voxel_count))).sort((a,b)=>Number(b.site===selected)-Number(a.site===selected));
}
function pick(){
 const id=gridLabel(),gs=groups.filter(g=>g.grid===system&&g.labels.includes(id)).sort((a,b)=>a.voxel_count-b.voxel_count);
 selected=gs[0]?.site??'';
 $('site').value=selected;
 update();
}
function update(){
 const g=group(selected);
 if(!xyz&&mode){mode=0;if(draw)endEdit()}
 $('cards').scrollTop=0;
 root.querySelectorAll('[data-m]').forEach(b=>{b.setAttribute('aria-pressed',+b.dataset.m===mode);b.disabled=!vol||(draw&&['0','4'].includes(b.dataset.m))});
 const multi=mode===4;
 $('control').classList.remove('boxcontrols');
 root.querySelectorAll('.plane').forEach(c=>c.remove());
 $('model').parentNode.classList.toggle('multiview',multi);
 $('model').hidden=!!mode&&!multi;$('slice').hidden=!mode||multi;
 render?.setBox(null);
 if(!mode)render?.setLabels(g?.labels||[]);
 const grid=d.grids[system], title=system==='brain'?'MNI152':'BodyParts3D';
 $('grid').innerHTML=`<bdi>${title} · ${spacing(grid)}</bdi>`;
 $('scale').textContent=vol&&xyz?`i ${xyz[0]}    j ${xyz[1]}    k ${xyz[2]}`:'';
 if(mode===4&&vol){multiView();return}
 if(mode&&vol){
  const a=axis(),max=vol.dims[a]-1;
  $('control').innerHTML=`<div class="sliding" dir="ltr">${btn('prevslice','−')}<input aria-label="Slice" type="range" id="hm-z" min="0" max="${max}" value="${xyz[a]}"><output id="hm-depth">${xyz[a]} / ${max}</output>${btn('nextslice','+')}</div>`;
  $('z').oninput=()=>{xyz[a]=+$('z').value;pickSlider()};
  drawSlice();
 }else $('control').innerHTML=`<span>⤢ &nbsp;${L('Drag to rotate','برای چرخش بکشید')}</span>${btn('mode',L('Inspect voxels','بررسی وکسل‌ها'),'data-m="'+(system==='brain'?1:2)+'"')}`;
 inspect();
}
function pickSlider(){
 const input=$('z'),a=axis();
 $('depth').textContent=xyz[a]+' / '+input.max;
 const id=gridLabel();
 selected=groups.filter(g=>g.grid===system&&g.labels.includes(id)).sort((a,b)=>a.voxel_count-b.voxel_count)[0]?.site||'';
 $('site').value=selected;
 $('scale').textContent=`i ${xyz[0]}    j ${xyz[1]}    k ${xyz[2]}`;
 drawSlice();inspect();
}
function inspect(){
 if(tab==='data'&&$('coverage')?.value==='here'){curPage=0;list()}
 const rows=matches(), g=group(selected);
 const label=vol&&xyz?vol.labels[gridLabel()]:null;
 const exact=rows.filter(r=>r.site===selected),broad=rows.length-exact.length;
 const gridSite=$('site');if(!selected){if(!gridSite.querySelector('[value=""]'))gridSite.insertAdjacentHTML('afterbegin',`<option value="">${L('Unmapped voxel','وکسل بدون داده')}</option>`);gridSite.querySelector('[value=""]').textContent=roi?L('3D selection','انتخاب سه‌بعدی'):L('Unmapped voxel','وکسل بدون داده');gridSite.value=''}else gridSite.querySelector('[value=""]')?.remove();
 
 $('location').innerHTML=`<div class="spot">${g?`<i></i> ${fmt(g.voxel_count)} ${L('reference voxels','وکسل مرجع')} · ${L('Regional match','تطبیق ناحیه‌ای')}`:selected?L('No spatial mask · name only','بدون ماسک مکانی · فقط نام'):t(label||L('Outside mapped tissue','خارج از بافت نگاشت‌شده'))}</div>
 <div class="total">${fmt(exact.length)} ${L('in region','در ناحیه')} · ${fmt(broad)} ${L('broader','گسترده‌تر')} ${rows.length?btn('matched',L('View all','نمایش همه')):''}</div>`;
 if(roi)$('location').innerHTML=`<div class="spot"><i></i>${fmt(roiSize)} ${L('voxels · overlapping regions','وکسل · نواحی متقاطع')}</div><div class="total">${fmt(rows.length)} ${L('results','نتیجه')} · ${fmt(uniq(rows.map(r=>r.site)).length)} ${L('regions','ناحیه')} ${rows.length?btn('matched',L('View all','نمایش همه')):''}</div>`;
 const pairs=uniq(rows.map(r=>r.test.source+'|'+r.site));
 $('cards').innerHTML=pairs.map(key=>{
  const set=rows.filter(r=>key===r.test.source+'|'+r.site),r=set[0];
  return `<div class="entry"><div class="credit"><bdi>${esc(r.src.citation)}</bdi><span>${fmt(set.length)}</span></div>
    <div class="area">${t(r.site)} · ${t(r.scale)}</div>
    <div class="how">${t(r.metadata.spatial_support)} · ${resolution(r)}</div>
    ${set.slice(0,2).map(v=>btn('detail',`<span>${t(v.quantity)}<small>${t(v.condition)} · ${t(v.subject.group)}</small></span><strong>${v.metadata.quality==='flagged'?'⚠ ':''}${val(v)} ›<small>${spread(v)}</small></strong>`,`class="quick" data-id="${v.id}"`)).join('')}
    <div class="small">${t(r.evidence)} ${set.length>2?btn('more','+ '+fmt(set.length-2)+' '+L('more','بیشتر'),`data-id="${r.id}"`):''}</div>
   </div>`
 }).join('')||`<p>${L('No linked study at this voxel. A blank location has unknown behavior. Choose another voxel or region.','مطالعه‌ای به این وکسل متصل نیست. رفتار آن نامشخص است. وکسل یا ناحیهٔ دیگری را انتخاب کنید.')}</p>`;
}
function resolution(r){
 const m=r.metadata;
 const z=m.acquisition_isotropic_mm?.join(' / ');
 const desc=z?z+' mm':m.tag_spacing_mm?'8 mm · 18–20 ms':m.probe_diameter_mm?'Ø 1 mm':m.punch_diameter_mm?'Ø 5 mm':m.punch_dimensions_mm?'5 × 1 mm':m.histology_window_um?'300 × 300 µm':'';
 return desc?`<bdi>${desc}</bdi>`:L('Resolution unknown','تفکیک‌پذیری نامشخص');
}

function coords(){
 const a=axis(),u=a===0?1:0,v=a===2?1:2;
 const w=vol.dims[u],h=vol.dims[v];
 return {a,u,v,w,h,point:(x,y)=>{const p=[...xyz];p[u]=x;p[v]=h-1-y;return p}};
}
function drawSlice(){
 const {w,h,u,v,point}=coords(),c=$('slice'),k=4;
 const buf=document.createElement('canvas');buf.width=w;buf.height=h;
 const b=buf.getContext('2d'),im=b.createImageData(w,h),labels=group(selected)?.labels||[];
 for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){
  const idx=flat(point(x,y)),l=vol.mask[idx],a=vol.image[idx],hot=labels.includes(l);
  im.data.set(ink.has(idx)?[255,108,127,255]:hot?[205+.21*a,102+.4*a,30+.1*a,255]:[.8*a,1.03*a,1.13*a,l||a?255:0],i)
 }
 b.putImageData(im,0,0);c.width=w*k;c.height=h*k;
 const ctx=c.getContext('2d');ctx.imageSmoothingEnabled=false;ctx.drawImage(buf,0,0,c.width,c.height);
 const x=(xyz[u]+.5)*k,y=(h-xyz[v]-.5)*k;
 ctx.beginPath();ctx.strokeStyle='#97fff0';ctx.lineWidth=1;
 ctx.moveTo(0,y);ctx.lineTo(c.width,y);ctx.moveTo(x,0);ctx.lineTo(x,c.height);ctx.stroke();
 ctx.strokeStyle='white';ctx.lineWidth=1.5;ctx.strokeRect(x-k/2,y-k/2,k,k);
}
function setupPen(){
 const c=$('slice');
 function mark(e){
  if(!vol||!mode)return;
  const r=c.getBoundingClientRect(),{w,h,point}=coords();
  const x=Math.floor((e.clientX-r.left)/r.width*w),y=Math.floor((e.clientY-r.top)/r.height*h);
  if(x<0||x>=w||y<0||y>=h)return;
  if(!draw){xyz=point(x,y);pick();return}
  let b=+$('radius').value;
  for(let i=-b;i<=b;i++)for(let j=-b;j<=b;j++)if(i*i+j*j<=b*b&&x+i>=0&&x+i<w&&y+j>=0&&y+j<h){
    const id=flat(point(x+i,y+j));if($('erase').checked)ink.delete(id);else ink.add(id)
  }
  $('count').textContent=fmt(ink.size);drawSlice();
 }
 c.onpointerdown=e=>{pen=true;c.setPointerCapture(e.pointerId);mark(e)};
 c.onpointermove=e=>{if(pen&&draw)mark(e)};
 c.onlostpointercapture=c.onpointerup=c.onpointercancel=()=>pen=false;
}
function endEdit(){
 draw=false;ink.clear();$('editor').hidden=true;$('edit').textContent=L('Draw group','رسم گروه');
}
function editor(){
 if(draw){if(!ink.size||confirm(L('Close the draft and clear the drawing?','طرح و انتخاب پاک شوند؟'))){endEdit();update()}return}
 if(!vol)return;draw=true;if(!xyz)xyz=vol.dims.map(v=>v>>1);if(!mode)mode=system==='brain'?1:2;
 $('edit').textContent=L('Close editor','بستن ویرایشگر');$('editor').hidden=false;
 const field=(id,label,value='')=>`<label>${label}<input id="hm-${id}" required value="${esc(value)}"></label>`;
 $('editor').innerHTML=`<div class="brush"><b>${L('Draw on a slice','روی برش رسم کنید')} · <span id="hm-count">0</span> ${L('voxels','وکسل')}</b>
 <label>${L('Brush radius','شعاع قلم')} <input type="range" id="hm-radius" min="0" max="10" value="2"></label>
 <label><input id="hm-erase" type="checkbox"> ${L('Erase','پاک‌کن')}</label>
 ${btn('clear',L('Clear','پاک کردن'))}${btn('mask',L('Save group ↓','ذخیره گروه ↓'))}</div>
 <details><summary>${L('Attach a static or dynamic test','افزودن آزمون ایستا یا پویا')}</summary>
 <p>${L('Draw the sampling footprint in pink. Use only de-identified data. Your draft stays on this device and is excluded from published results.','محدودهٔ نمونه را با رنگ صورتی رسم کنید. فقط از داده‌های بی‌نام استفاده کنید. پیش‌نویس روی دستگاه شما می‌ماند و در نتایج منتشرشده وارد نمی‌شود.')}</p>
 <form id="hm-form">${field('doi','DOI')}${field('loc',L('Source table or file','جدول یا فایل منبع'))}${field('area',L('Site','ناحیه'),selected)}${field('protocol',L('Protocol and conditions','پروتکل و شرایط'))}
 <label>${L('Regime','نوع بارگذاری')}<select id="hm-regime">${options(['dynamic','static','harmonic','ramp_hold'].map(k=>[k,regimes[k]]))}</select></label>
 ${field('notes',L('Scale, averaging, resolution and uncertainty','مقیاس، میانگین‌گیری، وضوح و عدم قطعیت'),unknown)}
 ${field('axisq',L('Axis','محور'),'Time')+field('axisu',L('Axis unit','واحد محور'),'s')+field('inputq',L('Input','ورودی'),'Force')+field('inputu',L('Input unit','واحد ورودی'),'N')+field('responseq',L('Response','پاسخ'),'Displacement')+field('responseu',L('Response unit','واحد پاسخ'),'mm')}
 <label class="full">${L('Paste numeric rows as axis, input, response. Use NA for missing measurements. Dynamic tests require increasing time.','هر سطر شامل محور، ورودی و پاسخ با ویرگول انگلیسی است. برای دادهٔ گمشده NA بنویسید. در آزمون پویا زمان صعودی است.')}<textarea id="hm-raw" rows="4" required dir="ltr"></textarea></label>
 <button type="submit">${L('Download draft JSON','دریافت پیش‌نویس JSON')}</button><span role="status" id="hm-error"></span></form></details>`;
 $('form').onsubmit=e=>{
   e.preventDefault();$('error').textContent='';
   const v=id=>$(id).value.trim();
   const lines=v('raw').split(/\r?\n/).map(l=>l.split(/[,\t]/).map(x=>/^(NA|null|)$/i.test(x.trim())?null:Number(x)));
   let ok=lines.length>0&&lines.every(l=>l.length===3&&l[0]!=null&&l.every(x=>x===null||Number.isFinite(x)))&&lines.some(l=>l[2]!=null);
   if(v('regime')==='dynamic')ok=ok&&/^(time|t|elapsed time|زمان)$/i.test(v('axisq'))&&lines.length>=2&&lines.every((l,i)=>!i||l[0]>lines[i-1][0]);
   if(!ok||!ink.size||!/^10\.\d{4,9}\/\S+$/.test(v('doi'))||[...$('form').querySelectorAll('input')].some(x=>!x.value.trim())){$('error').textContent=L('Check the voxel group, DOI, fields and numeric rows.','گروه وکسل، شناسهٔ DOI، فیلدها و اعداد را بررسی کنید.');return}
   const series=Object.fromEntries(['axis','input','response'].map((k,j)=>[k,{quantity:v(k+'q'),unit:v(k+'u'),values:lines.map(row=>row[j])}]));
   save('atlas-draft.json',{...maskData(),doi:v('doi'),site:v('area'),protocol:v('protocol'),regime:v('regime'),notes:v('notes'),locator:v('loc'),series})
 };
 update();
 $('editor').scrollIntoView({block:'nearest'});
}
function maskData(){return {version:'1.0',status:'unreviewed',grid:vol.id,indices:[...ink].sort((a,b)=>a-b),mapping:'user_drawn',registration_error_mm:null}}
function save(name,payload){
 const a=document.createElement('a'),csv=name.endsWith('.csv');
 const py=name.endsWith('.py');const url=URL.createObjectURL(new Blob([csv||py?payload:JSON.stringify(payload,null,2)],{type:py?'text/x-python;charset=utf-8':csv?'text/csv;charset=utf-8':'application/json'}));
 a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
}
function chart(r){
 const s=r.series;if(!s)return '';
 const x=s.axis.values,y=s.response.values;
 const project=(a,t)=>a.map(v=>t*(v-Math.min(...a))/(Math.max(...a)-Math.min(...a)||1));
 const xs=project(x,276).map(v=>v+48),ys=project(y,88).map(v=>125-v);
 return `<div class="plot"><b>${t(s.response.quantity)} (${t(s.response.unit)})</b>
 <svg viewBox="0 0 372 169" dir="ltr" role="img" aria-label="${esc(y.join(', '))}"><path d="M25 22V139H350" fill="none" stroke="#789a9c"/>
 <polyline points="${xs.map((v,i)=>v+','+ys[i]).join(' ')}" fill="none" stroke="#147b77" stroke-dasharray="4 3" stroke-width="2"/>
 ${xs.map((v,i)=>`<circle cx="${v}" cy="${ys[i]}" r="5" fill="${s.observations[i]===r.id?'#b35636':'#137776'}"/><text x="${v}" y="${ys[i]-11}">${y[i]}</text><text x="${v}" y="157">${x[i]}</text>`).join('')}</svg>
 ${t(s.axis.quantity)} (${t(s.axis.unit)}) · ${L('Reported summaries','خلاصه‌های گزارش‌شده')}
 <div>${btn('curve',L('Series CSV ↓','دادهٔ سری CSV ↓'),`data-id="${r.id}"`)}</div></div>`
}
function detail(r){
 const m=r.metadata,src=r.src,sub=r.subject,g=r.maps[0],n=sub.study_or_group_n;
 const unit=({people:L('people','نفر'),limbs:L('limbs','اندام'),donor:L('donor','اهداکننده'),donors:L('donors','اهداکننده')})[sub.n_unit]||sub.n_unit;
 const doi=encodeURI('https://doi.org/'+src.doi).replaceAll('#','%23');
 const row=(a,b)=>`<dt>${a}</dt><dd>${b}</dd>`;
 const mapped=g?`${t(g.site)} · ${fmt(g.voxel_count)} ${L('voxels','وکسل')} · <bdi>${d.grids[g.grid].id}</bdi>`:L('Named anatomy only','فقط نام ناحیه');
 $('content').innerHTML=`<div class="modalhead"><bdi>${r.id}</bdi>${btn('close','×',`aria-label="${L('Close','بستن')}"`)}</div>
 <h2>${t(r.site)}</h2><p>${t(r.quantity)} · ${t(r.evidence)}</p>
 <div class="metric">${val(r)} <small>${spread(r)}</small></div>
 <p>${t(r.condition)} · ${t(sub.group)}</p>
 ${chart(r)}
 <h3>${L('What this result represents','مفهوم این نتیجه')}</h3><dl>
 ${row(L('Method','روش'),t(r.test.protocol))}
 ${row(L('Study or group size','حجم مطالعه یا گروه'),n?fmt(n)+' '+t(unit):unknown)}
 ${row(L('Scale','مقیاس'),t(r.scale))}
 ${row(L('Spatial treatment','روش فضایی'),t(m.spatial_support))}
 ${row(L('Statistic','آماره'),t(r.statistic))}
 ${row(L('Homogenization','همگن‌سازی'),t(m.homogenization||unknown))}
 ${row(L('Imaging or sample size','تفکیک تصویر یا ابعاد نمونه'),resolution(r))}
 ${row(L('Measurement accuracy','دقت اندازه‌گیری'),t(m.accuracy||unknown))}
 ${row(L('Search group','گروه جست‌وجو'),mapped)}
 ${row(L('Registration error','خطای ثبت مکانی'),unknown)}
 ${row(L('Individual history','سابقهٔ فرد'),unknown)}</dl>
 <div class="note">${m.quality==='flagged'?'⚠ ':''}${t(r.limits)}</div>
 <p>${t(src.context)}</p>
 <div class="cite">${link(doi,esc(src.citation))} · ${t(r.locator)} ${src.resource?link(src.resource,L('Source','منبع')):''}</div>
 ${src.rights?`<small>${esc(src.rights)}</small>`:''}
 <details><summary>${L('Protocol metadata','فرادادهٔ پروتکل')}</summary><pre dir="ltr">${esc(JSON.stringify(m,null,2))}</pre></details>
 <div class="actions">${btn('locate',g?L('Locate group','نمایش گروه'):L('Browse site','مرور ناحیه'),`data-id="${r.id}"`)}${btn('record',L('Record JSON ↓','رکورد JSON ↓'),`data-id="${r.id}"`)}</div>`;
 $('popup').showModal();$('popup').scrollTop=0;history.replaceState(null,'','#result='+r.id);
}

const csv=rows=>'\ufeff'+rows.map(row=>row.map(x=>'"'+String(x??'').replaceAll('"','""')+'"').join(',')).join('\r\n');
function library(which,scroll=true){
 disposeStudio?.();disposeStudio=null;document.body.classList.remove('studying');
 if(pendingJob){pendingJob.terminate();pendingJob=null}tab=which;curPage=0;
 root.querySelectorAll('#hm-nav button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.do===tab));
 const p=tab==='papers',a=$('tools'),home=tab==='explore';
 document.body.classList.toggle('planning',tab==='plan'||tab==='motion');
 document.body.classList.toggle('motion',tab==='motion');
 root.querySelector('#ac-title h1').textContent=tab==='motion'?L('Video mechanics','مکانیک ویدیو'):L('Mechanical Atlas','اطلس مکانیکی');
 if(structureView){structureView.destroy();structureView=null}
 $('lab').hidden=$('bar').hidden=!home;$('shelf').hidden=home;$('editor').hidden=!draw||!home;
 document.body.classList.toggle('home',home);
 if(scroll){window.scrollTo(0,0);history.replaceState(null,'',tab==='motion'?location.pathname:'#'+tab)}
 $('lang').href=$('lang').pathname+(tab==='motion'?'':'#'+tab);
 if(home){if(!vol&&scroll)load(system||'brain');$('tools').innerHTML='';$('results').innerHTML='';return;}
 $('title').innerHTML=`<h2>${esc($('nav').querySelector('[aria-pressed=true]').textContent)}</h2>`;
 $('tools').innerHTML='';$('results').innerHTML='';a.oninput=null;
 if(tab==='motion'){
  $('title').innerHTML='';
  disposeStudio=AtlasMotion.start({host:$('results'),path,L,esc,preset:location.hash.slice(1),home:()=>library('motion')});return
 }
 if(tab==='plan')return planner();
 if(tab==='coverage')return coverage();
 if(tab==='device')return device();
 if(tab==='gait')return gait();
 if(tab==='estimate')return estimate();
 if(tab==='anatomy')return anatomy();
 if(tab==='downloads'){a.innerHTML='';guide()}
 else{
  const select=(id,label,opts)=>`<select id="hm-${id}" aria-label="${label}"><option value="">${label}</option>${opts}</select>`;
  const first=p?papers.map(r=>r.topic):all.map(r=>r.site);
  const caption=p?L('Automated title screening. Check eligibility, methods and reuse rights before extracting a measurement.','غربال‌گری خودکار عنوان‌ها. قبل از استخراج، روش، ارتباط و حقوق استفاده را بررسی کنید.'):L('Select a result to see its protocol, scale, uncertainty and source.','برای دیدن پروتکل، مقیاس، عدم قطعیت و منبع یک نتیجه را انتخاب کنید.');
  const search=L('Search by tissue, author, DOI…','جست‌وجوی بافت، نویسنده یا DOI…');
  a.innerHTML=`<p>${caption}</p><div class="filters">
  <input id="hm-query" type="search" aria-label="${search}" placeholder="${p?L('Title, DOI, PMID…','عنوان، DOI، PMID…'):search}">
  ${select('filter',L('All regions','همهٔ نواحی'),opt(first))}
  ${p?select('tag',L('Title keywords','کلیدواژهٔ عنوان'),opt(papers.flatMap(r=>r.tags))):
    select('reg',L('All loading types','همهٔ بارگذاری‌ها'),options(uniq(all.map(r=>r.test.regime)).map(r=>[r,regimes[r]||r])))+
    select('kind',L('All methods','همهٔ روش‌ها'),opt(all.map(r=>r.evidence)))+
    select('coverage',L('All records','همهٔ داده‌ها'),options([['here',L('At selection','در محل انتخاب')],['curves',L('Series only','فقط سری‌ها')],['unmapped',L('No mask','بدون ماسک')],['flagged',L('Flagged','هشدار')],['missing',L('Unknown spread','پراکندگی نامشخص')],['spread',L('Reported spread','پراکندگی گزارش‌شده')]]))}
  ${btn('clearfilters',L('Reset','بازنشانی'))}</div>`;
  a.oninput=()=>{curPage=0;list()};list();
 }
 
}
function list(){
 if(tab==='downloads')return;
 const p=tab==='papers',q=$('query').value.trim().toLowerCase(),f=$('filter').value;
 const scope=$('coverage')?.value||'';
 const local=scope==='here'?new Set(matches()):null;
 filtered=(p?papers:all).filter(r=>{
  if(f&&f!==(p?r.topic:r.site))return false;
  if(p){if($('tag').value&&!r.tags.includes($('tag').value))return false}
  else{
    if($('reg').value&&$('reg').value!==r.test.regime||$('kind').value&&$('kind').value!==r.evidence)return false;
    if((local&&!local.has(r))||(scope==='curves'&&!r.series)||(scope==='unmapped'&&r.maps.length)||(scope==='flagged'&&r.metadata.quality!=='flagged')||(scope==='missing'&&r.spread)||(scope==='spread'&&!r.spread))return false;
  }
  const fields=p?[r.title,r.pmid,r.doi,r.topic,...r.tags]:[r.id,r.test.system,r.site,r.quantity,r.evidence,r.src.citation,r.src.doi,r.condition,r.subject.group,r.scale,r.test.protocol,r.unit,r.src.pmid];
  return fields.map(x=>x+' '+T(x)).join(' ').toLowerCase().includes(q);
 });
 const total=filtered.length,limit=10,max=Math.max(1,Math.ceil(total/limit));
 curPage=Math.min(curPage,max-1);
 $('results').innerHTML=`<div class="meta"><b>${fmt(total)} ${p?L('candidates','پیشنهاد'):L('results','نتیجه')}</b>${btn('csv',L('Export CSV ↓','دریافت CSV ↓'))}</div>`+
 filtered.slice(curPage*limit,curPage*limit+limit).map(r=>p?`<a target="_blank" rel="noopener" class="paper" href="https://pubmed.ncbi.nlm.nih.gov/${r.pmid}/">
  <span>${t(r.topic)}<small>${r.year||'—'}</small></span><span lang="en" dir="ltr">${esc(r.title)}<small>PMID ${r.pmid} · ${esc(r.tags.map(T).join(' · ')||'PubMed')}</small></span><b>↗</b></a>`:
  btn('detail',`<span><b>${t(r.site)}</b><small>${t(r.scale)} · ${r.maps.length?L('Regional','ناحیه‌ای'):L('Name only','فقط نام')}</small></span><span>${t(r.quantity)} ${r.series?'∿':''}<small>${t(r.condition)}</small></span><span><b>${r.metadata.quality==='flagged'?'⚠ ':''}${val(r)}</b><small>${spread(r)}</small></span><span><bdi>${esc(r.src.citation)}</bdi><small>${t(r.evidence)}</small></span><strong>›</strong>`,`class="result" data-id="${r.id}"`)
 ).join('')+`<div class="pages">${btn('prev',L('Previous','قبلی'),curPage?'':'disabled')}<bdi>${fmt(curPage+1)} / ${fmt(max)}</bdi>${btn('next',L('Next','بعدی'),curPage+1===max?'disabled':'')}</div>`;
}
function guide(){
 const release=L('Download the database','دریافت پایگاه داده');
 $('results').innerHTML=`<div class="guide"><div>
 <h2>${release}</h2>
 <p>${L('Version 1.0 links publications, specimens or groups, protocols, observations, load–response series and spatial mappings. Static, dynamic and harmonic inputs have explicit units. No material law is required.','نسخهٔ ۱ شامل منابع، گروه‌ها و نمونه‌ها، پروتکل‌ها، مشاهدات، سری‌های بار و پاسخ و نگاشت مکانی است. ورودی‌های ایستا، پویا و تناوبی واحد مشخص دارند و نیازی به مدل رفتاری نیست.')}</p>
 <div class="actions">${ext('mechanical-atlas-v1.zip',L('Full data & code · ZIP','داده و کد کامل · ZIP'))+ext('atlas.sqlite','SQLite')+ext('atlas.json','JSON')+ext('papers.json',indexTitle+' JSON')+ext('queries.json',L('Searches','جست‌وجوها'))}</div>
 <h3>${L('Whole-frame video heatmaps','نقشه‌های ویدیویی')}</h3>
 <div class="actions">${link(path+'video_model.txt',L('Field transformer','ترنسفورمر میدان'))+link(path+'video_export.txt',L('Batch export','خروجی دسته‌ای'))+ext('multibody.mp4',L('Original clip','کلیپ اصلی'))+ext('multibody_speed.mp4',L('Speed overlay','نقشه سرعت'))+ext('multibody_shear.mp4',L('Shear overlay','نقشه برش'))}</div>
 <h3>${L('Vision and object mechanics','بینایی و مکانیک اجسام')}</h3>
 <p>${L('Select up to four photos, one video, or a text description. Automatic contrast masks and local numerical solvers run on this page. Connect a multimodal model with the local server in the full software package.','حداکثر چهار عکس، یک ویدیو یا متن را انتخاب کنید. تفکیک با کنتراست و حلگرها در مرورگر اجرا می‌شوند. برای اتصال مدل چندرسانه‌ای از سرور محلی بستهٔ نرم‌افزار استفاده کنید.')}</p>
 <div class="actions">${ext('atlas-studio.zip',L('Full software · ZIP','نرم‌افزار کامل'))+link(path+'vision.txt',L('Connect vision','اتصال بینایی'))+link(path+'solid.txt',L('Plane stress','تنش صفحه‌ای'))+link(path+'assembly.txt',L('Interactions','برهم‌کنش‌ها'))+ext('plate_request.json',L('Plate example','نمونه صفحه'))}</div>
 <h3>${L('Image to stress map','تصویر به نقشهٔ تنش')}</h3>
 <p>${L('Drop a single photograph to run a self-weight scenario. The browser attempts local DETR segmentation and falls back to connected color regions. Only modeled regions receive estimated stresses. Select any colored cell for its in-plane tensor.','برای اجرای سناریوی وزن، یک عکس رها کنید. در صورت ناموفق بودن مدل محلی تفکیک، نواحی رنگی پیوسته به کار می‌روند. با انتخاب هر سلول رنگی مؤلفه‌های تنش را ببینید.')}</p>
 <div class="actions">${link(path+'gravity.txt',L('Solver and Python','حلگر و پایتون'))+link(path+'scene_materials.txt',L('Material sources','منابع مواد'))+ext('scene_materials.json',L('Density data','داده‌های چگالی'))+link(location.pathname+'#scene',L('Viaduct example','مثال پل قوسی'))}</div>
 <h3>${L('Video to bending stress','ویدیو به تنش خمشی')}</h3>
 <p>${L('The beam transformer reads pairs of raw frames. It learns two bending strains from 1,600 synthetic movies. A beam model converts those predictions into a signed axial stress field. On 400 unseen synthetic movies, fitting the known beam equation was more accurate.','ترنسفورمر تیر از جفت تصویر دو کرنش خمشی را برآورد می‌کند. آموزش با ۱۶۰۰ ویدیوی مصنوعی انجام شد. تنش از مدل تیر به دست می‌آید. روی ۴۰۰ نمونهٔ جدید برازش معادلهٔ تیر دقیق‌تر بود.')}</p>
 <video controls muted preload="none" playsinline style="width:100%;max-width:780px;border-radius:10px;margin-top:14px" src="${path}beam_estimate.mp4"></video>
 <div class="actions">${link(path+'beam.txt',L('Methods and scores','روش و ارزیابی'))+ext('beam_movies.npz',L('1,920 raw videos · NPZ','۱۹۲۰ ویدیوی خام'))+ext('train_beam.py',L('Training code','کد آموزش'))+ext('beam_weights.js',L('Weights','وزن‌ها'))+ext('beam.webm',L('Input video','ویدیوی ورودی'))+ext('beam_estimate.mp4',L('Field animation','انیمیشن تنش'))}</div>
 <h3>${L('Video to surface stress','ویدیو به تنش سطحی')}</h3>
 <p>${L('Train on 2,000 procedural coupon videos and check 400 independent videos. The global transformer estimates one axial strain per frame pair. The patch model uses local texture matches. Both are synthetic experiments. Physical stress requires an assumed constitutive law.','مدل بر روی ۲۰۰۰ ویدیوی مصنوعی آموزش و بر روی ۴۰۰ نمونهٔ مستقل بررسی شده است. ترنسفورمر کلی یک کرنش محوری و مدل موضعی کرنش در نواحی کوچک را برآورد می‌کند. تبدیل به تنش به فرض‌های ماده نیاز دارد.')}</p>
 <video controls muted preload="none" playsinline style="width:100%;max-width:780px;border-radius:10px;margin-top:14px" src="${path}video_estimate.mp4"></video>
 <div class="actions">${link(path+'model.txt',L('Benchmarks','ارزیابی'))+link(path+'patch.txt',L('Patch model','مدل موضعی'))+link(path+'surface.txt',L('Replay in Python','اجرا در پایتون'))+ext('coupon_tokens.npz',L('Train + validation tokens','ورودی‌های آموزش و اعتبارسنجی'))+ext('coupon_validation.npz',L('16 raw videos · NPZ','۱۶ ویدیوی خام'))+ext('train_transformer.py',L('Training code','کد آموزش'))+ext('coupon.webm',L('Input video','ویدیو ورودی'))+ext('video_estimate.mp4',L('Stress movie','ویدیوی تنش'))}</div>
 <h3>${L('Connect an AI agent','اتصال عامل هوش مصنوعی')}</h3>
 <p>${L('Use the downloaded module to list supported models, find an anatomical anchor, retrieve measurements, validate inputs and run an analysis. Python and the JSON command line share the same interface. The website serves static files. All computation runs locally.','با ماژول دانلودشده می‌توانید مدل‌های موجود را ببینید، محل اتصال و نتایج آزمایش‌ها را پیدا کنید، ورودی‌ها را اعتبارسنجی و تحلیل را اجرا کنید. پایتون و خط فرمان JSON رابط مشترک دارند. محاسبات محلی است.')}</p>
 <div class="actions">${link(path+'agent.txt',L('Agent guide','راهنمای عامل'))+link(path+'capabilities.json',L('Capabilities · JSON','قابلیت‌ها · JSON'))+ext('example_request.json',L('Example request','نمونه درخواست'))}</div>
 <pre dir="ltr">from atlas_agent import request

tools = request({"action": "capabilities"})
answer = request({"action": "solve", "case": {
    "version": "1.0", "kind": "knee_contact",
    "parameters": {"mass_kg": 82, "activity": "K17-005"}
}})
if answer["ok"]:
    print(answer["result"]["simulation"]["peak_MPa"])
else:
    print(answer["error"])</pre>
 <p>${L('Unpack the ZIP and run from its directory. Or download Agent JSON from a reviewed case and pass it to the command below.','فایل فشرده را باز و از همان پوشه اجرا کنید. می‌توانید فایل JSON عامل را از مسئلهٔ بررسی‌شده دانلود و از دستور زیر استفاده کنید.')}</p>
 <pre dir="ltr">python atlas_agent.py &lt; request.json</pre>
 <h3>${L('Run a case in Python','اجرای تحلیل با پایتون')}</h3>
 <p>${L('Start with a request and download the complete Python file. For batch runs, the ZIP includes the case reader, solvers, geometry, bilingual model and training source.','از صفحهٔ شروع، فایل کامل پایتون را بگیرید. بستهٔ کامل شامل حلگرها، هندسه، مدل دوزبانه و کد آموزش است.')}</p>
 <pre dir="ltr">from run_case import run_case
case = {"version": "1.0", "kind": "knee_contact",
        "parameters": {"activity": "K17-005", "mass_kg": 82}}
result = run_case(case, "new_output")
print(result["peak_MPa"])</pre>
 <div class="actions">${btn('plan',L('Build a case','ساخت مسئله'))+link(path+'run_case.txt',L('Python guide','راهنمای پایتون'))+link(path+'planner.txt',L('Legacy model','مدل قبلی'))+ext('stairs_example.py',L('Stairs · single file','مثال پله'))+ext('wearable_example.py',L('Sensor · single file','مثال حسگر'))}</div>
 <h3>${L('Language bindings','کتابخانه‌های برنامه‌نویسی')}</h3>
 <div class="actions">${ext('atlas.mjs','JavaScript')+ext('atlas.d.mts','TypeScript')+link(path+'javascript.txt',L('JS guide','راهنما'))+ext('atlas_read.R','R')+ext('atlas_read.m','MATLAB')+link(path+'bindings.txt',L('R / MATLAB guide','راهنمای R و متلب'))}</div>
 <h3>${L('Python access','دسترسی با پایتون')}</h3>
 <p>${L('Query a voxel or interpolate within one published loading series. This cannot reconstruct dynamics or predict a specific individual.','یک وکسل را جست‌وجو یا یک سری بارگذاری منتشرشده را درون‌یابی کنید. این روش تاریخچهٔ پویا یا رفتار یک فرد را بازسازی نمی‌کند.')}</p>
 <pre dir="ltr">from mechanics import Atlas
a = Atlas.from_url("https://amirreza-asadi.com/assets/atlas/v1/")
rows = a.voxel("knee", 52, 80, 91)
print(a.predict("K14-T1-C1", 100, unit="N"))</pre>
 <div class="actions">${ext('mechanics.py','mechanics.py')+link(path+'module.txt',L('API guide','راهنمای ماژول'))+ext('export.py','export.py')+ext('reference.py','reference.py')+link(path+'reference.txt',L('Reference tables','جدول‌های مرجع'))+link(path+'database.txt',L('Schema and drafts','ساختار داده و پیش‌نویس'))}</div></div>
 <div><h2>${L('Reading the map','خواندن نقشه')}</h2>
 <p>${L('The body diagram opens two independent reference volumes. A voxel queries every linked group containing its label. Gold shows the selected group. This is a regional association. No source specimen has been registered voxel by voxel.','طرح بدن به دو حجم مرجع مستقل متصل است. هر وکسل تمام گروه‌های مرتبط شامل برچسب خود را بازیابی می‌کند. رنگ طلایی گروه انتخابی را نشان می‌دهد. ارتباط ناحیه‌ای است و هیچ نمونه‌ای وکسل‌به‌وکسل ثبت نشده است.')}</p>
 <p>${L('Brain parcels are bilateral search masks. The knee uses opposing bone surfaces and joint-space regions to locate cartilage and meniscus studies. Knee soft tissues are unsegmented. Grid spacing describes the reference only.','ناحیه‌های مغز ماسک‌های جست‌وجوی دوطرفه هستند. در زانو، سطوح استخوان و فضای مفصل برای یافتن مطالعات غضروف و مینیسک به کار می‌روند. بافت نرم زانو قطعه‌بندی نشده است. فاصلهٔ شبکه فقط متعلق به مرجع است.')}</p>
 <h3>${L('What remains unknown','موارد نامشخص')}</h3>
 <p>${L('Missing values stay null. A standard deviation, standard error or trial range describes a different kind of spread. Multiple rows can share donors, and multiple papers can reuse a cohort. No region has established certainty. BW is force divided by body weight.','مقادیر گمشده تهی می‌مانند. انحراف معیار، خطای استاندارد و دامنهٔ آزمون‌ها معانی متفاوتی دارند. چندین نتیجه ممکن است مربوط به یک اهداکننده یا گروه مشترک باشند. هیچ ناحیه‌ای قطعیت کامل ندارد. BW نسبت نیرو به وزن بدن است.')}</p>
 <p>${L('The screening queue is a deduplicated PubMed title search for human or cadaver mechanics. Topics and keywords are automatic. The release contains published summaries. Raw waveforms and unreported histories are absent. Use for research only.','صف بررسی از جست‌وجوی عناوین پاب‌مد دربارهٔ مکانیک انسان و نمونه‌های جسدی پس از حذف موارد تکراری به دست آمده است. موضوع و کلیدواژه خودکارند. این نسخه خلاصه‌های منتشرشده را دارد. شکل‌موج خام یا سابقه‌های گزارش‌نشده در آن نیست. فقط برای پژوهش استفاده شود.')}</p></div></div>
 <div class="notices"><p>MNI152 · © 1993–2004 Louis Collins, McConnell Brain Imaging Centre, Montreal Neurological Institute, McGill University. Melbourne Subcortex Atlas · Tian et al. (2020). ${link(path+'brain.txt',L('Notices','مجوزها'))} · ${ext('brain.json','JSON')} · ${ext('brain.gz','Volume')}</p>
 <p>BodyParts3D, © The Database Center for Life Science · CC BY-SA 2.1 Japan. ${link(path+'knee.txt',L('Adaptation and license','تغییرات و مجوز'))} · ${ext('knee.json','JSON')} · ${ext('knee.gz','Volume')}</p>
 <p>Ryu et al. (2018) · Table 1 · © Korean Knee Society · CC BY-NC 4.0. ${link('https://doi.org/10.5792/ksrr.17.014','DOI')} · ${L('Check original terms before reusing data.','پیش از استفاده مجدد، مجوز منبع اصلی را بررسی کنید.')}</p></div>`;
}
function act(a,b){
 const r=byId(b.dataset.id);
 switch(a){
  case 'brain':case 'knee':load(a);break;
  case 'mode':
   if(!vol)return;roi=null;if(!xyz)xyz=vol.dims.map(n=>n>>1);
   mode=+b.dataset.m;if(!selected||!group(selected))pick();else update();break;
  case 'reset':roi=null;render?.reset();focusSite(group(selected)?selected:(system==='brain'?'Hippocampus':'Medial femoral cartilage'));break;
  case 'prevslice':case 'nextslice':$('z').value=+$('z').value+(a==='prevslice'?-1:1);xyz[axis()]=+$('z').value;pickSlider();break;
  case 'mountselection':requestedAnchor={id:xyz?'local':'FMA9663'};library('device');break;
  case 'unbox':roi=null;pick();break;
  case 'boxsave':{if(roi){const indices=[];regionVoxels(i=>indices.push(i));save(system+'-box.json',{...maskData(),indices,bounds:roi})}break}
  case 'edit':if(mode===4){if(roi)regionVoxels(i=>ink.add(i));roi=null;mode=system==='brain'?1:2}editor();if(draw)$('count').textContent=fmt(ink.size);break;
  case 'mask':if(ink.size)save(system+'-group.json',maskData());else alert(L('Draw the footprint first.','ابتدا محدوده را رسم کنید.'));break;
  case 'clear':ink.clear();$('count').textContent='0';drawSlice();break;
  case 'gap':library('data');$('filter').value=b.dataset.site;$('reg').value=b.dataset.reg||'';list();break;
  case 'matched':library('data');$('coverage').value='here';list();break;
  case 'detail':detail(r);break;
  case 'close':$('popup').close();break;
  case 'more':library('data');$('filter').value=r.site;$('query').value=r.src.doi;list();break;
  case 'locate':$('popup').close();if(!['Brain','Knee'].includes(r.test.system)){library('data');$('filter').value=r.site;list();break}library('explore');if(system===r.test.system.toLowerCase())focusSite(r.site);else load(r.test.system.toLowerCase(),r.site);$('lab').scrollIntoView();break;
  case 'motion':case 'plan':case 'explore':case 'anatomy':case 'estimate':case 'device':case 'gait':case 'coverage':case 'data':case 'papers':case 'downloads':library(a);break;
  case 'method':library('downloads');break;
  case 'clearfilters':library(tab,false);break;
  case 'prev':case 'next':curPage+=a==='prev'?-1:1;list();window.scrollTo(0,0);break;
  case 'record':save(r.id+'.json',{...r,test_id:byId(r.id).series?.test||d.observations.find(v=>v.id===r.id).test});break;
  case 'curve':{
    const s=r.series;
    save(r.id+'-series.csv',csv([['id','doi','input','input_unit','input_value','response','unit','value','statistic','spread_type','spread_value'],...s.observations.map(id=>{const v=byId(id);return [id,v.src.doi,s.axis.quantity,s.axis.unit,v.metadata.input_value,v.quantity,v.unit,v.value,v.statistic,v.spread?.kind,v.spread?.value]})]));break}
  case 'csv':save('atlas-'+tab+'.csv',csv(tab==='papers'?[['PMID','DOI','Title','Year','Topic','Keywords','Review'],...filtered.map(x=>[x.pmid,x.doi,x.title,x.year,x.topic,x.tags.join('|'),'unscreened'])]:
   [['ID','DOI','Locator','Site','Group','Scale','Protocol','Condition','Quantity','Value','Unit','Statistic','Spread','Spread_value','Limits','Mapping','Quality','Metadata'],...filtered.map(x=>[x.id,x.src.doi,x.locator,x.site,x.subject.group,x.scale,x.test.protocol,x.condition,x.quantity,x.value,x.unit,x.statistic,x.spread?.kind,x.spread?.value??x.spread?.limits?.join('–'),x.limits,x.maps.length?'anatomical_proxy':'name_only',x.metadata.quality,JSON.stringify(x.metadata)])]));break;
 }
}

function coverage(){
 const types=['static','force_ramp','ramp_hold','dynamic','harmonic','context','unspecified'];
 const sets=uniq(all.map(r=>r.site)).map(site=>({site,records:all.filter(r=>r.site===site)}));
 $('tools').innerHTML=`<p>${L('Cells count papers for each region and loading type in this release. Select a count to inspect its results. A dash means no extracted data. Counts do not establish certainty or independent replication.','هر خانه تعداد مقالات ثبت‌شده برای آن ناحیه و نوع بارگذاری را نشان می‌دهد. با انتخاب عدد نتایج را ببینید. خط تیره به معنای نبود داده در این نسخه است. تعداد مقاله نشان‌دهندهٔ قطعیت یا تکرار مستقل نیست.')}</p>`;
 $('results').innerHTML=`<div class="boxscroll"><table class="matrix"><thead><tr><th>${L('Region','ناحیه')}</th>${types.map(k=>`<th>${regimes[k]}</th>`).join('')}<th>${L('Spread reported','دارای پراکندگی')}</th><th>${L('Flagged','هشدار')}</th></tr></thead><tbody>${sets.sort((a,b)=>b.records.length-a.records.length).map(({site,records:r})=>{
   const n=r.filter(v=>v.spread).length, warn=r.filter(v=>v.metadata.quality==='flagged').length;
   return `<tr><td>${btn('gap',t(site),`data-site="${esc(site)}"`)}<small>${t(r[0].test.system)} · ${r[0].maps.length?L('Regional','ناحیه‌ای'):L('Name only','فقط نام')}</small></td>
   ${types.map(type=>{const m=uniq(r.filter(x=>x.test.regime===type).map(x=>x.test.source)).length;return `<td>${m?btn('gap',fmt(m),`class="level${Math.min(3,m)}" data-site="${esc(site)}" data-reg="${type}"`):'–'}</td>`}).join('')}
   <td><bdi>${fmt(n)} / ${fmt(r.length)}</bdi><meter min="0" max="${r.length}" value="${n}"></meter></td><td>${warn?'⚠ '+fmt(warn):'–'}</td></tr>`
 }).join('')}</tbody></table></div>`
}
function estimate(){
 const choices=Object.entries(d.series).filter(([id,s])=>['force_ramp','static'].includes(d.tests[s.test].regime)&&['Anterior force','Strain'].includes(s.axis.quantity)&&s.observations.every(x=>byId(x).metadata.quality!=='flagged'));
 $('tools').innerHTML=`<p>${L('Interpolate a reported group response between measured inputs. No extrapolation, time history or personal prediction.','درون‌یابی پاسخ گزارش‌شدهٔ گروه بین ورودی‌های ثبت‌شده. برون‌یابی، سابقهٔ زمانی و پیش‌بینی فردی انجام نمی‌شود.')}</p>`;
 $('results').innerHTML=`<div class="calc"><label>${L('Published series','سری منتشرشده')}<select id="hm-series">${options(choices.map(([id,s])=>{const v=byId(s.observations[0]);return [id,[v.src.citation,T(v.quantity),T(v.subject.group),T(v.test.protocol)].join(' · ')]}))}</select></label><div id="hm-pred"></div></div>`;
 $('series').onchange=()=>{
  const id=$('series').value,s=d.series[id],x=s.axis.values,y=s.response.values,v=byId(s.observations[0]);
  const lin=(z,i,j)=>y[i]+(z-x[i])*(y[j]-y[i])/(x[j]-x[i]);
  const error=x.slice(1,-1).map((z,i)=>Math.abs(lin(z,i,i+2)-y[i+1]));
  $('pred').innerHTML=`<div class="calcgrid"><div><h3>${t(v.site)}</h3><p>${t(v.test.protocol)} · ${t(v.subject.group)}</p>
  <label>${t(s.axis.quantity)} <bdi id="hm-xv"></bdi><input type="range" aria-label="${t(s.axis.quantity)}" dir="ltr" id="hm-stim" min="${x[0]}" max="${x.at(-1)}" step="0.1" value="${x[0]===67?100:7.5}"></label>
  <p>${t(s.response.quantity)}</p><div class="metric" id="hm-yv" aria-live="polite"></div><div class="small" id="hm-rule"></div></div>
  <div id="hm-trace">${chart(v)}</div></div>
  <div class="note">${L('Mean absolute interpolation error when each interior point was withheld','میانگین خطای مطلق درون‌یابی با حذف تک‌تک نقاط داخلی')} · <bdi>${(error.reduce((a,b)=>a+b,0)/error.length).toFixed(3)} ${v.unit} (n = ${error.length})</bdi>. ${L('Prediction interval unknown. Validation on new specimens is still needed.','بازهٔ پیش‌بینی نامعلوم است. اعتبارسنجی با نمونه‌های جدید لازم است.')}</div>
  <p>${t(v.limits)}</p><div class="actions">${btn('detail',esc(v.src.citation)+' · '+t(v.locator),`data-id="${v.id}"`)}<code>${id}</code></div>`;
  $('stim').oninput=()=>{
    const z=+$('stim').value,j=Math.max(1,x.findIndex(t=>t>=z)),pred=lin(z,j-1,j);
    $('xv').textContent=z+' '+s.axis.unit;
    $('yv').textContent=Number(pred.toFixed(3))+' '+v.unit;
    $('rule').textContent=x.includes(z)?L('Reported mean','میانگین گزارش‌شده'):L('Linear interpolation','درون‌یابی خطی');
    const X=48+276*(z-x[0])/(x.at(-1)-x[0]),Y=125-88*(pred-Math.min(...y))/(Math.max(...y)-Math.min(...y)||1);
    const svg=$('trace').querySelector('svg');svg.querySelector('g')?.remove();
    svg.insertAdjacentHTML('beforeend',`<g stroke="#b05224" stroke-width="2"><path d="M${X} 139 V${Y}"/><circle cx="${X}" cy="${Y}" r="6" fill="#ffc068"/></g>`);
  };$('stim').oninput();
 };$('series').onchange();
}

let parts,cells;
async function anatomy(){
 $('results').textContent=L('Loading anatomical references…','در حال بارگذاری آناتومی…');
 try{
 parts??=await json('anatomy.json');
 const lookup=new Map(parts.nodes.map(n=>[n.id,n]));
 if(tab!=='anatomy')return;
 $('tools').innerHTML=`<div class="switcher">${[['parts',L('Structures','ساختارها')],['cells',L('Tissues & cells','بافت‌ها و سلول‌ها')],['org',L('Organoids','ارگانوئیدها')]].map(([id,k])=>btn('refs',k,`id="hm-${id}"`)).join('')}</div>`;
 const box=$('results');
 function switcher(id){
  if(structureView){structureView.destroy();structureView=null}
  for(const k of ['parts','cells','org'])$(k).setAttribute('aria-pressed',k===id);
  if(id==='org'){
    box.innerHTML=`<p>${L('Engineered specimens have their own geometry and uncertainty. These results are separate from native tissues.','نمونه‌های مهندسی‌شده هندسه و عدم قطعیت مخصوص خود را دارند. این نتایج از بافت طبیعی جدا هستند.')}</p><div class="calcgrid">${all.filter(r=>r.test.system==='Organoids').map(r=>`<div class="calc"><small>${esc(r.src.citation)}</small><h3>${t(r.site)}</h3><p>${t(r.quantity)} · ${t(r.condition)}</p><div class="metric">${val(r)}</div><p>${spread(r)}</p>${btn('detail',L('Inspect result','مشاهدهٔ نتیجه'),`data-id="${r.id}"`)}</div>`).join('')}</div>`;return
  }
  const isCell=id==='cells',placeholder=isCell?L('Search 10,218 paths in English','جست‌وجوی انگلیسی در ۱۰٬۲۱۸ مسیر'):L('Search structure in English or by ID','جست‌وجوی نام انگلیسی یا شناسه');
  box.innerHTML=`<p>${isCell?L('Human Reference Atlas · 38 tables. Each path ends in a cell label. These are anatomical associations without mechanical values or spatial registration.','اطلس مرجع انسان، ۳۸ جدول. هر مسیر به نوعی سلول می‌رسد. این ارتباطات آناتومیک فاقد مقدار مکانیکی و ثبت مکانی هستند.'):L('BodyParts3D · 1,523 structures and groups, 934 linked surfaces. Explore a single male reference anatomy. The surface files are separate from the measurement grids.','مرجع سه‌بعدی یک مرد با ۱٬۵۲۳ ساختار و گروه و ۹۳۴ سطح پیوندی. این سطوح از شبکهٔ اندازه‌گیری جدا هستند.')}</p>
  <div class="directory"><div>
  <input type="search" id="hm-search" placeholder="${placeholder}" aria-label="${placeholder}" dir="auto">
  <div class="actions" id="hm-path"></div><div id="hm-tree" class="tree" lang="en" dir="ltr"></div></div><div id="hm-subject" class="subject"></div></div>
  <div class="notices">${isCell?`HuBMAP Human Reference Atlas, Quardokus et al. (2026), CC BY 4.0 · ${link(path+'cells.txt',L('Table sources','منابع'))} · ${ext('cells.json.gz','JSON.GZ')}`:`BodyParts3D, Copyright© The Database Center for Life Science licensed by ${link(parts.license_url,'CC Attribution-Share Alike 2.1 Japan')} · ${link('https://doi.org/10.1093/nar/gkn613','Mitsuhashi et al.')} · ${link('https://doi.org/10.18908/lsdba.nbdc00837-000','DOI')} · ${link(path+'anatomy.txt',L('Sources','منابع'))} · ${ext('anatomy.json','JSON')}`}</div>`;
  const search=$('search'),tree=$('tree'),panel=$('subject'),route=$('path');
  const active=()=>panel.isConnected;
  function cellList(){
    const q=search.value.trim().toLowerCase(),rows=cells.paths.filter(p=>p[0]===$('topic').value&&p.join(' ').toLowerCase().includes(q)||q&&p.join(' ').toLowerCase().includes(q));
    const show=i=>{const p=rows[i];panel.innerHTML=p?`<h3 dir="ltr">${esc(p.at(-1))}</h3><p dir="ltr">${p.map(esc).join('<br>↳ ')}</p>`:L('No matching path','مسیری پیدا نشد')};
    let limit=90;
    const display=()=>{tree.innerHTML=rows.slice(0,limit).map((r,i)=>btn('cell',`<span>${esc(r.at(-1))}<small style="display:block">${esc(r.slice(0,-1).join(' › '))}</small></span>`,`data-i="${i}"`)).join('')+(rows.length>limit?btn('plus',L('Show more','نمایش بیشتر')):'')};
    tree.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.do==='plus'){limit+=90;display()}else show(+b.dataset.i)};
    display();tree.scrollTop=0;show(0);
  }
  async function loadCells(){
   if(!cells){
    const buf=new Uint8Array(await (await get('cells.json.gz')).arrayBuffer());
    cells=buf[0]===31?await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).json():JSON.parse(new TextDecoder().decode(buf));
   }
   if(!active())return;
   route.innerHTML=`<select aria-label="Topic" dir="ltr" id="hm-topic">${opt(uniq(cells.paths.map(p=>p[0])))}</select>`;
   $('topic').onchange=()=>{search.value='';cellList()};search.oninput=cellList;cellList();
  }
  if(isCell){loadCells().catch(()=>{panel.textContent=L('Download the linked file to read all paths.','فایل پیوندشده را دریافت کنید.')});return}
  let current=lookup.get('FMA20394');
  function display(){
    const q=search.value.trim().toLowerCase(),items=parts.nodes.filter(n=>q?(n.name+' '+n.id).toLowerCase().includes(q):n.parents.includes(current.id));
    route.innerHTML=btn('node',L('Root','ریشه'),'data-node="FMA20394"')+(q?' · '+fmt(items.length):current.parents.map(p=>btn('node','↑ '+esc(lookup.get(p).name),`data-node="${p}"`)).join(''));
    tree.innerHTML=items.map(n=>btn('node',`<span>${esc(n.name)}</span><small>${esc(n.id)} ${n.mesh?'◇':'›'}</small>`,`data-node="${n.id}"`)).join('')||L('No matching structures','ساختاری یافت نشد');tree.scrollTop=0;
  }
  function open(n){
   if(structureView){structureView.destroy();structureView=null}
   if(!n.mesh){current=n;search.value='';display()}
   panel.innerHTML=`<h3 dir="ltr">${esc(n.name)}</h3><p dir="ltr">${esc(n.id)} · ${n.parents.map(p=>btn('node',esc(lookup.get(p).name),`data-node="${p}"`)).join(' / ')}</p>`+
   (n.mesh?`<canvas id="hm-surface" class="structure" tabindex="0" aria-label="${esc(n.name)}"></canvas><div>${link(n.mesh,'STL')} · ${L('Drag to rotate','برای چرخش بکشید')}</div>`:`<div class="overview"><img src="/assets/atlas/body.svg" alt=""><div><p>${L('Select a subgroup to drill down. A diamond marks a 3D surface.','زیرگروه را انتخاب کنید. علامت لوزی نشان‌دهندهٔ سطح سه‌بعدی است.')}</p>${['FMA24475','FMA7197','FMA52748'].filter(k=>lookup.has(k)).map(k=>btn('node','◇ '+esc(lookup.get(k).name),`data-node="${k}"`)).join('')}</div></div>`);
   const key=n.name.replace(/^(right|left) /i,'').toLowerCase();
   const hits=papers.filter(v=>[v.topic,v.title,...v.tags].some(a=>a.toLowerCase().includes(key))).length;
   const target=/^(brain|cerebrum|encephalon|hippocampus|thalamus|caudate|amygdala|putamen|pallidum)$/.test(key)?'brain':/^(knee|knee joint|tibiofemoral joint|medial meniscus|lateral meniscus)$/.test(key)?'knee':null;
   const site=all.find(v=>v.site.toLowerCase()===key)?.site;
   if(target||site){
    panel.insertAdjacentHTML('beforeend',`<div class="related">${btn('openarea',L('View regional results','نتایج ناحیه')+' ↗')}</div>`);
    panel.querySelector('[data-do="openarea"]').onclick=()=>{if(key==='skin'){library('data');$('query').value='skin';list();return}library('explore');load(target||all.find(r=>r.site===site).test.system.toLowerCase(),site||(target==='brain'?'Whole brain':'Tibiofemoral joint'))};
   }else panel.insertAdjacentHTML('beforeend',`<div class="small">${L('No measurement mask linked to this structure.','برای این ساختار ماسک اندازه‌گیری ثبت نشده است.')}</div>`);
   panel.insertAdjacentHTML('beforeend',`<div class="related">${btn('mount',L('Attach an object here','اتصال شیء در این محل'))}</div>`);
   panel.querySelector('[data-do="mount"]').onclick=()=>{requestedAnchor=n;library('device')};
   if(hits){panel.insertAdjacentHTML('beforeend',`<div class="related">${btn('seealso',fmt(hits)+' '+L('candidate papers','مقالهٔ پیشنهادی')+' ↗')}</div>`);panel.querySelector('[data-do="seealso"]').onclick=()=>{library('papers');$('query').value=key;list()}}
   if(n.mesh)structureView=window.showStructure($('surface'),n.mesh);
  }
  search.oninput=display;
  for(const el of [route,tree,panel])el.onclick=e=>{const b=e.target.closest('button[data-node]');if(b)open(lookup.get(b.dataset.node))};
  open(current);
 }
 for(const k of ['parts','cells','org'])$(k).onclick=()=>switcher(k);switcher('parts');
 }catch(err){$('results').textContent=L('Unable to load anatomy.','بارگذاری آناتومی ممکن نیست.');console.error(err)}
}

let sim,customRun,customSpec;
async function gait(){
 $('tools').innerHTML=`<p>${L('Peak knee contact · 70 kg example. A spring foundation distributes each published implant force over an assumed contact geometry. The poses illustrate the load cases.','تماس زانو در اوج بار، مثال ۷۰ کیلوگرمی. یک بستر فنری نیروی پروتز را روی هندسهٔ فرضی تماس پخش می‌کند. تصاویر وضعیت بارگذاری را نشان می‌دهند.')}</p>`;
 const box=$('results');box.textContent=L('Loading stress maps…','بارگذاری نقشه‌ها…');
 try{sim??=await json('contact.json')}catch(e){box.textContent=L('Maps unavailable','نقشه در دسترس نیست');return}
 if(tab!=='gait')return;
 const labels=sim.labels;
 box.innerHTML=`<div class="poses">${sim.cases.map((v,i)=>btn('pose',`<img alt="" src="/assets/atlas/${['walk','stair','ramp'][i]}.svg"><span>${t(v.activity)}<small dir="ltr">${v.bw} BW · ${Math.round(v.force_N)} N</small></span>`,`data-pose="${i}"`)).join('')}</div>
 <div id="hm-maps"></div><div class="note">${L('Scenario ranges describe sensitivity to assumptions. They exclude uncertainty in force direction, model form and subject anatomy. These are static normal stress snapshots, without shear, motion or individual validation.','بازه‌ها حساسیت به فرض‌ها را نشان می‌دهند. عدم قطعیت جهت نیرو، نوع مدل و آناتومی فرد لحاظ نشده است. نقشه‌ها تنش عمودی ایستا را بدون برش، حرکت یا اعتبارسنجی فردی نشان می‌دهند.')}</div>
 <div class="actions">${link(path+'contact.txt',L('Model and numerical checks','مدل و بررسی عددی'))+ext('contact.json','70 kg · JSON')+btn('gaitpython',L('Download Python ↓','دانلود پایتون ↓'))+btn('gaitagent',L('Agent JSON ↓','JSON عامل ↓'))+btn('refinepose',L('Refine case','اصلاح مسئله'))+link('https://doi.org/'+sim.doi,'Taylor et al. (2017)')}</div>
 <p class="notices">${esc(sim.attribution)} · ${link(sim.licenseURL,'CC BY-SA 2.1 JP')}</p>`;
 function paint(i){
  box.querySelectorAll('[data-pose]').forEach(b=>b.setAttribute('aria-pressed',i===+b.dataset.pose));
  const c=i<0?customRun:sim.cases[i],peakScale=Math.max(7,Math.ceil(c.peak_MPa)),spanScale=Math.max(6,...c.high.map((v,j)=>Math.ceil(v-c.low[j])));
  const pkg={version:'1.0',kind:'knee_contact',parameters:{mass_kg:c.mass_kg||70,activity:c.id}};
  box.querySelector('[data-do=refinepose]').onclick=()=>{
   if(i>=0||!previousPlan||AtlasCases.acts[previousPlan.intent]!==pkg.parameters.activity||Number(previousPlan.fields.mass_kg??70)!==pkg.parameters.mass_kg){
    previousPlan={intent:Object.keys(AtlasCases.acts).find(k=>AtlasCases.acts[k]===c.id),fields:{mass_kg:pkg.parameters.mass_kg},edited:['mass_kg']};
    planText=t(c.activity)+' · '+pkg.parameters.mass_kg+' kg';turns=[{text:planText}];
   }
   library('plan')
  };
  box.querySelector('[data-do=gaitagent]').onclick=()=>save('request.json',agentPayload(pkg));
  box.querySelector('[data-do=gaitpython]').onclick=async()=>{try{save('atlas_case.py',await window.AtlasPython(pkg,path))}catch{alert(L('Download failed. Try the ZIP in Data & API.','خطا در دانلود. بستهٔ کامل را دریافت کنید.'))}};
  $('maps').innerHTML=`<div class="maps">${[L('Normal stress','تنش عمودی'),L('Uncertainty span · P95 − P05','دامنه عدم قطعیت · P95 − P05')].map((name,k)=>`<div><div class="caption">${name} <small>MPa</small></div>
   <canvas id="hm-map${k}" width="520" height="320" aria-label="${name}"></canvas>
   <div class="legend" dir="ltr">0 <i></i> ${k?spanScale:peakScale} MPa</div></div>`).join('')}
   <div id="hm-cursor" dir="ltr" role="status"></div></div>
   <div class="stats"><span>${L('Baseline peak','اوج مبنا')}<bdi>${c.peak_MPa.toFixed(2)} MPa</bdi></span>
   <span>${L('Peak across scenarios · P05–P95','اوج در سناریوها · P05–P95')}<bdi>${c.peak_p05_MPa.toFixed(2)} – ${c.peak_p95_MPa.toFixed(2)} MPa</bdi></span>
   <span>${L('Contact area','مساحت تماس')}<bdi>${c.area_mm2} mm²</bdi></span>
   ${btn('detail',L('Force source','منبع نیرو')+' ↗',`data-id="${c.id}"`)}</div>
   <details><summary>${L('What drives the range?','عوامل مؤثر بر دامنه')}</summary><p>${L('Across 1,024 scenarios, the medial load share varies from 35 to 65%, radii from 0.6 to 1.4 times baseline, centers by ±2.5 and ±4 mm, and foundation stiffness from 3 to 7 MPa/mm. The ranges below vary one factor at a time.','در ۱۰۲۴ سناریو، سهم داخلی بار ۳۵ تا ۶۵ درصد، شعاع‌ها ۰٫۶ تا ۱٫۴ برابر، جابه‌جایی مرکز ۲٫۵ و ۴ میلی‌متر در دو جهت و سختی بستر ۳ تا ۷ مگاپاسکال بر میلی‌متر است. مقادیر زیر حاصل تغییر تک‌به‌تک عوامل هستند.')}</p>
   <dl>${Object.entries(c.sensitivity_MPa).map(([key,v],j)=>`<dt>${[L('Load sharing','توزیع بار'),L('Curvature','انحنا'),L('Contact center','مرکز تماس'),L('Foundation stiffness','سختی بستر')][j]}</dt><dd><bdi>${v.join(' – ')} MPa</bdi></dd>`).join('')}</dl></details>`;
  function point(id){$('cursor').textContent=!labels[id]?L('Outside modeled surfaces','خارج از سطح مدل'):`${labels[id]===7?L('Medial','داخلی'):L('Lateral','خارجی')} · (i ${id%180}, j ${Math.floor(id/180)}) · ${c.base[id].toFixed(2)} MPa · P05–P95  ${c.low[id].toFixed(2)} – ${c.high[id].toFixed(2)} MPa`}
  const colors=[[23,57,82],[26,109,153],[35,186,175],[210,234,127],[255,174,70],[246,81,60]];
  for(let k=0;k<2;k++){
   const canvas=$('map'+k),ctx=canvas.getContext('2d');
   for(let y=0;y<80;y++)for(let x=0;x<130;x++){
    const id=(122-y)*180+22+x;
    if(!labels[id])continue;
    const f=Math.min(4.999,(k?(c.high[id]-c.low[id])/spanScale:c.base[id]/peakScale)*5),lo=Math.floor(f);
    ctx.fillStyle='rgb('+colors[lo].map((u,c)=>Math.round(u+(colors[lo+1][c]-u)*(f-lo))).join(',')+')';
    ctx.fillRect(4*x,4*y,4,4);
   }
   ctx.fillStyle='#cee2ea';ctx.font='15px sans-serif';ctx.textAlign='center';ctx.fillText(L('Anterior','قدامی'),260,20);ctx.fillText(L('Medial','داخلی'),139,311);ctx.fillText(L('Lateral','خارجی'),377,311);
   canvas.onpointermove=canvas.onpointerdown=e=>{const r=canvas.getBoundingClientRect();point((122-Math.floor(80*(e.clientY-r.top)/r.height))*180+22+Math.floor(130*(e.clientX-r.left)/r.width))};
  }
  point(c.base.indexOf(Math.max(...c.base)));
 }
 box.querySelectorAll('[data-pose]').forEach(b=>b.onclick=()=>paint(+b.dataset.pose));
 if(customRun){
  const h=$('tools');
  h.innerHTML=`<p>${L('User case · assumed mass','مسئلهٔ کاربر · جرم فرضی')} <bdi>${customRun.mass_kg} kg</bdi>. ${L('Published mean peak scaled by body weight. Spring stiffness and contact geometry are illustrative.','اوج میانگین منتشرشده متناسب با وزن بدن محاسبه شده است. سختی فنر و هندسهٔ تماس فرضی‌اند.')}</p>`;
  box.querySelector('.poses').innerHTML=btn('reopen',`<img src="/assets/atlas/${['walk','stair','ramp'][sim.cases.findIndex(v=>v.id===customRun.id)]}.svg" alt=""><span>${t(customRun.activity)}<small>${customRun.mass_kg} kg · ${Math.round(customRun.force_N)} N</small></span>`)+btn('downloadcustom',L('Pressure maps ↓','دانلود نقشه‌ها ↓'))+btn('standard',L('Show standard cases','نمایش مثال‌های اصلی'));
  box.querySelector('[data-do="reopen"]').onclick=()=>library('plan');
  box.querySelector('[data-do="standard"]').onclick=()=>{customRun=null;library('gait')};
  box.querySelector('[data-do="downloadcustom"]').onclick=()=>save('contact-result.json',{case:customSpec,labels,solution:customRun});
  paint(-1);
 }else paint(0);
}

let roi=null,roiLabels=[],roiSize=0;
function regionVoxels(callback){
 const [lo,hi]=roi,[nx,ny]=vol.dims;
 for(let z=lo[2];z<=hi[2];z++)for(let y=lo[1];y<=hi[1];y++){
    const start=nx*(y+ny*z);
    for(let x=lo[0];x<=hi[0];x++)callback(start+x);
 }
}
function multiView(){
 const planeNames=modes.slice(1,4);
 const panes=[];
 $('control').classList.add('boxcontrols');
 $('control').innerHTML=`<span>${L('Click to position. Drag a box, then refine it on another plane.','با کلیک مکان را انتخاب کنید. با کشیدن کادر بسازید و آن را در صفحهٔ دیگر تنظیم کنید.')}</span>${btn('unbox',L('Clear box','حذف کادر'))}${btn('boxsave',L('Save voxels ↓','دریافت وکسل‌ها ↓'))}`;
 const parent=$('model').parentNode;
 let moving=null;
 function refresh(final){
  const ids=roi?[]:group(selected)?.labels||[];
  if(final){
    if(roi){
      const seen=new Uint8Array(256);roiSize=0;regionVoxels(i=>{seen[vol.mask[i]]=1;roiSize++});
      roiLabels=Array.from(seen.keys()).filter(i=>i&&seen[i]);
      selected='';$('site').value='';
    }
    inspect();$('cards').scrollTop=0;
  }
  render?.setBox(roi);
  render?.setLabels(ids);
  $('scale').textContent=roi?roi[1].map((x,k)=>x-roi[0][k]+1).join(' × '):xyz.join(' · ');
  $('control').querySelectorAll('button').forEach(b=>b.disabled=!roi);
  for(const {a,u,v,w,h,canvas,slider,out,coord} of panes){
    slider.value=xyz[a];out.textContent=xyz[a];
    const g=canvas.getContext('2d'),im=g.createImageData(w,h),buf=im.data;
    for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){
       const id=flat(coord(x,y)),l=vol.mask[id],s=vol.image[id];
       const hot=ids.includes(l);buf[i]=hot?212+.16*s:.83*s;buf[i+1]=hot?100+.36*s:s;buf[i+2]=hot?44+.1*s:1.1*s;buf[i+3]=s||l?255:0;
    }
    const tmp=document.createElement('canvas');tmp.width=w;tmp.height=h;tmp.getContext('2d').putImageData(im,0,0);
    g.clearRect(0,0,w*3,h*3);g.imageSmoothingEnabled=false;g.drawImage(tmp,0,0,w*3,h*3);
    const x=(xyz[u]+.5)*3,y=(h-xyz[v]-.5)*3;
    g.beginPath();g.strokeStyle='#83ececcd';g.moveTo(0,y);g.lineTo(w*3,y);g.moveTo(x,0);g.lineTo(x,h*3);g.stroke();
    if(roi){
      const [l,r]=roi,rect=[l[u]*3,(h-1-r[v])*3,(r[u]-l[u]+1)*3,(r[v]-l[v]+1)*3];
      g.lineWidth=2;g.strokeStyle='#ffbc66';g.fillStyle='#ffb84844';
      if(xyz[a]>=l[a]&&xyz[a]<=r[a])g.fillRect(...rect);else g.setLineDash([4,4]);
      g.strokeRect(...rect);g.setLineDash([]);g.lineWidth=1;
    }
  }
 }
 function single(){
  const l=gridLabel();selected=groups.filter(g=>g.grid===system&&g.labels.includes(l)).sort((a,b)=>a.voxel_count-b.voxel_count)[0]?.site||'';
  $('site').value=selected;
 }
 for(let m=0;m<3;m++){
  const a=2-m,u=a===0?1:0,v=a===2?1:2,w=vol.dims[u],h=vol.dims[v];
  const element=document.createElement('div');element.className='plane';
  element.innerHTML=`<label>${planeNames[m]}<input type="range" min="0" max="${vol.dims[a]-1}" value="${xyz[a]}"><output></output></label><div><canvas width="${w*3}" height="${h*3}" aria-label="${planeNames[m]}"></canvas></div>`;
  parent.append(element);
  const canvas=element.querySelector('canvas'),slider=element.querySelector('input'),out=element.querySelector('output');
  const coord=(x,y)=>{const p=xyz.slice();p[u]=x;p[v]=h-1-y;return p};
  const get=e=>{const r=canvas.getBoundingClientRect();return coord(Math.min(w-1,Math.max(0,Math.floor(w*(e.clientX-r.left)/r.width))),Math.min(h-1,Math.max(0,Math.floor(h*(e.clientY-r.top)/r.height))))};
  slider.oninput=()=>{xyz[a]=+slider.value;if(!roi)single();refresh(!roi)};
  canvas.onpointerdown=e=>{if(moving)return;canvas.setPointerCapture(e.pointerId);moving={start:get(e),id:e.pointerId,previous:roi}};
  function dragBox(e,final){
   if(!moving||e.pointerId!==moving.id)return;
   const {start,previous}=moving,end=get(e);
   if(start[u]===end[u]&&start[v]===end[v]&&final){
    roi=null;xyz=end;single();
   }else{
    const lo=(previous?.[0]||start).slice(),hi=(previous?.[1]||start).slice();
    for(const k of [u,v]){lo[k]=Math.min(start[k],end[k]);hi[k]=Math.max(start[k],end[k]);xyz[k]=Math.round((hi[k]+lo[k])/2)}
    roi=[lo,hi];
   }
   if(final)moving=null;refresh(final);
  }
  canvas.onpointermove=e=>dragBox(e,false);canvas.onpointerup=e=>dragBox(e,true);
  canvas.onpointercancel=()=>{roi=moving?.previous||null;moving=null;if(!roi)single();refresh(true)};
  panes.push({a,u,v,w,h,canvas,slider,out,coord});
 }
 refresh(true);
}

let requestedAnchor=null,deviceSpec=null;
function device(){
 const anchors=[['FMA9663',L('Forearm','ساعد')],['FMA24922',L('Wrist','مچ دست')],['FMA24979',L('Lower leg','ساق پا')],['FMA24967',L('Thigh','ران')],['FMA9576',L('Thorax','قفسهٔ سینه')],['FMA24974',L('Knee','زانو')],['FMA7163',L('Skin','پوست')]];
 const pos={FMA9663:[72,43],FMA24922:[79,50],FMA24979:[61,81],FMA24967:[61,61],FMA9576:[50,24],FMA24974:[61,72]};
 const anchor=xyz&&vol&&{grid:system,ijk:xyz.slice(),version:vol.id,site:selected||null,bounds:roi,indices:ink.size?[...ink]:undefined};
 if(anchor)anchors.unshift(['local',L('Explorer selection','انتخاب کاوشگر')+' · '+system+' '+(roi?fmt(roiSize):xyz.join(','))]);
 if(requestedAnchor?.id==='local'&&!anchor)requestedAnchor=null;
 if(requestedAnchor&&!anchors.some(x=>x[0]===requestedAnchor.id))anchors.push([requestedAnchor.id,requestedAnchor.name]);
 const fields=[
 ['mass_kg',L('Mass','جرم'),'kg',.25],
 ['stiffness_N_m',L('Mount stiffness','سفتی اتصال'),'N/m',1200],
 ['damping_Ns_m',L('Damping','میرایی'),'N·s/m',6],
 ['offset_mm',L('Lever arm','بازوی گشتاور'),'mm',25],
 ['tilt_deg',L('Tilt from gravity','زاویه با گرانش'),'°',90],
 ['frequency_hz',L('Drive frequency','بسامد تحریک'),'Hz',2],
 ['amplitude_m_s2',L('Acceleration','شتاب'),'m/s²',3],
 ['area_mm2',L('Pad area','مساحت پد'),'mm²',900],
 ['skin_stiffness_N_m',L('Skin contact stiffness','سفتی تماس پوست'),'N/m',6000],
 ['preload_N',L('Normal preload','پیش‌بار عمودی'),'N',5],
 ['shear_N',L('Tangential demand','نیروی مماسی'),'N',2],
 ['mu',L('Friction coefficient','ضریب اصطکاک'),'μ',.4]];
 const settings=deviceSpec||Object.fromEntries(fields.map(([k,,,v])=>[k,v]));
 $('tools').innerHTML=`<p>${L('Mount an object on a reference site or your selected voxels. Change the assumptions to test an elastic mount under sinusoidal motion.','یک شیء را به ناحیهٔ مرجع یا وکسل‌های انتخابی متصل کنید. فرض‌ها را برای آزمودن اتصال کشسان با حرکت سینوسی تغییر دهید.')}</p>`;
 $('results').innerHTML=`<div class="instrument"><div id="hm-parameters">
 <label>${L('Mounting location','محل اتصال')}<select id="hm-anchor">${options(anchors)}</select></label>
 <div class="params">${fields.map(([k,title,u])=>`<label>${title} <bdi>${u}</bdi><input type="number" id="hm-${k}" step="any" min="0" dir="ltr" required value="${settings[k]}"></label>`).join('')}</div>
 <div class="actions">${btn('restore',L('Reset example','بازنشانی مثال'))}${btn('skin',L('Skin evidence','داده‌های پوست'))}</div>
 </div><div><div id="hm-analysis"></div><div class="actions">${btn('devicesave',L('Scenario JSON ↓','سناریو JSON ↓'))}${btn('devicecsv',L('Trace CSV ↓','دادهٔ CSV ↓'))}${btn('devicepython',L('Download Python ↓','دانلود پایتون ↓'))+btn('deviceagent',L('Agent JSON ↓','JSON عامل ↓'))+ext('device.js','JavaScript')+link(path+'attachment.txt',L('Equations','معادلات'))}</div>
 <div class="note">${L('The anchor records location only. Set effective contact stiffness for the entire pad. All defaults are illustrative. Slip and opening are one-way checks. The model does not update motion after loss of contact or predict skin damage.','محل اتصال فقط برای ثبت موقعیت است. سفتی مؤثر کل پد را وارد کنید. همهٔ مقادیر اولیه فرضی‌اند. لغزش و جدایش یک‌طرفه بررسی می‌شوند. حرکت پس از جدایش و آسیب پوست پیش‌بینی نمی‌شود.')}</div></div></div>`;
 const loc=$('anchor');loc.value=requestedAnchor?.id||'FMA9663';
 loc.onchange=()=>{requestedAnchor={id:loc.value,name:loc.selectedOptions[0].textContent}};
 let output;
 function solve(){
   output=null;
   const params=Object.fromEntries(fields.map(([k])=>[k,$(k).valueAsNumber]));
   let rows;
   try{rows=window.AtlasDevice.analyze(params)}
   catch(e){$('analysis').innerHTML=`<div class="note">${L('Check all fields. Mass, stiffness, area and frequency must be positive. Avoid undamped resonance.','همهٔ مقادیر را بررسی کنید. جرم، سفتی، مساحت و بسامد باید مثبت باشند. از تشدید بدون میرایی اجتناب کنید.')}</div>`;return}
   deviceSpec=params;
   output={version:'1.0',kind:'illustrative_one_way_attachment',anchor:loc.value==='local'?anchor:{id:loc.value},params,rows};
   const p=pos[loc.value]||(loc.value==='local'?(system==='brain'?[50,6]:[61,72]):null),max=k=>Math.max(...rows.map(x=>Math.abs(x[k]))),min=k=>Math.min(...rows.map(x=>x[k]));
   const state=rows.some(x=>x.state==='open')?L('Contact opens','جدایش تماس'):rows.some(x=>x.state==='slip')?L('Friction limit exceeded','عبور از حد اصطکاک'):L('Sticking possible','امکان عدم لغزش');
   const ceiling=Math.max(.01,max('friction_capacity_N'),params.shear_N),path=rows.map((r,i)=>[i+16,143-113*r.friction_capacity_N/ceiling].join(',')).join(' ');
   const y=143-113*params.shear_N/ceiling;
   $('analysis').innerHTML=`<div class="deviceview"><div class="devicebody"><img src="/assets/atlas/body.svg" alt="">${p?`<i style="left:${p[0]}%;top:${p[1]}%"></i>`:''}</div>
    <div><small>${esc(loc.selectedOptions[0].textContent)}</small><h3>${state}</h3>
    <div class="legendtext">${L('Friction capacity','ظرفیت اصطکاک')} <span>${L('Shear demand','نیروی مماسی')}</span></div>
    <svg viewBox="0 0 410 176" dir="ltr"><g font-size="12" fill="#a1c8d2"><text x="16" y="18">${fmt(ceiling)} N</text><text x="16" y="164">0 s</text><text text-anchor="end" x="376" y="164">${fmt(2/params.frequency_hz)} s</text></g><path d="M16 25 V143 H376" stroke="#588092" fill="none"/><polyline points="${path}" fill="none" stroke="#75efd8" stroke-width="2.4"/><path d="M16 ${y} H376" stroke="#ffbc66" stroke-width="2.2" stroke-dasharray="6 3"/></svg></div></div>
    <div class="stats">${[[L('Peak mean pressure','اوج فشار میانگین'),max('pressure_kPa'),'kPa'],[L('Peak indentation','اوج فرورفتگی'),max('indentation_mm'),'mm'],[L('Peak absolute mount load','بیشینهٔ قدرمطلق بار'),max('force_N'),'N'],[L('Peak absolute moment','بیشینهٔ قدرمطلق گشتاور'),max('moment_Nm'),'N·m'],[L('Minimum compression','کمترین فشار عمودی'),min('compression_N'),'N'],[L('Minimum friction reserve','کمترین حاشیهٔ اصطکاک'),min('friction_capacity_N')-params.shear_N,'N']].map(([title,a,u])=>`<span>${title}<bdi>${+a.toPrecision(4)} ${u}</bdi></span>`).join('')}</div>`;
 }
 $('parameters').oninput=solve;
 $('results').querySelector('[data-do=restore]').onclick=()=>{deviceSpec=null;device()};
 $('results').querySelector('[data-do=skin]').onclick=()=>{library('data');$('query').value='skin';list()};
 const deviceCase=()=>output&&agentPayload({version:'1.0',kind:'attachment',parameters:output.params,anchor:output.anchor});
 $('results').querySelector('[data-do=deviceagent]').onclick=()=>{if(output)save('request.json',deviceCase())};
 $('results').querySelector('[data-do=devicepython]').onclick=async()=>{
  if(!output)return;
  const target=output;
  try{const py=await window.AtlasPython(deviceCase().case,path);if(output===target&&tab==='device')save('atlas_case.py',py)}
  catch{alert(L('Download failed. Check the inputs or use the ZIP in Data & API.','خطا در دانلود. ورودی‌ها را بررسی یا بستهٔ کامل را دریافت کنید.'))}
 };
 $('results').querySelector('[data-do=devicesave]').onclick=()=>{if(output)save('attachment.json',output)};
 $('results').querySelector('[data-do=devicecsv]').onclick=()=>{if(output)save('attachment.csv',csv([Object.keys(output.rows[0]),...output.rows.map(x=>Object.values(x))]))};
 solve();
}

let disposeStudio,planText='',pendingJob,previousPlan,turns=[];
function agentPayload({version,kind,parameters,anchor}){return {action:'solve',case:{version,kind,parameters,...(anchor?{anchor:anchor.id?{id:anchor.id}:{grid:anchor.grid,ijk:anchor.ijk}}:{})}}}
function planner(){
 const samples=[
 L('Estimate knee pressure for an 82 kg person going down stairs.','فشار زانوی فرد ۸۲ کیلوگرمی هنگام پایین آمدن از پله را برآورد کن.'),
 L('Simulate an 80 kg person walking on a flat surface.','راه رفتن فرد ۸۰ کیلوگرمی روی سطح صاف را شبیه‌سازی کن.'),
 L('Show knee stress for a 65 kg person descending a ramp.','تنش زانو برای فرد ۶۵ کیلوگرمی هنگام پایین رفتن از رمپ.'),
 L('Attach a 250 g sensor to the forearm with 5 N preload, 2 Hz and friction coefficient 0.4.','نصب حسگر ۲۵۰ گرم روی ساعد با پیش بار ۵ نیوتن و ۲ هرتز و ضریب اصطکاک ۰٫۴'),
 L('Find published measurements of brain stiffness.','مقالات مربوط به سفتی مغز را پیدا کن.')];
 const choices={walk:L('Level walking','راه رفتن'),stairs:L('Stair descent','پایین آمدن از پله'),ramp:L('Ramp descent','پایین رفتن از رمپ'),attach:L('Wearable','وسیلهٔ پوشیدنی'),lookup:L('Evidence','شواهد')};
 const names={FMA9663:L('Forearm','ساعد'),FMA24922:L('Wrist','مچ دست'),FMA24979:L('Lower leg','ساق'),FMA24967:L('Thigh','ران'),FMA9576:L('Chest','قفسهٔ سینه'),FMA24974:L('Knee','زانو'),FMA7163:L('Skin','پوست'),FMA9664:L('Foot','پا'),FMA9712:L('Hand','دست')};
 const values=Object.entries(choices);
 const box=$('results');

 $('title').innerHTML=$('tools').innerHTML='';
 const labels=[L('Stair descent','پایین آمدن از پله'),L('Walking','راه رفتن'),L('Ramp descent','سطح شیب‌دار'),L('Wearable sensor','حسگر پوشیدنی'),L('Brain stiffness','سفتی مغز')];
 const I=chat.icon;
 const demos={scene:L('Viaduct scene','پل قوسی'),beam:L('Bending beam','خمش تیر'),video:L('Tensile test','کشش'),plate:L('Perforated plate','صفحه سوراخ‌دار'),assembly:L('Two objects','دو جسم'),studio:L('3D studio','استودیو')};
 box.innerHTML=`<div class="builder" id="hm-builder">
 <div class="ac-intro"><h2>${L('What would you like to simulate?','چه چیزی را شبیه‌سازی کنیم؟')}</h2></div>
 <div id="hm-chat"></div>
 <div class="plan" id="hm-plan"></div>
 <div class="prompt">
 <div id="hm-hint" role="status"></div>
 <label id="hm-connected" hidden><input id="hm-optin" type="checkbox"> ${L('Use connected model · send text and selected frames to OpenAI','ارسال متن و فریم‌های منتخب به OpenAI')} <bdi id="hm-provider"></bdi></label>
 <label for="hm-request" id="hm-ask" hidden></label>
 <div class="compose"><div class="uploads" id="hm-uploads"></div>
 <div class="ac-entry">
 <input type="file" hidden id="hm-media" multiple accept="image/*,video/*">
 ${btn('pickmedia',I('plus',23),'id="hm-pickmedia" aria-label="'+L('Add photos or video','افزودن عکس یا ویدیو')+'" title="'+L('Add photos or video','افزودن عکس یا ویدیو')+'"')}
 <textarea aria-label="${L('Describe your case','شرح مسئله')}" id="hm-request" rows="1" maxlength="1500" dir="auto"></textarea>
 ${btn('prepare',I('up',22),'id="hm-prepare"')}</div></div>
 <div id="ac-extra"><div class="ac-demos" aria-label="${L('Try an example','مثال‌ها')}">
 <button data-studio="scene"><img src="${path}viaduct.svg" alt=""><span>${L('Viaduct','پل قوسی')}</span></button>
 <button data-studio="beam"><img src="${path}beam-preview.jpg" alt=""><span>${L('Beam video','ویدیوی تیر')}</span></button>
 <button data-sample="1"><img src="/assets/atlas/walk.svg" alt=""><span>${L('Walking','راه رفتن')}</span></button>
 <button type="button" id="ac-examples" aria-label="${L('More examples','مثال‌های بیشتر')}" title="${L('More examples','مثال‌های بیشتر')}" aria-expanded="false">${I('more',18)}</button></div>
 <div class="examples" hidden>${Object.keys(demos).slice(2).map((key,i)=>btn('studio',I(['image','video','video','cube','logo','cube'][i],18)+esc(demos[key]),`data-studio="${key}"`)).join('')}${labels.map((v,i)=>i===1?'':btn('example',I(['run','run','run','attach','atlas'][i],18)+esc(v),`data-sample="${i}" title="${esc(samples[i])}"`)).join('')}</div></div>
 <div class="endrow">${btn('undo',L('Undo last request','لغو درخواست آخر'))}${btn('newcase',L('New chat','گفتگوی جدید'))}</div>
 </div></div>`;
 const stage=$('plan'),input=$('request'),prepare=$('prepare'),shell=$('builder'),hint=$('hint');
 const reset=box.querySelector('[data-do=newcase]'),undo=box.querySelector('[data-do=undo]');
 const list=shell.querySelector('.examples'),more=shell.querySelector('#ac-examples');
 more.onclick=()=>{list.hidden=!list.hidden;more.setAttribute('aria-expanded',!list.hidden)};
 const placeholder=L(matchMedia('(max-width:600px)').matches?'Ask or add media':'Describe a problem or drop an image or video','شرح مسئله، عکس یا ویدیو');
 let media=[],previewURLs=[];
 function resize(){input.style.height='auto';input.style.height=Math.min(182,input.scrollHeight)+'px';prepare.classList.toggle('ac-ready',!!input.value.trim()||!!media.length)}
 function revoke(){previewURLs.forEach(u=>URL.revokeObjectURL(u));previewURLs=[]}
 input.onpaste=e=>{const files=[...e.clipboardData.files];if(files.length){e.preventDefault();selectMedia([...media,...files]);if(!hint.textContent&&!previousPlan&&media.length===1&&!input.value.trim()&&!$('optin').checked)build()}};

 AtlasStudio.modelInfo().then(model=>{if(model&&input.isConnected){$('connected').hidden=false;$('provider').textContent=model}});
 function selectMedia(files){
  const arr=[...files];
  if(arr.length>4||(arr.length>1&&arr.some(f=>!f.type.startsWith('image/')))){hint.textContent=L('Select one video or up to four photos.','یک ویدیو یا حداکثر چهار عکس انتخاب کنید.');return}
  revoke();media=arr;hint.textContent='';
  $('uploads').innerHTML=arr.map((f,i)=>{const thumb=f.type.startsWith('image/')&&!f.type.includes('svg');const u=thumb?URL.createObjectURL(f):null;if(u)previewURLs.push(u);return btn('removefile',(u?'<img alt="" src="'+u+'">':I('video'))+'<span>'+esc(f.name.slice(0,32))+'</span>'+I('close',15),'data-remove="'+i+'"')}).join('');
  $('uploads').querySelectorAll('button').forEach(b=>b.onclick=()=>selectMedia(media.filter((_,i)=>i!==+b.dataset.remove)));
  input.placeholder=arr.length>1?L('Press object 2 against object 1 with 15 N.','جسم دوم را با ۱۵ نیوتن به جسم اول فشار بده.'):arr.length?L('Name the object and describe its loading…','نام جسم و بارگذاری را مشخص کنید…'):placeholder;
  resize();input.focus()
 }
 $('pickmedia').onclick=()=>$('media').click();
 $('media').onchange=e=>{selectMedia([...media,...e.target.files]);e.target.value='';if(!hint.textContent&&!previousPlan&&media.length===1&&!input.value.trim()&&!$('optin').checked)build()};
 const zone=shell.querySelector('.compose');
 shell.ondragover=e=>{e.preventDefault();zone.classList.add('ac-drag')};shell.ondragleave=e=>{if(!shell.contains(e.relatedTarget))zone.classList.remove('ac-drag')};
 shell.ondrop=e=>{e.preventDefault();zone.classList.remove('ac-drag');selectMedia([...media,...e.dataTransfer.files]);if(!hint.textContent&&!previousPlan&&media.length===1&&!$('optin').checked)build()};
 function openStudio(preset='',query='',draft=null,files=[]){
  cancel();revoke();document.body.classList.add('studying');
  const scene=preset==='scene'||(files.length===1&&files[0].type.startsWith('image/')&&!/\b(plate|cantilever|attach|pressure|load|tension|compress|pull|push|force)\b|\d\s*N\b|نیوتن|فشار|کشش/i.test(query));
  const label=query||demos[preset]||(files[0]?.type.startsWith('video/')?L('Video analysis','تحلیل ویدیو'):L('Image analysis','تحلیل عکس'));
  chat.remember([label],preset,files.length>0);
  const exit=()=>{chat.freshState();previousPlan=null;turns=[];planText='';library('plan')};
  const connected=$('optin').checked;
  history.replaceState(null,'','#'+(preset||'studio'));window.scrollTo(0,0);
  if(scene){
   disposeStudio=AtlasScenery.start({host:box,file:files[0],query,connected,L,esc,path,exit,studio:()=>{disposeStudio?.();disposeStudio=AtlasStudio.studio({host:box,file:files[0],files,query,preset:'',connected,all,L,esc,path,volume,exit})}});return
  }
  disposeStudio=AtlasStudio.studio({host:box,file:files[0],files,query,preset,draft,connected,all,L,esc,path,volume,exit})
 }
 box.querySelectorAll('[data-studio]').forEach(b=>b.onclick=()=>openStudio(b.dataset.studio));
 function cancel(){pendingJob?.terminate();pendingJob=null;stage.oninput=null}
 function refresh(){
  const on=!!previousPlan;
  shell.classList.toggle('active',on);
  $('ask').textContent=on?L('What would you like to change?','چه چیزی تغییر کند؟'):L('What would you like to do?','چه کاری می‌خواهید انجام دهید؟');
  prepare.title=on?L('Send revision','ارسال تغییر'):L('Send','ارسال');prepare.setAttribute('aria-label',prepare.title);resize();
  input.placeholder=!on?placeholder:previousPlan.intent==='attach'?L('Move it to the wrist and use 8 N preload.','روی مچ دست با پیش بار ۸ نیوتن'):previousPlan.intent==='lookup'?L('Find published data for skin.','داده‌های پوست را پیدا کن.'):L('Make it 75 kg and switch to level walking.','وزن را ۷۵ کیلوگرم کن و راه رفتن را انتخاب کن.');
  undo.hidden=turns.length<2;reset.hidden=!on;
  $('chat').innerHTML=turns.map((v,i)=>{
   const old=turns[i+1]?.before;
   return `<div class="ac-user" dir="auto">${esc(v.text)}</div>`+(old?`<p class="ac-reply">${esc(v.reply||choices[old.intent]||L('Request reviewed','درخواست بررسی شد'))}</p>`:'')
  }).join('');
 }
 function intro(){cancel();refresh();stage.innerHTML=''}
 function jump(){requestAnimationFrame(()=>{if(stage.isConnected)stage.scrollIntoView({block:'start',behavior:'smooth'})})}
 function show(plan){
  cancel();previousPlan=plan;refresh();
  const {intent,fields,anchor,caution,model}=plan;
  if(turns.length)chat.remember(turns.map(t=>t.text));
  stage.dataset.run='';
  const manual=`<div class="switcher">${values.map(([k,v])=>btn('manual',v,`data-tool="${k}" aria-pressed="${intent===k}"`)).join('')}</div>`;
  stage.innerHTML=intent==='unknown'?manual:`<div class="ac-response">${I('logo',20)} <strong>${esc(choices[intent])}</strong></div>`;
  stage.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>{const next=b.dataset.tool;const same=(intent==='attach')===(next==='attach');show({...plan,intent:next,fields:same?fields:{},edited:same?plan.edited:[],caution:caution==='unmatched'?caution:''})});
  if(intent==='unknown'){
   stage.insertAdjacentHTML('beforeend',`<div class="note">${L('I couldn’t match this to one analysis with supported units. Choose a method above or try one example at a time. The atlas cannot simulate arbitrary anatomy or diagnose an injury.','درخواست به یک تحلیل پشتیبانی‌شده اشاره نمی‌کند. یکی از روش‌های بالا را برگزینید یا شرح را تغییر دهید. شبیه‌سازی عمومی تمام نواحی و تشخیص آسیب در دسترس نیست.')}</div>`);
   return
  }
  if(intent==='lookup'){
   const words=uniq(all.flatMap(v=>[v.site,v.quantity,v.test.system])).sort((a,b)=>b.length-a.length);
   const match=words.find(w=>w&&(planText.toLowerCase().includes(w.toLowerCase())||planText.includes(T(w))))||'';
   const term=plan.term??(match||['brain','skin','knee','meniscus','femur','tendon','hip','bone','artery','heart','liver'].find(k=>planText.toLowerCase().includes(k))||'');
   stage.insertAdjacentHTML('beforeend',`<label>${L('Search term','واژهٔ جست‌وجو')}<input id="hm-term" value="${esc(term)}"></label><div class="actions">${btn('found',dataTitle)}${btn('foundpapers',indexTitle)}</div>`);
   stage.insertAdjacentHTML('beforeend',`<p id="hm-matched"></p><div class="actions">${btn('lookupcode',L('Download Python ↓','دانلود پایتون ↓'),'id="hm-lookupcode"')}</div><pre dir="ltr">from atlas_lookup import search
for row in search():
    print(row["site"], row["value"], row["unit"])</pre>`);
   const entries=all.map(r=>({id:r.id,site:r.site,system:r.test.system,scale:r.scale,protocol:r.test.protocol,quantity:r.quantity,value:r.value,unit:r.unit,spread:r.spread,condition:r.condition,evidence:r.evidence,limitations:r.limits,source:r.src.citation,doi:r.src.doi,voxel_groups:r.maps.map(m=>Object.keys(d.groups).find(k=>d.groups[k]===m)),keywords:[r.id,r.test.system,r.site,r.quantity,r.evidence,r.src.citation,r.src.doi,r.condition,r.subject.group,r.scale,r.test.protocol,r.unit,r.src.pmid].map(x=>x+' '+T(x)).join(' ').toLowerCase()}));
   const check=()=>{const q=plan.term=$('term').value.trim().toLowerCase();const count=entries.filter(r=>r.keywords.includes(q)).length;$('matched').textContent=fmt(count)+' '+L('results in the extracted database. The Python file includes all entries for offline search.','نتیجه در پایگاه داده. فایل پایتون شامل همهٔ نتایج برای جست‌وجوی آفلاین است.')};
   $('term').oninput=check;check();
   $('lookupcode').onclick=()=>save('atlas_lookup.py',`"""Human Mechanical Atlas v1. Measurements are protocol-specific. Preserve source citations."""
import json

def search(term=${JSON.stringify(plan.term)}):
    """Return a list of matching measurements, including provenance and limitations."""
    return [dict(r) for r in _DATA if term.strip().lower() in r["keywords"]]

_DATA = json.loads(${JSON.stringify(JSON.stringify(entries))})

if __name__ == "__main__":
    for r in search():
        print(r["site"], r["quantity"], r["value"], r["unit"], r["doi"])
`);
   for(const k of ['found','foundpapers'])stage.querySelector('[data-do='+k+']').onclick=()=>{const t=$('term').value;library(k==='found'?'data':'papers');$('query').value=t;list()};
   const renderMatches=()=>{const results=entries.filter(v=>v.keywords.includes(plan.term)).slice(0,4);
    $('matches').innerHTML=results.map(x=>btn('detail',esc(x.site)+' · '+esc(x.quantity)+' <bdi>'+esc(x.value)+' '+esc(x.unit)+'</bdi>','data-id="'+esc(x.id)+'"')).join('')};
   $('matched').insertAdjacentHTML('afterend','<div id="hm-matches"></div>');renderMatches();
   $('term').oninput=()=>{check();renderMatches()};
   return
  }
  const attach=intent==='attach',defaults=attach?AtlasCases.attachmentDefaults:{mass_kg:70};
  const limits=attach?L('Prescribed sinusoidal acceleration · effective pad contact · one moving mass.','شتاب سینوسی تجویزشده، تماس مؤثر پد و یک جرم متحرک.'):L('Left tibial reference · projected articular regions · 4,534 spring cells.','مرجع درشت‌نی چپ، تصویر نواحی مفصلی و ۴۵۳۴ سلول فنری.');
  const namesByKey=Object.fromEntries(Object.keys(AtlasCases.attachmentDefaults).map((key,i)=>[key,[L('Mass','جرم')+' (kg)',L('Mount stiffness','سفتی اتصال')+' (N/m)',L('Damping','میرایی')+' (N·s/m)',L('Area','مساحت')+' (mm²)',L('Offset','بازو')+' (mm)',L('Tilt','زاویه')+' (°)',L('Acceleration','شتاب')+' (m/s²)',L('Frequency','بسامد')+' (Hz)',L('Preload','پیش‌بار')+' (N)',L('Shear','برش')+' (N)',L('Friction','اصطکاک')+' μ',L('Contact stiffness','سفتی تماس')+' (N/m)'][i]]));
  stage.insertAdjacentHTML('beforeend',`<div class="ac-live" role="status" id="hm-steplabel"></div>
  <section id="hm-visual"></section>
  <details id="hm-config"><summary>${L('Model, loads and assumptions','مدل، بارها و فرض‌ها')}</summary>${manual}<p>${limits}</p>
  ${caution?`<div class="note">${L('Check the selected tool and all fields. Some wording, units or values could not be confirmed. Only the settings below are used.','ابزار و ورودی‌ها را بررسی کنید. بعضی واژگان، واحدها یا مقادیر تأیید نشدند. فقط تنظیمات زیر استفاده خواهند شد.')}</div>`:''}
  ${attach?`<label>${L('Anchor','محل اتصال')}<select id="hm-anchorplan">${options(Object.entries(names))}</select></label>`:''}
  <div class="params">${Object.entries(defaults).map(([key,value])=>`<label>${namesByKey[key]} <small>${fields[key]===undefined?L('Assumed','فرضی'):L('Parsed','از متن')}</small><input id="hm-p-${key}" dir="ltr" type="number" min="0" step="any" value="${fields[key]??value}"></label>`).join('')}</div>
  <canvas id="hm-initial" width="900" height="440" tabindex="0"></canvas><p class="quiet">${L('Initial reference · Drag to rotate. The preview shows the setup before solving.','مرجع اولیه · برای چرخش بکشید. تنظیمات پیش از حل نمایش داده می‌شود.')}</p><div id="hm-spec"></div>
  </details><div class="actions">${btn('getpy',L('Download Python ↓','دانلود پایتون ↓'),'id="hm-getpy"')+btn('run',L('Calculate','محاسبه'),'id="hm-run"')+btn('getcase',L('Case JSON ↓','پروندهٔ JSON ↓'),'id="hm-getcase"')+btn('agentcase',L('Agent JSON ↓','JSON عامل ↓'),'id="hm-agentcase"')}</div>
  <div role="status" id="hm-progress"></div><details id="hm-reproduce"><summary>${L('Python and solver inputs','پایتون و ورودی‌های حلگر')}</summary><p>${attach?L('Python 3.10+ · standard library only','پایتون ۳٫۱۰ به بالا، بدون بستهٔ اضافی'):L('Python 3.10+ · requires NumPy','پایتون ۳٫۱۰ به بالا، همراه با NumPy')} · ${L('One file, ready to run offline.','یک فایل برای اجرای آفلاین.')}</p>
  <div class="codehead"><b>${L('Use the downloaded function','استفاده از تابع دانلودشده')}</b>${btn('copy',L('Copy snippet','کپی نمونه'),'id="hm-copy"')}</div>
  <pre dir="ltr" id="hm-snippet"></pre>
  <details><summary>${L('Run from a terminal','اجرا در ترمینال')}</summary><pre dir="ltr">${attach?'':'python -m pip install numpy\n'}python atlas_case.py --out my_results</pre><p>${L('Choose a new folder for each run.','برای هر اجرا پوشهٔ جدیدی انتخاب کنید.')}</p></details>
  <details><summary>${L('Solver inputs','ورودی‌های حلگر')}</summary><pre dir="ltr" id="hm-payload"></pre></details></details>`);
  stage.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>{const next=b.dataset.tool;show({...plan,intent:next,fields:(next==='attach')===attach?fields:{},edited:[],caution:''})});
  if(attach)$('anchorplan').value=anchor||'FMA9663';
  const visual=$('visual'),setupCanvas=$('initial'),setupSlot=setupCanvas.parentNode;
  visual.append(setupCanvas);let timer;
  const status=$('steplabel');
  function endRun(){stage.querySelector('[data-do=fullresult]')?.remove();clearTimeout(timer);pendingJob?.terminate();pendingJob=null}
  function phase(s){status.textContent=s}
  plan.edited??=[];for(const key of plan.edited)if($('p-'+key))$('p-'+key).closest('label').querySelector('small').textContent=L('Edited','ویرایش‌شده');
  let obj;
  function review(){
    endRun();visual.replaceChildren(setupCanvas);phase(L('Preparing geometry and loads…','آماده‌سازی هندسه و بارها…'));
    const params=Object.fromEntries(Object.keys(defaults).map(k=>[k,$('p-'+k).valueAsNumber]));
    $('progress').textContent='';$('agentcase').disabled=$('getpy').disabled=$('getcase').disabled=$('run').disabled=$('copy').disabled=true;$('snippet').textContent='';
    try{
     obj=AtlasCases.build(intent,params,attach?{id:$('anchorplan').value}:null);
     obj.planning={planner:model?.source||'manual',suggestion:model?.tokens??[],selected:intent,recognized_fields:Object.keys(fields).filter(k=>!plan.edited.includes(k)),edited_fields:plan.edited,assumed_fields:Object.keys(defaults).filter(k=>fields[k]===undefined),defaults_are_illustrative:true};
     $('spec').innerHTML=attach?`<p>${L('A linear spring and damper act in parallel. Contact pressure uses the entered area. Skin stiffness and friction are assumptions. Physical accuracy is unknown.','فنر و میراگر خطی موازی هستند. فشار از سطح واردشده به دست می‌آید. سفتی پوست و اصطکاک فرضی‌اند. دقت فیزیکی نامعلوم است.')}</p>`:
     `<dl>${[[L('Applied load','بار اعمالی'),`<bdi>${obj.loads.peak_BW} BW · ${obj.loads.force_N.toFixed(1)} N</bdi>`],[L('Support','تکیه‌گاه'),L('Fixed base · compression only','پایه ثابت، فقط فشار')],[L('Stiffness','سفتی'),L('5 MPa/mm · scenario range 3–7','۵ مگاپاسکال بر میلی‌متر، دامنه ۳ تا ۷')],[L('Uncertainty','عدم قطعیت'),L('1,024 variations in contact position, curvature, stiffness and load split','۱۰۲۴ تغییر در مکان تماس، انحنا، سفتی و سهم بار')],[L('Load evidence','منبع بار'),btn('detail','Taylor et al. (2017)',`data-id="${obj.parameters.activity}"`)]].map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>`;
     window.AtlasInitial?.($('initial'),obj,path).catch(()=>{$('progress').textContent=L('Preview unavailable','پیش‌نمایش در دسترس نیست')});
     $('payload').textContent=JSON.stringify(obj,null,2);$('agentcase').disabled=$('getpy').disabled=$('getcase').disabled=$('run').disabled=$('copy').disabled=false;
     $('snippet').textContent=`from atlas_case import solve\n\nresult = solve()\nprint(${attach?'result["extrema"]["peak_pressure_kPa"]':'result["peak_MPa"]'}, "${attach?'kPa':'MPa'}")`;
    }catch(e){phase(L('Check model inputs','ورودی‌ها را بررسی کنید'));$('config').open=true;obj=null;$('payload').textContent='';$('spec').textContent=L('Check inputs. Knee body mass must be 1–300 kg. Required mass, contact area, stiffness and frequency must be positive.','ورودی‌ها را بررسی کنید. جرم بدن باید بین ۱ و ۳۰۰ کیلوگرم باشد. جرم، مساحت، سفتی و بسامد باید مثبت باشند.')}
  }
  review();stage.oninput=e=>{
   if(e.target.tagName==='INPUT'){
    e.target.closest('label').querySelector('small').textContent=L('Edited','ویرایش‌شده');
    const key=e.target.id.slice(5);plan.edited=uniq([...plan.edited,key]);fields[key]=e.target.valueAsNumber;
   }else if(e.target.id==='hm-anchorplan')plan.anchor=e.target.value;
   review();phase(L('Inputs changed · Calculate to update','برای بروزرسانی محاسبه کنید'))
  };
  $('copy').onclick=async()=>{
    const target=$('snippet'),code=target.textContent;
    try{await navigator.clipboard.writeText(code);if(target.isConnected)$('copy').textContent=L('Copied','کپی شد')}
    catch{const range=document.createRange();range.selectNodeContents(target);const sel=window.getSelection();sel.removeAllRanges();sel.addRange(range);$('copy').textContent=L('Selected · Ctrl/Cmd+C','انتخاب شد · Ctrl/Cmd+C')}
  };
  $('getpy').onclick=async()=>{
    if(!obj)return;
    const target=obj,button=$('getpy');button.disabled=true;$('progress').textContent=L('Packaging the solver and reference data…','آماده‌سازی حلگر و داده‌ها…');
    try{
     const code=await window.AtlasPython(target,path);
     if(!button.isConnected||target!==obj)return;
     save('atlas_case.py',code);
     $('progress').textContent=L('atlas_case.py is ready. Run it directly or import solve() in your project.','فایل atlas_case.py آماده است. می‌توانید آن را اجرا یا تابع solve را وارد پروژه کنید.');
    }catch(e){if(button.isConnected)$('progress').textContent=L('Could not package Python. Retry or use the full ZIP in Data & API.','خطا در ایجاد فایل پایتون. دوباره تلاش کنید یا بستهٔ کامل را دریافت کنید.')}
    finally{button.disabled=false}
  };
  $('getcase').onclick=()=>{if(obj)save('case.json',obj)};
  $('agentcase').onclick=()=>{if(obj)save('request.json',agentPayload(obj))};
  function run(){
    if(!obj||!stage.isConnected||!visual.isConnected)return;
    endRun();const target=obj;
    const finish=r=>{
      if(!visual.isConnected||obj!==target)return;
      const slot=document.createElement('div');visual.replaceChildren(slot);
      setupSlot.insertBefore(setupCanvas,$('spec'));
      phase(attach?L('Estimated response over two cycles','پاسخ برآوردشده در دو چرخه'):L('Estimated knee contact pressure','فشار تماس زانو'));
      AtlasChatResult(slot,obj,r,L);
      const summary=attach?Math.max(...r.map(v=>v.pressure_kPa)).toFixed(2)+' kPa':r.peak_MPa.toFixed(2)+' MPa';
      if(turns.length)turns.at(-1).reply=choices[intent]+' · '+summary;
      $('run').textContent=L('Run again','اجرای مجدد');
      const full=stage.querySelector('[data-do=fullresult]')||document.createElement('button');
      full.dataset.do='fullresult';full.textContent=L('Full results','نتایج کامل');full.onclick=()=>{
       if(attach){deviceSpec=obj.parameters;requestedAnchor={id:obj.anchor.id,name:names[obj.anchor.id]};library('device')}
       else{customRun=r;customSpec=target;library('gait')}
      };stage.querySelector('.actions').prepend(full)
    };
    const fail=()=>{phase(L('Unable to solve this case. Check the inputs.','حل ناموفق بود. ورودی‌ها را بررسی کنید.'));$('config').open=true};
    if(attach){try{finish(AtlasDevice.analyze(obj.parameters))}catch(e){console.error(e);fail()}return}
    phase(L('Solving 1,024 contact scenarios…','حل ۱۰۲۴ سناریوی تماس…'));
    const job=new Worker(path+'knee-worker.js');pendingJob=job;
    job.onmessage=job.onerror=ev=>{job.terminate();if(pendingJob!==job||!visual.isConnected)return;pendingJob=null;
     if(ev.data?.solved)finish(ev.data.solved);else fail()
    };job.postMessage(obj.parameters);
  }
  $('run').onclick=run;
  if(obj){
   const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
   const replay=()=>{if(!visual.isConnected)return;
    phase(attach?L('Mount, preload and contact','اتصال و پیش‌بار'):L('Load and supports · ','بار و تکیه‌گاه · ')+obj.loads.force_N.toFixed(1)+' N');
    if(!reduce)timer=setTimeout(run,1500);else run()
   };
   timer=setTimeout(replay,reduce?20:920)
  }
 }
 async function build(start=false){
  const q=input.value.trim();if(start&&media.length)selectMedia([]);if(!start&&media.length&&!prepare.disabled){openStudio('',q,null,media);return}if(!q||prepare.disabled){if(!q){hint.textContent=L('Enter a request or choose an example below.','شرح مسئله را بنویسید یا از مثال‌های زیر انتخاب کنید.');input.focus()}return}
  const prev=start?null:previousPlan;prepare.disabled=true;
  hint.textContent=L('Reading your request locally…','در حال پردازش محلی…');
  try{
    const connected=$('optin').checked;
    if(!prev&&/\b(viaduct|stone bridge|arch bridge)\b|پل قوسی/i.test(q)){openStudio('scene',q);return}
    if(!prev&&/\b(bending beam demo|beam video|beam transformer)\b/i.test(q)){openStudio('beam',q);return}
    const draft=connected?await AtlasStudio.agent(q,[]):null;
    if(!stage.isConnected||input.value.trim()!==q)return;
    if(draft?.task==='solid'){openStudio('studio',q,draft);return}
    if(!draft&&!prev&&/\b(plate|rectangle|rectangular|strip|flat bar|coupon|cantilever)\b|مستطیل|صفحه سوراخ/i.test(q)&&!/\b(impact|collision|dynamic|buckling|twist|torsion|crack|fracture)\b/i.test(q)){
     openStudio(/hole|perforat|سوراخ/i.test(q)?'plate':'studio',q);return
    }
    const route=draft?.task||AtlasCases.route(q);
    const model={intent:route,tokens:[route],source:connected?'connected':'local rules'},plan=AtlasCases.parse(q,model,prev);
    if(prev&&prev.intent!=='unknown'&&(plan.intent==='unknown'||plan.caution==='unsupported'||plan.caution==='unmatched')){
     hint.textContent=L('I could not apply that change. Your previous case is unchanged. Try one activity or a value with units, or edit the fields directly.','تغییر اعمال نشد. یک فعالیت یا عدد با واحد بنویسید یا مقدارها را مستقیماً ویرایش کنید.');return
    }
    if(prev&&((Object.hasOwn(AtlasCases.acts,prev.intent)&&Object.hasOwn(AtlasCases.acts,plan.intent))||(prev.intent==='attach'&&plan.intent==='attach'))){
      plan.edited=(prev.edited||[]).filter(k=>!(k in plan.fields));
      plan.fields={...prev.fields,...plan.fields};plan.anchor??=prev.anchor;
    }
    if(!prev)turns=[];
    turns.push({text:q,before:prev?structuredClone(prev):null,priorText:planText});planText=q;
    hint.textContent='';input.value='';
    show({...plan,model});jump();
  }catch(e){console.error(e);hint.textContent=L('Could not prepare the case. Try the Gait or Attach controls.','ساخت مسئله انجام نشد. از ابزار گام یا اتصال استفاده کنید.')}
  finally{prepare.disabled=false}
 }
 reset.onclick=()=>{chat.freshState();previousPlan=null;turns=[];input.value=planText=hint.textContent='';intro();input.focus()};
 undo.onclick=()=>{if(turns.length<2)return;const last=turns.pop();planText=last.priorText;hint.textContent=input.value='';show(last.before)};
 input.oninput=()=>{resize();hint.textContent=''};
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();build()}};
 prepare.onclick=()=>build();
 box.querySelectorAll('[data-sample]').forEach(b=>b.onclick=()=>{input.value=samples[+b.dataset.sample];build(true)});
 if(previousPlan)show(previousPlan);else intro();
 if(resumeChat){
  const old=resumeChat;resumeChat=null;
  if(old.media){input.value=old.messages.join(' ');resize();hint.textContent=L('Add the original media to run this request again.','برای اجرای دوباره فایل را اضافه کنید.');return}
  if(Object.hasOwn(demos,old.preset)){openStudio(old.preset,old.messages.length===1&&Object.values(demos).includes(old.messages[0])?'':old.messages.join(' '));return}
  for(const q of old.messages.slice(0,60)){
   const prev=previousPlan,model={intent:AtlasCases.route(q),source:'local rules'};
   const plan=AtlasCases.parse(q,model,prev);
   if(prev&&((Object.hasOwn(AtlasCases.acts,prev.intent)&&Object.hasOwn(AtlasCases.acts,plan.intent))||(prev.intent==='attach'&&plan.intent==='attach'))){
    plan.fields={...prev.fields,...plan.fields};plan.anchor??=prev.anchor
   }
   turns.push({text:q,before:prev,priorText:planText});planText=q;previousPlan=plan
  }
  if(previousPlan)show(previousPlan)
 }
}
boot().catch(e=>{$('work').textContent=L('Unable to open the viewer. The files below are available directly.','نمایشگر باز نشد. فایل‌ها را از زیر دریافت کنید.');root.querySelector('.hm-fallback').hidden=false;console.error(e)});
})();
