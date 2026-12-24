/** Human Mechanical Atlas v1. Dependency-free access for Node 18+ and modern browsers. */
const copy=x=>structuredClone(x), entries=Object.entries, unique=x=>[...new Set(x)].sort()
const filters=['source','site','scale','protocol','system','test','quantity','regime','subject','unit','id']
function check(ok,msg){if(!ok)throw new RangeError(msg)}
function byId(obj,key){check(typeof key==='string'&&Object.hasOwn(obj,key),'Unknown identifier: '+key);return obj[key]}
async function read(url){
  let buf
  if(url.protocol==='file:'){
    const fs=await import('node:fs/promises')
    buf=await fs.readFile(url)
  } else {
    const r=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer'})
    if(!r.ok) throw Error(url.pathname+' returned HTTP '+r.status)
    buf=new Uint8Array(await r.arrayBuffer())
  }
  check(buf.length<=32000000,'Asset exceeds v1 limit')
  return buf
}
async function json(url){return JSON.parse(new TextDecoder().decode(await read(url)))}
async function volume(url,size){
  let buf=await read(url)
  if(buf[0]===31&&buf[1]===139){
    if(typeof process!=='undefined'&&process.versions?.node){
      const {gunzipSync}=await import('node:zlib')
      buf=gunzipSync(buf,{maxOutputLength:size})
    }else{
      const stream=new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))
      buf=new Uint8Array(await new Response(stream).arrayBuffer())
    }
  }
  check(buf.length===size,'Incorrect image or mask size')
  return buf
}
async function makeBase(path){
  if(path==null)return new URL('.',import.meta.url)
  let u
  if(typeof path==='string'&&import.meta.url.startsWith('file:')&&!/^(https?|file):/i.test(path)){
    const {pathToFileURL}=await import('node:url')
    u=pathToFileURL(path)
  }else u=new URL(path,import.meta.url)
  check(['file:','https:','http:'].includes(u.protocol)&&!u.username&&!u.password&&!u.search&&!u.hash,'Expected a directory or atlas.json URL')
  if(u.pathname.endsWith('/atlas.json'))return new URL('.',u)
  if(!u.pathname.endsWith('/'))u.pathname+='/'
  return u
}

export class Atlas{
  #data; #base; #obs; #volumes=new Map(); #cases
  static async open(path){
    const base=await makeBase(path)
    return new Atlas(await json(new URL('atlas.json',base)),base)
  }
  constructor(d,base){
    check(d?.version?.split('.')[0]==='1','Atlas v1 required')
    this.#base=base;this.#data=d;this.#obs=new Map(d.observations.map(o=>[o.id,o]))
    check(this.#obs.size===d.observations.length,'Duplicate observation')
  }
  get date(){return this.#data.date}
  get version(){return this.#data.version}
  get scope(){return this.#data.scope}
  #record(o){
    const d=this.#data,t=byId(d.tests,o.test),p=byId(d.subjects,t.subject)
    const flags=['prediction_uncertainty_unknown']
    if(o.metadata.inversion||/inverse/i.test(o.evidence))flags.push('inverse_estimate')
    if(/fit/i.test(o.evidence))flags.push('fitted_response')
    if(['flagged','excluded','invalid'].includes(o.metadata.quality)||!Number.isFinite(o.value))flags.push('invalid_for_prediction')
    if(o.spread==null)flags.push('spread_unavailable')
    if(p.study_or_group_n==null)flags.push('sample_size_unknown')
    if(p.study_or_group_n===1)flags.push('single_source_specimen_or_subject')
    return copy({...o,...t,study:byId(d.sources,t.source),population:p,flags,
      mappings:d.mappings.filter(m=>m.test===o.test),series_ids:entries(d.series).filter(([,s])=>s.test===o.test).map(([id])=>id)})
  }
  query(options={}){
    const pairs=entries(options)
    for(const [k] of pairs)check(filters.includes(k),'Unknown filter '+k)
    return this.#data.observations.filter(o=>pairs.every(([k,v])=>v==null||(o[k]??this.#data.tests[o.test][k])===v)).map(o=>this.#record(o))
  }
  groups(grid){
    if(grid!=null)byId(this.#data.grids,grid)
    return entries(this.#data.groups).filter(([,g])=>grid==null||grid===g.grid).map(([id,g])=>copy({id,...g}))
  }
  group(id){
    const g=byId(this.#data.groups,id)
    return copy({id,...g,...this.#associated([id])})
  }
  #associated(ids){
    const tests=unique(this.#data.mappings.filter(m=>m.kind==='anatomical_proxy'&&ids.includes(m.voxel_group)).map(m=>m.test))
    return {association:tests.length?'anatomical_proxy':'unmapped',registered_to_subject:false,tests,
      observations:this.#data.observations.filter(o=>tests.includes(o.test)).map(o=>this.#record(o))}
  }
  async #grid(grid){
    const g=byId(this.#data.grids,grid),n=g.dims.reduce((a,b)=>a*b)
    check(['brain','knee'].includes(grid)&&g.file===grid+'.gz'&&n<=16000000,'Invalid v1 grid')
    if(!this.#volumes.has(grid))this.#volumes.set(grid,volume(new URL(g.file,this.#base),2*n))
    try{return [g,n,await this.#volumes.get(grid)]}catch(e){this.#volumes.delete(grid);throw e}
  }
  async indices(groupId){
    const group=byId(this.#data.groups,groupId),[,n,blob]=await this.#grid(group.grid)
    const set=new Set(group.labels),result=new Uint32Array(group.voxel_count)
    let j=0
    for(let i=0;i<n;i++)if(set.has(blob[i+n]))result[j++]=i
    check(j===result.length,'Group membership mismatch')
    return result
  }
  async voxel(grid,x,y,z){
    const xyz=[x,y,z],dims=byId(this.#data.grids,grid).dims
    check(xyz.every((v,k)=>Number.isInteger(v)&&v>=0&&v<dims[k]),'Expected zero-based xyz within '+dims)
    const [g,n,blob]=await this.#grid(grid),i=x+dims[0]*(y+dims[1]*z),label=blob[n+i]
    const ids=this.groups(grid).filter(k=>label&&k.labels.includes(label)).map(k=>k.id)
    return {grid,xyz,index:i,label,anatomy:g.labels[label]??'Background',voxel_groups:ids,
      reference_mm:g.affine.slice(0,3).map(row=>row[0]*x+row[1]*y+row[2]*z+row[3]),...this.#associated(ids)}
  }
  seriesIds({eligibleOnly=false,...options}={}){
    const tests=new Set(this.query(options).map(o=>o.test))
    return entries(this.#data.series).filter(([id,s])=>tests.has(s.test)&&
      (options.quantity==null||options.quantity===s.response.quantity)&&
      (options.unit==null||options.unit===s.response.unit)&&(!eligibleOnly||this.series(id).eligible)).map(([id])=>id)
  }
  series(id){
    const s=copy(byId(this.#data.series,id)),t=byId(this.#data.tests,s.test)
    const {axis:x,response:y}=s,xs=x.values,ys=y.values,blocked=[]
    const records=s.observations.map(k=>this.#record(this.#obs.get(k)))
    if(!((t.regime==='static'&&x.quantity==='Strain'&&x.unit==='%')||
      (t.regime==='force_ramp'&&x.quantity==='Anterior force'&&x.unit==='N')))blocked.push('unsupported_regime_or_input')
    if(s.representation!=='reported_summary'||xs.length<2||xs.length!==ys.length||xs.length!==records.length||
       ![...xs,...ys].every(Number.isFinite)||xs.some((v,i)=>i&&v<=xs[i-1]))blocked.push('invalid_series')
    if(unique(records.map(r=>JSON.stringify([r.scale,r.statistic,r.evidence]))).length!==1)blocked.push('inconsistent_summaries')
    records.forEach((r,i)=>{
      const m=r.metadata
      if(r.test!==s.test||r.quantity!==y.quantity||r.unit!==y.unit||m.input_name!==x.quantity||
        m.input_unit!==x.unit||m.input_value!==xs[i]||r.value!==ys[i])blocked.push('inconsistent_provenance')
      blocked.push(...r.flags.filter(f=>['invalid_for_prediction','inverse_estimate','sample_size_unknown','single_source_specimen_or_subject'].includes(f)))
    })
    return {...s,id,records,eligible:!blocked.length,exclusions:unique(blocked)}
  }
  predict(id,value,options){return this.simulate(id,[value],options)[0]}
  simulate(id,values,{unit}={}){
    const s=this.series(id),r=s.records[0],x=s.axis.values,y=s.response.values
    check(s.eligible,'Read-only series: '+s.exclusions.join(', '))
    check(unit===s.axis.unit,'Expected '+s.axis.unit)
    return Array.from(values,v=>{
      check(Number.isFinite(v)&&v>=x[0]&&v<=x.at(-1),'Input outside published range '+x[0]+'–'+x.at(-1)+' '+unit)
      const i=x.findIndex(a=>a>=v),ids=x[i]===v?[i]:[i-1,i]
      const u=ids.length===1?1:(v-x[i-1])/(x[i]-x[i-1])
      return {series:id,study:r.source,doi:r.study.doi,group:r.population.group,protocol:r.protocol,site:r.site,scale:r.scale,
        input_name:s.axis.quantity,input_value:v,input_unit:unit,quantity:r.quantity,value:ids.length===1?y[i]:(1-u)*y[i-1]+u*y[i],
        unit:r.unit,statistic:r.statistic,method:ids.length===1?'reported':'linear_interpolation',evidence:r.evidence,
        observations:ids.map(j=>s.observations[j]),limits:r.limits,subject_specific:false,prediction_interval:null,
        flags:unique(ids.flatMap(j=>s.records[j].flags))}
    })
  }
  async gait(id){
    check(['K17-001','K17-005','K17-006'].includes(id),'Unknown peak-load case')
    this.#cases??=json(new URL('contact.json',this.#base))
    let d
    try{d=await this.#cases}catch(e){this.#cases=null;throw e}
    const {cases,...context}=d,c=cases.find(k=>k.id===id),source=this.query({id})[0]
    check(c&&source?.study.doi===context.doi&&source.value===c.bw&&source.unit==='BW','Peak load and observation do not match')
    const [nx,ny]=d.dims
    check([c.base,c.low,c.high,d.labels].every(a=>a.length===nx*ny&&a.every(Number.isFinite)),'Invalid contact map')
    const result=copy({...context,...c,source,simulated:true,subject_specific:false})
    result.pressure=(x,y)=>{
      check(Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>=0&&x<nx&&y<ny,'Expected zero-based xy within '+d.dims)
      const i=x+y*nx,region=d.labels[i]
      if(!region)return null
      return {region,base_MPa:c.base[i],p05_MPa:c.low[i],p95_MPa:c.high[i],simulated:true,note:d.note,doi:d.doi,id}
    }
    return result
  }
}
export const loadAtlas=path=>Atlas.open(path)
export default loadAtlas
