"""Regenerate contact.json from knee.json, knee.gz and atlas.json using NumPy.

Static, independent normal contacts. Read contact.txt before interpreting results.
"""
from pathlib import Path
from itertools import product
import gzip
import hashlib
import json
import math
import numpy as np

HERE = Path(__file__).resolve().parent
N = 1024
MASS = 70.0
G = 9.80665
CASES = ("K17-001", "K17-005", "K17-006")
# Purely illustrative design bounds. k is foundation stiffness in MPa/mm.
PARAMS = {
    "medial_fraction": (.35, .65), "radius_scale": (.6, 1.4),
    "medial_dx_mm": (-2.5, 2.5), "medial_dy_mm": (-4., 4.),
    "lateral_dx_mm": (-2.5, 2.5), "lateral_dy_mm": (-4., 4.),
    "medial_k": (3., 7.), "lateral_k": (3., 7.)
}
LIMITS = np.array(list(PARAMS.values()))
BASE = LIMITS.mean(axis=1)
RX, RY = 35., 65.
GROUPS = {"split": (0,), "footprint": (1,), "center": (2, 3, 4, 5), "compliance": (6, 7)}


def read_grid():
    info = json.loads((HERE / "knee.json").read_text())
    raw = (HERE / "knee.gz").read_bytes()
    if hashlib.sha256(raw).hexdigest() != info['compressedSHA256']:
        raise ValueError("Unexpected knee volume revision")
    assert info['axis'] == ['left', 'anterior', 'superior']
    nx, ny, nz = info['dims']
    h, hy, _ = info['spacing']
    assert h == hy
    volume = np.frombuffer(gzip.decompress(raw), dtype=np.uint8).reshape(2, nz, ny, nx)[1]
    masks = [(volume == i).any(axis=0) for i in (7, 8)]
    assert not (masks[0] & masks[1]).any()
    return np.uint8(7 * masks[0] + 8 * masks[1]), h, info


def design():
    """Deterministic 8-D Halton points with equal weight; no random seed."""
    def radical_inverse(n, b):
        x, w = 0., 1.
        while n:
            n, digit = divmod(n, b)
            w /= b
            x += digit * w
        return x
    for i in range(1, N + 1):
        u = np.array([radical_inverse(i, b) for b in (2, 3, 5, 7, 11, 13, 17, 19)])
        yield LIMITS[:, 0] + u * (LIMITS[:, 1] - LIMITS[:, 0])


def coordinates(labels, h, refine=1):
    """Subdivide the same mask cells, preserving footprint and centroids."""
    off = ((np.arange(refine) + .5) / refine - .5) * h
    ox, oy = np.meshgrid(off, off)
    panels = []
    for i in (7, 8):
        y, x = np.where(labels == i)
        xx = (x[:, None] - x.mean()) * h + ox.ravel()
        yy = (y[:, None] - y.mean()) * h + oy.ravel()
        panels.append((xx.ravel(), yy.ravel()))
    return panels, (h / refine) ** 2


def solve(grid, force, theta=BASE):
    """Find a separate indentation per compartment for its prescribed force."""
    panels, da = grid
    fraction, scale, mx, my, lx, ly, km, kl = theta
    assert 0 < fraction < 1 and min(force, scale, km, kl) > 0
    fields, residuals = [], []
    for (x, y), (dx, dy, k, share) in zip(panels, [(mx, my, km, fraction), (lx, ly, kl, 1 - fraction)]):
        gap = ((x - dx)**2 / RX + (y - dy)**2 / RY) / (2 * scale)
        target = force * share
        # Negative pressures are inadmissible. Removing their springs
        # decreases indentation monotonically until the active set is fixed.
        active = gap
        while True:
            delta = (target / (da * k) + active.sum()) / active.size
            if delta > active.max():
                break
            active = active[active < delta]
        p = k * np.maximum(delta - gap, 0.)
        residuals.append(abs(p.sum() * da - target))
        fields.append(p)
    p = np.concatenate(fields)
    residuals.append(abs(p.sum() * da - force))
    if not max(residuals) < 1.e-8:
        raise ArithmeticError("Load balance failure")
    return p, max(residuals)


def sensitivity(grid, force):
    """Vary one group at a time, testing low/mid/high in each dimension."""
    out = {}
    for name, indices in GROUPS.items():
        peaks = []
        for values in product(*(np.linspace(*LIMITS[j], 3) for j in indices)):
            params = BASE.copy()
            params[list(indices)] = values
            peaks.append(solve(grid, force, params)[0].max())
        out[name] = [round(float(f(peaks)), 3) for f in (min, max)]
    return out


def simulate(labels, h, obs):
    assert obs['unit'] == 'BW' and obs['quantity'] == 'Peak contact force'
    force = MASS * G * obs["value"]
    grid = coordinates(labels, h)
    idx = np.concatenate([np.flatnonzero(labels == code) for code in (7, 8)])
    def raster(p):
        image = [0] * labels.size
        for i, v in zip(idx, p.round(3)):
            if v:
                image[i] = float(v)
        return image
    baseline, err = solve(grid, force)
    fields = np.empty((N, len(idx)))
    for i, params in enumerate(design()):
        fields[i], residual = solve(grid, force, params)
        err = max(err, residual)
    peaks = fields.max(axis=1)
    lo, hi = np.percentile(fields, [5, 95], axis=0)
    p05, p95 = np.percentile(peaks, [5, 95])
    assert (0 <= lo).all() and (lo <= hi).all()
    fine = [solve(coordinates(labels, h, n), force)[0].max() for n in (2, 4)]
    peak = baseline.max()
    # Infinite-support continuum check for untruncated, centered contact.
    analytic = math.sqrt(.5 * force * BASE[6] / (math.pi * math.sqrt(RX * RY)))
    result = dict(id=obs['id'], activity=obs['condition'], bw=obs['value'], force_N=round(force, 6),
                  peak_MPa=round(float(peak), 3), peak_p05_MPa=round(float(p05), 3),
                  peak_p95_MPa=round(float(p95), 3), area_mm2=round(np.count_nonzero(baseline) * h*h, 2),
                  balance_error_N=float(err),
                  rounded_balance_error_N=round(float(abs(baseline.round(3).sum()*h*h-force)), 7),
                  refined_peaks_MPa=[round(float(x), 6) for x in fine],
                  refinement_pct=round(float(100*abs(fine[-1]-peak)/fine[-1]), 5),
                  unbounded_analytic_peak_MPa=round(analytic, 6),
                  sensitivity_MPa=sensitivity(grid, force))
    print(result)
    result.update(base=raster(baseline), low=raster(lo), high=raster(hi))
    return result


def main():
    labels, h, info = read_grid()
    atlas = json.loads((HERE / 'atlas.json').read_text())
    records = {o['id']: o for o in atlas['observations']}
    data = dict(dims=list(labels.shape[::-1]), spacing_mm=h, labels=labels.ravel().tolist(),
                axis=info['axis'][:2], mass_kg=MASS, gravity_m_s2=G, ensemble_n=N,
                baseline=dict(zip(PARAMS, BASE.tolist())), bounds=PARAMS,
                radii_mm=[RX, RY], doi=atlas["sources"]["K17"]["doi"],
                attribution=info['attribution'], license=info['license'], licenseURL=info['licenseURL'],
                note="Illustrative static normal pressure in MPa. Pointwise scenario percentiles are not equilibrium fields or confidence limits. See contact.txt.",
                cases=[simulate(labels, h, records[key]) for key in CASES])
    (HERE / 'contact.json').write_text(json.dumps(data, separators=(',', ':'), allow_nan=False) + '\n')


if __name__ == '__main__':
    main()
