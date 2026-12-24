/* Keep generated tool tokens separate from unit extraction and solver inputs. */
(function(global){
'use strict';
const acts={walk:'K17-001',stairs:'K17-005',ramp:'K17-006'};
const attachmentDefaults={mass_kg:.25,stiffness_N_m:1200,damping_Ns_m:6,area_mm2:900,offset_mm:25,tilt_deg:90,amplitude_m_s2:3,frequency_hz:2,preload_N:5,shear_N:2,mu:.4,skin_stiffness_N_m:6000};
const mounts={FMA9663:/forearm|ساعد/,FMA24922:/wrist|مچ دست/,FMA24979:/lower leg|shin|calf|ساق/,FMA24967:/thigh|ران\b|ران پا/,FMA9576:/chest|thorax|سینه/,FMA24974:/knee|زانو/,FMA7163:/skin|پوست/,FMA9664:/foot|پای انسان/,FMA9712:/\bhand\b|کف دست/};
function normalize(s){return s.toLowerCase().replace(/[۰-۹٠-٩]/g,v=>String(v.charCodeAt(0)%16)).replace(/٫/g,'.').replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[‐‑–—−]/g,'-').replace(/\u200c/g,' ')}
function detect(text){
 const q=normalize(text);
 const signals={walk:/\b(walk\w*|stroll\w*|level gait|normal gait|flat ground|gait on level)\b|پیاده روی|راه رفتن|گام برداشتن/,stairs:/stair|steps? down|down (?:the )?steps|پله/,ramp:/ramp|downhill|down (?:an? |the )?incline|سرازیری|سطح شیب|رمپ/,attach:/attach|strap|sensor|wristband|device|wearable|mount|ankle weight|brace|preload|accelerometer|friction|حسگر|سنسور|اصطکاک|اتصال|وصل|پوشیدنی|بند/,lookup:/papers?|published|\bfind (?:data|results|measurements)|look up|publications?|studies|evidence|experimental data|مقال|داده|پژوهش/};
 let tags=Object.keys(signals).filter(t=>signals[t].test(q));
 if(tags.includes('ramp')||tags.includes('stairs'))tags=tags.filter(t=>t!=='walk');
 if(/\b(no|not|never|without|skip|exclude|instead of|don.t|do not|avoid)\b|نباش|نکن|نمی خواه|بدون/.test(q))return null;
 if(/\b(run(?! (?:a |the )?(?:analysis|case|model|simulation))|running|jump\w*|climb\w*|ascend\w*|uphill|upstairs|up\b.{0,24}\b(?:stairs?|steps?|ramps?)|up stairs|up the stairs|up a ramp|up the ramp|upward|stair ascent|ramp ascent|ascent|right knee|fracture|impact|torsion|torsional|patient.specific|surgery|implant design|tumor|fall|cycling|injur\w*|torn|tear|fea|finite element|squat\w*)\b|دویدن|بالا|پرش|شکستگی|زانوی راست|آسیب|جراحی/.test(q)&&!tags.includes('lookup'))return null;
 return tags;
}
function parse(text,model,prior=null){
 const q=normalize(text),tags=detect(q),weigh=[...q.matchAll(/(-?\d*\.?\d+)\s*[- ]?\s*(kilograms?|kg|grams?|g\b|pounds?|lbs?\b|کیلوگرم(?:ی)?|کیلو|گرم(?:ی)?|پوند)(?![a-z]|\s*[\/@²³^])/g)];
 if(/(?:kg|g|lb|n)\s*[/^²³]|\bkgf\b/.test(q.replace(/n\/m\b/g,''))||/\b(?:preload|shear)\s*(?:of|to|:|=)?\s*[-.\d]+\s*n\/m/.test(q))return {intent:'unknown',fields:{},caution:'unsupported'};
 if(!tags||tags.length>1||weigh.length>1)return {intent:'unknown',fields:{},caution:'multiple'};
 const update=prior&&Object.hasOwn({...acts,attach:true},prior.intent)&&(!tags.length||(prior.intent==='attach'&&tags[0]==='attach'))&&
  (/[\d]/.test(q)||Object.values(mounts).some(re=>re.test(q)))&&!/\b(brain|hip|heart|liver|elbow|spine|neck|femur|bone|tendon)\b|مغز|قلب|کبد/.test(q);
 let intent=update?prior.intent:model.intent;
 if(!update&&tags.length&&intent!==tags[0]){
  intent='unknown';
 }
 if(!tags.length&&!update&&!/material|stiffness|modulus|datasets?|measure|gait|motion|slope|incline|acceleromet|pressure|walking|سفتی|مدول|حرکت|تنش/.test(q))intent='unknown';
 if(!tags.length&&!update&&Object.hasOwn(acts,intent))intent='unknown';
 if(intent!=='lookup'&&/\b(brain|heart|hip|elbow|neck|spine|shoulder|ankle|back|head|face|abdomen|finger|liver|femur|tendon)\b|مغز|قلب|کبد|شانه|مچ پا|آرنج/.test(q))intent='unknown';
 if(!Object.hasOwn({...acts,attach:true,lookup:true},intent))intent='unknown';
 if(intent==='lookup')return {intent,fields:{},caution:''};
 if(intent==='unknown')return {intent,fields:{},caution:tags.length>1?'multiple':'unsupported'};
 const fields={},used=[];
 if(weigh.length===1){
   const [,a,u]=weigh[0];
   fields.mass_kg=+a*(/^(g|gram|گرم)/.test(u)?.001:/^(lb|pound|پوند)/.test(u)?.45359237:1);
   used.push(weigh[0][0]);
 }
 let anchor=null;
 if(intent==='attach'){
  const local=q.replace(/skin (?:contact )?(?:stiffness|friction)|سفتی پوست|اصطکاک پوست/g,'');
  const found=Object.keys(mounts).filter(k=>mounts[k].test(local));
  if(found.length>1)return {intent:'unknown',fields:{},caution:'multiple'};
  anchor=found[0]||null;
  function take(k,re){const match=q.match(re);if(!match)return;fields[k]=Number(match[1]??match[2]);used.push(match[0])}
  take('preload_N',/(?:preload|پیش بار)\s*(?:of|to|به|=|:)?\s*(-?\d*\.?\d+)\s*(?:n\b|نیوتن)(?!\s*[/^])|(-?\d*\.?\d+)\s*(?:n\b|نیوتن)(?!\s*[/^])\s*(?:preload|پیش بار)/);
  take('shear_N',/(?:shear|برش)\s*(?:of|to|به|=|:)?\s*(-?\d*\.?\d+)\s*(?:n\b|نیوتن)(?!\s*[/^])|(-?\d*\.?\d+)\s*(?:n\b|نیوتن)(?!\s*[/^])\s*(?:shear|برش)/);
  take('mu',/(?:friction(?: coefficient)?|mu\b|μ|اصطکاک)\s*(?:of|to|به|=|:)?\s*(-?\d*\.?\d+)/);
  take('frequency_hz',/(-?\d*\.?\d+)\s*(?:hz\b|هرتز)/);
  take('area_mm2',/(-?\d*\.?\d+)\s*(?:mm\^?2|mm²|میلی متر مربع)/);
  take('amplitude_m_s2',/(-?\d*\.?\d+)\s*m\/s(?:²|\^?2)/);
  take('damping_Ns_m',/(-?\d*\.?\d+)\s*n[.· ]?s\/m\b/);
  take('skin_stiffness_N_m',/(?:skin stiffness|contact stiffness)\s*(?:of|to|به|=|:)?\s*(-?\d*\.?\d+)\s*n\/m\b/);
  take('stiffness_N_m',/(?:mount stiffness|spring|spring stiffness)\s*(?:of|to|به|=|:)?\s*(-?\d*\.?\d+)\s*n\/m\b/);
  take('tilt_deg',/(-?\d*\.?\d+)\s*(?:deg(?:rees)?\b|°|درجه)/);
  take('offset_mm',/(?:offset|lever arm)\s*(?:of|to|به|=|:)?\s*(-?\d*\.?\d+)\s*mm\b/);
 }
 let remaining=q;for(const s of used)remaining=remaining.replace(s,'');
 if(/\d/.test(remaining))return {intent:'unknown',fields:{},caution:'unmatched'};
 const caution=update&&!Object.keys(fields).length&&!anchor?'unsupported':'';
 return {intent,anchor,fields,caution,update:!!update};
}
function build(intent,parameters,anchor){
 if(!parameters||Object.values(parameters).some(x=>typeof x!=='number'||!Number.isFinite(x)||x<0)||!(parameters.mass_kg>0&&parameters.mass_kg<=300))throw Error('Invalid value');
 if(Object.hasOwn(acts,intent)){
  if(parameters.mass_kg<1)throw Error('Knee mass range 1–300 kg');
  const activity=acts[intent],bw={walk:2.74,stairs:3.38,ramp:3.39}[intent];
  return {version:'1.0',kind:'knee_contact',parameters:{mass_kg:parameters.mass_kg,activity},
   geometry:{grid:'knee-v1',volume:'knee.gz',metadata:'knee.json',labels:[7,8],projection:'superior',spacing_mm:.625,assumed_radii_mm:[35,65]},
   material:{law:'compression-only Winkler foundation',effective_k_MPa_mm:5,origin:'illustrative'},
   loads:{direction:'normal',peak_BW:bw,force_N:bw*9.80665*parameters.mass_kg,medial_fraction:.5,source:'10.1016/j.jbiomech.2017.09.022',population:'instrumented knee replacements'},
   constraints:['fixed spring bases','independent normal indentation per compartment','force equilibrium','no tension or shear'],
   uncertainty:{type:'illustrative design sweep',halton_samples:1024,medial_fraction:[.35,.65],radii_multiplier:[.6,1.4],shift_x_mm:[-2.5,2.5],shift_y_mm:[-4,4],effective_k_MPa_mm:[3,7]},
   limitations:'Peak-load example only. Geometry and material assumptions are not measured for the individual. No clinical validation.'};
 }
 if(intent!=='attach')throw Error('Unsupported case');
 for(const key of Object.keys(attachmentDefaults))if(!Number.isFinite(parameters[key])||(['mass_kg','stiffness_N_m','area_mm2','frequency_hz','skin_stiffness_N_m'].includes(key)&&parameters[key]<1e-9))throw Error('Missing '+key);
 const rows=global.AtlasDevice.analyze(parameters);
 return {version:'1.0',kind:'attachment',parameters,anchor,
  geometry:{type:'lumped mass with effective contact patch',area_mm2:parameters.area_mm2,offset_mm:parameters.offset_mm},
  material:{law:'linear spring and viscous damper in parallel',skin:'effective normal spring, one-way Coulomb friction check',origin:'illustrative unless user specified'},
  loads:{base_motion:'sinusoidal acceleration',gravity_m_s2:9.80665,preload_N:parameters.preload_N,shear_N:parameters.shear_N},
  constraints:['prescribed base motion','one axial translation','periodic steady state','post-separation and sliding motion excluded'],
  uncertainty:{type:'assumed inputs with no fitted probability model',interval:null},samples:rows.length};
}
global.AtlasCases={acts,attachmentDefaults,normalize,parse,build,route:q=>{const a=detect(q);return a?.length===1?a[0]:'unknown'}};
})(typeof window==='object'?window:globalThis);
