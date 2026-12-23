---
layout: research-topic
permalink: /research/library/centered-stress-divergence-checkerboard-benchmark/
alternate_url: /fa/research/library/centered-stress-divergence-checkerboard-benchmark/
lang: en
dir: ltr
title: "Centered stress-divergence stencil: a checkerboard verification benchmark"
description: "Executable finite-difference diagnostic for grid-scale alternating stress patterns in equilibrium-based inverse elasticity."
kicker: Reproducible mechanics tools
lede: "A small interior equilibrium residual can reflect the differentiation stencil rather than a physically equilibrated stress field."
---

## Can an interior centered derivative miss grid-scale stress variation?

In reference coordinates, the body-force-free equilibrium equation is Div P = 0, where P is first Piola–Kirchhoff stress. [Asadi and Laksari (2026), Stress-Constrained Physics-Informed UNet for Voxel-Wise Multiparameter Hyperelastic Inversion in Volumetric Medical Imaging](https://doi.org/10.1007/s10439-026-04321-4), published in *Annals of Biomedical Engineering*, evaluates equilibrium using interior central finite differences and also uses loaded-face reaction constraints (Methods, equations 2–8). The article studies synthetic volumetric hyperelastic benchmarks. This independent educational stencil test does not reproduce or diagnose errors in that network.

Consider a one-dimensional periodic grid of even N samples, spacing h = L/N, and an alternating scalar stress perturbation p_i = A(-1)^i. This may be regarded as manufactured samples of P11 varying along X1, with all other components held fixed. The centered derivative (p_(i+1) − p_(i−1))/(2h) is exactly zero because the two neighboring samples are equal. The forward difference (p_(i+1) − p_i)/h instead has magnitude 2A/h. This is a discrete null mode, not evidence that a stress field satisfying the constitutive law or measured boundary data exists.

For L = 0.2 m, N = 32 and A = 1 kPa:

| Diagnostic | RMS magnitude (kPa/m) |
| --- | ---: |
| Periodic centered difference | 0 |
| Periodic forward difference | 320 |
| Nonperiodic centered interior | 0 |

First-order one-sided endpoint differences in the nonperiodic example have magnitude 320 kPa/m. Thus an interior null mode need not be invisible at boundaries. A forward difference is a diagnostic of adjacent-sample variation, not a universally more accurate divergence approximation. At the Nyquist frequency the sampled field cannot resolve the intervening continuous variation.

## Verify the smooth-field limit too

For p(x) = A sin(2πx/L), compare each periodic derivative against the exact derivative at the sample locations.

| N | Centered RMS error (kPa/m) | Forward RMS error (kPa/m) |
| ---: | ---: | ---: |
| 32 | 0.142464 | 2.178560 |
| 64 | 0.035668 | 1.090156 |

The centered stencil converges at second order for this smooth example; the forward stencil at first order. The useful distinction is between accuracy on smooth fields and sensitivity to unresolved grid-scale variation.

## Run the benchmark

Download [stress-stencil.js](stress-stencil.js) and run with Node.js, no dependencies:

```sh
node stress-stencil.js
node stress-stencil.js 64 0.2 1
```

Optional arguments: even number of periodic samples, length in meters and stress amplitude in kPa. The mathematical core passed 17 executed checks, including the analytic Fourier symbol, convergence, endpoint treatment and invalid-input rejection. See [README](README.txt), [license](LICENSE.txt) and [citation metadata](CITATION.cff).

## Implications and limits

For grid-based inverse mechanics, compare manufactured smooth and alternating fields before relying on a discrete residual. Assess boundary conditions, independent reaction measurements, stress smoothing, resolution, constitutive restrictions and alternate residual operators separately. The illustrative stress samples are not derived from a compatible deformation or a fitted material field; they cannot establish an instability in any particular inverse network. Real three-dimensional masks, nonuniform voxels, discontinuities, and noisy images require dedicated tests.

A related independent 2026 [probabilistic inverse elasticity preprint](https://arxiv.org/abs/2607.14563) by Srikitrungruang and Lee studies noisy, low-resolution displacement measurements in linear elasticity. Its probabilistic framework is distinct from this deterministic stencil check and from the nonlinear PI-UNet study.

Related reading: [weak versus strong equilibrium losses](/research/library/weak-form-versus-strong-form-inverse-elasticity/) and [finite-strain traction benchmark](/research/library/finite-strain-traction-benchmark/).
