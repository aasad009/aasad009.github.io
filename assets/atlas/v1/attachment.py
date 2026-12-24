"""One-axis attached object on a moving base. Standard library only.

All outputs are model scenarios. An anchor identifies a location only.
See attachment.txt for units, equations and limitations. Run this file to test.
"""
from dataclasses import dataclass
from math import ceil, cos, hypot, isclose, isfinite, pi, radians, sin, sqrt
from numbers import Real
import re

__all__ = ["Attachment", "contact_screen"]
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

    def tabulated(self, times_s, acceleration_m_s2, *, direction_deg=0.,
                  initial_extension_m=None, initial_velocity_m_s=0., max_step_s=None):
        """RK4 with piecewise-linear input. Defaults to gravitational equilibrium."""
        ts = _times(times_s)
        proj = _projection(direction_deg)
        acc = [_number(x)*proj for x in acceleration_m_s2]
        if len(ts) != len(acc) or len(ts) < 2:
            raise ValueError("Need at least two time/acceleration pairs")
        m, k, c = self.mass_kg, self.stiffness_N_m, self.damping_Ns_m
        weight = self.preload_N
        u = weight/k if initial_extension_m is None else _number(initial_extension_m)
        v = _number(initial_velocity_m_s)
        # Bound the integration step against both oscillation and fast damping.
        cap = .05/max(sqrt(k/m), c/m)
        if max_step_s is not None:
            cap = min(cap, _number(max_step_s))
        if cap <= 0:
            raise ValueError("Step size must be positive")

        def rhs(u, v, a):
            return v, (weight - k*u - c*v)/m - a

        rows = [self._row(ts[0], acc[0], u, v)]
        for i in range(1, len(ts)):
            dt, a0, a1 = ts[i] - ts[i-1], acc[i-1], acc[i]
            n = max(1, ceil(dt/cap))
            h, da = dt/n, (a1-a0)/n
            for j in range(n):
                a = a0 + j*da
                b1, d1 = rhs(u, v, a)
                b2, d2 = rhs(u+h*b1/2, v+h*d1/2, a+da/2)
                b3, d3 = rhs(u+h*b2/2, v+h*d2/2, a+da/2)
                b4, d4 = rhs(u+h*b3, v+h*d3, a+da)
                u += h*(b1 + 2*b2 + 2*b3 + b4)/6
                v += h*(d1 + 2*d2 + 2*d3 + d4)/6
            rows.append(self._row(ts[i], a1, u, v))
        return rows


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


def _test():
    device = Attachment(2, 800, 12, 2500, 30, anchor={"grid":"knee", "ijk":[52,80,76]})
    for call in [lambda: Attachment(0, 1, 1, 1), lambda: Attachment(1, 0, 1, 1),
                 lambda: Attachment(1, 1, -1, 1), lambda: Attachment(1, 1, 1, 0),
                 lambda: Attachment(1, 1, 1, 1, anchor={"grid":"brain","ijk":[91,0,0]}),
                 lambda: device.tabulated([0,0], [1,1]),
                 lambda: device.harmonic(float("nan"), 1, [0]),
                 lambda: Attachment(1, 4*pi*pi, 0, 1).harmonic(1, 1, [0])]:
        try:
            call()
        except ValueError:
            continue
        raise AssertionError("Bad input accepted")
    for row in device.tabulated([0,.3,1.], [0,0,0]) + device.harmonic(2,1,[0,.5],direction_deg=90):
        assert isclose(row['force_N'], 2*G) and isclose(row['extension_m'], 2*G/800)
        assert isclose(row['pressure_MPa'], 2*G/2500) and isclose(row['moment_Nm'], .03*2*G)
    ts = [i*.001 for i in range(2001)]
    exact = device.harmonic(3., 2., ts)
    rows = device.tabulated(ts, [3*sin(4*pi*t) for t in ts],
        initial_extension_m=exact[0]['extension_m'], initial_velocity_m_s=exact[0]['relative_velocity_m_s'])
    error = max(abs(a['force_N']-b['force_N']) for a, b in zip(exact, rows))
    assert error < .0002, error
    source = [{"force_N": f} for f in (-2,8,8)]
    screened = contact_screen(source, 2, [0,-6,5], .5, 5000, 2000)
    assert [r["state"] for r in screened] == ["open", "slip", "stick possible"]
    assert screened[1]["pressure_kPa"] == 5 and screened[1]["indentation_mm"] == 2
    assert "state" not in source[1]
    print("Contact states, units and source preservation passed")
    print("8 invalid-input checks, static and perpendicular checks passed")
    print("Harmonic force range (N)", device.force_range_N(3., 2.))
    print("Maximum tabulated vs analytic force error (N)", error)


if __name__ == "__main__":
    _test()
