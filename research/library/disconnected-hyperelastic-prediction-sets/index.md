---
layout: research-topic
permalink: /research/library/disconnected-hyperelastic-prediction-sets/
alternate_url: /fa/research/library/disconnected-hyperelastic-prediction-sets/
lang: en
dir: ltr
title: "Why a hyperelastic prediction envelope can hide incompatible observations"
description: "Preserve gaps between bounded-error prediction sets rather than treating a pooled minimum-to-maximum envelope as an exact compatibility test."
kicker: Mechanics reference library
lede: "A measured stress can lie between the lowest and highest predictions without being predicted by any admissible constitutive law."
---

This educational example accompanies the site author's research, Amirreza Asadi and Kaveh Laksari (2026), [Noise-Aware Constitutive Compatibility Atlas for Hyperelastic Material Characterization](https://doi.org/10.64898/2026.10.12.758616), bioRxiv preprint posted October 14, 2026, not peer reviewed. The study retains compatible candidate families rather than requiring a single winner. This calculation is general bounded-error mechanics, not a result or algorithm of the Atlas.

## Preserve the union of admissible predictions

After calibration, let each candidate family m have an admissible parameter set S_m. For a new deformation g and scalar observation function f_m, its predictive set is P_m(g) = { f_m(g, θ) : θ belongs to S_m }. The pooled prediction set P(g) is the union of these sets, not necessarily the interval from their smallest to largest value. Even one family may have a disconnected feasible set.

For a new reading y with additive absolute error bounded by e, test whether y belongs to the union of the P_m(g) expanded by [−e, e]. A pooled minimum-to-maximum envelope is an outer bound: being outside it is sufficient for rejection, but being inside it is not sufficient for compatibility. Unlike pairwise model discrimination, the concern here is adequacy of the entire retained library.

## Worked simple-shear example

Assume homogeneous incompressible simple shear with known amount γ ≥ 0, q = I₁ − 3 = γ², and Cauchy shear stress τ = 2γ dW/dq. Consider two deliberately restricted constitutive shapes with a positive dimensionless scale a:

- A: W = a(5q) kPa, giving τ = a(10γ) kPa.
- B: W = a(4q + 12.5q²) kPa, giving τ = a(8γ + 50γ³) kPa.

Both have increasing shear stress for γ ≥ 0. This does not establish global three-dimensional material stability. The library contains only these two shapes with a > 0, not the entire Neo-Hookean or Yeoh parameter space.

At γ = 0.2 both unscaled stresses are 2 kPa. A calibration reading of 2 ± 0.1 kPa therefore allows a in [0.95, 1.05] independently for either shape. At γ = 0.5 the unscaled predictions are 5 and 10.25 kPa. The ranges follow exactly from monotonicity in a.

| Candidate | Stress prediction at γ = 0.5 (kPa) | Possible readings with ±0.1 kPa error |
| --- | ---: | ---: |
| A | [4.75, 5.25] | [4.65, 5.35] |
| B | [9.7375, 10.7625] | [9.6375, 10.8625] |

The pooled measurement envelope is [4.65, 10.8625] kPa, but the interval (5.35, 9.6375) is unsupported by either shape. A new reading of 7.5 kPa lies inside the envelope yet outside both noise-expanded sets. Under the stated assumptions it rejects both candidates jointly with the calibration reading. Adding an intermediate admissible shape could change the conclusion.

## Reproduce the calculation

```javascript
const stress = [g => 10*g, g => 8*g + 50*g**3];
const e = 0.1, y0 = 2, g0 = 0.2, g1 = 0.5;
const intervals = stress.map(f => [
  (y0-e)*f(g1)/f(g0)-e,
  (y0+e)*f(g1)/f(g0)+e
]);
const y = 7.5;
console.log(intervals);
console.log(intervals.some(([lo, hi]) => lo <= y && y <= hi));
// false: no admissible shape predicts this reading
```

For certified scalar intervals, sort by lower endpoint and merge only overlapping or touching intervals. Retain family labels separately. Do not fill gaps by taking a convex hull. For a disconnected parameter set, an interval computed from global extrema is only an enclosure unless its interior is proven attainable. Gaps between sampled points alone do not certify infeasibility.

## When to use an envelope

An outer envelope can be useful for conservative reporting of extremes, such as an upper stress limit. Label it as an enclosure rather than an exact prediction set. For adequacy tests retain the union or solve the original feasibility problem. For several simultaneous measurements preserve the shared parameter witness: separate marginal unions need not give a feasible joint prediction.

This example uses two fixed shapes, one held-out shear stress, exact deformation and hypothetical absolute tolerances. Geometry uncertainty, instrument bias, correlated error or model discrepancy may alter the feasible sets. It is not a probability distribution, confidence interval, experimental result or the Atlas's discrepancy metric. In general nonlinear bounded-error estimation, Jaulin and colleagues (2001) describe set-based constraint propagation rather than requiring a single fitted parameter vector. Their work is independent methodological background, not validation of this shear example.

## References and related reading

- Asadi, A., and Laksari, K. (2026). Noise-Aware Constitutive Compatibility Atlas for Hyperelastic Material Characterization. bioRxiv preprint. [DOI 10.64898/2026.10.12.758616](https://doi.org/10.64898/2026.10.12.758616) · [PubMed](https://pubmed.ncbi.nlm.nih.gov/42999324/) · [Author's publication overview](/publications/constitutive-compatibility-atlas/).
- Jaulin, L., Kieffer, M., Braems, I., and Walter, E. (2001). Guaranteed non-linear estimation using constraint propagation on sets. International Journal of Control, 74(18), 1772–1782. [DOI](https://doi.org/10.1080/00207170110090642).
- [Robust separating deformations](/research/library/robust-separating-deformation/)
- [Empty compatibility sets](/research/library/empty-compatibility-set-shear-tests/)
- [Finite-grid discrepancy bounds](/research/library/finite-grid-constitutive-discrepancy/)
- [Research reference library](/research/library/)
