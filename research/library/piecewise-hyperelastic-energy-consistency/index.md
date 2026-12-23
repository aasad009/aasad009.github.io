---
layout: research-topic
permalink: /research/library/piecewise-hyperelastic-energy-consistency/
alternate_url: /fa/research/library/piecewise-hyperelastic-energy-consistency/
lang: en
dir: ltr
title: "Energy consistency in piecewise hyperelastic calibration"
description: "Check stored-energy continuity, stress and tangent consistency when fitting different deformation regimes of an incompressible hyperelastic material."
kicker: Mechanics reference library
lede: "A small constitutive example shows why fitting separate stretch ranges is not the same as defining one differentiable stored-energy law for finite-element simulation."
---

## Why segment-wise fitting needs an additional check

Different deformation ranges can favor different coefficients in a simple hyperelastic model. For example, Fan and colleagues' [2026 study of silicone rubber](https://doi.org/10.3390/ma19132789) investigates piecewise Neo-Hookean fitting and reports a practical calibration strategy for large deformation. A separate question is how to construct a single energy function from such fits for use in an arbitrary deformation history. The following example is an independent educational derivation, not a reproduction or criticism of that paper's implementation.

The [experimental-design study by Asadi and Laksari (2025)](https://doi.org/10.1016/j.jmbbm.2025.107104) derives stress from energy functions for several loading modes (Table 2), and relates stress observations to material parameters through a sensitivity matrix (Section 2.2, Eqs. 1–6). Its synthetic calibration examples concern prescribed constitutive families, not the piecewise energy construction below. Its useful connection here is that both the forward stress law and the loading protocol must be specified before assessing parameter identifiability.

## Three ways to switch coefficients

Consider an incompressible isotropic generalized Neo-Hookean energy W(q), where q = I1 − 3 and I1 is the first invariant of the right Cauchy–Green tensor. Here q is dimensionless and W has units of stress. For a deformation gradient F with determinant one, the Cauchy stress is −p I + 2W'(q) B, with B = F Fᵀ and p the incompressibility multiplier. This invariant-based example does not depend on which loading direction produced q.

Suppose a fit suggests slope C_a = 0.5 kPa for q below q* = 1, and C_b = 0.8 kPa above it.

- Direct switching: W = C_a q below q*, W = C_b q above it. The two limiting energy values at q* are 0.5 and 0.8 kPa. Such a discontinuous potential is unsuitable as a classical differentiable hyperelastic law at the interface.
- Offset switching: W = C_a q below q*, W = C_a q* + C_b(q − q*) above it. Energy is continuous but its slope jumps from 0.5 to 0.8 kPa. A classical stress derivative is not defined at the interface.
- Smooth slope transition: construct a continuous slope c(q), then define W(q) = integral from 0 to q of c(s) ds. This makes W'(q) = c(q), rather than the derivative of a product of a fitted coefficient and q.

For the third option, set q0 = 0.8, q1 = 1.2 and Δ = q1 − q0. Inside the interval let t = (q − q0)/Δ and c(q) = C_a + (C_b − C_a)(3t² − 2t³). Outside the interval use constant c = C_a or C_b, respectively. The integrated energy within the interval is

W(q) = C_a q + (C_b − C_a) Δ (t³ − t⁴/2).

Below q0 use W = C_a q; above q1 continue linearly from W(q1) with slope C_b. Both c and dc/dq are continuous at the endpoints, so this energy is twice continuously differentiable. This is not, by itself, a proof of stability for a general material model.

## Worked numbers

For these illustrative coefficients (not fitted experimental values):

| q | Smooth energy W (kPa) | Slope W' (kPa) | Curvature W'' (kPa) |
| ---: | ---: | ---: | ---: |
| 0.8 | 0.40000 | 0.500 | 0.000 |
| 1.0 | 0.51125 | 0.650 | 1.125 |
| 1.2 | 0.66000 | 0.800 | 0.000 |
| 1.4 | 0.82000 | 0.800 | 0.000 |

In homogeneous uniaxial tension with traction-free lateral surfaces, q = λ² + 2/λ − 3 and the nominal axial stress is P = 2W'(q)(λ − λ⁻²). Its derivative with respect to λ includes both the derivative of the geometric factor and the derivative of W'(q). In a finite-element implementation, use the consistent material tangent derived from the chosen potential, not a tangent that treats the changing coefficient as a constant.

For a deformation-dependent coefficient used directly in W = C(q)q, the slope would instead be C(q) + qC'(q). Thus prescribing a coefficient as a desired stress slope and substituting that coefficient into a standard constant-coefficient energy are generally different operations.

## How to evaluate a segmented model before using it

1. Decide whether the switching variable is an objective deformation invariant or a history-dependent variable. A history-dependent law may require internal variables and a dissipation model rather than a purely hyperelastic potential.
2. Derive stresses and tangents from the actual energy and test the interfaces numerically with one-sided values and finite differences.
3. Verify the model's admissible deformation domain and stability separately; smoothness does not guarantee ellipticity or numerical convergence in every loading configuration.
4. Include measurements inside and outside the transition region when estimating its location or width. Check the singular values of a consistently scaled stress–parameter sensitivity matrix; an unobserved transition may be poorly identifiable.
5. Validate predictions on independent deformation modes, not only the segment-wise residuals of the fitted uniaxial data. Check the constitutive routine on a single finite element before applying it to a complex geometry.

This example is limited to incompressible isotropic invariant-based elasticity. It does not address compressibility, anisotropy, Mullins effects, viscoelasticity or experimental evidence of a specific physical transition. The smoothing interval and coefficients are illustrative and must not be treated as measured material properties.

## References and related guides

- Amirreza Asadi and Kaveh Laksari (2025). [Optimal experimental design for repeatable hyperelastic material characterization](https://doi.org/10.1016/j.jmbbm.2025.107104). Journal of the Mechanical Behavior of Biomedical Materials, 170, 107104. Published research article.
- Fan et al. (2026). [Piecewise Parameter Optimization of the Neo-Hookean Model for Hyperelastic Silicone Rubber with Large Deformation](https://doi.org/10.3390/ma19132789). Materials, 19, 2789.
- [Mooney–Rivlin parameter identifiability](/research/library/mooney-rivlin-identifiability/)
- [Fisher information and optimal loading](/research/library/fisher-information-hyperelasticity/)
- [Nested hyperelastic models](/research/library/nested-hyperelastic-models/)
