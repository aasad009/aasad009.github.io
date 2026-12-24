---
layout: research-topic
permalink: /research/library/invariant-diagonal-blind-coefficient/
alternate_url: /fa/research/library/invariant-diagonal-blind-coefficient/
lang: en
dir: ltr
title: "Why can planar and simple shear miss an entire polynomial hyperelastic coefficient?"
description: "A worked second-order invariant polynomial shows an exactly invisible coefficient in planar and simple shear, and explains why uniaxial loading near the reference state can still provide weak sensitivity."
kicker: Mechanics reference library
lede: "A larger number of observations along the same invariant path cannot identify a coefficient whose stress sensitivity is exactly zero on that path."
---

This is an author-associated educational mechanics example, not a new experimental result or a peer-reviewed study. The website author coauthored the cited optimal experimental design article.

## A blind direction in a second-order polynomial

Consider homogeneous isotropic incompressible hyperelasticity with principal stretches λ₁λ₂λ₃ = 1. Let I₁ = tr B and I₂ = tr B⁻¹, where B = FFᵀ (the expression for I₂ here uses incompressibility). Set x = I₁ − 3 and y = I₂ − 3. Compare the two-parameter Mooney–Rivlin energy with an illustrative extension:

W₀ = C10 x + C01 y,

W = W₀ + A(x − y)².

All three coefficients have stress units. The added term corresponds to the direction (C20, C11, C02) = (A, −2A, A) in the conventional second-order invariant polynomial. This is an algebraic example, not a recommendation that this polynomial is stable over every deformation.

For an incompressible isotropic invariant law, the Cauchy stress can be written as σ = −pI + 2W₁B − 2W₂B⁻¹, with p absorbing arbitrary hydrostatic terms and Wᵢ = ∂W/∂Iᵢ. Writing D = I₁ − I₂, the added term changes W₁ by 2AD and W₂ by −2AD. The stress increment, up to a common hydrostatic reaction, is therefore 4AD(B + B⁻¹).

If D = 0, the added energy and both of its invariant derivatives vanish. All pressure-free stress components agree with those of the baseline law, for every value of A. In the same homogeneous deformation with an identical pressure-fixing boundary condition, the corresponding stresses agree as well.

## Why both shear modes are blind

In planar tension (often called pure shear in material test documentation), the principal stretches are (λ, 1, λ⁻¹). Both invariants equal λ² + 1 + λ⁻². In ideal homogeneous simple shear of amount γ, both invariants equal 3 + γ². These are different deformation descriptions but each stays on the invariant diagonal I₁ = I₂.

Consequently, every stress–material Jacobian row associated with the added coefficient A is zero in either mode, including normal stress observations. No increase in the number of shear amplitudes, normal force channels or improvement in stress precision will recover that coefficient from these ideal stress tests alone. This is stronger than the familiar shear-only ambiguity between C10 and C01: normal stress measurements can separate those baseline coefficients in suitable fixtures, but cannot reveal this particular added term.

A perturbation away from the diagonal, or an incremental stiffness measurement that probes an off-path deformation direction at a non-reference state, is a different observation and need not share this limitation.

## What changes in uniaxial loading?

For traction-free lateral uniaxial deformation, the stretches are (λ, λ⁻¹/², λ⁻¹/²). Now

I₁ = λ² + 2/λ, and I₂ = 2λ + λ⁻²,

D = (λ − 1)³(λ + 1)/λ²,

D′ = 2λ − 2 − 2/λ² + 2/λ³.

The axial tensile-positive nominal stress is the derivative of the reduced energy. Hence

P₀ = 2(C10 + C01/λ)(λ − λ⁻²),

P − P₀ = 2AD D′.

The sensitivity to A is 2D D′. Near the reference state, with e = λ − 1, D = 2e³ + O(e⁴), so P − P₀ = 24Ae⁵ + O(e⁶). An off-diagonal uniaxial path can therefore be mathematically informative yet almost insensitive near λ = 1.

Use hypothetical values C10 = 3 kPa, C01 = 2 kPa and A = 5 kPa. The baseline and extended models share initial shear modulus 10 kPa. The following values hold the baseline coefficients fixed to isolate the added term:

| Axial stretch | Baseline nominal stress (kPa) | Added nominal stress (kPa) |
| --- | ---: | ---: |
| 0.70 | −15.7067 | −1.0766 |
| 0.80 | −8.3875 | −0.0858 |
| 1.00 | 0.0000 | 0.0000 |
| 1.10 | 2.6361 | 0.0009 |
| 1.20 | 4.7185 | 0.0206 |
| 1.40 | 7.8810 | 0.3985 |
| 1.50 | 9.1481 | 0.9774 |
| 1.80 | 12.2623 | 5.8656 |

With a hypothetical nominal-stress noise standard deviation of 0.05 kPa, the added stress at stretch 1.2 is below one standard deviation, while at 1.5 it exceeds nineteen standard deviations. This comparison is not a significance test and assumes known baseline coefficients and exact stretches. Jointly refitting C10 and C01 can reduce the distinguishable difference; evaluate the full noise-weighted Jacobian or held-out predictions to account for that.

Central differences of the added reduced energy over stretches 0.70–1.80 (increment 0.01, differentiation step 10⁻⁵) agreed with its analytical nominal-stress increment to within 8.0 × 10⁻⁹ kPa.

## How to use this insight in calibration

The published Asadi and Laksari (2025) study describes the stress–material Jacobian and stress observations for different loading modes (Section 2.2 and Table 2). That framework provides a natural diagnostic for the zero sensitivity column derived here. The example is an independent educational extension, not a model tested in the paper. The 2026 work of Falope on coverage of the strain-energy domain provides complementary motivation for examining kinematic paths instead of merely counting test types.

- Plot the invariant coordinates reached by each measured deformation, rather than assuming different fixture names imply different information.
- Compute the sensitivity matrix of the actual measured forces or stresses. Use known measurement covariance and suitable parameter scaling.
- Seek independent off-diagonal states if a shear-only calibration is structurally blind; verify feasibility, safety, reversibility and instrument resolution before selecting stretches.
- Refit all unknown coefficients and validate against independent deformation states. Check mechanical admissibility over the intended domain; the added nonnegative energy is not a proof of ellipticity or structural stability.

Anisotropy, compressibility, rate dependence and inhomogeneous strain fields can alter the observation model. The exact blind-direction result concerns the specified homogeneous isotropic incompressible polynomial under the stated stress measurements. It does not imply that all shear tests are uninformative for every constitutive model.

## References

- Asadi, A., and Laksari, K. (2025). *Optimal experimental design for repeatable hyperelastic material characterization*. Journal of the Mechanical Behavior of Biomedical Materials 170, 107104. [DOI 10.1016/j.jmbbm.2025.107104](https://doi.org/10.1016/j.jmbbm.2025.107104) · [Publication overview](/publications/optimal-experimental-design/).
- Falope, F. O. (2026). *The full-field coverage characterization over the energy domain of hyperelastic isotropic materials*. Mechanics of Materials 217, 105656. [DOI 10.1016/j.mechmat.2026.105656](https://doi.org/10.1016/j.mechmat.2026.105656) · [Institutional abstract](https://iris.unimo.it/handle/11380/1400369).
- [Abaqus 2025: Fitting of hyperelastic and hyperfoam constants](https://docs.software.vt.edu/abaqusv2025/English/SIMACAETHERefMap/simathe-c-fithyperconst.htm), polynomial strain energy and stress equations.

Related: [Simple shear and normal force identifiability](/research/library/simple-shear-normal-force-identifiability/), [Unequal biaxial stretch identifiability](/research/library/unequal-biaxial-stretch-identifiability/), [Parameter scaling and Jacobian conditioning](/research/library/parameter-scaling-jacobian-conditioning/).
