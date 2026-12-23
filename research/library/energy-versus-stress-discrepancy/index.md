---
layout: research-topic
permalink: /research/library/energy-versus-stress-discrepancy/
alternate_url: /fa/research/library/energy-versus-stress-discrepancy/
lang: en
dir: ltr
title: "Does matching hyperelastic strain energy imply matching stress?"
description: "A simple-shear example distinguishes integrated work agreement from pointwise stress compatibility and explains the direction of a deterministic error bound."
kicker: Mechanics reference library
lede: "Two elastic laws can predict the same work at the end of a test while predicting different forces along that test."
---

This educational calculation accompanies the site author's research: Amirreza Asadi and Kaveh Laksari (2026), [Noise-Aware Constitutive Compatibility Atlas for Hyperelastic Material Characterization](https://doi.org/10.64898/2026.10.12.758616), bioRxiv preprint posted October 14, 2026 (not peer reviewed). The preprint compares stress responses on a specified deformation domain and retains compatible families rather than requiring a single winner. The following example is general mechanics, not an Atlas experiment, solver or reported result.

## Energy and stress are different comparison targets

For homogeneous incompressible simple shear, take shear amount γ ≥ 0 and q = I₁ − 3 = γ². For a generalized Neo-Hookean energy W(q), the Cauchy shear stress is τ = 2γ W′(q), which is also dW/dγ for this deformation. W has units of energy per reference volume (kJ/m³, numerically equal to kPa); γ is dimensionless. An additive constant in W leaves stress unchanged, so energy comparisons first require a consistent reference such as W(0) = 0.

Compare two illustrative elastic laws, with coefficients in kPa:

- A: W_A = 5q, giving τ_A = 10γ.
- B: W_B = 4.5q + 0.5q², giving τ_B = 9γ + 2γ³.

On γ ∈ [0,1], their energy difference is ΔW = 0.5(γ⁴ − γ²), whereas their stress difference is Δτ = 2γ³ − γ. Both shear stress curves are increasing: their slopes are 10 and 9 + 6γ², respectively. This does not by itself establish stability for all three-dimensional deformation modes.

| Shear amount γ | Energy A (kJ/m³) | Energy B (kJ/m³) | Stress A (kPa) | Stress B (kPa) |
| ---: | ---: | ---: | ---: | ---: |
| 0 | 0 | 0 | 0 | 0 |
| 0.5 | 1.25 | 1.15625 | 5 | 4.75 |
| 1 | 5 | 5 | 10 | 11 |

The maximum absolute energy difference is 0.125 kJ/m³, attained at γ = 1/√2. The maximum absolute shear-stress difference is 1 kPa, attained at γ = 1. The laws agree on the total work to the final shear state, because negative and positive stress differences cancel upon integration. An illustrative absolute energy tolerance of 0.13 kJ/m³ accepts the entire energy curve; a pointwise absolute stress tolerance of 0.5 kPa rejects the stress curves. Neither tolerance is a measured instrument specification.

## Which implication is valid?

For two differentiable energies with a common zero and exactly known shear, ΔW(γ) = integral from 0 to γ of Δτ(s) ds. If &#124;Δτ(s)&#124; ≤ ε throughout the interval, then &#124;ΔW(γ)&#124; ≤ εγ. For a variable bound b(s), the corresponding bound is the integral of b(s). This is a one-way implication. A small energy difference alone supplies no pointwise derivative bound without additional smoothness or other restrictions. Nor does equality of a single endpoint work measurement establish equality of forces along the loading path.

## Reproduce the calculation

```javascript
const WA = g => 5*g*g;
const WB = g => 4.5*g*g + 0.5*g**4;
const tA = g => 10*g;
const tB = g => 9*g + 2*g**3;
let maxW = 0, maxT = 0;
for (let i = 0; i <= 10000; i++) {
  const g = i/10000;
  maxW = Math.max(maxW, Math.abs(WB(g)-WA(g)));
  maxT = Math.max(maxT, Math.abs(tB(g)-tA(g)));
}
console.log(maxW, maxT); // approximately 0.125, 1
```

## Implications for experimental characterization

If force or stress is the observed quantity, test predictions in that observation space, with the correct work-conjugate measures, geometry and uncertainty model. Integrating force and displacement can be useful for evaluating work, but can hide localized discrepancies. If a study reports only endpoint work, multiple laws may remain compatible with that observation; further pointwise stress measurements can supply independent information. Conversely, stress agreement on one path says nothing about unobserved deformation modes without further assumptions.

This example uses one idealized homogeneous isochoric shear path, exact kinematics, scalar absolute discrepancies and fixed coefficients. It does not test all components of the stress tensor, prove global constitutive admissibility, address dissipative materials, or reproduce the Atlas's normalized response metrics. Its relevance to the Atlas is the distinction between the measurement representation and the compatibility conclusion. For actual energy measurements include uncertainty and a common reference; do not differentiate noisy data without assessing error.

For a separate example of modern constitutive calibration, Wiesheier, Moreno-Mateos and Steinmann (2026) describe coupled invariant-based spline energies fitted using analytical stress relations in homogeneous tests. Their [published article](https://doi.org/10.1016/j.cma.2026.119245), Computer Methods in Applied Mechanics and Engineering, 461, 119245, is relevant background; this note draws only on its public abstract and does not reproduce its results.

## References and related resources

- Asadi, A., and Laksari, K. (2026). Noise-Aware Constitutive Compatibility Atlas for Hyperelastic Material Characterization. bioRxiv preprint. [Original DOI](https://doi.org/10.64898/2026.10.12.758616) · [PubMed](https://pubmed.ncbi.nlm.nih.gov/42999324/) · [Author's publication page](/publications/constitutive-compatibility-atlas/).
- Wiesheier, S., Moreno-Mateos, M. A., and Steinmann, P. (2026). Data-adaptive spline surfaces for non-separable hyperelastic energy functions. [DOI](https://doi.org/10.1016/j.cma.2026.119245).
- [Finite-grid constitutive discrepancy](/research/library/finite-grid-constitutive-discrepancy/).
- [Cyclic work as a hyperelastic adequacy diagnostic](/research/library/cyclic-work-hyperelastic-adequacy-benchmark/).
- [Research reference library](/research/library/).
