---
layout: research-topic
permalink: /research/library/noise-aware-inversion/
alternate_url: /fa/research/library/noise-aware-inversion/
lang: en
dir: ltr
title: "Noise-aware hyperelastic inverse problems"
description: "Technical guide to noise-aware hyperelastic inverse problems: methods, assumptions and primary research."
kicker: Mechanics reference library
lede: "Technical guide to noise-aware hyperelastic inverse problems: methods, assumptions and primary research."
---

## Governing concepts

Measurement errors propagate through the observation map and can be amplified in poorly conditioned directions. Local covariance estimates describe a fitted family under assumptions, but cannot establish that alternative families are excluded.

## Research evidence and limitations

Specify noise magnitude and units, parameter scaling, discrepancy norm, tolerance and observation operator. OED investigates repeatability, PI-UNet investigates displacement noise and the atlas preprint investigates family compatibility. Evaluate independent loading rather than only calibration residuals.

## Why displacement resolution and strain uncertainty must be considered together

For a one-dimensional illustration, estimate the displacement gradient at an interior point using the central difference (uᵢ₊₁ − uᵢ₋₁)/(2h), where h is the physical sample spacing. If the two displacement observations have independent zero-mean errors of equal standard deviation σᵤ, the gradient error has standard deviation σᵤ/(√2 h). This is the uncertainty from measurement noise alone, not a total error bound: discretization bias, registration errors and spatial correlations also matter.

For σᵤ = 50 μm, a fixed illustrative displacement uncertainty:

| Spacing h | Gradient-noise standard deviation |
| --- | ---: |
| 2 mm | 0.0177 |
| 1 mm | 0.0354 |
| 0.5 mm | 0.0707 |

These dimensionless values are analytical examples, not experimental measurements. Finer sampling does not necessarily improve derivative accuracy at fixed displacement uncertainty. With correlation ρ between the two measurement errors, the variance becomes σᵤ²(1 − ρ)/(2h²); filtering and interpolation can also correlate gradient errors across locations. A covariance model for the raw displacement data cannot automatically be reused for strain or stress residuals.

The [published stress-constrained PI-UNet study by Asadi and Laksari (2026)](https://doi.org/10.1007/s10439-026-04321-4) evaluates synthetic displacement perturbations of 0, 50 and 100 μm and Gaussian smoothing of the first Piola–Kirchhoff stress during training. Its spherical-inclusion results demonstrate a trade-off between reconstruction error and interface localization: stronger smoothing can improve some error measures while degrading geometric agreement. Its tested filter widths are benchmark-specific, not recommendations for every imaging modality. The central-difference illustration above explains one source of noise amplification; it does not reproduce the network's training or establish an optimal smoothing width.

A related 2026 study, [A Force-Based Identification Scheme for Constitutive Parameters Regularized by Admissible Elemental Internal Forces](https://doi.org/10.1002/eng2.70767), analyzes the sensitivity of force-based inverse objectives to displacement uncertainty and tests an alternative regularized formulation on numerical examples. This is a distinct inverse method, not independent validation of PI-UNet.

For a new experiment, estimate displacement uncertainty and spatial correlations from repeat acquisitions or a calibrated imaging phantom; report physical sampling spacing and effective resolution; compare smoothing or regularization choices on independent load data when available; and separately evaluate parameter uncertainty and interface localization. A stable fit under a chosen constitutive law does not establish that the law is adequate.

## Can unbiased displacement noise create biased finite strain?

Yes. Differentiation is linear on a fixed stencil, but finite-strain formation is quadratic. In reference coordinates write the estimated gradient as F̂ = F + A, where F is the true deformation gradient and A is a random gradient error with zero mean. For the Green–Lagrange strain E = (FᵀF − I)/2,

Ê − E = (FᵀA + AᵀF + AᵀA)/2.

Taking an ensemble mean leaves a positive-semidefinite bias tensor equal to one half of the mean of AᵀA. The result requires zero-mean gradient error and finite second moments, not Gaussian noise. It does not imply that every component of strain or every constitutive estimate is biased upward. The corresponding unmodified left Cauchy–Green tensor B = FFᵀ has a mean error equal to the mean of AAᵀ; volumetric normalization, determinants, stress and material inversion are additional nonlinear operations to which these exact bias expressions do not directly apply.

### A zero-motion check with physical units

Reuse the central-difference example above: a stationary specimen, independent zero-mean displacement errors with SD 0.05 mm, and noise in only one axial gradient component. Then F̂ has axial entry 1 + a, other diagonal entries one and off-diagonal entries zero. The apparent axial Green–Lagrange strain is a + a²/2. Its expected value is σₐ²/2 = σᵤ²/(4h²).

| Physical spacing h | Mean apparent axial strain | Mean apparent strain in percent |
| ---: | ---: | ---: |
| 2 mm | 0.0001563 | 0.01563% |
| 1 mm | 0.0006250 | 0.06250% |
| 0.5 mm | 0.0025000 | 0.25000% |

The means can also be reproduced exactly with four equally probable endpoint error combinations: take each endpoint error independently as ±0.05 mm, differentiate, square the resulting axial stretch and average the four strain values. This is an illustrative calculation for a fixed stencil, not a measured error floor. Real tracking errors can have nonzero mean and spatial correlation; for equal endpoint variance and correlation ρ, the stated scalar mean becomes σᵤ²(1 − ρ)/(4h²).

### Test the nonlinear preprocessing itself

- Acquire repeated stationary images and calculate the complete finite-strain pipeline for each repeat, preserving the mask, physical grid, interpolation and differentiation settings. Report mean tensor error and dispersion separately.
- Repeat on known rigid motion and a calibrated nonzero deformation; static-image noise may not represent deformation-induced decorrelation. Compare strain computed from averaged displacement with averaged strain, using a common reference and valid support.
- Estimate the gradient-error covariance at the actual spatial scale. Use simulated noise or repeated data propagated through the entire invariant and stress calculation to test whether bias changes with loading or interfaces. Do not subtract a universal scalar from a measured tensor or assume a covariance measured at rest transfers to every loading.
- A related independent study, Beck (2026; first online 2025), compares analytical uncertainty propagation and Monte Carlo calculations for 2D DIC Green–Lagrange strain and examines virtual strain gauge size and boundary effects. Its published abstract supports the need to characterize strain uncertainty at the chosen measurement scale; the bias identity above is separate general algebra, not a reported result of that study.

The published PI-UNet Methods and Fig. 2 describe differentiating synthetic volumetric displacement fields and using normalized diagonal components of a modified left Cauchy–Green tensor across loading cases, with stress equilibrium and reaction constraints. Thus an unbiased experimental displacement estimator is not by itself a guarantee of unbiased kinematic input. This proposed check is upstream of inversion; it is not a reconstruction test of PI-UNet, an estimate of clinical accuracy or a validation of dynamic MRE.

## Selected references

- Asadi & Laksari. [Optimal Experimental Design for Repeatable Hyperelastic Material Characterization](/publications/optimal-experimental-design/). 2025, JMBBM. [DOI](https://doi.org/10.1016/j.jmbbm.2025.107104) · [PubMed](https://pubmed.ncbi.nlm.nih.gov/40614648/).
- Asadi & Laksari. [Stress-Constrained Physics-Informed UNet for Voxel-Wise Multiparameter Hyperelastic Inversion in Volumetric Medical Imaging](/publications/pi-unet/). 2026, Annals of Biomedical Engineering. [DOI](https://doi.org/10.1007/s10439-026-04321-4) · [PubMed](https://pubmed.ncbi.nlm.nih.gov/42542989/).
- Asadi & Laksari. [Noise-Aware Constitutive Compatibility Atlas for Hyperelastic Material Characterization](/publications/constitutive-compatibility-atlas/). 2026, bioRxiv preprint (not peer reviewed). [DOI](https://doi.org/10.64898/2026.10.12.758616) · [PubMed](https://pubmed.ncbi.nlm.nih.gov/42999324/).
- Beck, P. M. (2026). Propagation of Noise Uncertainty Through Virtual Strain Gauge Formulations for 2D Digital Image Correlation. *Experimental Techniques*, 50, 529–537 (first online July 22, 2025). [DOI](https://doi.org/10.1007/s40799-025-00828-y).
- Ogden, Saccomandi & Sgura (2004). [Fitting hyperelastic models to experimental data](https://doi.org/10.1007/s00466-004-0593-y).
- Raissi, Perdikaris & Karniadakis (2019). [Physics-informed neural networks for forward and inverse problems](https://doi.org/10.1016/j.jcp.2018.10.045).

This educational resource is part of the authors' research website, not a peer-reviewed article.

[All research guides](/research/library/)
