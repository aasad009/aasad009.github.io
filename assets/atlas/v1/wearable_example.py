#!/usr/bin/env python3
"""Human Mechanical Atlas v1. Offline scenario, Python 3.9+.
Prescribed harmonic motion and a one-way attachment screen. Standard library only.
Edit CASE below. Run this file for JSON or pass --out NEW_FOLDER for detailed files.
Illustrative inputs and assumptions. No patient-specific validation.
"""

CASE = {
    "version": "1.0",
    "kind": "attachment",
    "parameters": {
        "mass_kg": 0.25,
        "stiffness_N_m": 1200,
        "damping_Ns_m": 6,
        "area_mm2": 900,
        "offset_mm": 25,
        "tilt_deg": 90,
        "amplitude_m_s2": 3,
        "frequency_hz": 2,
        "preload_N": 5,
        "shear_N": 2,
        "mu": 0.4,
        "skin_stiffness_N_m": 6000
    },
    "anchor": {
        "id": "FMA9663"
    }
}

import argparse
import csv
import json
import math
from pathlib import Path
from tempfile import TemporaryDirectory


from dataclasses import dataclass
from math import ceil, cos, hypot, isclose, isfinite, pi, radians, sin, sqrt
from numbers import Real
import re

G = 9.80665
DIMS = {"brain": (91, 109, 91), "knee": (180, 180, 180)}


def _number(x):
    if isinstance(x, bool) or not isinstance(x, Real) or not isfinite(x):
        raise ValueError("Expected finite numeric input")
    return float(x)


def _times(samples):
    ts = list(map(_number, samples))
    if not ts or any(b <= a for a, b in zip(ts, ts[1:])):
        raise ValueError("Supply increasing times in seconds")
    return ts


def _projection(angle):
    a = _number(angle)
    if not 0 <= a <= 180:
        raise ValueError("Angles must be in [0,180] degrees")
    return 0. if a == 90 else cos(radians(a))


def _anchor(a):
    if a is None:
        return None
    if isinstance(a, dict):
        if set(a) == {"id"} and isinstance(a["id"], str) and re.fullmatch(r"(FMA[0-9]+(nsn)?|BP[0-9]+)", a["id"]):
            return dict(a)
        if set(a) == {"grid", "ijk"} and isinstance(a["grid"], str):
            dims, p = DIMS.get(a["grid"]), a["ijk"]
            if dims and isinstance(p, (list, tuple)) and len(p) == 3 and all(
                type(i) is int and 0 <= i < n for i, n in zip(p, dims)
            ):
                return dict(grid=a["grid"], ijk=list(p))
    raise ValueError("Expected an anatomy id or in-bounds atlas v1 grid and ijk")


@dataclass(frozen=True)
class Attachment:
    mass_kg: float
    stiffness_N_m: float
    damping_Ns_m: float
    area_mm2: float
    offset_mm: float = 0.
    tilt_deg: float = 0.
    anchor: dict = None

    def __post_init__(self):
        for key in ("mass_kg", "stiffness_N_m", "damping_Ns_m", "area_mm2", "offset_mm", "tilt_deg"):
            object.__setattr__(self, key, _number(getattr(self, key)))
        if min(self.mass_kg, self.stiffness_N_m, self.area_mm2) <= 0 or self.damping_Ns_m < 0:
            raise ValueError("Require positive mass, stiffness and area, nonnegative damping")
        _projection(self.tilt_deg)
        object.__setattr__(self, "anchor", _anchor(self.anchor))

    @property
    def preload_N(self):
        return self.mass_kg * G * _projection(self.tilt_deg)

    def _row(self, t, a, u, v):
        f = self.stiffness_N_m * u + self.damping_Ns_m * v
        row = dict(time_s=t, base_acceleration_m_s2=a, extension_m=u, relative_velocity_m_s=v,
                   force_N=f, pressure_MPa=f/self.area_mm2, moment_Nm=f*self.offset_mm/1000,
                   object_acceleration_m_s2=(self.preload_N - f)/self.mass_kg)
        if not all(map(isfinite, row.values())):
            raise ArithmeticError("Nonfinite model output")
        return row

    def _harmonic(self, amplitude_m_s2, frequency_hz, direction_deg):
        amp, hz = map(_number, (amplitude_m_s2, frequency_hz))
        if amp < 0 or hz <= 0:
            raise ValueError("Require nonnegative amplitude and positive frequency")
        a, w = amp * _projection(direction_deg), 2*pi*hz
        k, m = self.stiffness_N_m, self.mass_kg
        real, imag = k - m*w*w, self.damping_Ns_m*w
        if a and imag == 0 and isclose(k, m*w*w, rel_tol=1.e-12):
            raise ValueError("No bounded steady response at undamped resonance")
        # u = u_static + sine_coeff sin(wt) + cosine_coeff cos(wt).
        scale = -m*a/(real*real + imag*imag) if a else 0.
        return a, w, scale*real, -scale*imag

    def harmonic(self, amplitude_m_s2, frequency_hz, times_s, *, direction_deg=0.):
        """Periodic particular solution. No free vibration or start-up transient."""
        a, w, b, d = self._harmonic(amplitude_m_s2, frequency_hz, direction_deg)
        rows = []
        for t in _times(times_s):
            s, c = sin(w*t), cos(w*t)
            u = self.preload_N/self.stiffness_N_m + b*s + d*c
            rows.append(self._row(t, a*s, u, w*(b*c - d*s)))
        return rows

    def force_range_N(self, amplitude_m_s2, frequency_hz, *, direction_deg=0.):
        """Exact signed minimum and maximum for the harmonic solution."""
        _, w, b, d = self._harmonic(amplitude_m_s2, frequency_hz, direction_deg)
        amplitude = hypot(b, d)*hypot(self.stiffness_N_m, self.damping_Ns_m*w)
        return self.preload_N - amplitude, self.preload_N + amplitude


def contact_screen(rows, preload_N, shear_N, mu, skin_stiffness_N_m, area_mm2):
    """One-way compression/friction check, assuming positive force presses into skin.

    preload_N is an extra clamping force. shear_N is a signed constant or series.
    The computed states do not feed back into the supplied object trajectory.
    """
    preload, friction, stiffness, area = map(_number, (preload_N, mu, skin_stiffness_N_m, area_mm2))
    if min(preload, friction) < 0 or min(stiffness, area) <= 0:
        raise ValueError("Require nonnegative preload and friction, positive skin stiffness and area")
    rows = list(rows)
    shear = ([_number(shear_N)]*len(rows) if isinstance(shear_N, Real)
             else list(map(_number, shear_N)))
    if not rows or len(rows) != len(shear):
        raise ValueError("Provide one shear value per input row or one constant")
    result = []
    for row, demand in zip(rows, shear):
        normal = max(0., preload + _number(row["force_N"]))
        capacity = friction * normal
        state = "open" if normal <= 0 else ("slip" if abs(demand) > capacity else "stick possible")
        result.append(dict(row, compression_N=normal, indentation_mm=1000*normal/stiffness,
                           pressure_kPa=1000*normal/area, friction_capacity_N=capacity,
                           shear_N=demand, state=state))
    return result


DEVICE = ("mass_kg", "stiffness_N_m", "damping_Ns_m", "area_mm2", "offset_mm",
          "tilt_deg", "amplitude_m_s2", "frequency_hz", "preload_N", "shear_N",
          "mu", "skin_stiffness_N_m")
POSITIVE = {"mass_kg", "stiffness_N_m", "area_mm2", "frequency_hz", "skin_stiffness_N_m"}
ACTIVITIES = ("K17-001", "K17-005", "K17-006")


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
    if kind != "attachment":
        raise ValueError("Case kind differs from embedded solver")
    p = data.get("parameters")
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
            ids = ANCHORS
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


def run_case(data, out):
    case = build_case(data)
    target = Path(out)
    target.mkdir(exist_ok=False)
    try:
        solve = attachment_case
        result = dict(case=case, **solve(case, target))
        _write(target/"case.json", case)
        _write(target/"results.json", result)
        return result
    except Exception:
        if not any(target.iterdir()):
            target.rmdir()
        raise


def solve(case=CASE, out=None):
    """Return the result dictionary. Set out to a new directory to keep detailed files."""
    if out is not None:
        return run_case(case, Path(out))
    with TemporaryDirectory(prefix="atlas-") as folder:
        return run_case(case, Path(folder) / "results")


# Embedded reference data and attribution


ANCHORS = {"FMA9663":"forearm"}


# Reference anatomy • BodyParts3D 3.0
# 
# BodyParts3D, Copyright© The Database Center for Life Science licensed by CC Attribution-Share Alike 2.1 Japan
# https://creativecommons.org/licenses/by-sa/2.1/jp/
# 
# This adaptation, anatomy.json, is distributed under the same Creative
# Commons Attribution-Share Alike 2.1 Japan license. Please retain the
# credit and license when redistributing the data. The license applies to
# this anatomical reference and does not change the terms of other data
# linked from the atlas.
# 
# Coverage and interpretation
# 
# This reference represents a single male anatomy from BodyParts3D,
# release 3.0 (archive dated 20110915). Its 1,523 names include both
# structures and groupings. It covers that release's full conventional
# part-of hierarchy. It does not exhaust human anatomy, anatomical
# variants, other partition schemes or tissue types.
# 
# Each node retains its source ID and English name. The parents array
# lists the immediate groups that contain that part under the source's
# conventional classification. FMA20394 (human body) is the root.
# The 2,358 relationships form an acyclic graph. Of the 1,523 nodes,
# 536 have multiple parents. Count distinct IDs when combining groups.
# Membership can overlap. Do not sum group volumes on that basis.
# Source identifiers prefixed BP or ending in nsn are retained verbatim.
# 
# The mesh field links to an external STL surface for each of the 934
# terminal structures. Each filename was checked against the repository
# tree at the revision below. The 589 groups have null mesh fields.
# Their constituent surfaces are accessible by following children.
# A surface link does not establish that mechanical measurements exist,
# that a mesh is suitable for simulation or that its coordinates align
# with any local voxel volume. The reference contains no measured forces,
# material properties or patient-specific predictions.
# 
# Adaptation and sources
# 
# English names and the conventional inclusion table were joined by
# ID, converted to JSON and indexed from each part to its containers.
# Links point to Kevin Mattheus Moerman's STL conversion of the archive's
# 95% polygon reduction OBJ files. The linked meshes are hosted externally.
# 
# https://github.com/Kevin-Mattheus-Moerman/BodyParts3D/blob/2c83c698788cff57f6317bddcf712e7acfbea7d8/assets/BodyParts3D_data/parts_list_e.txt
# https://github.com/Kevin-Mattheus-Moerman/BodyParts3D/blob/2c83c698788cff57f6317bddcf712e7acfbea7d8/assets/BodyParts3D_data/conventional_part_of.txt
# https://github.com/Kevin-Mattheus-Moerman/BodyParts3D/tree/2c83c698788cff57f6317bddcf712e7acfbea7d8/assets/BodyParts3D_data/stl
# https://github.com/Kevin-Mattheus-Moerman/BodyParts3D/blob/2c83c698788cff57f6317bddcf712e7acfbea7d8/assets/BodyParts3D_data/README_e.html
# 
# Data archive
# https://doi.org/10.18908/lsdba.nbdc00837-000
# 
# Mitsuhashi N, Fujieda K, Tamura T, Kawamoto S, Takagi T, Okubo K.
# BodyParts3D: 3D structure database for anatomical concepts.
# Nucleic Acids Research. 2009, 37(Database issue), D782–D785.
# https://doi.org/10.1093/nar/gkn613


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=Path, help="Save detailed files in a new folder")
    args = parser.parse_args()
    try:
        print(json.dumps(solve(out=args.out), indent=2, allow_nan=False))
    except (ValueError, OSError, ArithmeticError) as error:
        parser.error(str(error))
