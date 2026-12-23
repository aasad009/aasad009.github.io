---
layout: research-topic
permalink: /research/library/hyperelastic-profile-likelihood/
alternate_url: /fa/research/library/hyperelastic-profile-likelihood/
lang: en
dir: ltr
title: "Profile likelihood for hyperelastic parameter identification"
description: "How to refit nuisance parameters and assess practical identifiability of nonlinear hyperelastic coefficients, with a reproducible one-term Ogden example."
kicker: Mechanics reference library
lede: "A small calibration residual does not tell us how precisely the nonlinear material parameters have been identified."
---

## What can a likelihood profile reveal after fitting?

A nonlinear constitutive fit can look excellent even when a wide range of parameter values predicts nearly the same measured response. The local information matrix is useful for assessing sensitivity near a fit, but its quadratic approximation may miss asymmetric uncertainty, distant competing solutions or effects of parameter bounds.

[Asadi and Laksari's optimal experimental design study (2025)](https://doi.org/10.1016/j.jmbbm.2025.107104) uses the stress–material Jacobian to assess and select loading configurations. Section 2.2, Eq. (6), relates the sensitivity matrix to Fisher information; Section 2.6 compares repeated fits to synthetic noisy uniaxial Mooney–Rivlin data. The procedure below is a complementary post-calibration diagnostic, not a method tested in that paper.

Profile likelihood has been developed for practical and structural identifiability in nonlinear inverse problems by [Raue et al. (2009)](https://doi.org/10.1093/bioinformatics/btp358). Its key operation is to reoptimize all other parameters rather than hold them at their initial best-fit values.

## Deriving the profile

For independent Gaussian stress observations y_i with known standard deviations s_i, define

Q(θ) = Σ_i [(y_i − P_i(θ))/s_i]².

Let q(a) be the minimum of Q over the other admissible parameters with θ_j fixed at a. Define ΔQ(a) = q(a) − min_θ Q(θ). For regular likelihood problems with an interior true parameter, a sufficiently informative sample and the correct observation model, the asymptotic 95% likelihood-ratio cutoff for one parameter is approximately 3.84. This is not an exact finite-sample coverage guarantee, particularly for weak identification or active bounds. A calibrated parametric bootstrap may be needed. A profile is not a Bayesian marginal posterior.

## Worked one-term Ogden example

Use the incompressible isotropic energy convention W = (2μ/α²)(λ₁^α + λ₂^α + λ₃^α − 3), with μ the infinitesimal shear modulus, μ positive and α positive. For homogeneous uniaxial deformation with traction-free lateral faces and lateral stretches λ^(−1/2), the nominal axial stress is P(λ) = μ f(λ, α), where

f(λ, α) = (2/α)[λ^(α−1) − λ^(−α/2−1)].

At fixed α, the least-squares scale has the closed form μ̂(α) = Σ_i f_i y_i/s_i² divided by Σ_i f_i²/s_i², provided this value satisfies the scale constraints. All fits below have positive scale. This avoids a nested numerical optimization for this specific model.

Generate noiseless mean stresses with μ = 1 kPa and α = 4, and assume an additive stress SD of 0.02 kPa for the likelihood. Compare two illustrative sets of three exact stretches: near-reference (1.02, 1.04, 1.06) and wider-range (1.10, 1.30, 1.50). The data are deterministic examples, not measured tissue curves or random noise realizations.

| Fixed exponent α | Near-reference fitted μ (kPa) | Near-reference ΔQ | Wider-range fitted μ (kPa) | Wider-range ΔQ |
| ---: | ---: | ---: | ---: | ---: |
| 0.5 | 1.049 | 0.018 | 1.623 | 156.27 |
| 2 | 1.028 | 0.006 | 1.373 | 64.45 |
| 4 | 1.000 | 0 | 1.000 | 0 |
| 6 | 0.970 | 0.008 | 0.654 | 80.03 |
| 8 | 0.940 | 0.033 | 0.390 | 300.22 |
| 10 | 0.908 | 0.080 | 0.217 | 591.91 |

Scanning α from 0.5 to 10 in steps of 0.001, all sampled near-reference values lie below the illustrative cutoff of 3.841459. For the wider-range data the sampled sublevel set extends approximately from 3.547 to 4.442. The first result does not prove structural non-identifiability: it indicates weak practical discrimination over the specified range and noise model. Nor does the second establish a real-world confidence interval or justify stretching specimens to damage. The difference arises because the leading small-strain term P ≈ 3μ(λ − 1) does not depend on α.

To reproduce the numbers, evaluate f at each candidate exponent, compute μ̂ as above, and sum squared normalized residuals; subtract the minimum (zero for these noiseless data, since the generating exponent is included). The calculation is independent of any proprietary solver.

## Applying the diagnostic to inverse FEM

In a general heterogeneous finite-element inverse problem, replace P_i with the actual predicted observable: reaction force, displacement samples, or another calibrated measurement. Fix one parameter, refit the remaining parameters and nuisance variables under identical mechanical constraints and observation weights, and use continuation with multiple initializations to check for competing minima. Report the search range, active bounds, optimizer tolerances, unsuccessful solves and profile values. If regularization or a prior is added, distinguish the penalized objective from the data likelihood; a narrow penalized profile need not indicate informative observations.

An independent 2026 experimental study, [Discovery of Hyperelastic Constitutive Laws from Experimental Data with EUCLID](https://doi.org/10.1007/s11340-026-01290-6), uses multiple initializations in classical Ogden fits because the exponent enters nonlinearly. This motivates careful optimization, but it does not validate the profile example above. A profile within one model family also cannot establish that other constitutive laws have been excluded; evaluate alternative families and independent loading data separately.

## References and related guides

- Amirreza Asadi and Kaveh Laksari (2025). [Optimal experimental design for repeatable hyperelastic material characterization](https://doi.org/10.1016/j.jmbbm.2025.107104). Journal of the Mechanical Behavior of Biomedical Materials, 170, 107104. [PubMed](https://pubmed.ncbi.nlm.nih.gov/40614648/).
- Raue et al. (2009). [Structural and practical identifiability analysis of partially observed dynamical models by exploiting the profile likelihood](https://doi.org/10.1093/bioinformatics/btp358). Bioinformatics 25, 1923–1929.
- [Fisher information and optimal loading](/research/library/fisher-information-hyperelasticity/)
- [Noise-aware hyperelastic inverse problems](/research/library/noise-aware-inversion/)
- [Constitutive model discrimination](/research/library/model-discrimination/)

This educational guide is associated with the site author's coauthored research. It is not a peer-reviewed article or a new experimental finding.

[All research guides](/research/library/)
