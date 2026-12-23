---
layout: research-topic
permalink: /research/library/nested-ensemble-uncertainty-inverse-elasticity/
alternate_url: /fa/research/library/nested-ensemble-uncertainty-inverse-elasticity/
lang: en
dir: ltr
title: "Separating measurement uncertainty from optimizer variability in physics-informed inverse elasticity"
description: "A nested repeat-acquisition and random-seed protocol to distinguish data sensitivity from optimization variability in inverse material mapping, with a checked variance example."
kicker: Mechanics reference library
lede: "Repeated neural-network fits to one displacement dataset reveal only conditional fitting variability. A nested experiment is needed to see how estimates also change with the measurements."
---

## What does a random-seed ensemble actually measure?

Let D represent the observed displacement and reaction data for a fixed specimen and loading protocol, and S represent a randomized optimization configuration drawn independently of D. Write Q(D,S) for a scalar output of the inverse procedure, such as the mean inferred C10 in a predefined region. Fix the architecture, preprocessing rule, constitutive family, stopping criteria and admissibility checks.

With a single dataset D, independent starts estimate the distribution of Q conditional on that dataset and the chosen optimization settings. They can diagnose sensitivity to initialization, but cannot show whether the estimate is accurate or how it would change if the specimen were imaged again. A deterministic optimizer can have zero seed variance and still return a biased estimate.

A separate acquisition ensemble can estimate sensitivity to measurement variability. Refit the inverse problem for each acquisition, with several independent starts per acquisition, to separate the two contributions. For a specified joint experiment with finite second moments, the law of total variance gives

**Var(Q) = E_D[Var_S(Q &#124; D)] + Var_D(E_S[Q &#124; D]).**

The first term measures conditional fitting variability averaged across datasets; the second measures variation of the conditional mean estimate across datasets. Neither term automatically represents uncertainty about the unknown true material field.

## Worked example: the same seed spread can hide different data sensitivity

Suppose three hypothetical repeated acquisitions each produce two fitted regional coefficients, in kPa:

| Acquisition | Fit 1 | Fit 2 | Mean |
| --- | ---: | ---: | ---: |
| A | 9 | 11 | 10 |
| B | 13 | 15 | 14 |
| C | 17 | 19 | 18 |

Treat the six outcomes as an equally weighted empirical distribution, not independent experimental replicates. Using population denominators, every within-acquisition variance is 1 kPa². The variance of the three acquisition means is 32/3 kPa². Direct calculation from all six values yields a total variance of 35/3 kPa², equal to the sum of the two terms. About 91.4% of this illustrative empirical variance comes from variation between acquisition means.

If only acquisition B were used, its two fits would suggest a standard deviation of 1 kPa; the six-value empirical standard deviation is about 3.42 kPa. This arithmetic illustrates the scope of the two experiments, not an uncertainty interval, a measured material property, or a PI-UNet result. With finite numbers of starts, the estimated between-acquisition variance also contains sampling variability of the fitted means. For an inferential variance-component analysis, use an appropriate hierarchical model or nested resampling, not these population denominators as unbiased estimators.

## A practical protocol for volumetric inverse elasticity

1. Define the fixed specimen, loading protocol, region of interest and quantity to summarize before fitting. Acquire repeated displacement and force measurements or simulate joint perturbations using a calibrated measurement model that preserves spatial and cross-channel correlations.
2. Run the same inverse procedure with independently recorded seeds within each dataset. Hold constitutive assumptions and hyperparameters fixed; log failures, objective values and admissibility. Do not discard failed fits silently.
3. Report the conditional seed spread, variation of acquisition means, number of acquisitions and number of starts separately. Plot region summaries and spatial maps; voxel-wise spread does not capture spatial covariance. Do not treat every voxel or seed as an independent specimen.
4. If computational resources are limited, use a small nested pilot to identify which component merits further sampling; do not claim precise variance estimates from a handful of repetitions. Compare alternate preprocessing, boundary assumptions or constitutive families as separate sensitivity analyses.
5. Evaluate bias and interval coverage against known synthetic or independently characterized phantom properties. Validate forward predictions with independently measured loads. An ensemble of similarly misspecified models can agree and still be wrong.

## Relation to published physics-informed inverse mechanics

Asadi and Laksari (2026) estimate spatial Mooney–Rivlin coefficients with a three-dimensional UNet using multiple strain-derived inputs, interior stress equilibrium and measured or simulated boundary reaction information. Their published evaluation varies synthetic displacement noise and stress smoothing and discusses uncertainty quantification as future work. The nested protocol here is a proposed diagnostic extension; it was not established as a calibrated uncertainty estimator in that article.

An independent November 2026 example is Brand, Feldmann and Melz, who introduce multi-frequency ensembles in a sequential acoustic-to-structural PINN for a vibrating plate. Their problem estimates global elastic modulus and damping from acoustic information, not voxel-wise finite-strain coefficients. Their ensemble motivation is relevant to initialization and learning variability, but does not validate the nested protocol here or establish uncertainty coverage for PI-UNet.

## Selected references

- Asadi, A., & Laksari, K. (2026). [Stress-Constrained Physics-Informed UNet for Voxel-Wise Multiparameter Hyperelastic Inversion in Volumetric Medical Imaging](/publications/pi-unet/). Annals of Biomedical Engineering. [Published DOI: 10.1007/s10439-026-04321-4](https://doi.org/10.1007/s10439-026-04321-4).
- Brand, P., Feldmann, R., & Melz, T. (2026). Domain-decoupled physics-informed neural networks for inverse material property estimation from acoustic fields. JASA Express Letters, 6(11), 112401. [Published DOI](https://doi.org/10.1121/10.0047523).

Related: [noise-aware inversion](/research/library/noise-aware-inversion/), [correlated measurement noise](/research/library/correlated-measurement-noise-inverse-elasticity/), [predictive uncertainty](/research/library/digital-twin-predictive-uncertainty/), and [all research guides](/research/library/).

This educational guide appears on Amirreza Asadi's research website. Asadi coauthored the PI-UNet article; the teaching example is not peer-reviewed research or clinical validation.
