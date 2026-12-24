"""Rebuild and solve a v1 knee or attachment scenario. See run_case.txt."""
import argparse
import csv
import gzip
import json
import math
from pathlib import Path
from attachment import Attachment, contact_screen

HERE = Path(__file__).resolve().parent
DEVICE = ("mass_kg", "stiffness_N_m", "damping_Ns_m", "area_mm2", "offset_mm",
          "tilt_deg", "amplitude_m_s2", "frequency_hz", "preload_N", "shear_N",
          "mu", "skin_stiffness_N_m")
POSITIVE = {"mass_kg", "stiffness_N_m", "area_mm2", "frequency_hz", "skin_stiffness_N_m"}
ACTIVITIES = ("K17-001", "K17-005", "K17-006")


def _unique(items):
    result = {}
    for key, value in items:
        if key in result:
            raise ValueError("Duplicate JSON key")
        result[key] = value
    return result


def _reject(_):
    raise ValueError("Nonfinite JSON value")


def _read(path):
    if not path.is_file():
        raise ValueError("Expected a regular JSON file")
    with path.open('rb') as f:
        raw = f.read(2_000_001)
    if len(raw) > 2_000_000:
        raise ValueError("Input exceeds 2 MB")
    return json.loads(raw, object_pairs_hook=_unique, parse_constant=_reject)


def _write(path, data):
    with path.open("x", encoding="utf8") as f:
        json.dump(data, f, indent=2, allow_nan=False)
        f.write("\n")


def _csv(path, rows):
    with path.open("x", newline="", encoding="utf8") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0]))
        w.writeheader()
        w.writerows(rows)


def build_case(data):
    """Return only the operational inputs. No metadata, supplied results or paths are evaluated."""
    if type(data) is not dict or data.get("version") != "1.0":
        raise ValueError('Expected case version "1.0"')
    kind = data.get("kind")
    legacy = kind == "illustrative_one_way_attachment"
    if legacy:
        kind = "attachment"
    if kind not in ("attachment", "knee_contact"):
        raise ValueError("Unsupported kind")
    p = data.get("params" if legacy else "parameters")
    keys = DEVICE if kind == "attachment" else ("mass_kg", "activity")
    if type(p) is not dict:
        raise ValueError("Missing parameters object")
    if set(keys) - set(p):
        raise ValueError("Missing parameters: " + ", ".join(sorted(set(keys)-set(p))))
    if set(p) - set(keys):
        raise ValueError("Unrecognized parameter")
    checked = {}
    for k in keys:
        v = p[k]
        if k == "activity":
            if v not in ACTIVITIES:
                raise ValueError("Unsupported activity, choose K17-001, K17-005 or K17-006")
            checked[k] = v
            continue
        cap = {"mass_kg": 1000., "tilt_deg": 180.}.get(k, 1e9)
        floor = 1e-9 if k in POSITIVE else 0.
        if type(v) not in (float, int) or not floor <= v <= cap:
            raise ValueError(f"{k} must be a number in [{floor}, {cap}]")
        checked[k] = float(v)
    case = dict(version="1.0", kind=kind, parameters=checked)
    a = data.get("anchor")
    if kind == "attachment":
        if type(a) is not dict or ("id" in a and ("grid" in a or "ijk" in a)):
            raise ValueError("Expected exactly one anchor, anatomy id or grid and ijk")
        if "id" in a:
            ids = {n["id"] for n in _read(HERE/"anatomy.json")["nodes"]}
            if type(a["id"]) is not str or a["id"] not in ids:
                raise ValueError("Unknown anatomical reference ID")
            case["anchor"] = {"id": a["id"]}
        else:
            point = {"grid": a.get("grid"), "ijk": a.get("ijk")}
            case["anchor"] = Attachment(1, 1, 1, 1, anchor=point).anchor
    return case


def _device(p, anchor):
    obj = Attachment(**{k:p[k] for k in DEVICE[:6]}, anchor=anchor)
    f, amp = p["frequency_hz"], p["amplitude_m_s2"]
    w = 2*math.pi*f
    if amp and math.hypot(p["stiffness_N_m"]-p["mass_kg"]*w*w, p["damping_Ns_m"]*w) <= 1e-10*p["stiffness_N_m"]:
        raise ValueError("Forced response at or too close to undamped resonance")
    trace = obj.harmonic(amp, f, [i/(180*f) for i in range(361)])
    rows = contact_screen(trace, **{k:p[k] for k in DEVICE[8:]}, area_mm2=p["area_mm2"])
    for r in rows:
        r["extension_mm"] = 1000*r["extension_m"]
        r["acceleration_m_s2"] = r["base_acceleration_m_s2"]
    lo, hi = obj.force_range_N(amp, f)
    min_n, max_n = (max(0., v+p["preload_N"]) for v in (lo, hi))
    stats = dict(min_force_N=lo, max_force_N=hi, peak_absolute_force_N=max(abs(lo),abs(hi)),
                 peak_pressure_kPa=1000*max_n/p["area_mm2"],
                 peak_indentation_mm=1000*max_n/p["skin_stiffness_N_m"],
                 peak_absolute_moment_Nm=max(abs(lo),abs(hi))*p["offset_mm"]/1000,
                 minimum_compression_N=min_n, minimum_reserve_N=p["mu"]*min_n-p["shear_N"])
    return stats, rows


def attachment_case(case, out):
    p, anchor = case["parameters"], case["anchor"]
    stats, rows = _device(p, anchor)
    _csv(out/"trace.csv", rows)
    trials = []
    for key in DEVICE:
        if not p[key]:
            continue
        for factor in (.8, 1.2):
            v = p[key]*factor
            try:
                alt = build_case(dict(case,parameters={**p,key:v}))
                metrics, _ = _device(alt["parameters"], anchor)
                trial = {"status":"solved", **metrics}
            except ValueError:
                trial = {"status":"outside bounds or singular", **dict.fromkeys(stats)}
            trials.append(dict(parameter=key, value=v, **trial))
    _csv(out/"sensitivity.csv", trials)
    return dict(model="One mass on a prescribed harmonic base, parallel spring and damper",
                geometry="Single axial coordinate, specified uniform pad area and perpendicular moment arm",
                boundary="Sinusoidal base acceleration along the axis, projected gravity and constant shear demand",
                contact="One-way normal spring and friction screen. Motion is unchanged after opening or slipping.",
                anchor_role="Location tag only. No measured material or geometric properties inferred.",
                uncertainty="Each nonzero input separately multiplied by 0.8 and 1.2. Illustrative only.",
                extrema=stats, sensitivity=trials, samples=len(rows))


def _vtk(path, rows, h):
    # Four explicit corners per cell preserve disconnected spring regions.
    with path.open("x", encoding="ascii") as f:
        n = len(rows)
        f.write("# vtk DataFile Version 3.0\nProjected spring cells in mm. See results.json for attribution.\nASCII\nDATASET POLYDATA\n")
        f.write(f"POINTS {4*n} double\n")
        for r in rows:
            for u,v in ((-1,-1),(1,-1),(1,1),(-1,1)):
                f.write(f"{r['x_mm']+u*h/2} {r['y_mm']+v*h/2} 0\n")
        f.write(f"POLYGONS {n} {5*n}\n")
        for i in range(0, 4*n, 4):
            f.write(f"4 {i} {i+1} {i+2} {i+3}\n")
        f.write(f"CELL_DATA {n}\n")
        for name in rows[0]:
            f.write(f"SCALARS {name} double 1\nLOOKUP_TABLE default\n")
            f.writelines(str(r[name])+"\n" for r in rows)


def knee_case(case, out):
    import numpy as np
    import contact as model
    p = case["parameters"]
    atlas = _read(HERE/"atlas.json")
    obs = next(o for o in atlas["observations"] if o["id"] == p["activity"])
    if obs["unit"] != "BW" or obs["quantity"] != "Peak contact force":
        raise ValueError("Unexpected load record")
    force = p["mass_kg"]*model.G*obs["value"]
    labels, h, info = model.read_grid()
    grid = model.coordinates(labels, h)
    base, residual = model.solve(grid, force)
    fields, trials = np.empty((model.N,len(base))), []
    for i, theta in enumerate(model.design()):
        fields[i], err = model.solve(grid, force, theta)
        residual = max(residual, err)
        trials.append(dict(scenario=i+1, **dict(zip(model.PARAMS,theta.tolist())),
                           peak_MPa=float(fields[i].max()), balance_error_N=float(err)))
    low, high = np.percentile(fields,[5,95],axis=0)
    q05,q95 = np.percentile(fields.max(axis=1),[5,95]).tolist()
    nx,ny,nz = info["dims"]
    vol = np.frombuffer(gzip.decompress((HERE/"knee.gz").read_bytes()),dtype=np.uint8).reshape(2,nz,ny,nx)[1]
    affine = np.array(info["affine"])
    rows, panels = [], []
    for j,code in enumerate((7,8)):
        y,x = np.where(labels==code)
        z = nz-1-(vol[::-1,y,x]==code).argmax(axis=0)
        points = affine @ np.vstack([x,y,z,np.ones(len(z))])
        dx,dy = grid[0][j]
        gap = (dx**2/model.RX + dy**2/model.RY)/2
        k = float(model.BASE[6+j])
        start = len(rows)
        for i in range(len(x)):
            n = start+i
            rows.append(dict(cell=n, label=code, i=int(x[i]), j=int(y[i]), top_k=int(z[i]),
                        x_mm=float(points[0,i]),y_mm=float(points[1,i]),top_z_mm=float(points[2,i]),
                        area_mm2=h*h, gap_mm=float(gap[i]), stiffness_MPa_per_mm=k,
                        compression_mm=float(base[n])/k, pressure_MPa=float(base[n]),
                        p05_MPa=float(low[n]), p95_MPa=float(high[n]), normal_N=float(base[n])*h*h))
        panels.append(dict(label=code, name=info["labels"][str(code)], support="fixed spring bases",
                      target_N=force/2, recovered_N=math.fsum(r["normal_N"] for r in rows[start:]),
                      approach_mm=max(r["gap_mm"]+r["compression_mm"] for r in rows[start:] if r["normal_N"]>0)))
    _csv(out/"cells.csv",rows)
    _vtk(out/"knee.vtk",rows,h)
    _csv(out/"scenarios.csv",trials)
    return dict(model="Two static normal Winkler contacts",source=atlas["sources"]["K17"],
                observation=obs["id"], activity=obs["condition"], bw=obs["value"],force_N=force,
                boundary="Mean implant peak magnitude applied as compression normal to a fixed projected foundation",
                geometry="Left knee labels 7 and 8 projected along z. Mesh z=0. top_z_mm is the separate reference landmark.",
                spacing_mm=h, radii_mm=[model.RX,model.RY], cells=len(rows), panels=panels,
                baseline=dict(zip(model.PARAMS,model.BASE.tolist())), bounds=model.PARAMS,
                peak_MPa=float(base.max()),peak_p05_MPa=q05,peak_p95_MPa=q95,
                sensitivity_MPa=model.sensitivity(grid,force), balance_error_N=float(residual),
                uncertainty=f"{model.N} illustrative scenarios. Pointwise percentiles do not enforce equilibrium.",
                limits="No patient-specific geometry, material or tissue stress validation. No resolved gait cycle.",
                attribution=info["attribution"], license=info["license"], licenseURL=info["licenseURL"],
                source_geometry=info["source"])


def run_case(data, out):
    case = build_case(data)
    target = Path(out)
    target.mkdir(exist_ok=False)
    try:
        solve = knee_case if case["kind"] == "knee_contact" else attachment_case
        result = dict(case=case, **solve(case, target))
        _write(target/"case.json", case)
        _write(target/"results.json", result)
        return result
    except Exception:
        if not any(target.iterdir()):
            target.rmdir()
        raise


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("case", type=Path)
    parser.add_argument("--out", type=Path, required=True, help="New output directory")
    args = parser.parse_args()
    try:
        run_case(_read(args.case), args.out)
    except (ValueError, OSError, ArithmeticError, RecursionError, ImportError) as exc:
        parser.error(str(exc))
    print(args.out/"results.json")
