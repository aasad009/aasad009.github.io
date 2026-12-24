import {Grid,render,colors,anatomy} from './volume.js';
const $=id=>document.getElementById(id);
const fa=document.documentElement.lang==='fa', tr=(en,faText)=>fa?faText:en;
if(fa){
  for(const el of document.querySelectorAll('[data-fa]')) el.textContent=el.dataset.fa;
  $('language').textContent='English';$('language').lang='en';$('language').href='?lang=en';
  $('study').href='../fa/publications/pi-unet/';
  const labels={fields:'کمیت مکانیکی',modes:'نوع نمایش',pred:'پیش‌بینی مدل',ref:'میدان مرجع',minus:'کوچک‌نمایی',plus:'بزرگ‌نمایی',home:'بازگرداندن زاویهٔ دید'};
  for(const [id,label] of Object.entries(labels))$(id).ariaLabel=label;
}
const canvases=[$('pred'),$('ref')], sliders=['x','y','z'].map($);
let manifest,grid,ref,frame,frameId=-1,makeSurface,field='mu',smooth=true;
let volumes=[],geometry=[],probes=[],request=0,animation=0,timer=0,playing=false;
const cache=new Map(),referenceShapes=new Map();
const camera={zoom:1,view:'3d',azimuth:-.9,elevation:.44,cut:.06};
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const pretty=n=>n.toLocaleString(fa?'fa-IR':'en-US',{maximumFractionDigits:1});
const name=()=>({mu:'μ',C10:'C₁₀',C01:'C₀₁'})[field];
const hint=()=>tr('Drag either view to rotate both. Use + and − to zoom.','با کشیدن هر نما هر دو را بچرخانید. با دکمه‌های مثبت و منفی بزرگ‌نمایی را تنظیم کنید.');
function help(){
  $('probe').textContent=(camera.view==='3d'?hint():'')+(smooth?'':tr(' Point to a slice to read its nearest voxel.',' برای خواندن مقدار نزدیک‌ترین وکسل، برش را لمس کنید.'));
}
function fail(err){
  stop(); console.error(err);
  $('notice').hidden=false;
  $('notice').textContent=tr('Could not load this volume. Reload to retry.','دریافت حجم انجام نشد. صفحه را دوباره بارگذاری کنید.');
  if(frameId>=0)$('time').value=frameId;
}
async function decode(url,count){
  const r=await fetch(url);
  if(!r.ok)throw new Error(url+' '+r.status);
  let raw;
  if('DecompressionStream' in window){
    raw=await new Response(r.body.pipeThrough(new DecompressionStream('deflate'))).arrayBuffer();
  }else{
    if(!window.pako)await new Promise((ok,no)=>{
      const s=document.createElement('script');s.onload=ok;s.onerror=no;
      s.src='https://cdn.jsdelivr.net/npm/pako@2.1.0/dist/pako.min.js';document.head.append(s);
    });
    raw=window.pako.inflate(new Uint8Array(await r.arrayBuffer())).buffer;
  }
  if(raw.byteLength!==4*count*gridSize())throw new Error('Unexpected volume length');
  const values=new Float32Array(raw),n=gridSize();
  const C10=values.subarray(0,n), C01=values.subarray(n,n*2);
  return {C10,C01,mu:C10.map((v,i)=>2*(v+C01[i])),mask:values.subarray(n*2)};
}
function gridSize(){return manifest.shape.reduce((a,b)=>a*b);}
function frameRequest(index){
  if(cache.has(index))return cache.get(index);
  const p=decode(manifest.frames[index].file,2).catch(err=>{cache.delete(index);throw err;});
  cache.set(index,p);
  if(cache.size>7)cache.delete(cache.keys().next().value);
  return p;
}
async function show(index){
  const ticket=++request;
  $('time').value=index;
  let next;
  try{next=await frameRequest(index);}catch(err){if(ticket===request)fail(err);return;}
  if(ticket!==request)return;
  frameId=index;frame=next;$('notice').hidden=true;
  const iter=pretty(manifest.frames[index].iteration);
  $('step').textContent=iter;
  $('iteration').textContent=tr('Iteration ','تکرار ')+iter;
  $('time').setAttribute('aria-valuetext',$('iteration').textContent);
  $('frame').textContent=tr('Frame ','نما ')+pretty(index+1)+tr(' of ',' از ')+pretty(manifest.frames.length);
  update();
  if(playing)timer=setTimeout(()=>{if(frameId===manifest.frames.length-1)stop();else show(frameId+1);},manifest.export.play_interval_ms);
  if(index+1<manifest.frames.length)frameRequest(index+1).catch(()=>{});
}
function update(){
  const [lo,hi]=manifest.color_limits[field];
  $('unit').textContent=name()+' ('+manifest.field_unit+')';
  $('ticks').replaceChildren(...[0,.25,.5,.75,1].map(t=>{
    const el=document.createElement('span');el.textContent=pretty(lo+(hi-lo)*t);return el;
  }));
  volumes=[frame[field],ref[field]];
  let sum=0,n=0;
  for(let i=0;i<volumes[0].length;i++){
    if(ref.mask[i]>.5 && Number.isFinite(volumes[0][i]) && Number.isFinite(volumes[1][i])){
      sum+=Math.abs(volumes[0][i]-volumes[1][i]);n++;
    }
  }
  $('mae').textContent=(n?pretty(sum/n):'—')+' '+manifest.field_unit;
  geometry=volumes.map((v,i)=>{
    const key=field+(smooth?'brain':'iso');
    if(i===1 && referenceShapes.has(key))return referenceShapes.get(key);
    const obj=smooth?makeSurface(v):grid.surfaces(v,[lo+(hi-lo)/6,lo+(hi-lo)*2/3]);
    if(i===1) referenceShapes.set(key,obj);
    return obj;
  });
  help();invalidate();
}
function draw(){
  animation=0;if(!frame)return;
  const slices=sliders.map(s=>+s.value);
  probes=canvases.map((c,i)=>render(c,grid,smooth?geometry[i]:grid.sections(volumes[i],slices,camera.view),
    !smooth&&$('iso').checked?geometry[i]:null,manifest.color_limits[field],camera));
}
function invalidate(){if(!animation) animation=requestAnimationFrame(draw);}
function setView(view){
  camera.view=view;$('view').value=view;
  const [azimuth,elevation]=({'3d':[-1.17,.36],0:[0,0],1:[-Math.PI/2,0],2:[-Math.PI/2,Math.PI/2]})[view];
  Object.assign(camera,{azimuth,elevation,zoom:1});
  $('iso').disabled=view!=='3d';
  sliders.forEach((s,i)=>s.disabled=view!=='3d'&&i!==Number(view));
  help();invalidate();
}
function setMode(value){
  smooth=value && !!makeSurface;
  $('anatomy').setAttribute('aria-pressed',smooth);$('grid').setAttribute('aria-pressed',!smooth);
  $('peel').hidden=$('detail').hidden=!smooth;
  document.querySelector('.slices').hidden=$('gridOptions').hidden=smooth;
  setView('3d');if(frame)update();
}
function stop(){
  playing=false;clearTimeout(timer);
  $('playText').textContent=tr('Play','پخش');$('glyph').setAttribute('d','M3 1 15 8 3 15Z');
}
function zoom(factor){camera.zoom=clamp(camera.zoom*factor,.55,3.5);invalidate();}
function rotate(dx,dy){
  if(camera.view!=='3d')return;
  camera.azimuth-=dx*.012;
  camera.elevation=clamp(camera.elevation+dy*.012,-1.55,1.55);
  invalidate();
}
function probe(index,e){
  if(smooth || !probes[index])return;
  const pos=probes[index](e.offsetX,e.offsetY);
  if(!pos){help();return;}
  const i=grid.index(pos);
  const number=s=>{const b=document.createElement('bdi');b.dir='ltr';b.textContent=s;return b;};
  $('probe').replaceChildren(number('XYZ ['+pos.join(', ')+']'),tr('Prediction','پیش‌بینی'),number(pretty(volumes[0][i])+' Pa'),tr('Ground truth','مرجع'),number(pretty(volumes[1][i])+' Pa'));
}
function cameraEvents(c,i){
  let drag;
  c.addEventListener('pointerdown',e=>{
    c.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY];probe(i,e);
  });
  c.addEventListener('pointermove',e=>{
    if(!drag||camera.view!=='3d'){probe(i,e);return;}
    rotate(e.clientX-drag[0],e.clientY-drag[1]);drag=[e.clientX,e.clientY];help();
  });
  c.addEventListener('lostpointercapture',()=>{drag=null;});
  c.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')help();});
  c.addEventListener('wheel',e=>{if(e.ctrlKey||e.metaKey)return;e.preventDefault();zoom(Math.exp(-e.deltaY*.001));},{passive:false});
  c.addEventListener('keydown',e=>{
    const actions={ArrowUp:()=>rotate(0,-8),ArrowDown:()=>rotate(0,8),ArrowLeft:()=>rotate(-8,0),ArrowRight:()=>rotate(8,0),'+':()=>zoom(1.1),'-':()=>zoom(1/1.1),Home:()=>setView(camera.view)};
    if(actions[e.key]){e.preventDefault();actions[e.key]();}
  });
}
function setField(v){
  field=v;
  for(const b of document.querySelectorAll('[data-field]'))b.setAttribute('aria-pressed',b.dataset.field===field);
  if(frame)update();
}
function peel(){
  camera.cut=.5-Number($('cut').value)/100;
  $('percent').textContent=pretty(+$('cut').value)+'%';invalidate();
}
function reset(){
  stop();field='mu';$('iso').checked=true;$('cut').value=36;peel();
  sliders.forEach(s=>{s.value=manifest.default_slices[s.id];s.oninput();});
  for(const b of document.querySelectorAll('[data-field]'))b.setAttribute('aria-pressed',b.dataset.field===field);
  setMode(true);
  return show(manifest.frames.length-1);
}
async function initialize(){
  const data=await fetch('./manifest.json');if(!data.ok)throw new Error(data.status);
  manifest=await data.json();
  ref=await decode(manifest.reference.file,3);
  grid=new Grid(manifest,ref.mask);
  makeSurface=anatomy(grid,ref.mu);
  $('anatomy').disabled=!makeSurface;
  $('time').max=manifest.frames.length-1;
  $('shape').textContent=manifest.shape.join(' × ');
  $('ramp').style.background='linear-gradient(90deg,'+colors.join(',')+')';
  sliders.forEach((s,i)=>{
    s.max=grid.n[i]-1;
    s.oninput=()=>{document.querySelector('output[for='+s.id+']').textContent=pretty(+s.value);invalidate();};
  });
  await reset();
  if(frameId<0)return;
  $('reset').disabled=$('viewer').disabled=false;
  canvases.forEach(cameraEvents);
  new ResizeObserver(invalidate).observe($('stage'));
  $('play').onclick=()=>{
    if(playing){stop();return;}
    playing=true;$('playText').textContent=tr('Pause','مکث');
    $('glyph').setAttribute('d','M2 1h4v14H2z M10 1h4v14h-4z');
    show((frameId+1)%manifest.frames.length);
  };
  $('reset').onclick=reset;$('cut').oninput=peel;
  $('plus').onclick=()=>zoom(1.15);$('minus').onclick=()=>zoom(1/1.15);
  $('home').onclick=()=>setView(camera.view);
  $('grid').onclick=()=>setMode(false);$('anatomy').onclick=()=>setMode(true);
  $('iso').onchange=invalidate;$('view').onchange=e=>setView(e.target.value);
  $('time').oninput=e=>{stop();show(+e.target.value);};
  for(const b of document.querySelectorAll('[data-field]'))b.onclick=()=>setField(b.dataset.field);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
}
initialize().catch(fail);
