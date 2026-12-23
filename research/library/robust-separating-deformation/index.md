---
layout: research-topic
permalink: /research/library/robust-separating-deformation/
alternate_url: /fa/research/library/robust-separating-deformation/
lang: en
dir: ltr
title: "When is an additional loading test guaranteed to distinguish hyperelastic models?"
description: "Compare noise-expanded feasible prediction intervals rather than nominal best fits; a worked Neo-Hookean versus restricted Gent shear example."
kicker: Mechanics reference library
lede: "Two fitted curves may separate at a new deformation while their calibration-consistent predictions still overlap."
---

This author-associated teaching example concerns experiment design after initial calibration. It is a deterministic bounded-error calculation, not a new experiment or an additional result of the cited preprint.

## Compare sets of predictions, not just fitted curves

For family m, let Θₘ be the set of all admissible parameters compatible with the calibration observations. At a candidate new loading q, let its scalar prediction set be Pₘ(q) = {gₘ(q, θ): θ ∈ Θₘ}, where gₘ is the relevant observation operator. With additive bounded measurement error of magnitude ε, the possible new observations belong to Pₘ(q) enlarged by [−ε, ε].

For two nonempty compact prediction sets, if their minimum distance exceeds 2ε, these noise-expanded sets are disjoint. For ordered intervals [a, b] and [c, d] with b < c, this is simply c − b > 2ε. If their expanded intervals intersect, a single measurement in the intersection cannot reject either family. The factor of two here comes from allowing uncertainty on either family's prediction, not from the Atlas's particular normalization. For unequal absolute error bounds use their sum. For vector observations with correlated or non-box errors, compare the actual enlarged observation sets; marginal interval tests alone can be inconclusive.

## Worked example: calibrate once, then select a second shear amount

Assume homogeneous incompressible simple shear, known shear amount γ, Cauchy shear stress τ in kPa, and rate-independent response. Neo-Hookean (NH) predicts τ = μγ. Gent predicts τ = μγ/(1 − γ²/Jₘ), where Jₘ is the dimensionless limiting-extensibility parameter and γ² < Jₘ. These formulas follow from the corresponding invariant-based strain-energy functions. Compare NH with a **restricted** Gent family with 0.5 ≤ Jₘ ≤ 1, an illustrative prior chosen only to show how parameter supports affect the result. No additional constraint on μ is imposed except positivity.

Calibration at γ₀ = 0.2 gives τ₀ = 2.0 ± 0.1 kPa. NH then permits μ ∈ [9.5, 10.5] kPa. For Gent, every admissible parameter pair can be written as μ = (s/0.2)(1 − 0.04/Jₘ), where s ∈ [1.9, 2.1] kPa and Jₘ ∈ [0.5, 1]. Thus the calibration uncertainty produces a continuum of possible new responses, even though a single nominal fit can be chosen.

For any candidate γ > 0.2 below the locking limit for every permitted Jₘ,

τ_Gent(γ) = s(γ/0.2)(Jₘ − 0.04)/(Jₘ − γ²).

The ratio (Jₘ − 0.04)/(Jₘ − γ²) decreases with Jₘ when γ > 0.2. The prediction increases with s. Consequently the exact minimum occurs at (s, Jₘ) = (1.9, 1) and maximum at (2.1, 0.5). The continuous image of this rectangular parameterization is an interval. This eliminates the need to rely on a few fitted parameter samples.

| Candidate γ | NH stress interval (kPa) | Restricted Gent stress interval (kPa) | Gap after allowing ±0.1 kPa on each prediction (kPa) |
| ---: | ---: | ---: | ---: |
| 0.30 | [2.850, 3.150] | [3.007, 3.534] | −0.343 |
| 0.50 | [4.750, 5.250] | [6.080, 9.660] | +0.630 |

A negative signed gap means the expanded intervals overlap. At γ = 0.30, the nominal NH fit to s = 2 predicts 3.0 kPa, and the nominal Gent fit with s = 2 and Jₘ = 0.75 predicts 3.227 kPa. Although that nominal difference exceeds 0.2 kPa, the full feasible intervals overlap. The nominal comparison would overstate the guarantee of discrimination.

At γ = 0.50, the expanded NH interval is [4.650, 5.350] kPa and the expanded restricted Gent interval is [5.980, 9.760] kPa. The 0.630 kPa gap guarantees that no observation can be consistent with both families under these assumptions. An observation can still be inconsistent with both, so separation does not guarantee that either candidate is adequate.

## Conditions that can invalidate the guarantee

- The stated Gent support is deliberately restricted. If the admissible library includes the exact NH boundary 1/Jₘ = 0, NH's predictions are contained in Gent's and such a family-wide separation is impossible. Even allowing arbitrarily large finite Jₘ can eliminate a positive uniform gap. Use physically justified bounds, not constraints chosen after observing the held-out response.
- The smallest Gent locking margin 1 − γ²/Jₘ is 0.5 at γ = 0.50 for this support. This is a domain check only, not proof of specimen safety, stability, homogeneous deformation, or experimental feasibility.
- The measurement error bound is assumed independently valid at both loadings. Include stretch errors, force-to-stress conversions, uncertainty in geometry and boundary conditions, model discrepancy and any shared systematic errors when they matter. A nonuniform specimen requires a forward observation operator rather than comparing pointwise constitutive stresses directly.
- Compare only feasible new loadings with the same experimental cost or explicitly account for cost. For this two-state example γ = 0.50 is preferable on the separation criterion alone. A real design should check the entire available candidate set and retain a separate validation measurement when possible.

Independent experiments by Abbasi and colleagues (2026) compared constitutive identification from global and local observations of rubber specimens and tested generalization to different geometries. Their work illustrates why the measured observable and the chosen test geometry matter; it is not experimental validation of these hypothetical shear intervals.

## Connection to the constitutive compatibility atlas

The 2026 preprint by Asadi and Laksari uses a common bounded response domain and distinguishes response-to-response distance for atlas construction from candidate-centered discrepancy for inference. Its external examples used training-only screening, frozen atlas witnesses, and available held-out deformation states (Sections 2.3–2.5). The deterministic prediction-set calculation here illustrates a complementary design principle: separation between nominal candidates is weaker than separation between all calibration-consistent predictions. It does not reproduce the preprint's metric or imply that its external demonstrations established the particular family-wide interval guarantee derived here.

## References

- Asadi, A., and Laksari, K. (2026). Noise-Aware Constitutive Compatibility Atlas for Hyperelastic Material Characterization. bioRxiv preprint, not peer reviewed. [DOI 10.64898/2026.10.12.758616](https://doi.org/10.64898/2026.10.12.758616) · [Public full text](https://pmc.ncbi.nlm.nih.gov/articles/PMC13742692/) · [Publication overview](/publications/constitutive-compatibility-atlas/).
- Gent, A. N. (1996). A New Constitutive Relation for Rubber. Rubber Chemistry and Technology, 69(1), 59–61. [DOI](https://doi.org/10.5254/1.3538357).
- Abbasi et al. (2026). Discovery of Hyperelastic Constitutive Laws from Experimental Data with EUCLID. Experimental Mechanics, 66, 877–908. [DOI](https://doi.org/10.1007/s11340-026-01290-6).

Related: [Additional loading for model discrimination](/research/library/model-discrimination/), [Gent locking limits](/research/library/gent-locking-domain/), [Nested hyperelastic models](/research/library/nested-hyperelastic-models/), [Empty compatibility sets](/research/library/empty-compatibility-set-shear-tests/), [all research guides](/research/library/).
