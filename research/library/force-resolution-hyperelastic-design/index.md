---
layout: research-topic
permalink: /research/library/force-resolution-hyperelastic-design/
alternate_url: /fa/research/library/force-resolution-hyperelastic-design/
lang: en
dir: ltr
title: "How much force resolution is needed for hyperelastic parameter identification?"
description: "Estimate the material-parameter ambiguity introduced by finite force readout increments, and screen specimen size and loading states before low-force tests."
kicker: Mechanics reference library
lede: "A full-rank stress–material Jacobian does not guarantee that a test instrument can distinguish the forces associated with nearby parameter values."
---

## Design for resolvable forces, not just independent stresses

In a small soft specimen, a substantial stress change may produce only a tiny change in measured force. A digital force channel has finite increments, and its effective resolution may also be limited by noise, drift and filtering. Readout increment, absolute accuracy, repeatability and minimum detectable force are not interchangeable specifications.

[Asadi and Laksari (2025)](https://doi.org/10.1016/j.jmbbm.2025.107104) develop a stress–material sensitivity framework for choosing loading modes and deformation levels (Section 2.2 and Table 2), with Gaussian-noise information analysis. The site author coauthored that work. Here we consider a separate, idealized observation model in which force is rounded to discrete values. The calculation is a teaching example, not a reported result of their article.

## Worked example: the same material on two loading levels

Consider a homogeneous incompressible neo-Hookean bar with stress-free reference cross-section A₀ = 2 mm², traction-free sides and shear modulus μ = 10 kPa. Under uniform uniaxial stretch λ, its predicted tensile force is

F = A₀ μ (λ − λ⁻²).

Use consistent units: 1 kPa × 1 mm² = 0.001 N. Suppose an ideal instrument reports the nearest increment q = 1 mN, with no other error and no clipping. If the reported force is y, the true force lies between y − q/2 and y + q/2 (endpoint inclusion depends on the rounding convention). Define g = A₀(λ − λ⁻²) in N/kPa. For λ > 1 the compatible nonnegative modulus interval is

max(0, (y − q/2)/g) ≤ μ ≤ (y + q/2)/g.

| Stretch | Predicted force (mN) | Displayed force (mN) | Point estimate (kPa) | Compatible modulus interval (kPa) |
| ---: | ---: | ---: | ---: | ---: |
| 1.02 | 1.1766 | 1 | 8.499 | 4.249–12.748 |
| 1.10 | 5.4711 | 5 | 9.139 | 8.225–10.053 |
| 1.20 | 10.1111 | 10 | 9.890 | 9.396–10.385 |

The first reading has a much wider compatible interval than the last, even though both have a nonzero local sensitivity. The last interval is still not a statistical confidence interval; it describes the exact bounded ambiguity under the rounding-only model. Intersecting all three intervals narrows the compatible range to approximately 9.396–10.053 kPa. Repeated identical readings at a fixed deterministic force do not further shrink an interval.

## Translate parameter precision into an instrument requirement

For a single tensile state, the rounding-only modulus half-width before imposing positivity is q/(2g). To target a half-width of 0.5 kPa, require q ≤ 2g × 0.5 kPa. This gives q ≤ 0.118 mN at λ = 1.02, versus q ≤ 1.011 mN at λ = 1.20 in the example. These values do not account for calibration uncertainty, stretch uncertainty or random noise; reserve a separate error budget for those effects.

For a multi-parameter material model, let JF be the force–parameter Jacobian. If measurement noise before digitization is approximately independent Gaussian with standard deviation σ, the probability of a particular rounded value y for predicted force F(θ) is

Pr(y &#124; θ) = Φ((y + q/2 − F(θ))/σ) − Φ((y − q/2 − F(θ))/σ),

where Φ is the standard normal cumulative distribution. This assumes fixed known q and σ, no clipping, and rounding to the nearest increment. The likelihood uses bin probabilities rather than treating every displayed number as an exact continuous measurement. In the rounding-only limit, intersect the force-bin constraints for all observations. The resulting feasible parameter region can be broad even when JF has full rank. With correlated noise, use a joint observation model rather than multiplying marginal probabilities.

Approximating quantization as additive independent noise of variance q²/12 can be useful when rounding errors are effectively uniform and decorrelated; it is not generally justified for repeated near-constant forces or signals occupying very few bins.

## Practical pre-test checklist

1. Estimate force ranges using plausible material properties, actual reference areas and candidate deformation modes. Include the smallest informative force changes, not only peak load.
2. Verify the complete acquisition chain using traceable reference loads appropriate to the instrument and range. Check repeatability, drift, zero offset, smallest reproducible steps and sampling/filter settings. Display digits alone do not establish effective resolution.
3. Where feasible, choose an appropriately rated sensor, a larger specimen or more informative loading states while preserving the intended boundary conditions and staying within safe material and instrument limits.
4. Include force-bin ambiguity or a calibrated noise likelihood in sensitivity analysis. Validate against an independent loading condition; do not infer extra precision from duplicated rounded values.
5. Report the sensor range, resolution test, specimen geometry, force calibration and any filtering or averaging. Larger specimens may change heterogeneity, grip effects and loading feasibility; increasing deformation can activate damage or time dependence.

An independent study by Chelstrom and Henak, published December 1, 2026 in Experimental Mechanics, describes a multi-axis soft-material testing platform. Its load calibration and discussion sections document the trade-off between load capacity and resolution and calibration of the measurement chain. It supports checking real instrument performance before designing tests; it does not validate the hypothetical 1 mN increment or numerical example on this page.

## References and related resources

- Asadi, A., and Laksari, K. (2025). Optimal experimental design for repeatable hyperelastic material characterization. Journal of the Mechanical Behavior of Biomedical Materials, 170, 107104. [Original article](https://doi.org/10.1016/j.jmbbm.2025.107104).
- Chelstrom, B. P., and Henak, C. R. (2026). Broadband Axial and Shear Testing Device for Heterogeneous Soft Materials. Experimental Mechanics. [Original article](https://doi.org/10.1007/s11340-026-01392-1).
- [Stress–material sensitivity and optimal experimental design](/research/library/optimal-experimental-design/).
- [Censored stress measurements and experimental design](/research/library/censored-stress-hyperelastic-experimental-design/).
- [Force zero offsets in hyperelastic calibration](/research/library/force-zero-offset-hyperelastic-calibration/).
- [Research library](/research/library/).

The bar example assumes exact geometry and stretch, a valid homogeneous incompressible law, and ideal rounding. It is not a recommendation for a particular clinical or mechanical testing device.
