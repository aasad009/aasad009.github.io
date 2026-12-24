---
layout: research-topic
permalink: /research/library/active-parameter-bounds-hyperelastic-calibration/
alternate_url: /fa/research/library/active-parameter-bounds-hyperelastic-calibration/
lang: en
dir: ltr
title: "Active parameter bounds and confidence intervals in hyperelastic calibration"
description: "Why a nonnegative fitted coefficient can pile up at zero despite full-rank data; an exact Gaussian Mooney–Rivlin example and boundary-aware likelihood-ratio test."
kicker: Mechanics reference library
lede: "A coefficient at its imposed lower bound is not a precisely measured zero. Even a full-rank sensitivity matrix does not restore ordinary interior likelihood theory at a boundary."
---

This educational note on Amirreza Asadi's research website concerns inference after a constrained constitutive fit. It is not a new experimental study.

## Separate experimental information from a parameter constraint

Asadi and Laksari's published [Optimal experimental design for repeatable hyperelastic material characterization](https://doi.org/10.1016/j.jmbbm.2025.107104) (2025; DOI: 10.1016/j.jmbbm.2025.107104) relates stress sensitivities to the information available from prescribed deformation measurements. Section 2.2 and Table 2 give stress relations and the information matrix for selected hyperelastic models. Their work motivates choosing informative experiments. The boundary-specific statistical example below is complementary theory, not a method or result tested in that article.

A full-column-rank stress sensitivity matrix is valuable, but it does not mean a Gaussian approximation to the distribution of the constrained estimate is valid. If an optimizer imposes a nonnegative coefficient and the true value is on the boundary, repeated experiments can return exactly zero with nonzero probability. The resulting sampling distribution is not an ordinary normal distribution.

## An exact two-observation example

Take the incompressible isotropic Mooney–Rivlin energy W = A(I₁ − 3) + B(I₂ − 3), with coefficients in kPa. For homogeneous simple shear of amount γ, the Cauchy shear stress is τ = 2γ(A + B). For uniaxial extension with exact stretch λ and free lateral surfaces, nominal axial stress is P = 2(λ − λ⁻²)(A + B/λ).

Choose a nonzero shear and λ = 2. Divide the observed shear stress by 2γ and the observed nominal tensile stress by 2(λ − λ⁻²). Denote the resulting measurements by u and v, respectively. For this illustrative experiment assume independent Gaussian errors with known SD 0.1 kPa **after** normalization:

u = A + B + e₁; v = A + B/2 + e₂.

These assumptions are deliberately chosen; they do not describe measured tissue or assume equal raw instrument uncertainties. The two sensitivity rows (1, 1) and (1, 1/2) are linearly independent. The unconstrained estimates are z = 2(u − v) for B and 2v − u for A. The sampling SD of z is s = 2√2 × 0.1 = 0.282843 kPa.

Now impose B ≥ 0, while treating A as an unrestricted nuisance coefficient in this exact statistical illustration. This is a restricted fitting convention, not a universal requirement that every physically admissible Mooney–Rivlin model have nonnegative coefficients. A complete physical assessment must additionally check the energy, stiffness and stability over the intended deformation domain.

Minimizing the sum of squared standardized errors first over A gives A(B) = (u + v − 1.5B)/2. The resulting profiled objective is Q(B) = (B − z)²/s². Consequently the constrained fit is B̂ = max(0, z).

At true B = 0, z is normal with mean zero and SD s. Exactly half of repeated fits return B̂ = 0, while the positive estimates retain the positive half of that normal distribution. The mean constrained estimate is s/√(2π), about 0.11284 kPa, despite the true value being zero. These are exact consequences of the stated model, not experimental performance statistics.

## Testing a zero coefficient

For the null hypothesis B = 0 against B > 0, use the difference between the minimized null and alternative objectives. In this example T = Q(0) − Q(B̂) = [max(0, z/s)]². Under the null the distribution has half its probability at zero and half in a chi-squared distribution with one degree of freedom. The 5% rejection threshold is therefore 1.64485² ≈ 2.70554, rather than the ordinary two-sided one-degree-of-freedom threshold 3.84146. The latter would reject only 2.5% of the time here.

| Illustrative normalized data (kPa) | Unconstrained B (kPa) | Constrained B (kPa) | Null test statistic |
| --- | ---: | ---: | ---: |
| u = 4.90, v = 5.05 | −0.300 | 0 | 0 |
| u = 5.25, v = 5.00 | 0.500 | 0.500 | 3.125 |

The first observation pair produces a boundary fit, not proof that the extra constitutive term is absent. The second would reject the zero-coefficient null at 5% under this specific one-sided model, whereas the ordinary interior cutoff would not. A test of zero is not itself a complete confidence interval.

Reproduce the calculations with standard-library Python:

```python
from math import sqrt, pi
from statistics import NormalDist

sigma = 0.1
s = 2 * sqrt(2) * sigma
critical = NormalDist().inv_cdf(0.95)**2

for u, v in [(4.9, 5.05), (5.25, 5.0)]:
    z = 2 * (u - v)
    b = max(0., z)
    a = (u + v - 1.5*b)/2
    def q(a, b):
        return ((u-a-b)/sigma)**2 + ((v-a-b/2)/sigma)**2
    t = q((u+v)/2, 0) - q(a, b)
    assert abs(t - (max(0., z/s))**2) < 1e-10
    print(z, b, t)
print(s, s/sqrt(2*pi), critical)
```

## What to report in an inverse FEM or constitutive calibration

- State every imposed coefficient bound, its physical or numerical rationale, and which bounds are active. Separate physical constraints from arbitrary optimizer search limits.
- Examine data-only sensitivity and likelihood profiles, not just the constrained covariance or the optimizer's reported standard errors. Refit nuisance variables consistently.
- For a boundary hypothesis, calibrate the test statistic under that hypothesis using the actual observation model and constraints. Where justified, use a boundary-aware theory or a simulation-based calibration. Inverting appropriately calibrated tests can construct confidence sets; do not use the 2.70554 cutoff indiscriminately for every candidate value.
- Report unresolved alternatives, active-set changes and uncertainty in noise or boundary conditions. Multiple constrained coefficients, nonlinear forward models, unidentified exponents, regularization, model discrepancy and unknown noise scales can invalidate the exact scalar mixture above. A zero fitted coefficient does not prove the simpler family is adequate outside calibration.

For related work, Wang, Ye and Chen (2024), [Likelihood-based inference under nonconvex boundary constraints](https://doi.org/10.1093/biomet/asad062), analyze nonstandard likelihood inference under parameter constraints. Stanley, Batlle, Patil, Owhadi and Kuusela (2026), [Confidence Intervals for Functionals in Constrained Inverse Problems via Data-Adaptive Sampling-Based Calibration](https://doi.org/10.1137/25M1789056), develop calibrated intervals for constrained inverse problems. These are independent statistical studies, not hyperelastic experimental validation of the example.

See also [profile likelihood](/research/library/hyperelastic-profile-likelihood/), [Fisher information and optimal loading](/research/library/fisher-information-hyperelasticity/), [bounded-error parameter feasibility](/research/library/bounded-error-parameter-feasibility/), and the [original OED publication](/publications/optimal-experimental-design/). Deterministic feasibility under fixed error bounds differs from frequentist coverage under a probability model.

This author-associated educational guide is not a peer-reviewed publication and does not establish clinical validity or universal coverage for nonlinear hyperelastic inversion.
