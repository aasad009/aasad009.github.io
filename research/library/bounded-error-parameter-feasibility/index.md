---
layout: research-topic
permalink: /research/library/bounded-error-parameter-feasibility/
alternate_url: /fa/research/library/bounded-error-parameter-feasibility/
lang: en
dir: ltr
title: "Bounded-error parameter feasibility for Mooney–Rivlin and Neo-Hookean models"
description: "A runnable continuous-parameter feasibility benchmark using linear inequalities to test homogeneous shear and uniaxial measurements, rather than a single best fit."
kicker: Reproducible mechanics tools
lede: "Find every admissible coefficient pair consistent with declared stress intervals, and distinguish an empty feasible region from a failed optimizer."
---

## From stress bounds to a feasible region

A best-fit coefficient pair does not tell us whether all observations can be reproduced within their stated error bounds. For two-parameter incompressible Mooney–Rivlin elasticity, prescribed homogeneous deformation makes the measured stress linear in the two energy coefficients. This yields a small, directly inspectable feasibility problem.

The [Noise-Aware Constitutive Compatibility Atlas by Asadi and Laksari (bioRxiv preprint, October 14, 2026)](https://doi.org/10.64898/2026.10.12.758616) (DOI: 10.64898/2026.10.12.758616) asks which constitutive families remain consistent with measured responses under specified tolerances and parameter supports. Its Methods §2.3–2.4 uses pressure-free response components, local normalization and a precomputed response atlas. This independent synthetic example instead uses fixed absolute stress bounds and explicit two-dimensional linear inequalities; it neither implements the paper's atlas nor reproduces its reported results.

## Observation model

Let W = C₁₀(I₁ − 3) + C₀₁(I₂ − 3), with coefficients in kPa. Restrict both coefficients to the illustrative box [0, 10] kPa; the Neo-Hookean subset has C₀₁ = 0. The box is an example, not the parameter support used in the atlas.

For homogeneous simple shear of amount γ the measured Cauchy shear stress is τ = 2γ(C₁₀ + C₀₁). For incompressible uniaxial extension with stretch λ and traction-free lateral faces the axial nominal stress is P = 2(λ − λ⁻²)(C₁₀ + C₀₁/λ). These are different specified stress observables; the stress convention must match each instrument's reported quantity.

Write either prediction as aC₁₀ + bC₀₁. For an observation y with known absolute bound ε, require y − ε ≤ aC₁₀ + bC₀₁ ≤ y + ε. Each observation adds two half-plane inequalities. Intersect them with the coefficient box. A nonempty region gives feasible coefficient witnesses; an empty region excludes the family under these assumptions.

## A manufactured example

| Test | Deformation | Observation (kPa) | Absolute bound (kPa) |
| --- | --- | ---: | ---: |
| Shear stress | γ = 0.5 | 6 | 0.2 |
| Nominal axial stress | λ = 2 | 14 | 0.2 |

Shear alone permits C₁₀ + C₀₁ between 5.8 and 6.2 kPa. Both families remain feasible. The tension observation also requires 3.5 C₁₀ + 1.75 C₀₁ between 13.8 and 14.2 kPa. The two strips intersect within the Mooney–Rivlin box, but not on the Neo-Hookean axis: its tension prediction from shear alone is at least 20.3 kPa, larger than 14.2 kPa.

The runnable benchmark returns the four vertices of the combined Mooney–Rivlin polygon and its coordinate bounds:

| Coefficient | Minimum (kPa) | Maximum (kPa) |
| --- | ---: | ---: |
| C₁₀ | 1.685714 | 2.314286 |
| C₀₁ | 3.485714 | 4.514286 |

The intervals are projections of a coupled polygon, not independently selectable ranges or confidence intervals. The generating synthetic pair (2, 4) is feasible. Excluding Neo-Hookean here says nothing about untested families.

## When separate tests fit but no single parameter pair fits both

A family can fit each loading test separately without a common material parameter pair fitting the combined data. For the same material state, the intersection of the test-specific feasible regions must be nonempty.

Keep the coefficient box and deformations above, but replace the nominal tension observation with 24 kPa. The shear observation is still 6 kPa; both have an absolute tolerance of 0.2 kPa. Shear alone is satisfied exactly by (C₁₀, C₀₁) = (6, 0) kPa; tension alone by (48/7, 0) kPa. Yet neither the Mooney–Rivlin family on this box nor its Neo-Hookean subset can satisfy both.

From shear, C₁₀ + C₀₁ ≤ 6.2 kPa. Since C₀₁ is nonnegative, the tension prediction P = 3.5 C₁₀ + 1.75 C₀₁ cannot exceed 3.5 × 6.2 = 21.7 kPa. The tension interval starts at 23.8 kPa, leaving a gap of 2.1 kPa. This is an analytical infeasibility certificate, not a failed optimization run.

How large would a common absolute tolerance ε need to be for these particular observations to become jointly feasible? Necessarily 24 − ε ≤ 3.5(6 + ε), hence ε ≥ 2/3 kPa. The coefficient pair (20/3, 0) kPa attains that bound: its shear and tension predictions are 20/3 and 70/3 kPa, respectively. Both absolute residuals equal 2/3 kPa. Thus the exact minimum common tolerance is 2/3 kPa for this synthetic example, attained even in the nested Neo-Hookean subset. The script checks feasibility separately, jointly and at the threshold.

This threshold diagnoses the discrepancy relative to the assumed box and observation model. It does not justify increasing a tolerance until a preferred family passes. The noise bound should come from independent measurement knowledge. If different specimens, history-dependent behavior, uncertain stretches or signed coefficients are allowed, the conclusion may change. This example uses a deterministic absolute-error rule, not the response-dependent scores of the original Atlas preprint.

For a complementary linear-in-parameters calibration approach, see [Wiesheier, Moreno Mateos and Steinmann (2026), Data-adaptive spline surfaces for non-separable hyperelastic energy functions](https://doi.org/10.1016/j.cma.2026.119245), which formulates homogeneous-test stress calibration as constrained least squares. Least-squares optimization and the bounded-error feasibility question here are distinct.

## Run and check

Download [feasibility.js](feasibility.js) and run `node feasibility.js`. No third-party packages are needed. The script enumerates intersections of pairs of constraint lines, keeps those satisfying every inequality and reports coordinate bounds. A bounded nonempty polygon (including a segment or point) has an extreme point, so this is a direct feasibility method in exact arithmetic. Floating-point tolerances and nearly parallel lines limit this particular implementation: do not use it as a rigorous certificate near degeneracy.

The mathematical core passed 25 checks, including independently derived coefficient bounds, vertex residuals, zero-width feasible sets, nested-family exclusion inconsistent observations and the exact joint-feasibility threshold. [README](README.txt) · [License](LICENSE.txt) · [Citation metadata](CITATION.cff).

## When not to use this shortcut

This construction assumes known homogeneous deformations, known stress conventions, an incompressible isotropic model linear in its coefficients, fixed deterministic stress bounds, and an explicitly bounded parameter domain. Unknown deformation, nonlinear parameter dependence, contact, spatial heterogeneity, correlated errors or finite-element observation maps may require different solvers or uncertainty sets. It supplies no probability of a family being correct, no constitutive stability proof and no validation for tissues or clinical applications. For a separate experimental model discovery approach using force and displacement data, see [Abbasi et al., 2026, Discovery of Hyperelastic Constitutive Laws from Experimental Data with EUCLID](https://doi.org/10.1007/s11340-026-01290-6).

Related: [Atlas preprint page](/publications/constitutive-compatibility-atlas/), [nested constitutive models](/research/library/nested-hyperelastic-models/) and [empty compatibility sets](/research/library/empty-compatibility-set-shear-tests/). This is an author-associated educational software example, not a separately peer-reviewed publication.
