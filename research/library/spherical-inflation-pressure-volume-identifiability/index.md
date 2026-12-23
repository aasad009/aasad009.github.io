---
layout: research-topic
permalink: /research/library/spherical-inflation-pressure-volume-identifiability/
alternate_url: /fa/research/library/spherical-inflation-pressure-volume-identifiability/
lang: en
dir: ltr
title: "Can pressure–volume measurements identify two hyperelastic membrane parameters?"
description: "A thin spherical membrane example derives the pressure–volume sensitivity matrix, shows when two inflation levels identify Mooney–Rivlin coefficients, and explains limits for bulge tests."
kicker: Mechanics reference library
lede: "An inverse solver can be fast without being informative. For inflation experiments, the pressure sensitivity at the chosen volume levels determines which material combinations are observable."
---

## Pressure is not the stress measurement

Inflation testing provides a convenient alternative to tensile testing for soft membranes. However, a pressure transducer measures a load per deformed area, not the material's in-plane stress. A suitable forward observation model must incorporate the membrane geometry and equilibrium.

The [published experimental-design study by Asadi and Laksari (2025)](https://doi.org/10.1016/j.jmbbm.2025.107104) develops a stress–material Jacobian approach for choosing loading modes, levels and measurement counts. The pressure observation below is an educational extension of the sensitivity principle, not an inflation experiment reported or validated in that paper. The site author coauthored the original study.

## Derive the pressure sensitivity of a spherical membrane

Consider an initially stress-free thin spherical membrane of reference midsurface radius R and thickness H, with H/R much smaller than one. Assume homogeneous equibiaxial inflation, incompressibility, isotropy, negligible bending and a quasi-static membrane balance. The current radius is r = Rλ and thickness h = Hλ⁻². For a Mooney–Rivlin energy W = C10(I1 − 3) + C01(I2 − 3), traction-free thickness stress in the leading membrane approximation gives the in-plane Cauchy stress

σ = 2C10(λ² − λ⁻⁴) + 2C01(λ⁴ − λ⁻²).

The pressure difference p = 2hσ/r follows from spherical force balance. Therefore

p(λ) = 4(H/R)[C10(λ⁻¹ − λ⁻⁷) + C01(λ − λ⁻⁵)].

The enclosed volume ratio V/V₀ is λ³ in the midsurface thin-shell approximation. Here V is total enclosed volume, not merely added fluid. With known geometry and volume, the sensitivity row of pressure with respect to (C10, C01) is (a, λ²a), where a = 4(H/R)(λ⁻¹ − λ⁻⁷). Both parameters and pressure have stress units.

Two volume levels produce a two-row Jacobian with determinant a₁a₂(λ₂² − λ₁²). Thus two distinct positive stretches above unity give full rank in this ideal linear parameter model. At λ = 1 the sensitivity row vanishes; repeated observations at one fixed nonzero inflation level have rank one regardless of the number of repetitions. Very similar stretches can still be poorly conditioned even when the determinant is nonzero.

## Worked design comparison

Let H/R = 0.02 and the independent Gaussian pressure measurement SD be 0.02 kPa at each prescribed volume; assume exact geometry and volume. Hold the first stretch at 1.10 (V/V₀ = 1.331). Compare three possible second levels. With J the pressure Jacobian, information F = JᵀJ/s², where s is the pressure SD. The unconstrained linear least-squares covariance is F⁻¹ for full rank.

| Second stretch | Second V/V₀ | det F (kPa⁻⁴) | SD C10 (kPa) | SD C01 (kPa) |
| ---: | ---: | ---: | ---: | ---: |
| 1.15 | 1.5209 | 0.1238 | 9.2070 | 7.1950 |
| 1.30 | 2.1970 | 3.4390 | 2.4516 | 1.5684 |
| 1.50 | 3.3750 | 16.0530 | 1.4474 | 0.7245 |

To reproduce these values, stack the two rows, evaluate det F = (det J)²/s⁴ and compute each marginal SD as s times the Euclidean norm of the opposite column divided by the absolute determinant of J. An independent check uses the reference membrane energy U = 4πR²HW and volume V = 4πR³λ³/3: differentiating U with respect to V gives p = (H/R)(dW/dλ)/λ². Central differences of the reduced energy for each unit coefficient at the four stretches agree with the analytical sensitivities to within 2 × 10⁻¹¹ using a stretch step of 10⁻⁵.

These are illustrative calculations, not measured membrane data or a recommendation to inflate any specimen to a given stretch. The larger interval improves information among the three selected candidates under these assumptions; it is not a universal optimum.

## What changes in a real bulge test?

A clamped circular membrane is not a uniformly stretched sphere. Its curvature, stress and stretch may vary spatially; the pressure–volume observation generally needs a numerical forward model. [Hussain and colleagues (2026)](https://doi.org/10.3390/modelling7040175) investigate pressure–volume calibration of Mooney–Rivlin membranes using finite-element-generated data and an ANN surrogate with genetic optimization. They distinguish shear-modulus sensitivity from sensitivity to the normalized material coefficient. Their geometry, simulations and observation operator are distinct from the spherical illustration here.

For a real setup, choose feasible volume levels, compute the pressure sensitivities from the actual geometry, check the smallest singular value and parameter covariance, and validate against independent measurements. An unknown thickness or reference radius can confound stiffness scale; pressure zero, volume calibration, gas compressibility, leaks and shared sensor error can alter the information model. Pressure-controlled loading may encounter limit points; a prescribed-volume calculation does not establish stability, rupture safety or validity of a hyperelastic model at high strain. Time-dependent effects and anisotropy require different assumptions. A surrogate should be checked for derivative accuracy as well as forward prediction error.

## Pressure control changes the observation Jacobian

The preceding example assumes that volume is prescribed and pressure is measured. If pressure is prescribed and stretch (or a displacement related to stretch) is observed instead, the sensitivity matrix must reflect that observation. On a smooth, locally single-valued equilibrium branch, differentiating p(λ, θ) = p_set at fixed p_set gives

∂λ/∂θ = −(∂p/∂θ)/(∂p/∂λ).

For the spherical model above,

∂p/∂λ = 4(H/R)[C10(−λ⁻² + 7λ⁻⁸) + C01(1 + 5λ⁻⁶)].

Thus the pressure-controlled stretch sensitivity can be large near a turning point of the pressure–stretch curve. This is not by itself evidence of a better experiment. Pressure-setting error is also amplified by the inverse slope. With independent small pressure error of SD s_p and stretch error of SD s_λ, first-order propagation gives a stretch residual variance s_λ² + s_p²/(∂p/∂λ)². Equivalently the locally weighted pressure sensitivity row is J_p / sqrt(s_p² + (∂p/∂λ)²s_λ²), up to an overall sign. This equivalence freezes the noise weights at the nominal equilibrium and is not a complete likelihood for nonlinear errors in both variables.

For illustration, use H/R = 0.02, C10 = 10 kPa, C01 = 0.5 kPa, s_p = 0.02 kPa and s_λ = 0.002. The following numbers are calculated, not experimental. The last column is the Euclidean norm of the locally weighted row (units kPa⁻¹); two or more independently directed rows are still required for two-parameter estimation.

| Stretch | Pressure (kPa) | Pressure slope (kPa) | ∂λ/∂C10 (kPa⁻¹) | Propagated stretch SD | Weighted row norm (kPa⁻¹) |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 1.10 | 0.33591 | 2.10418 | −0.01505 | 0.00971 | 2.433 |
| 1.30 | 0.52912 | 0.29456 | −0.16563 | 0.06793 | 4.788 |
| 1.40 | 0.54410 | 0.03786 | −1.30898 | 0.52831 | 5.452 |

For reproducibility, evaluate the pressure and slope formulas at each stretch, use the two-component pressure sensitivity derived above, and apply the chain rule and variance expression. Independent numerical root solves at fixed pressure, with central coefficient perturbations of 10⁻⁶ kPa, agree with both analytic stretch sensitivities within 1.8 × 10⁻⁸ kPa⁻¹ at these three nominal states.

In this particular ideal model the slope first vanishes near λ = 1.42448. At λ = 1.40 the formal propagated stretch SD is much larger than the distance to that turning point: the small-error approximation is not credible there. The row norm in that row is therefore only an algebraic diagnostic, not a reliable information estimate. An equilibrium branch may disappear or become inaccessible under pressure control; apparatus compliance, stability and loading history matter. Do not select an operating pressure from these numbers. For real pressure-controlled tests, simulate the actual observation and controller, check stability and feasible perturbations, and model noise in both commanded and observed variables.

A recent independent example is [Kulshrestha, Goswami and Volokh (2026)](https://doi.org/10.1016/j.ijengsci.2026.104661), whose published abstract describes a coupled inverse finite-element approach using experimental pressure–pole displacement data from clamped membranes. That is a different geometry and inverse method from the spherical calculation here. It illustrates why the measured displacement and equilibrium model must be specified before selecting sensitivity criteria; it does not validate the illustrative numerical values.

See also the [Fisher information guide](/research/library/fisher-information-hyperelasticity/), [unequal biaxial loading guide](/research/library/unequal-biaxial-stretch-identifiability/) and [stretch measurement uncertainty guide](/research/library/stretch-measurement-uncertainty/).

## References

- Amirreza Asadi and Kaveh Laksari (2025). [Optimal experimental design for repeatable hyperelastic material characterization](https://doi.org/10.1016/j.jmbbm.2025.107104). Journal of the Mechanical Behavior of Biomedical Materials, 170, 107104. Published journal article.
- Sabir Hussain, Saif Shakeel, Affan Khan, Mohammad Rashid Zafar, Arshad Hussain Khan, Thimmappa Shetty Guruprasad and Vishwanath Managuli (2026). [Surrogate-Assisted Genetic Optimization for Inverse Identification of Hyperelastic Material Parameters from Membrane Inflation Data](https://doi.org/10.3390/modelling7040175). Modelling, 7(4), 175.

- Rishi Kulshrestha, Mohit Goswami and Konstantin Volokh (2026). [A fully coupled inverse finite-element framework for material parameter calibration of hyperelastic membranes subjected to bulge test](https://doi.org/10.1016/j.ijengsci.2026.104661). International Journal of Engineering Science, 229, 104661. Published December 1, 2026; abstract and bibliographic record consulted.

[All research guides](/research/library/)
