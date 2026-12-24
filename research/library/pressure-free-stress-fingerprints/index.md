---
layout: research-topic
permalink: /research/library/pressure-free-stress-fingerprints/
alternate_url: /fa/research/library/pressure-free-stress-fingerprints/
lang: en
dir: ltr
title: "Pressure-free stress fingerprints for incompressible hyperelasticity"
description: "Derive two independent principal stress differences, reconstruct deviatoric stress and account for uncertainty when comparing incompressible hyperelastic laws."
kicker: Mechanics reference library
lede: "An incompressible constitutive law determines stress differences without determining the hydrostatic reaction."
---

This author-associated educational guide explains a continuum-mechanics construction used in the cited preprint. The numerical example is hypothetical, not a result from that study.

## Eliminate the pressure before comparing constitutive responses

For homogeneous isotropic incompressible hyperelasticity, write the strain-energy density as W(λ₁, λ₂, λ₃), with principal stretches satisfying λ₁λ₂λ₃ = 1. The principal Kirchhoff stresses are

τᵢ = λᵢ ∂W/∂λᵢ − p,

where p is the Lagrange multiplier enforcing incompressibility (with this sign convention). Kirchhoff and Cauchy stress coincide when the volume ratio J is one. The energy derivative expression can use a smooth extension of W off the constraint surface: any ambiguity in its normal derivative contributes only a common hydrostatic term.

For illustration choose d₁ = τ₁ − τ₃ and d₂ = τ₂ − τ₃. These two numbers eliminate p and retain the complete deviatoric principal stress at a given deformation. Indeed,

- dev τ₁ = (2d₁ − d₂)/3,
- dev τ₂ = (2d₂ − d₁)/3,
- dev τ₃ = −(d₁ + d₂)/3.

Their sum is zero, and the reconstructed differences equal the original pair. Other independent pairs of principal stress differences are equivalent representations, provided their uncertainty and comparison metric are transformed consistently. The hydrostatic stress itself cannot be recovered from differences alone.

## Worked example: identical constitutive response under two pressures

Take an incompressible Neo-Hookean solid with shear modulus μ = 10 kPa, W = μ(I₁ − 3)/2, and principal stretches (1.25, 1, 0.8). Their product is exactly one. The stresses are τᵢ = μλᵢ² − p. Two hypothetical pressure values illustrate the cancellation:

| Quantity (kPa) | p = 4 kPa | p = 12 kPa |
| --- | ---: | ---: |
| τ₁ | 11.625 | 3.625 |
| τ₂ | 6.000 | −2.000 |
| τ₃ | 2.400 | −5.600 |
| d₁ | 9.225 | 9.225 |
| d₂ | 3.600 | 3.600 |

In both columns the deviatoric stress is (4.950, −0.675, −4.275) kPa. The pressures are illustrative reactions, not two loadings asserted to obey the same traction boundary conditions. An actual boundary-value problem determines the pressure field through equilibrium and boundary constraints.

Subtracting nominal stresses directly would **not** generally give this result. For coaxial principal loading, the principal first Piola–Kirchhoff stress is Pᵢ = τᵢ/λᵢ. For the example, the nominal stress differences P₁ − P₃ are 6.3 and 9.9 kPa, respectively. The pressure-free comparison is made after conversion to the proper stress measure: λ₁P₁ − λ₃P₃.

## Measurement and uncertainty

If all three principal stresses are available with independent errors of variance s², each of the two differences has variance 2s² and their covariance is s², because both subtract the same third stress. The resulting correlation is one-half. More generally, if Σ is the covariance of the measured principal stresses and D has rows (1, 0, −1) and (0, 1, −1), then the covariance of the differences is DΣDᵀ. This linear propagation assumes a fixed known principal basis and stress conversion; uncertain stretches or directions introduce additional errors.

Many experiments do not measure three local principal stresses. For homogeneous uniaxial tension with traction-free lateral faces, an axial Cauchy stress can supply the axial-to-lateral difference. For heterogeneous specimens, measured reaction forces and displacement fields must be interpreted through an appropriate equilibrium and observation model. A local constitutive fingerprint is not itself an instrument reading. Independent work by Falope (2026) discusses how deformation paths sample the two-dimensional energy domain and illustrates an unequal-biaxial characterization approach using simulated data. It provides complementary motivation for examining deformation coverage rather than assuming that a single conventional test spans the whole domain.

## Connection to the constitutive compatibility atlas

The public 2026 preprint by Asadi and Laksari uses two independent pressure-free principal Kirchhoff stress differences at each of 2,601 parent-domain deformation states, giving a response representation with 5,202 components. It compares incompressible isotropic families using a declared discrepancy and parameter support, retaining all adequate families rather than always selecting a nearest match. The simple reference-to-third-stress representation above explains the underlying pressure elimination; the illustrative covariance calculation is general measurement theory, not the paper's discrepancy criterion. A pressure-free fingerprint removes a hydrostatic nuisance but does not establish unique constitutive identification. It also cannot identify a bulk modulus in an exactly incompressible model or characterize volumetric behavior in a compressible law.

## References

- Asadi, A., and Laksari, K. (2026). *Noise-Aware Constitutive Compatibility Atlas for Hyperelastic Material Characterization*. bioRxiv preprint (not peer reviewed). [DOI 10.64898/2026.10.12.758616](https://doi.org/10.64898/2026.10.12.758616) · [Public full text](https://pmc.ncbi.nlm.nih.gov/articles/PMC13742692/) · [Publication overview](/publications/constitutive-compatibility-atlas/).
- Horgan, C. O., and Murphy, J. G. (2025). *Some Remarks on the Principal Stretch Versus Invariant Formulation for Constitutive Modeling of Incompressible Isotropic Hyperelastic Materials*. Journal of Elasticity 157, article 50. [DOI](https://doi.org/10.1007/s10659-025-10142-8).
- Falope, F. O. (2026). *The full-field coverage characterization over the energy domain of hyperelastic isotropic materials*. Mechanics of Materials 217, 105656. [DOI](https://doi.org/10.1016/j.mechmat.2026.105656) · [Institutional record](https://iris.unimo.it/handle/11380/1400369).

Related: [Constitutive model selection and adequacy](/research/library/constitutive-model-selection/), [Stress discrepancy normalization](/research/library/stress-discrepancy-normalization/), [Constitutive compatibility Q&A](/research/library/questions/atlas/), [all research guides](/research/library/).
