---
layout: research-topic
permalink: /research/library/stretch-measurement-uncertainty/
alternate_url: /fa/research/library/stretch-measurement-uncertainty/
lang: en
dir: ltr
title: "How stretch measurement uncertainty affects hyperelastic calibration"
description: "Propagate stretch and nominal-stress errors into local sensitivity weights for hyperelastic experiments, with a worked Mooney–Rivlin example."
kicker: Mechanics reference library
lede: "A practical error-propagation guide for displacement-controlled hyperelastic tests when the measured stretch is not exact."
---

## Why force accuracy alone is not sufficient

In a displacement-controlled test, the imposed stretch and the stretch actually experienced by the specimen can differ. Grip slip, machine compliance, reference-length errors and tracking noise can affect the kinematic measurement. A small stretch error can cause a substantial stress prediction error when the stress–stretch curve is steep. The experimental design should therefore consider both the sensitivity to material parameters and the accuracy of the deformation measurement.

The [stress–material Jacobian framework of Asadi and Laksari](https://doi.org/10.1016/j.jmbbm.2025.107104) evaluates how measured stresses depend on constitutive parameters for candidate loading configurations. Section 2.2 and Eq. (6) connect local stress sensitivities to information; Section 2.6 evaluates synthetic uniaxial data with stress noise. The following first-order uncertainty calculation is an educational extension, not an experiment or a noise model validated by that study.

## Propagate the two measurement errors

Let the true stretch be λ and the predicted nominal stress be P(λ; θ), for material parameters θ. Suppose the measured stretch is λ_m = λ + e_λ and the measured stress is P_m = P(λ; θ) + e_P. For small errors, the residual computed using measured stretch is

P_m − P(λ_m; θ) ≈ e_P − P_λ e_λ,

where P_λ is the derivative with respect to stretch, evaluated at the candidate nominal state. If the errors are independent, centered, and have standard deviations s_P and s_λ, the approximate residual variance is s_eff² = s_P² + P_λ²s_λ². If they are correlated, subtract 2P_λ Cov(e_P, e_λ) from this expression.

For design screening, evaluate the material sensitivity row j = ∂P/∂θ and the residual variance at a stated nominal parameter vector. With independent measurement pairs, the local weighted sensitivity contribution is jᵀj/s_eff². This is a frozen-weight, first-order approximation, not the exact Fisher information for a parameter-dependent covariance or a full errors-in-variables likelihood.

## Worked Mooney–Rivlin example

Assume a homogeneous isotropic incompressible specimen with traction-free lateral faces under uniaxial stretch. Use W = C10(I1 − 3) + C01(I2 − 3), with C10 = 0.6 kPa and C01 = 0.4 kPa. Nominal stress and its stretch derivative are

- P = 2[C10(λ − λ⁻²) + C01(1 − λ⁻³)].
- P_λ = 2[C10(1 + 2λ⁻³) + 3C01λ⁻⁴].

For illustration, let the independent additive stress standard deviation be 0.02 kPa and stretch standard deviation be 0.005 (dimensionless). These are selected example values, not reported instrument specifications.

| Stretch λ | P_λ (kPa) | Effective residual SD (kPa) | Weight relative to stress-only model |
| ---: | ---: | ---: | ---: |
| 1.05 | 5.248 | 0.0330 | 0.367 |
| 1.25 | 3.412 | 0.0263 | 0.579 |
| 1.50 | 2.385 | 0.0233 | 0.738 |
| 2.00 | 1.650 | 0.0216 | 0.855 |

The relative weight is s_P²/s_eff². Smaller weights mean that treating stretch as exact would overstate the corresponding local weighted sensitivity. This does not mean that small stretches are always inferior: the material sensitivity row also varies with stretch, and the whole design matrix determines parameter separability.

## Runnable extension: shared reference-length uncertainty

If all stretches use the same measured reference length, write L₀,m = L₀(1 + δ), with centered small relative error δ of standard deviation s_ref. With independently measured current lengths, the common stretch error is approximately −λᵢδ. In the stress residual its contribution is +λᵢP_λ,i δ. Let gᵢ = λᵢP_λ,i. Under independent additional stress and stretch errors, the frozen first-order residual covariance is Σ = diag(s_P² + P_λ,i² s_λ²) + s_ref² ggᵀ. This describes a random reference-length error across independent realizations of an otherwise identical measurement protocol, not an unknown fixed bias or a full likelihood. The reference area is assumed independently known.

Download [stretch-covariance.js](stretch-covariance.js), a dependency-free Node.js example. It whitens the material Jacobian using a Cholesky factor of Σ and computes the two-parameter information determinant by summing squared row minors. The default uses the four stretches and coefficients above, independent stretch SD 0.005, stress SD 0.02 kPa, and a shared reference-length relative SD 0.005 (0.5%). Compare the full covariance with a diagonal approximation that preserves exactly the same marginal residual variances:

| Assumption | Local information determinant (kPa⁻⁴) |
| --- | ---: |
| Exact reference length, independent residual noise | 11820153.02653 |
| Shared reference length, full covariance | 4923934.39760 |
| Same marginal variances, off-diagonals discarded | 4599706.97895 |

The diagonal/full determinant ratio is 0.934 for this synthetic example. Discarding correlations can change both the precision magnitude and the shape of the inferred covariance ellipse; the direction of the change is not universal. Repeating measurements that share an error source is not equivalent to collecting independent measurements. The reference uncertainty is small and centered here; a substantial or fixed unknown reference error should be explicitly estimated or constrained using independent measurements. These are illustrative calculations rather than experimental findings or a validation of the OED paper.

Run `node stretch-covariance.js` for the default and `node stretch-covariance.js --test` for 17 regression checks. The numerical core was executed in a JavaScript runtime; the separate Node CLI wrapper has not been independently invoked. [README](stretch-covariance-README.txt) · [MIT license](stretch-covariance-LICENSE.txt) · [Software citation metadata](stretch-covariance-CITATION.cff).

As complementary experimental context, Abbasi et al. (2026), [Discovery of Hyperelastic Constitutive Laws from Experimental Data with EUCLID](https://doi.org/10.1007/s11340-026-01290-6), *Experimental Mechanics*, 66, 877–908, compares constitutive identification with experimental force and displacement observations. That work does not validate this particular shared-reference covariance approximation.

## How to use this in a test plan

1. Calibrate force, reference area and the local stretch measurement; estimate their errors with appropriate repeated measurements.
2. Establish feasible loading modes and limits that avoid slip, damage, loss of contact or unwanted time dependence.
3. Evaluate the stress and material sensitivities at plausible parameter values, not merely at a single best fit, when the error weights depend on those parameters.
4. Compare candidate designs using the singular values of the whitened sensitivity matrix, with fixed parameter scaling and the appropriate observation covariance.
5. If reference length or area is shared across measurements, account for the resulting cross-measurement correlations. If kinematic errors are substantial or systematic, use a joint latent-deformation or errors-in-variables model rather than simply increasing diagonal stress variance.
6. Check repeatability and predictive accuracy on independent load data. A small residual alone cannot distinguish measurement error from an inadequate constitutive model.

For nonuniform specimens, strain uncertainty can also arise when spatial displacement measurements are differentiated. Nowak and colleagues (2026) use digital image correlation and virtual work for finite-strain parameter identification of polyurethane adhesive, with a specimen geometry chosen to produce heterogeneous deformation. Their observation operator is not the homogeneous nominal-stress model above; its noise propagation and validation need to be designed separately.

## References and related guides

- Amirreza Asadi and Kaveh Laksari (2025). [Optimal experimental design for repeatable hyperelastic material characterization](https://doi.org/10.1016/j.jmbbm.2025.107104). Journal of the Mechanical Behavior of Biomedical Materials, 170, 107104 (published research article). [PubMed record](https://pubmed.ncbi.nlm.nih.gov/40614648/).
- Marcin Nowak et al. (2026). [Finite-strain identification of hyperelastic polyurethane adhesive using the virtual fields method](https://doi.org/10.1016/j.compstruc.2026.108356). Computers & Structures, 330, 108356.
- [Fisher information and optimal loading](/research/library/fisher-information-hyperelasticity/)
- [Mooney–Rivlin parameter identifiability](/research/library/mooney-rivlin-identifiability/)
- [Noise-aware hyperelastic inverse problems](/research/library/noise-aware-inversion/)

This educational guide is associated with the site author's coauthored research. It is not a peer-reviewed article. The numerical example is analytical and is not an experimental result.

[All research guides](/research/library/)
