"""Image-moment baseline for the calibrated, two-mode bending benchmark.

Pixels use an upper-left origin. This estimator assumes the known beam span,
thickness, background polarity and deflection basis. It fits only the two
bending amplitudes, using neither strain labels nor learned parameters.
"""
import numpy as np

_LEFT, _LENGTH, _THICKNESS = 6.4, 51.2, 4.0
# Skip the partial coverage columns at the two ends.
_COLUMNS = slice(7, 57)
_X = np.arange(_COLUMNS.start, _COLUMNS.stop, dtype=float) + 0.5
_T = (_X - _LEFT) / _LENGTH
# Average the polynomial basis over each pixel's unit-width aperture.
_VAR = 1.0 / (12.0 * _LENGTH**2)
_T2 = _T**2 + _VAR
_T3 = _T**3 + 3 * _T * _VAR
_DESIGN = np.column_stack(((3 * _T2 - _T3) / 2, _T2))
_PROBES = (np.arange(16, dtype=float) + 0.5) / 16


def _center(frame):
    """Column-wise brightness centroid, retaining fractional edge coverage."""
    y = np.arange(24, dtype=float)[None, :, None] + 0.5
    bright = frame > (210 + 14) / 2
    count = bright.sum(axis=1)
    if np.any(count == 0):
        raise ValueError("Missing beam in at least one interior column")
    rough = (bright * y).sum(axis=1) / count
    # A six-pixel aperture covers the bright core and both antialiased edges.
    # Keep signed background-subtracted intensities to avoid rectifying noise.
    aperture = np.abs(y - rough[:, None, :]) <= 3.0
    background = (frame * ~aperture).sum(axis=1) / (~aperture).sum(axis=1)
    weights = (frame - background[:, None, :]) * aperture
    mass = weights.sum(axis=1)
    if np.any(mass <= 0):
        raise ValueError("Expected a bright beam against a dark background")
    return (weights * y).sum(axis=1) / mass


def baseline(pixels):
    """Return dimensionless signed top-fiber axial strains, shape (N,16).

    Input shape is (N,2,24,64), with reference then loaded grayscale images
    on a 0–255 intensity scale. Positive image y and deflection point down.
    """
    data = np.asarray(pixels)
    if data.ndim != 4 or data.shape[1:] != (2, 24, 64):
        raise ValueError("Expected paired grayscale frames of shape (N,2,24,64)")
    result = np.empty((len(data), 16), dtype=float)
    for start in range(0, len(data), 512):
        p = data[start:start+512, :, :, _COLUMNS].astype(float, copy=False)
        if not np.isfinite(p).all():
            raise ValueError("Pixel data must be finite")
        dy = _center(p[:, 1]) - _center(p[:, 0])
        D, M = np.linalg.lstsq(_DESIGN, dy.T, rcond=None)[0]
        curvature = 3 * D[:, None] * (1 - _PROBES) + 2 * M[:, None]
        result[start:start+len(p)] = (_THICKNESS / 2) * curvature / _LENGTH**2
    return result


if __name__ == "__main__":
    # Render known amplitudes with subpixel horizontal quadrature and exact
    # vertical pixel coverage. No strain labels are used in the fitting step.
    d = np.array([0., 5., -4., 1., -2.5])
    m = np.array([0., -1., -1.5, 4., 3.5])
    x = np.arange(64)[:, None] + (np.arange(64) + 0.5) / 64
    t = (x - _LEFT) / _LENGTH
    y = np.arange(24)[None, :, None, None]

    def render(D, M):
        center = 12 + D[:, None, None] * t**2 * (3 - t) / 2 + M[:, None, None] * t**2
        top = center[:, None] - 2
        bottom = center[:, None] + 2
        cover = np.maximum(0, np.minimum(y + 1, bottom) - np.maximum(y, top))
        return 14 + 196 * (cover * ((t >= 0) & (t <= 1))).mean(axis=-1)

    frames = np.stack([render(d*0, m*0), render(d, m)], axis=1)
    truth = 2 * (3 * d[:, None] * (1 - _PROBES) + 2 * m[:, None]) / _LENGTH**2
    np.testing.assert_allclose(baseline(frames), truth, rtol=0, atol=1e-8)
    noisy = np.clip(np.rint(frames + np.random.default_rng(17).normal(0, 1, frames.shape)), 0, 255)
    error = np.abs(baseline(noisy.astype(np.uint8)) - truth)
    assert error.mean() < 4e-5
    print(f"Five synthetic pairs. Noise SD 1 gray level. Strain MAE {error.mean():.3g}.")
