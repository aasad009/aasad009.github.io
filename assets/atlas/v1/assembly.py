"""Series compression of projected bodies with compliant interfaces.
Use Python 3.10+, NumPy and SciPy. Supply reviewed JSON or an exported case.
The scalar load path presumes closed, aligned contact with no sliding.
"""
import argparse
import base64
import json
import math
from pathlib import Path
import numpy as np

from solid import _grid, _solve, _export, validate as _solid_validate

_ASSEMBLY_B64 = ""
CASE = json.loads(base64.b64decode(_ASSEMBLY_B64)) if _ASSEMBLY_B64 else None
INPUTS = {"bodies","axis","mode","force_N","force_range_N","displacement_mm","contact_stiffness_N_mm","metadata"}


def _check(value,msg):
    if not value:
        raise ValueError(msg)


def _valid(x):
    return type(x) in (int,float) and math.isfinite(x)


def _body(p,axis,force,bounds):
    """Clamp each component upstream and compress it with the same resultant."""
    return dict(p, mode="force", support="left" if axis=="x" else "bottom",
                load="right" if axis=="x" else "top", angle_deg=180 if axis=="x" else 90,
                support_xy=None, load_xy=None, force_N=force, force_range_N=bounds)


def prepare(c=CASE):
    """Return normalized inputs before the unit-force solves."""
    _check(type(c) is dict and set(c)<=INPUTS,"Invalid assembly fields")
    _check(type(c.get("metadata",{})) is dict,"Expected a metadata object")
    _check(len(json.dumps(c,allow_nan=False))<=2_000_000,"Assembly too large")
    parts=c.get("bodies")
    _check(type(parts) is list and 2<=len(parts)<=4,"Provide two to four bodies")
    mode,axis=c.get("mode"),c.get("axis")
    _check(mode in ("force","displacement") and axis in ("x","y"),"Invalid mode or axis")
    k=c.get("contact_stiffness_N_mm")
    _check(_valid(k) and k>0,"Contact stiffness must be positive in N/mm")
    for key in ("force_N","displacement_mm"):
        val=c.get(key)
        if val is not None:
            _check(_valid(val) and val>=0,"Invalid "+key)
    active="force_N" if mode=="force" else "displacement_mm"
    _check(c.get(active) is not None and c[active]>0,"Expected positive "+active)
    normalized=dict(c)
    if mode=="force":
        f=c["force_N"]
        bounds=c.get("force_range_N",[f,f])
        _check(type(bounds) is list and len(bounds)==2 and all(map(_valid,bounds)) and
               0<=bounds[0]<=f<=bounds[1],"Force bounds must include the applied force")
        normalized["force_range_N"]=bounds
    for p in parts:
        _check(type(p) is dict,"Expected a body parameter object")
        _solid_validate(_body(p,axis,1.,[1.,1.]))
    return normalized


def _body_result(p):
    grid=_grid(np.asarray(p["mask"],bool).reshape(p["ny"],p["nx"]))
    solution,U,vm=_solve(p,grid)
    return solution,grid,U,vm


def solve(c=CASE,out=None):
    """Compute a serial compliance model and per-body stress sensitivity fields."""
    config=prepare(c)
    parts,axis=config["bodies"],config["axis"]
    k=config["contact_stiffness_N_mm"]
    disp=config["mode"]=="displacement"
    terms=[]
    for p in parts:
        unit=_body_result(_body(p,axis,1.,[1.,1.]))[0]
        ci=unit["work_displacement_mm"]
        _check(math.isfinite(ci) and ci>0,"Invalid compliance")
        E,t=p["E_MPa"],p["thickness_mm"]
        el,eh=p.get("E_range_MPa",[E,E])
        tl,th=p.get("thickness_range_mm",[t,t])
        terms.append((ci,ci*(E/eh)*(t/th),ci*(E/el)*(t/tl),ci*(E/el)*(t/th),ci*(E/eh)*(t/tl),t/th,t/tl))
    contact=(len(parts)-1)/k
    totals=[math.fsum(v[i] for v in terms)+contact for i in range(3)]
    C,Cmin,Cmax=totals
    if disp:
        d=config["displacement_mm"]
        f=d/C
        bounds=[d/Cmax,d/Cmin]
    else:
        f=config["force_N"]
        bounds=config["force_range_N"]
    _check(math.isfinite(f) and f>0,"Invalid force")
    fields,export=[],[]
    for i,p in enumerate(parts):
        q=_body(p,axis,f,bounds)
        result,grid,U,vm=_body_result(q)
        if disp:
            # Thickness affects the force as well as this component's local stress.
            _,_,_,low_c,high_c,low_t,high_t=terms[i]
            others=[v for j,v in enumerate(terms) if i!=j]
            low=d/(contact+low_c+math.fsum(v[2] for v in others))/f*low_t
            high=d/(contact+high_c+math.fsum(v[1] for v in others))/f*high_t
            result.update(low_MPa=[s*low for s in result["stress_MPa"]],
                          high_MPa=[s*high for s in result["stress_MPa"]],
                          peak_range_MPa=[result["peak_MPa"]*scale for scale in [low,high]],
                          uncertainty="Force and thickness jointly varied in the series model. Replay assembly.json for these bounds.")
        fields.append(result)
        export.append((result,grid,U,vm))
    result=dict(case=config, fields=fields, force_N=f, force_range_N=bounds,
                total_travel_mm=f*C, interface_travel_mm=f/k,
                body_travel_mm=[v[0]*f for v in terms],
                body_compliance_mm_N=[v[0] for v in terms], total_compliance_mm_N=C,
                peak_MPa=max(r["peak_MPa"] for r in fields),
                peak_range_MPa=[max(r["peak_range_MPa"][i] for r in fields) for i in (0,1)],
                model="Series of static plane-stress components and equal linear interface springs.",
                limits="Assumed closed contact. Components share a compressive resultant only. Local contact pressure, separation, friction, inertia and alignment are unresolved.",
                uncertainty="Independent modulus and thickness intervals with fixed interface stiffness. Bounds reflect scenarios only.")
    payload=json.dumps(result,allow_nan=False,ensure_ascii=False)
    if out is not None:
        folder=Path(out)
        folder.mkdir(exist_ok=False)
        for j,args in enumerate(export,1):
            _export(folder/f"body_{j}",*args)
        with (folder/"assembly.json").open("x",encoding="utf-8") as dest:
            dest.write(payload+"\n")
    return result


if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("case_json",nargs="?",type=Path)
    parser.add_argument("--out",type=Path)
    args=parser.parse_args()
    try:
        payload=CASE
        if args.case_json is not None:
            _check(args.case_json.is_file(),"Use a regular JSON file")
            with args.case_json.open("rb") as f:
                raw=f.read(2_000_001)
            _check(len(raw)<=2_000_000,"Case exceeds 2 MB")
            payload=json.loads(raw)
        if isinstance(payload,dict) and "action" in payload:
            _check(payload.get("action")=="solve" and set(payload)=={"action","case"},"Expected solve")
            payload=payload["case"]
        if isinstance(payload,dict) and "kind" in payload:
            _check(payload.get("kind")=="series_contact" and payload.get("version")=="1.0","Expected series_contact version 1.0")
            payload=payload.get("parameters")
        print(json.dumps(solve(payload,args.out),allow_nan=False))
    except (ValueError,TypeError,ArithmeticError,OSError,RecursionError) as exc:
        parser.error(str(exc))
