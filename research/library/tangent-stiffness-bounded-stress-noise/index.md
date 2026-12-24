---
layout: research-topic
permalink: /research/library/tangent-stiffness-bounded-stress-noise/
alternate_url: /fa/research/library/tangent-stiffness-bounded-stress-noise/
lang: en
dir: ltr
title: "Estimating hyperelastic tangent stiffness under bounded stress noise"
description: "A centered shear increment illustrates the trade-off between stress measurement noise and finite-increment bias, and how to compare compatible constitutive responses."
kicker: Mechanics reference library
lede: "A smaller deformation increment is not always a more accurate stiffness measurement. Quantify both measurement error and finite-increment bias."
---

This author-associated educational calculation contains no new experimental data. It is motivated by Asadi and Laksari's [Noise-Aware Constitutive Compatibility Atlas for Hyperelastic Material Characterization](https://doi.org/10.64898/2026.10.12.758616) (bioRxiv preprint, 2026, not peer reviewed). The Atlas considers the set of constitutive families consistent with a prescribed response comparison and tolerance. The derivative-error construction below is general mechanics and numerical analysis, not a result or procedure reported in the Atlas.

## What does a small shear increment measure?

For homogeneous simple shear of an incompressible isotropic hyperelastic solid, let τ(γ) denote Cauchy shear stress in kPa and γ the dimensionless shear amount. The path tangent at a fixed deformation γ₀ is τ′(γ₀). It is not the secant stiffness τ(γ₀)/γ₀, nor the full fourth-order constitutive tangent needed in a finite-element implementation.

Suppose two stress observations y₊ and y₋ are made at known shear amounts γ₀ + h and γ₀ − h, with h > 0. Each observation has a deterministic absolute error bound δ in kPa. Estimate the path tangent by Dₕ = (y₊ − y₋)/(2h).

If the stress function has three continuous derivatives and its third derivative has magnitude at most M throughout this interval, Taylor's theorem bounds the finite-increment bias by Mh²/6. The two measurement errors contribute at most δ/h, by the triangle inequality. Consequently,

**The magnitude of Dₕ − τ′(γ₀) is at most B(h) = Mh²/6 + δ/h.**

The interval from Dₕ − B(h) to Dₕ + B(h) is a conditional deterministic uncertainty interval, not a confidence interval. It assumes accurate knowledge of deformation, a common material state and a defensible derivative bound. A constant stress offset cancels if it is genuinely identical in both readings; arbitrary errors within the two bounds need not cancel.

## Worked example: same stress, different tangent

Compare fixed hypothetical Neo-Hookean and second-order Yeoh instances with energies W in kPa. Use I₁ − 3 = γ² in simple shear:

- Neo-Hookean: W = 5.5(I₁ − 3), so τ = 11γ and τ′ = 11 kPa.
- Yeoh: W = 5(I₁ − 3) + (I₁ − 3)², so τ = 10γ + 4γ³ and τ′ = 10 + 12γ² kPa.

At γ₀ = 0.5 both predict 5.5 kPa, but their path tangents are 11 and 13 kPa. The third derivative of the Yeoh stress is 24 kPa per unit shear cubed; the Neo-Hookean derivative is zero. For this two-instance example, M = 24 is valid for both. Set the illustrative per-reading bound δ = 0.02 kPa.

| Half-increment h | Exact Yeoh centered secant (kPa) | Maximum tangent error B(h) (kPa) |
| ---: | ---: | ---: |
| 0.0200 | 13.0016 | 1.0016 |
| 0.1000 | 13.0400 | 0.2400 |
| 0.1357 | 13.0737 | 0.2210 |
| 0.2000 | 13.1600 | 0.2600 |

Here the exact centered secant equals 13 + 4h²; the listed error bound includes both its bias and the permitted observation errors. At h = 0.1, if the measurements equal the synthetic Yeoh stresses, the interval is [12.80, 13.28] kPa. Even under the worst permitted perturbation of those two measurements its lower endpoint is at least 12.60 kPa. The fixed 11 kPa Neo-Hookean tangent is excluded under the stated bound. The Yeoh tangent remains within the interval.

This does not exclude all Neo-Hookean coefficients using only tangent data. A freely refitted modulus can match a different tangent; test that same coefficient against all stress observations, including the center measurement, before declaring a family incompatible.

## How should the increment be selected?

For positive δ and M, differentiating B gives its minimum at h = (3δ/M)^(1/3). In the example this is approximately 0.13572, with B ≈ 0.22104 kPa. Taking h much smaller amplifies worst-case stress error; taking it larger raises the bias bound. Restrict h to the accessible deformation range and any maximum permissible increment. The optimal value minimizes this particular conservative error bound, not necessarily the cost of an experiment or statistical estimator variance.

If no justified bound M is available, do not infer a certified tangent interval from this expression. Instead, compare candidate predictions directly with the two bounded stress readings. The same principle applies to a whole constitutive family: check whether a common parameter instance satisfies every raw stress constraint. For nonlinear parameter maps this can require a numerical feasibility calculation. The [bounded-error parameter feasibility guide](/research/library/bounded-error-parameter-feasibility/) illustrates the linear-in-coefficients case.

## What this does and does not establish

Stress and incremental stiffness are distinct response quantities. A tangent measured along one deformation path does not identify the full material Jacobian, guarantee ellipticity, or establish accuracy in another loading mode. Independently characterize strain resolution, specimen repeatability, relaxation, preconditioning, geometry and instrument noise before applying the estimate. Differencing time-dependent measurements may mix material stiffness with viscous or history-dependent effects.

A complementary recent study by Enakoutsa and Li explicitly distinguishes constitutive stresses and tangent moduli in a variationally trained neural hyperelastic representation. Its abstract describes analytic differentiation of the representation and separate numerical ellipticity monitoring. That is a different setting from estimating a tangent from two noisy physical stress observations; it is not validation of the synthetic example here.

## References and related resources

- Asadi, A., and Laksari, K. (2026). Noise-Aware Constitutive Compatibility Atlas for Hyperelastic Material Characterization. bioRxiv preprint, posted October 14, 2026. [DOI 10.64898/2026.10.12.758616](https://doi.org/10.64898/2026.10.12.758616) · [Publication page](/publications/constitutive-compatibility-atlas/).
- Enakoutsa, K., and Li, A. (2026). An input-convex physics-informed constitutive artificial neural network for finite hyperelasticity: architecture, approximation scope, and variational identifiability. Acta Mechanica. [DOI 10.1007/s00707-026-04864-6](https://doi.org/10.1007/s00707-026-04864-6). The comparison above is based on the public abstract.

Related: [Initial shear modulus and finite-strain stiffening](/research/library/shear-modulus-versus-finite-strain-stiffening/), [Finite-grid discrepancy bounds](/research/library/finite-grid-constitutive-discrepancy/), [All research guides](/research/library/).
