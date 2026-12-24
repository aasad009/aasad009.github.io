// Assemble an auditable, single-file offline solver from the local v1 sources.
// Reviewed inputs become plain data. No Python expressions come from prompt text.
window.AtlasPython = async function AtlasPython(caseObj, assetBase = '/assets/atlas/v1/') {
  const fail = message => { throw new Error(message); };
  const knee = caseObj?.kind === 'knee_contact';
  if (caseObj?.version !== '1.0' || (!knee && caseObj.kind !== 'attachment')) fail('Unsupported case');
  const reviewed = {version:'1.0', kind:caseObj.kind, parameters:{}};
  const activities = ['K17-001','K17-005','K17-006'];
  const fields = knee ? ['mass_kg','activity'] :
    'mass_kg stiffness_N_m damping_Ns_m area_mm2 offset_mm tilt_deg amplitude_m_s2 frequency_hz preload_N shear_N mu skin_stiffness_N_m'.split(' ');
  for (const key of fields) {
    const v = caseObj.parameters?.[key];
    if (key === 'activity' ? !activities.includes(v) : !Number.isFinite(v)) fail('Invalid '+key);
    reviewed.parameters[key] = v;
  }
  if (!knee) {
    const a = caseObj.anchor;
    if (typeof a?.id === 'string' && !a.grid && !a.ijk) reviewed.anchor = {id:a.id};
    else if (!a?.id && ['brain','knee'].includes(a?.grid) && Array.isArray(a.ijk) &&
             a.ijk.length === 3 && a.ijk.every(Number.isInteger)) reviewed.anchor = {grid:a.grid, ijk:a.ijk.slice()};
    else fail('Select an atlas anchor');
  }
  const read = async name => {
    const response = await fetch(assetBase.replace(/\/?$/, '/') + name);
    if (!response.ok) fail('Unable to load '+name);
    if (name.endsWith('.gz')) return new Uint8Array(await response.arrayBuffer());
    if (name.endsWith('.json')) return response.json();
    return (await response.text()).replace(/\r\n/g,'\n');
  };
  const part = (src, from, to) => {
    const a = src.indexOf(from), b = src.indexOf(to,a+1);
    if (a < 0 || b < 0) fail('Unexpected v1 solver revision');
    return src.slice(a,b).trimEnd();
  };
  const named = !knee && !!reviewed.anchor.id;
  const [runner, physics, meta, volume, atlas, notice] = await Promise.all([
    read('run_case.py'),read(knee?'contact.py':'attachment.py'),
    knee ? read('knee.json') : named ? read('anatomy.json') : null,
    knee ? read('knee.gz') : null, knee ? read('atlas.json') : null,
    knee ? read('knee.txt') : named ? read('anatomy.txt') : ''
  ]);
  const heading = knee
    ? 'Static knee contact. Requires NumPy. K17-001 walking, K17-005 stairs down, K17-006 ramp down.'
    : 'Prescribed harmonic motion and a one-way attachment screen. Standard library only.';
  const lines = [
`#!/usr/bin/env python3
"""Human Mechanical Atlas v1. Offline scenario, Python 3.9+.
${heading}
Edit CASE below. Run this file for JSON or pass --out NEW_FOLDER for detailed files.
Illustrative inputs and assumptions. No patient-specific validation.
"""

CASE = ${JSON.stringify(reviewed,null,4)}

import argparse
import csv
import json
import math
from pathlib import Path
from tempfile import TemporaryDirectory`
  ];
  const data = [];
  // The Python solver reads immutable embedded data rather than adjacent files.
  if (knee) {
    const observations = activities.map(id=>{
      const o = atlas.observations.find(x=>x.id===id);
      if (!o || o.unit!=='BW' || o.quantity!=='Peak contact force') fail('Load data mismatch');
      return {id,condition:o.condition,unit:o.unit,quantity:o.quantity,value:o.value};
    });
    let binary='';
    for(let i=0;i<volume.length;i+=8192) binary+=String.fromCharCode(...volume.subarray(i,i+8192));
    const encoded=btoa(binary).match(/.{1,96}/g).join('\n');
    data.push('LOADS = json.loads('+JSON.stringify(JSON.stringify({sources:{K17:atlas.sources.K17},observations}))+')');
    data.push('GRID = json.loads('+JSON.stringify(JSON.stringify(meta))+')');
    data.push('VOLUME = base64.b64decode(b"""\n'+encoded+'\n""")');
    lines.push('import base64\nimport gzip\nimport hashlib\nfrom itertools import product\nimport numpy as np');
    lines.push(part(physics,'N = 1024','def simulate(')
      .replace('json.loads((HERE / "knee.json").read_text())','GRID')
      .replace('(HERE / "knee.gz").read_bytes()','VOLUME')
      .replace(/\bsolve\(/g,'solve_pressure('));
  } else {
    if (named) {
      const node=meta.nodes.find(n=>n.id===reviewed.anchor.id);
      if(!node) fail('Unknown atlas anchor');
      data.push('ANCHORS = '+JSON.stringify({[node.id]:node.name}));
    } else data.push('ANCHORS = {}');
    lines.push(part(physics,'from dataclasses import','def _test()')
      .replace(/^__all__ = .*\n/m,'')
      .replace(/    def tabulated\([\s\S]*?\ndef contact_screen\(/,'\ndef contact_screen('));
  }
  lines.push(part(runner,'DEVICE = ','def _unique('));
  lines.push(part(runner,'def _write(','def _device(')
    .replace(/    legacy = kind[\s\S]*?    keys = DEVICE/,
      '    if kind != '+JSON.stringify(reviewed.kind)+':\n        raise ValueError("Case kind differs from embedded solver")\n    p = data.get("parameters")\n    keys = DEVICE')
    .replace(/    a = data\.get\("anchor"\)[\s\S]*?    return case/, block => knee ? '    return case' : block)
    .replace('{n["id"] for n in _read(HERE/"anatomy.json")["nodes"]}','ANCHORS'));
  if (knee) {
    lines.push(part(runner,'def _vtk(','def run_case(')
      .replace('    import contact as model\n','')
      .replace('_read(HERE/"atlas.json")','LOADS')
      .replace('(HERE/"knee.gz").read_bytes()','VOLUME')
      .replace(/model\.solve\(/g,'solve_pressure(')
      .replace(/\bmodel\./g,''));
  } else lines.push(part(runner,'def _device(','def _vtk('));
  lines.push(part(runner,'def run_case(','if __name__')
    .replace('solve = knee_case if case["kind"] == "knee_contact" else attachment_case',
             'solve = '+(knee?'knee_case':'attachment_case')));
  lines.push(`def solve(case=CASE, out=None):
    """Return the result dictionary. Set out to a new directory to keep detailed files."""
    if out is not None:
        return run_case(case, Path(out))
    with TemporaryDirectory(prefix="atlas-") as folder:
        return run_case(case, Path(folder) / "results")`);
  if (notice) data.push(notice.trim().split('\n').map(line=>'# '+line).join('\n'));
  lines.push('# Embedded reference data and attribution',...data);
  lines.push(`if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=Path, help="Save detailed files in a new folder")
    args = parser.parse_args()
    try:
        print(json.dumps(solve(out=args.out), indent=2, allow_nan=False))
    except (ValueError, OSError, ArithmeticError) as error:
        parser.error(str(error))
`);
  const source = lines.join('\n\n\n');
  if (/\bHERE\b|\bmodel\.\w|\b_read\(/.test(source)) fail('Unresolved dependency in solver source');
  return source;
};
