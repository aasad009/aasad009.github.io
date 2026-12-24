---
layout: research-topic
permalink: /research/library/empty-compatibility-set-shear-tests/
alternate_url: /fa/research/library/empty-compatibility-set-shear-tests/
lang: en
dir: ltr
title: "When no hyperelastic model fits: a bounded-error shear-test example"
description: "Use intersecting shear-modulus intervals to distinguish a genuinely incompatible constitutive library from a failed fit, and diagnose an empty compatibility set."
kicker: Mechanics reference library
lede: "Even the best-fitting model can be inadequate when every admissible parameter choice violates at least one measurement bound."
---

This author-associated educational guide uses a hypothetical homogeneous shear experiment. It illustrates a general feasibility argument; the numbers and absolute stress bounds are not results or the discrepancy definition of the cited Atlas preprint.

## A simple certificate of incompatibility

Consider an incompressible isotropic material under homogeneous simple shear with amount γ. For a Neo-Hookean law, W = μ(I₁ − 3)/2, the Cauchy shear stress is τ₁₂ = μγ. For a Mooney–Rivlin energy W = C₁₀(I₁ − 3) + C₀₁(I₂ − 3), the same observable is τ₁₂ = 2(C₁₀ + C₀₁)γ. Thus these two families have identical shear-stress predictions if their admissible initial shear moduli coincide. This statement concerns the shear component, not the normal stress differences or the complete response under arbitrary deformation.

Suppose shear is known exactly and stress measurements have a declared absolute error bound of 0.2 kPa. At each positive shear amount, compatibility requires μ to lie between (y − 0.2)/γ and (y + 0.2)/γ, where y is measured shear stress.

| Shear amount γ | Observed shear stress (kPa) | Admissible μ (kPa) |
| ---: | ---: | --- |
| 0.2 | 2.0 | [9.0, 11.0] |
| 0.5 | 6.5 | [12.6, 13.4] |

The intervals are disjoint. No positive μ satisfies both measurements, regardless of the optimizer, and restricting μ further cannot repair that incompatibility. If the candidate library consisted only of these two families and only this observable were tested, its compatible set would be empty.

## Quantify the discrepancy before changing the tolerance

With an unrestricted positive μ, the smallest possible maximum absolute residual is achieved when the two errors have equal magnitude and opposite sign. Here μ = (2 + 6.5)/(0.2 + 0.5) = 12.142857 kPa. The predicted stresses are approximately 2.428571 and 6.071429 kPa, so the minimum maximum residual is 0.428571 kPa. This exceeds the 0.2 kPa bound by approximately a factor of 2.14.

This is an exact one-parameter minimax calculation under the stated observation model. It gives a diagnostic threshold, not a justification for relaxing measurement uncertainty until a preferred law passes.

## A larger family can explain the same observations

For a second-order Yeoh energy W = C₁₀(I₁ − 3) + C₂₀(I₁ − 3)², simple shear gives I₁ − 3 = γ² and τ₁₂ = 2(C₁₀ + 2C₂₀γ²)γ. Setting C₁₀ = 4.714286 kPa and C₂₀ = 3.571429 kPa reproduces both observations (up to rounding). This example distinguishes a restricted library from an expanded one; it does not establish that Yeoh is the true material law or that its prediction outside the two observed states is correct. Parameter support, mechanical admissibility and independent loading data still matter.

## What to check when the candidate library fails

- Verify stress measures, units, deformation estimates, instrument calibration and the reference configuration.
- Check whether the assumed homogeneous shear field, incompressibility, isotropy and rate independence are justified; use a forward observation model if the actual measurements are forces or displacements from a nonuniform specimen.
- Distinguish a numerical optimizer's failure to find a feasible point from a certified lack of feasible points. The interval intersection above provides a certificate only for the specified one-dimensional observation model; nonlinear families may need rigorous bounds or more extensive numerical checks.
- Examine whether physically justified parameter support or the material class is too restrictive. Validate any expanded class against additional data, rather than choosing complexity solely to fit the original observations.

Independent work by Regazzoni (2026) studies structure-preserving neural constitutive representations coupled to finite element equilibrium and evaluated with partial displacement and reaction-force observations. Its numerical benchmarks illustrate an alternative when the constitutive ansatz is restrictive, but do not imply that a richer network must explain every real experiment.

## Connection to the compatibility atlas

The 2026 preprint by Asadi and Laksari tests candidate families in a common bounded deformation-response domain and permits an empty set rather than requiring a winning family. Its validation includes rejection of a withheld constitutive law, and its inference is conditional on the declared tolerance, parameter support and observation representation. The two-point example here uses only a shear component and a simple absolute error bound; it does not reproduce the full-domain Atlas criterion, certify its numerical searches, or imply rejection of all seven families. An empty set is a diagnostic of the configured problem, not proof that the material cannot be modeled.

## References

- Asadi, A., and Laksari, K. (2026). Noise-Aware Constitutive Compatibility Atlas for Hyperelastic Material Characterization. bioRxiv preprint (not peer reviewed). [DOI 10.64898/2026.10.12.758616](https://doi.org/10.64898/2026.10.12.758616) · [Public full text](https://pmc.ncbi.nlm.nih.gov/articles/PMC13742692/) · [Publication overview](/publications/constitutive-compatibility-atlas/).
- Regazzoni, F. (2026). Hyperelastic constitutive model discovery with differentiable finite elements and structure-preserving neural networks. Computational Mechanics 78, 2415–2439. [DOI 10.1007/s00466-026-02850-2](https://doi.org/10.1007/s00466-026-02850-2).

Related: [Constitutive model selection and adequacy](/research/library/constitutive-model-selection/), [Nested hyperelastic models](/research/library/nested-hyperelastic-models/), [Stress discrepancy normalization](/research/library/stress-discrepancy-normalization/), [all research guides](/research/library/).
