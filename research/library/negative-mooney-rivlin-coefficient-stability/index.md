---
layout: research-topic
permalink: /research/library/negative-mooney-rivlin-coefficient-stability/
alternate_url: /fa/research/library/negative-mooney-rivlin-coefficient-stability/
lang: en
dir: ltr
title: "Can a negative Mooney–Rivlin coefficient produce an unreliable compression response?"
description: "A worked two-parameter Mooney–Rivlin example separates positive initial shear modulus, uniaxial tangent monotonicity and finite-strain material stability."
kicker: Mechanics reference library
lede: "A positive initial modulus and a well-conditioned tensile fit are not sufficient to establish admissibility at larger deformations."
---

## Start with the intended deformation range

A fitted negative coefficient in a hyperelastic energy is not, by itself, an adequate diagnosis of a failed experiment. The combination of coefficients, the chosen energy, and the deformation domain matter. However, extrapolation of a two-parameter Mooney–Rivlin law with a negative coefficient deserves particular scrutiny. A material may appear stiff near the reference state but develop an unacceptable response elsewhere.

Consider the homogeneous incompressible isotropic energy W = C10(I1 − 3) + C01(I2 − 3), in stress units. Under traction-free lateral uniaxial loading with axial stretch λ > 0, the other two stretches are λ⁻¹/². The invariants are I1 = λ² + 2/λ and I2 = 2λ + λ⁻². Here λ = 1 denotes the undeformed state and compression corresponds to λ < 1.

Differentiating the reduced energy yields the tensile-positive nominal stress,

P(λ) = 2(C10 + C01/λ)(λ − λ⁻²).

The initial shear modulus is μ0 = 2(C10 + C01), and the initial axial nominal tangent is P′(1) = 3μ0. Both are positive if C10 + C01 > 0, regardless of whether each coefficient is positive.

## An exact compression-path screen

A further derivative gives

P′(λ) = 2[C10(1 + 2λ⁻³) + 3C01 λ⁻⁴].

Since λ is positive, the sign of this derivative is the sign of C10(λ⁴ + 2λ) + 3C01. For C10 > 0 and −C10 < C01 < 0, the function λ⁴ + 2λ is strictly increasing on positive stretches and the initial tangent is positive. There is exactly one positive root λ* between zero and one, determined by

λ*⁴ + 2λ* = −3C01/C10.

The nominal stress–stretch curve has negative slope below λ* and positive slope above it. Thus the reduced energy fails convexity along this homogeneous free-lateral loading path below λ*. A simple necessary and sufficient screen for strictly positive nominal tangent throughout a specified stretch interval [λ_min, λ_max] is C10(λ_min⁴ + 2λ_min) + 3C01 > 0 under these coefficient assumptions. This is a pathwise criterion only.

## Worked example: a positive initial modulus is not enough

Use hypothetical coefficients C10 = 5 kPa and C01 = −2 kPa. The initial shear modulus is 6 kPa, the initial nominal tangent is 18 kPa, and the compression-path turning point is λ* ≈ 0.55318.

| Axial stretch | Nominal stress P (kPa) | Nominal tangent P′ (kPa) | Cauchy tangent dσ/dλ (kPa) |
| ---: | ---: | ---: | ---: |
| 1.40 | 6.356 | 14.165 | 26.187 |
| 1.00 | 0.000 | 18.000 | 18.000 |
| 0.80 | −3.812 | 19.766 | 12.000 |
| 0.60 | −7.259 | 10.000 | −1.259 |
| 0.55 | −7.516 | −0.928 | −8.026 |
| 0.50 | −7.000 | −22.000 | −18.000 |

For example, a fit checked only between stretches 1 and 1.4 would not reveal the negative nominal tangent at 0.5. Even at stretch 0.6, where the nominal tangent is positive, the Cauchy tangent is negative. This illustrates why the stress measure matters: for incompressible uniaxial loading σ = λP and dσ/dλ = P + λP′. Positive nominal slope does not imply positive incremental Cauchy/logarithmic-strain stiffness.

The values are illustrative calculations, not measured material data. Over stretches 0.50–1.80 in increments of 0.01, central differences of the reduced energy and nominal stress (step 10⁻⁵) agreed with the analytical stress and tangent to maximum absolute errors of 9.6 × 10⁻⁹ and 1.3 × 10⁻⁷ kPa, respectively. Bisection locates the nominal turning point.

## Identifiability and mechanical admissibility are separate checks

The published [Asadi and Laksari (2025) optimal experimental design study](https://doi.org/10.1016/j.jmbbm.2025.107104) uses stress–material Jacobians to quantify how loading configurations affect parameter recovery. Sections 2.2, 2.4 and Table 2 describe this observation framework. An identifiable coefficient vector can still describe an unreliable material response outside the calibration range. The compression example here is an independent educational calculation, not a result reported by that paper; the website author coauthored the paper.

For this linear-in-coefficients law, the nominal tangent constraint at a chosen stretch is a linear inequality in the parameters. It can be checked during or after fitting. If a constrained fit cannot reproduce independent measurements within their uncertainty, report the mismatch and reconsider model adequacy rather than silently relaxing physical constraints or discarding the discrepant data.

The independent [Baaser study on hyperelastic stability landscapes](https://doi.org/10.1007/s10659-025-10183-z) (Journal of Elasticity, 2026, published online December 2025) examines Hill stability across deformation states and presents a negative-coefficient Mooney–Rivlin example. Its full criterion is broader than the nominal axial slope derived here. The [Abaqus 2025 fitting documentation](https://docs.software.vt.edu/abaqusv2025/English/SIMACAETHERefMap/simathe-c-fithyperconst.htm) describes a Drucker stability check based on positive definiteness of the incremental Kirchhoff stress–logarithmic strain relation.

## Before using a calibrated law in finite elements

- Record coefficient units, stress measure and the calibrated and intended deformation domains.
- Check the initial modulus, and screen nominal and Cauchy tangents separately along relevant homogeneous test paths.
- Evaluate the appropriate multidimensional stability or ellipticity conditions for the full constitutive formulation and anticipated states, not merely this uniaxial screen.
- Test independent deformation modes, report violations and check finite-element material-point calculations. Friction, buckling, damage, anisotropy, rate dependence and compressibility can invalidate the homogeneous incompressible calculation.

A passing axial slope is not proof of strong ellipticity, polyconvexity or stable structural equilibrium. Conversely, a negative measured specimen force slope may reflect geometry, damage or fixtures rather than a local constitutive law. Keep model assumptions and experimental evidence separate.

## Further reading

- [Mooney–Rivlin parameter identifiability](/research/library/mooney-rivlin-identifiability/)
- [Why nominal and Cauchy stress weighting differ](/research/library/stress-measure-weighting-hyperelastic-design/)
- [Optimal experimental design for repeatable hyperelastic material characterization (published article)](https://doi.org/10.1016/j.jmbbm.2025.107104)
- [Mechanics reference library](/research/library/)
