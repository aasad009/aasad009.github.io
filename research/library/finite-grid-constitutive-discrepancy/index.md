---
layout: research-topic
permalink: /research/library/finite-grid-constitutive-discrepancy/
alternate_url: /fa/research/library/finite-grid-constitutive-discrepancy/
lang: en
dir: ltr
title: "Can a finite deformation grid certify hyperelastic agreement?"
description: "A Neo-Hookean and Yeoh shear example shows how a finite grid can miss an interior stress discrepancy and how a derivative bound can certify agreement."
kicker: Mechanics reference library
lede: "A sampled maximum is a lower bound on the continuous maximum. To certify agreement between sample points, bound what the grid can miss."
---

This author-associated educational guide contains a hypothetical calculation, not new experimental data or reproduced Atlas results.

## Sampled agreement versus agreement throughout a domain

The [Noise-Aware Constitutive Compatibility Atlas for Hyperelastic Material Characterization](https://doi.org/10.64898/2026.10.12.758616), Asadi and Laksari (2026, bioRxiv preprint), represents incompressible isotropic constitutive responses on a common bounded deformation domain. Methods §§2.2–2.4 describe a frozen parent grid, pressure-free stress components, local discrepancy normalization and sensitivity-aware parameter sampling. Its compatibility decisions use the configured finite response representation. Agreement on that representation is not automatically a proof of agreement at every continuous deformation state.

The following example isolates this distinction for two fixed material instances, using a constant absolute shear-stress discrepancy rather than the Atlas's response-dependent scores.

## Worked example: agreement at the endpoints, disagreement inside

Consider incompressible homogeneous simple shear with amount γ in [0, 1]. For a generalized Neo-Hookean energy W(I₁), the Cauchy shear stress is τ = 2γ ∂W/∂I₁ and I₁ − 3 = γ².

Choose two energies, in kPa:

- Neo-Hookean: W = 5(I₁ − 3), giving τ_NH = 10γ.
- Second-order Yeoh: W = 4(I₁ − 3) + 0.5(I₁ − 3)², giving τ_Y = 8γ + 2γ³.

Both predict the same shear stress at γ = 0 and γ = 1. But their signed difference is d(γ) = 2γ³ − 2γ. Its derivative is d′(γ) = 6γ² − 2. The largest absolute difference occurs at γ = 1/√3, where &#124;d&#124; = 4/(3√3) ≈ 0.769800 kPa.

With an illustrative tolerance of 0.5 kPa, endpoint sampling would accept the two responses as close, even though their continuous maximum exceeds the tolerance. An intermediate measurement at γ = 0.5 gives a discrepancy of 0.75 kPa and is already a counterexample.

## A two-sided decision rule from a derivative bound

Let M be the maximum absolute discrepancy on a grid that includes the endpoints, with largest adjacent spacing h. If &#124;d′(γ)&#124; ≤ L throughout the domain, every point is within h/2 of a sample. The mean-value inequality gives

**M ≤ max over the continuous domain of &#124;d&#124; ≤ M + Lh/2.**

This provides three possible outcomes at a specified threshold ε:

- M > ε: a sampled counterexample establishes that continuous agreement fails.
- M + Lh/2 ≤ ε: agreement is certified on the full interval, conditional on the derivative bound and exact arithmetic.
- Otherwise: the test is inconclusive; refine the grid or obtain a tighter bound.

For the two energies above, L = 4 kPa per unit shear. With a uniform grid of n intervals, h = 1/n.

| Intervals n | Sample maximum M (kPa) | Upper bound M + 2/n (kPa) |
| ---: | ---: | ---: |
| 1 | 0 | 2 |
| 2 | 0.75 | 1.75 |
| 10 | 0.768 | 0.968 |
| 40 | 0.76978125 | 0.81978125 |
| 100 | 0.769776 | 0.789776 |

At a threshold of 0.8 kPa, the 40-interval grid is inconclusive under this bound, whereas the 100-interval grid certifies agreement. The exact maximum is approximately 0.769800 kPa. The grids need not be nested; a denser uniform grid does not necessarily increase the sampled maximum, as the last two rows demonstrate.

## Extension to a family-level computation

In several deformation dimensions, replace h/2 by a covering radius: the largest distance from a permitted deformation to its nearest sample. A Lipschitz bound must apply to the same coordinates, stress measures and discrepancy used in the decision. A bound for unnormalized stress is not automatically valid for a response-dependent normalized score.

For a fixed candidate parameter instance, an upper bound below the threshold certifies that instance's continuous adequacy relative to the specified target response. Excluding an entire family requires more: the lower bound must hold across all admissible parameter instances, not merely the best sampled or locally optimized candidate. If bounds on the derivative fail near a locking singularity, exclude inadmissible states or derive local bounds on valid subdomains. In numerical implementations, account for arithmetic and solver errors conservatively before claiming certification.

A related but distinct current study, [Firouzi, Lone, Rabczuk and Zhuang (December 2026), Bio-CSM: Constitutive-Set Mechanics for Anisotropic Hyperelastic Biological Soft Tissues](https://arxiv.org/abs/2612.06056) (arXiv preprint), reports numerical fixed-witness evaluations alongside conditional analytical upper envelopes for a synthetic arterial-tube benchmark. It illustrates the broader importance of separating numerical witness values from conditional bounds. It does not validate the shear example here or the Atlas's numerical certification.

This example assumes homogeneous shear, isotropy, incompressibility, known deformation, fixed coefficients and a deterministic absolute discrepancy. It is not a tissue calibration, stability proof, clinical validation or an extension already implemented in the original Atlas. The bound does not account for measurement error unless that error is explicitly included.

## Primary and related resources

- Asadi & Laksari (2026). [Noise-Aware Constitutive Compatibility Atlas for Hyperelastic Material Characterization](https://doi.org/10.64898/2026.10.12.758616). bioRxiv preprint. [Public full text](https://pmc.ncbi.nlm.nih.gov/articles/PMC13742692/) · [Publication page](/publications/constitutive-compatibility-atlas/).
- [Gent locking and the admissible deformation domain](/research/library/gent-locking-domain/).
- [Robust separating deformations](/research/library/robust-separating-deformation/).
- [All research guides](/research/library/).
