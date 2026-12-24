---
layout: research-topic
permalink: /research/library/constitutive-atlas-sampling-frequencies/
alternate_url: /fa/research/library/constitutive-atlas-sampling-frequencies/
lang: en
dir: ltr
title: "Why constitutive atlas label frequencies are not material probabilities"
description: "A worked Mooney–Rivlin example shows how sampling coordinates change the fraction of compatible responses without changing the compatibility test."
kicker: Mechanics reference library
lede: "A count of compatible states describes a computational design. It does not by itself tell us how common a constitutive behavior is in a material population."
---

This author-associated educational note explains a limitation of Asadi and Laksari (2026), [Noise-Aware Constitutive Compatibility Atlas for Hyperelastic Material Characterization](https://doi.org/10.64898/2026.10.12.758616), bioRxiv preprint posted October 14, 2026 (not peer reviewed). The worked calculation is hypothetical, not a replication of the atlas or a new experimental finding.

## What do atlas label counts measure?

In Sections 2.4 and 3 of the [original preprint](https://pmc.ncbi.nlm.nih.gov/articles/PMC13742692/), source states are selected using a sensitivity-adapted design. One-dimensional shape coordinates are sampled using Fisher arc length; higher-dimensional families use a low-discrepancy pilot and sensitivity-weighted selection. The design explicitly retains nested cases and parameter boundaries. The authors caution that counts from the frozen collection are not estimates of material prevalence or unbiased response-space volumes.

A compatibility set answers a conditional question about a specified response: which candidate families can match it within the chosen tolerance and supports? A label frequency answers a different question about a collection: what fraction of its sampled source responses received that label? Change the collection and the frequency can change, even if the rule assigning labels to individual responses does not.

## Worked example: one decision rule, two sampling coordinates

Consider an incompressible isotropic Mooney–Rivlin energy

W = C₁₀(I₁ − 3) + C₀₁(I₂ − 3).

Define S = C₁₀ + C₀₁ = 5 kPa and the dimensionless shape fraction ρ = C₀₁/S, restricted here to 0 ≤ ρ ≤ 1. In homogeneous simple shear γ = 0.5, the shear stress is τ = 2γS = 5 kPa for every ρ. A Neo-Hookean instance calibrated exactly to this shear reading has C₁₀ = S and C₀₁ = 0.

At uniaxial stretch λ = 2 with traction-free lateral faces, the nominal axial stress is P = 2(λ − λ⁻²)(C₁₀ + C₀₁/λ). Substitution gives

P(ρ) = 17.5(1 − ρ/2) kPa.

The shear-calibrated Neo-Hookean reference predicts 17.5 kPa. For this example only, define acceptance as an absolute difference no greater than 10% of that fixed reference stress, i.e. 1.75 kPa. Thus 8.75ρ ≤ 1.75, or ρ ≤ 0.2. This is a fixed-reference, two-test diagnostic, not the original Atlas observation score or a general refitted-family compatibility calculation.

Now choose two computational designs on the identical coefficient support:

| Design coordinate | Sampling rule | Limiting fraction satisfying ρ ≤ 0.2 |
| --- | --- | ---: |
| ρ | Uniform in ρ on [0, 1] | 20.00% |
| u | Uniform in u on [0, 1], with ρ = u² | 44.72% |

For the second design the acceptance condition becomes u ≤ √0.2. Both designs cover the same continuous support and use exactly the same stress predictions and acceptance criterion. The change in frequency comes entirely from the density of source states. Neither percentage estimates the prevalence of Neo-Hookean behavior in a real population.

## Reproducible check

The midpoint designs below illustrate the limiting fractions with no random sampling, dependencies or experimental data.

```js
const n = 10000;
let a = 0, b = 0;
const accepted = rho => Math.abs(17.5 * (1 - rho / 2) - 17.5) <= 1.75;
for (let i = 0; i < n; i++) {
  const u = (i + 0.5) / n;
  a += Number(accepted(u));
  b += Number(accepted(u * u));
}
console.log(a / n, b / n); // 0.2, 0.4472
```

For an explicitly defined target probability measure with density p and a random sampling measure with density q, a weighted estimator can use weights p/q where q is positive on the target support. This requires known measures and suitable coverage. An adaptive deterministic atlas with separately retained nested strata does not automatically provide such sampling probabilities. Do not apply these weights blindly, especially where lower-dimensional strata need their own measure.

## What to report instead

Report the sampling coordinates, support bounds, numbers of source states by family, adaptive selection method, treatment of nested strata, discrepancy rule, and the actual denominator of each frequency. If a population probability is the goal, define the population and collect or justify representative specimen data and a statistical model. As a complementary example of that different objective, Scholz and Koutsourelakis (2026), [Hierarchical Bayesian physics-augmented neural networks for populations of hyperelastic laws](https://arxiv.org/abs/2611.17892) (November 13 preprint; abstract consulted), distinguish between-specimen variation from measurement noise in a hierarchical probabilistic framework. That is not the purpose of a deterministic atlas count.

A support or tolerance sensitivity study is useful for numerical robustness but is not a substitute for a population model. The examples here assume exact homogeneous deformation, fixed shear calibration, nonnegative coefficients, and a declared absolute reference-stress threshold; changing those assumptions can change the acceptance region.

## Original research and related guides

Asadi, A. and Laksari, K. (2026). *Noise-Aware Constitutive Compatibility Atlas for Hyperelastic Material Characterization*. bioRxiv preprint. [DOI: 10.64898/2026.10.12.758616](https://doi.org/10.64898/2026.10.12.758616) · [Publication and code records](/publications/constitutive-compatibility-atlas/).

See also [Bayesian model evidence versus bounded-error compatibility](/research/library/bayesian-evidence-versus-constitutive-compatibility/), [bounded-error parameter feasibility](/research/library/bounded-error-parameter-feasibility/) and the [research reference library](/research/library/).
