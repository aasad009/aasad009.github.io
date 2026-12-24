---
layout: research-topic
permalink: /research/library/simple-shear-normal-force-identifiability/
alternate_url: /fa/research/library/simple-shear-normal-force-identifiability/
lang: en
dir: ltr
title: "Can shear and normal force measurements identify both Mooney–Rivlin coefficients?"
description: "Derive the shear and normal stress sensitivities in incompressible Mooney–Rivlin simple shear and quantify how normal-channel noise controls parameter identifiability."
kicker: Mechanics reference library
lede: "Adding more shear measurements need not distinguish two material coefficients. A normal-stress channel can supply the missing sensitivity, provided the boundary conditions and instrument resolution support it."
---

## Why shear stress alone cannot separate two coefficients

For a homogeneous, isotropic, incompressible Mooney–Rivlin solid, let W = C10(I1 − 3) + C01(I2 − 3). Prescribe ideal homogeneous simple shear x1 = X1 + γX2, x2 = X2, x3 = X3, where γ is the imposed shear. The Cauchy stress is −pI + 2C10 B − 2C01 B⁻¹, with B = FFᵀ and p the incompressibility multiplier.

Here B has diagonal entries (1 + γ², 1, 1) and off-diagonal entries B12 = B21 = γ. Its inverse has diagonal entries (1, 1 + γ², 1) and off-diagonal entries −γ. Consequently,

* shear stress τ = σ12 = 2γ(C10 + C01);
* normal stress difference N = σ22 − σ33 = −2γ² C01.

Every shear-only sensitivity row is proportional to (1, 1). Even a dense, noiseless shear curve cannot independently recover C10 and C01 under this particular constitutive law. Measuring N adds a direction that is independent at any nonzero γ.

The [published experimental-design study by Asadi and Laksari (2025)](https://doi.org/10.1016/j.jmbbm.2025.107104) evaluates the stress–material Jacobian to choose informative loading configurations. Its Section 2.2 discusses observation channels and Fisher information. The derivation and numerical illustration on this page are educational applications of that principle, not newly reported experimental results from that paper. The site author coauthored the original article.

## When is a normal force a useful observation?

Under the ideal plane-stress convention σ33 = 0, the normal difference N equals the normal stress σ22 on the sheared faces. For homogeneous simple shear with unchanged face area and known traction, a normal reaction divided by that area can give σ22. This equivalence does not follow from incompressibility alone. Free slanted faces, finite specimen geometry, bonding, friction and edge effects can prevent the assumed homogeneous stress state. In a general fixture use a forward boundary-value model to predict the actual force, rather than imposing this ideal formula on the readings.

Moreira, Araújo and Nunes (2026) measured shear and normal forces simultaneously in tendon samples and observed normal stresses of both signs. Their [experimental study](https://doi.org/10.1016/j.jmbbm.2025.107268) motivates collecting multiple channels, but the fibrous tissue is not an isotropic Mooney–Rivlin validation specimen. The distinction between simple and pure shear and the boundary dependence of normal reactions are also discussed in the [review of Poynting effects](https://doi.org/10.1007/s10659-025-10126-8).

## Sensitivity and measurement resolution

For the ideal observations (τ, N), the Jacobian rows are (2γ, 2γ) and (0, −2γ²). The determinant is −4γ³. With independent additive stress errors of standard deviations sτ and sN and exactly known γ, the Fisher information is Jᵀ R⁻¹ J, with R = diag(sτ², sN²). Its determinant is 16γ⁶/(sτ² sN²).

The unconstrained linear inverse is C01 = −N/(2γ²) and C10 = τ/(2γ) + N/(2γ²). The standard deviation of C01 is sN/(2γ²); that of C10 is the square root of [(sτ/2γ)² + (sN/2γ²)²]. The fitted coefficients are negatively correlated because they use the same noisy normal measurement with opposite signs. A full-rank Jacobian is therefore not sufficient for practical precision.

For an illustrative material C10 = 0.6 kPa, C01 = 0.4 kPa, with independent channel noise sτ = sN = 0.05 kPa:

| Shear γ | Shear stress (kPa) | Normal difference (kPa) | SD C10 (kPa) | SD C01 (kPa) |
| ---: | ---: | ---: | ---: | ---: |
| 0.25 | 0.50 | −0.05 | 0.4123 | 0.4000 |
| 0.50 | 1.00 | −0.20 | 0.1118 | 0.1000 |
| 1.00 | 2.00 | −0.80 | 0.0354 | 0.0250 |

At γ = 0.25 the normal signal equals one noise standard deviation. Although the two parameters are mathematically distinguishable, the normal channel gives poor precision. At γ = 1 the ideal normal signal is sixteen times that standard deviation. These are calculated values, not measured data, and do not imply that a shear of one is safe or achievable for a particular material.

## Practical experimental checklist

1. Calibrate shear and normal channels separately, measure cross-talk and estimate baseline drift.
2. Verify whether the fixture approximates homogeneous simple shear; use deformation imaging or a numerical forward model where needed.
3. Use a pilot to estimate the normal-channel noise and restrict shear to a reversible, damage-free regime.
4. Build the observation Jacobian from the measured force or stress definition, and whiten using the actual covariance, including correlations if the difference N is constructed from two sensors.
5. Compare against an independently informative tensile or biaxial loading mode. Withhold some data to check model adequacy, not just coefficient precision.

For nonlinear parameters, uncertain deformation, viscoelasticity, anisotropy or changing contact, recompute the sensitivities and noise model rather than transferring the ideal linear inverse. A normal stress of opposite sign to the positive-coefficient isotropic model can be a model-adequacy warning, not evidence that a fitted negative coefficient is physically valid.

## Related guides

* [Mooney–Rivlin parameter identifiability](/research/library/mooney-rivlin-identifiability/)
* [Fisher information in hyperelastic experiments](/research/library/fisher-information-hyperelasticity/)
* [Unequal biaxial stretch and identifiability](/research/library/unequal-biaxial-stretch-identifiability/)

## References

* Asadi, A., and Laksari, K. (2025). Optimal experimental design for repeatable hyperelastic material characterization. Journal of the Mechanical Behavior of Biomedical Materials, 170, 107104. Peer-reviewed article. [DOI: 10.1016/j.jmbbm.2025.107104](https://doi.org/10.1016/j.jmbbm.2025.107104); [PubMed](https://pubmed.ncbi.nlm.nih.gov/40614648/).
* Moreira, C. S., Araújo, F. S., and Nunes, L. C. S. (2026). Negative and positive Poynting effects in tendon under simple shear. Journal of the Mechanical Behavior of Biomedical Materials, 174, 107268. [DOI](https://doi.org/10.1016/j.jmbbm.2025.107268); [PubMed](https://pubmed.ncbi.nlm.nih.gov/41253011/).
* Poynting Effects in Soft Elastic Materials: A Review of Recent Results (2025). Journal of Elasticity. [DOI](https://doi.org/10.1007/s10659-025-10126-8).

This author-associated educational guide is not a peer-reviewed publication.
