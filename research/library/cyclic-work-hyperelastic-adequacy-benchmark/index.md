---
layout: research-topic
permalink: /research/library/cyclic-work-hyperelastic-adequacy-benchmark/
alternate_url: /fa/research/library/cyclic-work-hyperelastic-adequacy-benchmark/
lang: en
dir: ltr
title: "Cyclic work as a bounded-error test of hyperelastic model adequacy"
description: "Executable matched-stretch cyclic-work and pointwise stress-gap diagnostic with a deterministic measurement-error bound."
kicker: Reproducible mechanics tools
lede: "A closed loading cycle can rule out a single-valued elastic response when the measured branch discrepancy exceeds the stated error bounds."
---

## Why check cyclic work before fitting a hyperelastic model?

[Asadi and Laksari (2026), Noise-Aware Constitutive Compatibility Atlas for Hyperelastic Material Characterization](https://doi.org/10.64898/2026.10.12.758616), a bioRxiv preprint (not peer reviewed), compares admissible constitutive responses within prescribed tolerances and a bounded deformation domain. Section 2.3 distinguishes symmetric response comparison from observational discrepancy. This site is maintained by the first author. The present downloadable diagnostic is a separate educational extension: it tests a necessary condition shared by fixed-state, rate-independent hyperelastic laws, not the atlas algorithm or a reproduction of its results.

For homogeneous incompressible uniaxial loading with traction-free lateral surfaces and a fixed reference configuration, nominal axial stress P is work-conjugate to axial stretch λ. A single-valued hyperelastic law has P = dW/dλ. Hence the work per reference volume over a closed stretch cycle is zero. Measure nominal stress on loading and unloading at the **same** ascending stretch grid, then define gᵢ = P_loading,i − P_unloading,i. The signed loading-minus-unloading trapezoidal work is

W_h = Σᵢ (λᵢ₊₁ − λᵢ)(gᵢ + gᵢ₊₁)/2.

If both branches correspond to one fixed-state hyperelastic response, the true matched gaps vanish. Even on a coarse matched grid the exact discrete null is zero: no quadrature accuracy assumption about a nonzero continuous loop is needed to test this null.

## How large a loop exceeds the measurement-error allowance?

Assume absolute nominal-stress error bounds ε_L and ε_U on every loading and unloading sample, respectively, and exact matched stretch coordinates. A necessary null condition is &#124;gᵢ&#124; ≤ ε_L + ε_U at every point. Since the trapezoidal weights are nonnegative and sum to λ_max − λ_min,

|W_h| ≤ B = (ε_L + ε_U)(λ_max − λ_min).

The same B bounds the difference between measured and true discrete work. Thus &#124;W_h&#124; > B rules out the single-valued nominal-stress null under the stated assumptions. The pointwise gap test may reject even when signed work cancels; it is at least as sensitive under these particular uniform box-error assumptions. Neither passing test proves a hyperelastic strain energy exists, and neither establishes a viscoelastic or damage mechanism by itself.

## Manufactured example

For illustration only, let P_loading = μ(λ − λ⁻²), with μ = 20 kPa, λ_min = 1, λ_max = 1.6 and t = (λ − 1)/0.6. Define a synthetic unloading branch P_unloading = P_loading − 4d t(1−t), with d = 4 kPa. This construction is not a calibrated dissipative constitutive law. The prescribed branches meet at the endpoints; their analytic signed work is (2/3)d(λ_max − λ_min) = 1.6 kPa = 1.6 kJ/m³.

| Quantity | Default numerical result |
| --- | ---: |
| Trapezoidal work, 20 intervals | 1.596 kJ/m³ |
| Trapezoidal work, 40 intervals | 1.599 kJ/m³ |
| Stress error bound, each branch | 0.25 kPa |
| Maximum possible work error | 0.300 kJ/m³ |
| Lower bound on true discrete work | 1.296 kJ/m³ |
| Maximum matched stress gap | 4.000 kPa |
| Combined matched stress error bound | 0.500 kPa |

Both null checks reject. By contrast, two identical stress branches pass both checks. A common constant force-equivalent nominal-stress offset cancels in the matched difference, but different offsets between branches need to be included in the error budget.

## Run the benchmark

Download [cyclic-work.js](cyclic-work.js) and run with Node.js (no external packages):

```sh
node cyclic-work.js
node cyclic-work.js 40 1.6 20 4 0.25
```

Arguments are number of intervals, maximum stretch, shear modulus in kPa, synthetic peak branch gap in kPa, and absolute stress error per branch in kPa. For your own matched arrays, import the exported analyze(stretch, loading, unloading, epsLoading, epsUnloading) function. The script reports the signed discrete work, deterministic bounds and both rejection indicators. A numerical comparison tolerance is used only near floating-point equality. The mathematical core passed 18 executed regression checks before staging; see [README](README.txt), [MIT license](LICENSE.txt) and [citation metadata](CITATION.cff).

## Scope and practical use

Record the full loading history, local stretch, reference area, forces, rate, temperature and fixture behavior. Check drift, slip and reference changes; Cauchy stress integrated directly against stretch is not the reference-volume work used here. If the loading grids differ, interpolation and stretch measurement errors must be bounded separately. In a real experiment a nonzero discrete loop is not automatically a verified continuous dissipation estimate; quadrature, instrument response, reference state, and other work contributions must be addressed. No statistical coverage level follows from a deterministic error bound.

A recent independent experimental study, [Experimental Characterization of High-Strain-Rate Viscoelastic and Damage Behavior in Anisotropic Soft Materials Using Laser-Induced Inertial Cavitation (2026)](https://doi.org/10.1007/s11340-026-01315-0), reports cyclic uniaxial responses of hydrogels and chicken tissue with deformation-dependent hysteresis. Those experimental findings motivate checking whether an elastic assumption is appropriate; this synthetic diagnostic neither reproduces those experiments nor estimates their material properties.

Related resources: [bounded-error parameter feasibility](/research/library/bounded-error-parameter-feasibility/), [preconditioning and parameter identifiability](/research/library/mullins-preconditioning-identifiability/), and [hold-time calibration](/research/library/hold-time-hyperelastic-calibration/).
