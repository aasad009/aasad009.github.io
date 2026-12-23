---
layout: research-topic
permalink: /research/library/correlated-measurement-noise-inverse-elasticity/
alternate_url: /fa/research/library/correlated-measurement-noise-inverse-elasticity/
lang: en
dir: ltr
title: "Correlated measurement noise in full-field inverse elasticity"
description: "How measurement covariance changes material-parameter uncertainty and information in full-field inverse elasticity, with an analytical ten-observation example and practical covariance checks."
kicker: Mechanics reference library
lede: "A dense displacement field can contain many samples of the same measurement error. The information available for material identification depends on how errors correlate and how the material parameters affect the observations."
---

## Does a denser displacement field always reduce parameter uncertainty?

Not necessarily. Imaging and digital image correlation (DIC) often reuse image information in neighboring displacement estimates. Interpolation, registration and filtering can also produce correlated errors. Treating all reconstructed samples as statistically independent can make a fitted material parameter appear more precise than the measurement supports.

The [stress-constrained PI-UNet study by Asadi and Laksari (2026)](https://doi.org/10.1007/s10439-026-04321-4) investigates voxel-wise recovery of two Mooney–Rivlin parameter fields from synthetic multi-loading strain-derived inputs and boundary reactions. Its spherical-inclusion study perturbs displacement components with Gaussian noise before computing strains and examines stress-field smoothing during training. A future experimental extension needs to characterize measurement covariance as well as noise amplitude. The following example is for a conventional observation-space inverse problem, not a reconstruction of PI-UNet or a description of its loss.

## Covariance-weighted observations

Write the measured observation vector as y = f(θ) + ε. Here θ contains material parameters, f includes the mechanical forward solution and the measurement operator, and ε has zero mean and positive-definite covariance Σ. For Gaussian errors with fixed covariance, the appropriate least-squares objective is

Q(θ) = (y − f(θ))ᵀ Σ⁻¹ (y − f(θ)).

When Σ = LLᵀ is a Cholesky factorization, solve triangular systems to obtain the whitened residual L⁻¹(y − f(θ)); its squared Euclidean norm equals Q. Whitening does not mean smoothing the data. It expresses the residual in coordinates with unit covariance under the assumed noise model.

Near a reference parameter value, let J be the derivative of f with respect to θ. For an unconstrained, identifiable, locally linear problem with known fixed covariance, the generalized least-squares estimator has parameter covariance (JᵀΣ⁻¹J)⁻¹. In a nonlinear problem this is a local approximation; it does not account for constitutive-model discrepancy, systematic bias or uncertainty in Σ. A parameter-dependent covariance also changes the Gaussian likelihood through a log-determinant term.

## Worked example: ten observations with a common error

Consider ten observations of the same scalar parameter θ in consistent normalized units, yᵢ = θ + εᵢ. Let each observation have marginal error standard deviation σ and each distinct pair have correlation ρ, with 0 ≤ ρ < 1. The covariance is Σ = σ²[(1 − ρ)I + ρ11ᵀ]. Symmetry makes the sample mean the generalized least-squares estimator.

Its variance is σ²[1 + 9ρ]/10, so the effective number of independent equally precise observations for this particular mean is n_eff = 10/[1 + 9ρ].

| Pairwise correlation ρ | Mean SD / σ | Effective independent observations | SD relative to independence assumption |
| ---: | ---: | ---: | ---: |
| 0.0 | 0.316 | 10.00 | 1.00 |
| 0.2 | 0.529 | 3.57 | 1.67 |
| 0.5 | 0.742 | 1.82 | 2.35 |
| 0.8 | 0.906 | 1.22 | 2.86 |

At ρ = 0.8, the ten samples contain the same information about their common mean as approximately 1.22 independent observations with the same marginal noise. Assuming independence would underestimate its standard deviation by about 2.86 times. These values are calculated from the assumed covariance, not measured in a tissue experiment.

The effect is not identical for all parameter directions. For two equally noisy observations, the variance of their difference is 2σ²(1 − ρ), whereas the variance of their mean is σ²(1 + ρ)/2. A shared error can cancel in a difference. A single scalar effective sample size is therefore not a universal correction for a multiparameter inverse elasticity problem.

## How to use this in an inverse FEM or imaging workflow

1. Obtain repeat stationary acquisitions and, where practical, repeated loaded acquisitions or calibrated phantom data. Separate reference-image reuse, drift and systematic bias from random errors. Use the same acquisition and reconstruction settings as the intended experiment.
2. Estimate covariance in the observation coordinates actually used for fitting. For a linear preprocessing map A applied to displacement observations, the propagated covariance is AΣᵤAᵀ. For nonlinear strain or stress transformations, a first-order derivative-based approximation or repeated propagation through the full pipeline can be used.
3. When covariance is too large to estimate freely, use a validated structured model (for example a spatial kernel, sparse precision matrix or low-rank shared component plus diagonal noise). Check positive definiteness and residual behavior on independent repeats. Rank-deficient transformations may require restricting the likelihood to a supported subspace rather than inverting a singular matrix.
4. Compare estimates and uncertainty with and without covariance weighting; use independent repeats or synthetic perturbations generated from the fitted covariance to assess coverage. Account for uncertainty in the covariance estimate. Test alternative plausible covariance models rather than claiming precision from one fitted model.
5. For mixed displacement and force measurements, use compatible observation units and calibrate the covariance of the combined vector, including cross-correlation if present. For equilibrium-residual methods, propagate measurement errors through the residual construction rather than directly assigning raw-displacement covariance to stress or force residuals.

In a related study of inverse parameter identification for a biaxial elastoplastic cruciform specimen, [Fayad and colleagues (2025)](https://doi.org/10.1111/str.70007) examine synthetic DIC displacement errors and correct sensitivity-based uncertainty estimates for overlapping image subsets. Their Section 5.6 shows why an independence assumption can misestimate uncertainty; their specific scalar correction is not a general covariance model for hyperelastic imaging. A separate experimental investigation by [Peshave and colleagues (2025)](https://doi.org/10.1007/s40799-024-00758-1) distinguishes spatially varying noise and bias in DIC-based model validation, including errors shared through reuse of a reference image.

The example here assumes the correct model, known positive-definite covariance and a scalar common-mean observation operator. Real displacement fields generally have nonuniform spatial covariance and differing mechanical sensitivities. Neither the example nor the cited independent studies establish the uncertainty or clinical accuracy of the published PI-UNet method.

## Selected references and related guides

- Amirreza Asadi and Kaveh Laksari (2026). [Stress-Constrained Physics-Informed UNet for Voxel-Wise Multiparameter Hyperelastic Inversion in Volumetric Medical Imaging](https://doi.org/10.1007/s10439-026-04321-4). Annals of Biomedical Engineering. [Research overview](/publications/pi-unet/).
- [Noise-aware hyperelastic inverse problems](/research/library/noise-aware-inversion/) — uncertainty in displacement derivatives.
- [Regularization bias and spatial resolution in inverse elasticity](/research/library/regularization-resolution-inverse-elasticity/) — contrast attenuation by quadratic regularization.
- [Fisher information and experimental design for hyperelasticity](/research/library/fisher-information-hyperelasticity/) — parameter sensitivities and experiment selection.

This educational guide is associated with the site author's coauthored research. The analytical example is illustrative and is not a peer-reviewed result.

[All research guides](/research/library/)
