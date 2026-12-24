/* Inline result viewer. The projected mask below losslessly encodes contiguous
   runs in contact.json [row,start,endExclusive,label]. BodyParts3D, (c) The
   Database Center for Life Science, CC BY-SA 2.1 Japan.
   https://creativecommons.org/licenses/by-sa/2.1/jp/ */
(function(scope){
'use strict';
const domain=new Uint8Array(180*180),runs=atob('MzE1BzM3OgczOzwHM3iECDQwPwc0cHIINHOFCDUrQQc1bYYINiZCBzZpagg2a4cINyVDBzdoiAg4JEQHOGeJCDkkRQc5ZooIOiNFBzpligg7I0UHO2WLCDwiRQc8ZIsIPSJFBz1kjAg+IUUHPmOMCD8hRQc/Y40IQCFFB0BjjQhBIUYHQWONCEIgRwdCY44IQyBIB0NjjghEIEgHRGOOCEUgSQdFY44IRiBKB0ZjjwhHH0oHR2KPCEgfSwdIYo8ISR9LB0lijwhKH0wHSmKPCEsfTQdLYo8ITCBOB0xhjwhNIE8HTWCOCE4gUAdOYI4ITyBQB09gjghQIFAHUGCOCFEgUAdRYI0IUiFQB1JgjQhTIVAHU2CNCFQhUAdUYI0IVSFQB1VgjQhWIlAHVmCMCFciUAdXYIwIWCNQB1hgjAhZI08HWWGLCFokTwdaYYsIWyVPB1thiwhcJU8HXGGLCF0mTgddYYoIXidOB15iighfKE4HX2KKCGAoTQdgYooIYSlNB2FjighiKk0HYmOJCGMrTAdjZIkIZCxMB2RkiAhlLUsHZWWICGYuSwdmZYcIZy9KB2dmhwhoMEoHaGeGCGkxSQdpZ4YIajJIB2pohQhrM0cHa2mFCGw1RgdsaoQIbTdFB21rgwhuOEQHbmyCCG86QwdvbYAIcDxCB3BvfwhxPkAHcXF3CA==');
for(let i=0;i<runs.length;i+=4){
 const row=180*runs.charCodeAt(i);
 domain.fill(runs.charCodeAt(i+3),row+runs.charCodeAt(i+1),row+runs.charCodeAt(i+2));
}
const colors=['#1a3464','#295eb4','#00a8cf','#4cdebb','#f6e763','#ff9242','#fd544e'];
const rgb=colors.map(s=>s.slice(1).match(/../g).map(v=>parseInt(v,16)));
function color(x){
 const v=Math.min(5.99999,Math.max(0,x*6)),i=Math.floor(v);
 return 'rgb('+rgb[i].map((a,j)=>Math.round(a+(v-i)*(rgb[i+1][j]-a))).join(',')+')';
}
const fmt=x=>x===0?'0':Math.abs(x)<.01||Math.abs(x)>99999?x.toExponential(2):x.toFixed(2);
if(!customElements.get('atlas-result-graphic'))customElements.define('atlas-result-graphic',class extends HTMLElement{
 disconnectedCallback(){this.dispose?.()}
});
scope.AtlasChatResult=function(host,obj,r,L){
 const knee=obj.kind==='knee_contact',wrap=document.createElement('atlas-result-graphic');
 wrap.style.cssText='display:block;width:100%;min-width:0';
 const s=wrap.attachShadow({mode:'open'}),fa=L('en','fa')==='fa',motion=matchMedia('(prefers-reduced-motion: reduce)');
 const p=obj.parameters,peak=knee?r.peak_MPa:Math.max(...r.map(v=>v.pressure_kPa));
 const label=knee?L('Peak contact pressure','اوج فشار تماس'):L('Peak pad pressure','اوج فشار پد');
 const title=knee?({'K17-001':L('Level walking','راه رفتن'),'K17-005':L('Descending stairs','پایین آمدن از پله'),'K17-006':L('Descending a ramp','پایین رفتن از رمپ')})[r.id]:L('Wearable response','پاسخ وسیلهٔ پوشیدنی');
 const units=knee?'MPa':'kPa';
 const text=knee?title+' · '+L('Left knee','زانوی چپ'):title;
 const size=fmt(peak)+' '+units;
 s.innerHTML=`<style>
 *{box-sizing:border-box}article{container-type:inline-size;background:#fff;border:1px solid #e5e5e5;color:#16191d;border-radius:20px;overflow:hidden;font:14px/1.45 system-ui,sans-serif;font-variant-numeric:tabular-nums}
 header,footer{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;padding:15px 18px}
 header{align-items:flex-end}strong{display:block;font-size:15px;font-weight:610}
 .num{display:inline-block;font-size:26px;font-weight:620;letter-spacing:-.6px;margin-inline-end:8px}
 article[dir=rtl] .num{margin-inline-start:8px;margin-inline-end:0}
 small{font-size:12px;color:#5e636a}nav{display:flex;padding:3px;background:#f1f2f4;border-radius:11px;gap:2px}
 button{border:0;cursor:pointer;font:inherit;font-size:12px;border-radius:8px;background:transparent;color:#50555d;padding:7px 12px}
 button[aria-pressed=true],button:only-child{background:white;color:#101318;box-shadow:0 1px 4px #0002}
 button:focus-visible{outline:2px solid #226db8}button:hover{color:#000}
 section{margin:0 10px;border-radius:13px;overflow:hidden;background:radial-gradient(ellipse at 50% 45%,#152840,#081321 92%);color:#dfebf7;position:relative}
 canvas{display:block;width:100%;direction:ltr;touch-action:pan-y}
 .legend{display:flex;align-items:center;gap:10px;font-size:12px;padding:3px 6% 14px;color:#d6e4f1}
 i{height:7px;border-radius:6px;flex:1;background:linear-gradient(90deg,${colors.join(',')})}
 footer{font-size:12px;line-height:1.5;padding-block:12px;color:#4c555f}footer bdi{color:#151f29;font-weight:600}
 @container(max-width:480px){header,footer{padding:11px 13px;gap:7px}button{padding:6px 9px}.num{font-size:22px}section{margin:0 6px}}
 </style><article dir="${fa?'rtl':'ltr'}"><header><div><strong>${text}</strong><bdi class="num" dir="ltr">${size}</bdi><small>${label}</small></div>
 <nav>${knee?`<button aria-pressed="true">${L('Pressure','فشار')}</button><button aria-pressed="false">${L('Uncertainty','عدم قطعیت')}</button>`:'<button></button>'}</nav></header>
 <section><canvas role="img"></canvas>${knee?'<div class="legend" dir="ltr"><span>0</span><i></i><span></span></div>':''}</section>
 <footer></footer></article>`;
 host.replaceChildren(wrap);
 const canvas=s.querySelector('canvas'),g=canvas.getContext('2d'),foot=s.querySelector('footer'),buttons=s.querySelectorAll('button');
 let spread=false,visible=false,playing=!motion.matches,raf=0,last=0,phase=0,disposed=false,W,H;
 const readout=(text,x,y,align='center',ink='#c2d1e1',font=12)=>{
  g.fillStyle=ink;g.textAlign=align;g.font='500 '+font+'px system-ui, sans-serif';g.fillText(text,x,y);
 };
 function line(x,y,a,b,ink){g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.strokeStyle=ink;g.stroke()}
 function map(){
  const field=spread?r.high.map((v,i)=>v-r.low[i]):r.base;
  const cap=Math.max(...field)||1;
  const caption=spread?L('Pointwise spread','دامنهٔ نقطه‌ای')+' · P95 − P05':L('Static pressure','فشار ایستا');
  canvas.setAttribute('aria-label',text+' · '+caption+' · 0 – '+fmt(cap)+' MPa');
  s.querySelector('.legend span:last-child').textContent=fmt(cap)+' MPa';
  const scale=Math.min((W-24)/120,(H-65)/64),X=i=>W/2+(i-87)*scale,Y=j=>H/2+(82-j)*scale;
  for(let i=15;i<W;i+=22)for(let j=16;j<H;j+=22){g.fillStyle='#9dc7e51d';g.fillRect(i,j,1.4,1.4)}
  readout(caption,W/2,20,'center','#d7e6f7',12);
  for(let idx=0;idx<domain.length;idx++){
   if(!domain[idx])continue;
   const x=X(idx%180),y=Y(Math.floor(idx/180)),a=scale/2;
   g.fillStyle=color(field[idx]/cap);g.fillRect(x-a,y-a,scale+.35,scale+.35);
  }
  for(let idx=0;idx<domain.length;idx++){
   if(!domain[idx])continue;
   const x=X(idx%180),y=Y(Math.floor(idx/180)),a=scale/2;
   for(const [nx,dx,dy] of [[idx+1,a,0],[idx-1,-a,0],[idx+180,0,-a],[idx-180,0,a]]){
    const outer=!domain[nx];
    if(outer||((nx>idx)&&Math.floor(field[nx]*5/cap)!==Math.floor(field[idx]*5/cap)))
     line(x+dx-dy,y+dy-dx,x+dx+dy,y+dy+dx,outer?'#82b7dc99':'#10213953');
   }
  }
  readout(L('Medial','داخلی'),X(55),H-12);
  readout(L('Lateral','خارجی'),X(119),H-12);
  const span=10/r.spacing_mm*scale;
  line(W/2-span/2,H-24,W/2+span/2,H-24,'#c3d5e3');
  readout('10 mm',W/2,H-9,'center','#a4b9d1',10);
  foot.innerHTML=spread?`<span>${L('Peak across scenarios','اوج در سناریوها')} · <bdi>P05–P95 &nbsp; ${fmt(r.peak_p05_MPa)}–${fmt(r.peak_p95_MPa)} MPa</bdi></span><span>${L('1,024 scenarios · illustrative','۱۰۲۴ سناریوی فرضی')}</span>`:
   `<span>${L('Applied load','بار اعمالی')} &nbsp;<bdi>${fmt(r.force_N)} N</bdi></span><span>${L('Contact area','مساحت تماس')} &nbsp;<bdi>${fmt(r.area_mm2)} mm²</bdi></span>`;
 }
 function graph(){
  const i=Math.round(phase*(r.length-1)),x0=62,end=W-17,x=j=>x0+(end-x0)*j/(r.length-1);
  const time=r.at(-1).time_s;
  for(let j=0;j<=4;j++){
   line(x(j*(r.length-1)/4),30,x(j*(r.length-1)/4),H-32,'#aec7e220');
   readout(fmt(time*j/4)+(j===4?' s':''),x(j*(r.length-1)/4),H-12,j===4?'right':'center','#b2c3d7',11)
  }
  for(const [k,key,name,unit,col] of [[0,'acceleration_m_s2',L('Base acceleration','شتاب پایه'),'m/s²','#55d2ed'],[1,'pressure_kPa',L('Pad pressure','فشار پد'),'kPa','#ffba67']]){
   const vs=r.map(v=>v[key]),hi=Math.max(0,...vs)||1,lo=Math.min(0,...vs);
   const top=36+k*(H-27)/2,btm=top+(H-27)/2-46,y=v=>btm-(btm-top)*(v-lo)/(hi-lo);
   readout(name,16,top-15,'left',col,13);
   readout(fmt(vs[i])+' '+unit,end,top-15,'right','#eff6fc',13);
   for(const n of [lo,hi]){
    line(x0,y(n),end,y(n),'#cfdef125');readout(fmt(n),x0-7,y(n)+3,'right','#abc0d5',10);
   }
   line(x0,y(0),end,y(0),'#849fba65');
   g.beginPath();vs.forEach((v,j)=>g.lineTo(x(j),y(v)));g.strokeStyle=col;g.lineWidth=2;g.stroke();g.lineWidth=1;
   g.lineTo(end,y(0));g.lineTo(x0,y(0));g.closePath();g.fillStyle=col+'1a';g.fill();
   line(x(i),top,x(i),btm,'#dce5ff9c');g.beginPath();g.arc(x(i),y(vs[i]),4,0,2*Math.PI);g.fillStyle=col;g.fill();g.strokeStyle='white';g.stroke();
  }
 }
 function draw(){
  if(!W||disposed)return;
  g.clearRect(0,0,W,H);knee?map():graph();
 }
 function resize(){
  W=canvas.clientWidth;if(!W)return;
  H=knee?Math.min(325,Math.round(W*.51+66)):265;
  const d=Math.min(devicePixelRatio||1,2);
  canvas.style.height=H+'px';canvas.width=W*d;canvas.height=H*d;g.setTransform(d,0,0,d,0,0);
  draw();
 }
 function tick(t){
  if(!playing||!visible||document.hidden||disposed||!wrap.isConnected||!canvas.getClientRects().length||getComputedStyle(canvas).visibility!=='visible')return;
  if(t-last>32){phase=(phase+Math.min(80,t-last)/6600)%1;draw();last=t}
  raf=requestAnimationFrame(tick);
 }
 function sync(){
  if(knee||disposed)return;
  cancelAnimationFrame(raf);
  buttons[0].textContent=playing?L('Pause','مکث'):L('Play','پخش');
  if(playing&&visible&&!document.hidden){last=performance.now();raf=requestAnimationFrame(tick)}
 }
 function pref(){playing=!motion.matches;sync()}
 if(knee){
  buttons.forEach((b,i)=>b.onclick=()=>{spread=!!i;buttons.forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)));draw()});
 }else{
  const reserve=Math.min(...r.map(v=>v.friction_capacity_N-v.shear_N));
  foot.innerHTML=`<span>${L('Two cycles','دو چرخه')} · <bdi>${fmt(p.frequency_hz)} Hz</bdi></span><span>${L('Minimum friction reserve','کمینهٔ حاشیهٔ اصطکاک')} &nbsp;<bdi>${fmt(reserve)} N</bdi></span>`;
  canvas.setAttribute('aria-label',text+' · '+L('Base acceleration and pad pressure over time','شتاب پایه و فشار پد در طول زمان')+' · '+label+' '+size);
  buttons[0].onclick=()=>{playing=!playing;sync()};
  canvas.onpointerdown=e=>{playing=false;phase=Math.min(1,Math.max(0,(e.clientX-canvas.getBoundingClientRect().left-62)/(W-79)));draw();sync()};
  motion.addEventListener('change',pref);document.addEventListener('visibilitychange',sync);sync();
 }
 const ro=new ResizeObserver(resize);ro.observe(s.querySelector('section'));
 let entered=false;
 const io=new IntersectionObserver(items=>{
  visible=items[0].isIntersecting;sync();
  if(knee&&visible&&!entered&&!motion.matches){entered=true;canvas.animate([{opacity:0,clipPath:'inset(0 0 100% 0)'},{opacity:1,clipPath:'inset(0)'}],{duration:750,easing:'ease-out'})}
 });
 io.observe(wrap);resize();
 wrap.dispose=()=>{disposed=true;cancelAnimationFrame(raf);io.disconnect();ro.disconnect();motion.removeEventListener('change',pref);document.removeEventListener('visibilitychange',sync)};
};
})(globalThis);
