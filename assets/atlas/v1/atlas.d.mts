/** Human Mechanical Atlas v1. Type declarations for atlas.mjs. */
export type Grid = 'brain' | 'knee'
export type XYZ = [number, number, number]
export type CaseId = 'K17-001' | 'K17-005' | 'K17-006'
export type Filters = Partial<Record<'source'|'site'|'scale'|'protocol'|'system'|'test'|'quantity'|'regime'|'subject'|'unit'|'id', string>>
export interface Observation {
  id:string; source:string; subject:string; system:string; test:string; site:string; scale:string
  quantity:string; unit:string; value:number; locator:string; protocol:string; regime:string
  evidence:string; statistic:string; condition:string; limits:string; raw_trace:unknown
  spread:null|{kind:string;value?:number;limits?:[number,number]}
  metadata:Record<string,unknown>; flags:string[]; series_ids:string[]
  study:{doi:string; citation:string; context:string; resource?:string|null; pmid?:string; rights?:unknown}
  population:{source:string;group:string;study_or_group_n:number|null;n_unit:string;cohort:string;individual_history:unknown}
  mappings:Array<{test:string;voxel_group:string|null;kind:string;specimen_transform:unknown;registration_error_mm:number|null}>
}
export interface Association {
  association:'anatomical_proxy'|'unmapped'; registered_to_subject:false
  tests:string[]; observations:Observation[]
}
export interface Voxel extends Association {
  grid:Grid; xyz:XYZ; reference_mm:XYZ; index:number; label:number; anatomy:string; voxel_groups:string[]
}
export interface Group {
  id:string; grid:Grid; site:string; labels:number[]; anchor:XYZ; voxel_count:number
}
export interface Channel {quantity:string;unit:string;values:number[]}
export interface Series {
  id:string; test:string; representation:string; axis:Channel; response:Channel; observations:string[]
  records:Observation[]; eligible:boolean; exclusions:string[]
}
export interface Prediction {
  series:string; study:string; doi:string; group:string; protocol:string; site:string; scale:string
  input_name:string; input_value:number; input_unit:string; quantity:string; value:number; unit:string
  statistic:string; method:'reported'|'linear_interpolation'; evidence:string; observations:string[]
  limits:string; subject_specific:false; prediction_interval:null; flags:string[]
}
export interface Pressure {
  region:7|8; base_MPa:number; p05_MPa:number; p95_MPa:number; simulated:true; id:CaseId; note:string; doi:string
}
export interface GaitCase {
  id:CaseId; activity:string; source:Observation; doi:string; note:string; simulated:true; subject_specific:false
  mass_kg:number; gravity_m_s2:number; ensemble_n:number; bw:number; force_N:number
  peak_MPa:number; peak_p05_MPa:number; peak_p95_MPa:number; area_mm2:number
  balance_error_N:number; rounded_balance_error_N:number; refined_peaks_MPa:number[]
  refinement_pct:number; unbounded_analytic_peak_MPa:number; sensitivity_MPa:Record<string,[number,number]>
  baseline:Record<string,number>; bounds:Record<string,[number,number]>; radii_mm:[number,number]
  dims:[number,number]; spacing_mm:number; labels:number[]; axis:string[]
  base:number[]; low:number[]; high:number[]; attribution:string; license:string; licenseURL:string
  pressure(x:number,y:number): Pressure|null
}
export class Atlas {
  private constructor()
  static open(path?:string|URL):Promise<Atlas>
  readonly date:string
  readonly version:string
  readonly scope:string
  query(options?:Filters):Observation[]
  groups(grid?:Grid):Group[]
  group(id:string):Group & Association
  indices(id:string):Promise<Uint32Array>
  voxel(grid:Grid,x:number,y:number,z:number):Promise<Voxel>
  seriesIds(options?:Filters & {eligibleOnly?:boolean}):string[]
  series(id:string):Series
  predict(id:string,value:number,options:{unit:string}):Prediction
  simulate(id:string,values:Iterable<number>,options:{unit:string}):Prediction[]
  gait(id:CaseId):Promise<GaitCase>
}
export function loadAtlas(path?:string|URL):Promise<Atlas>
export default loadAtlas
