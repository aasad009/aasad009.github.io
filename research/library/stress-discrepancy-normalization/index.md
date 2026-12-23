---
layout: research-topic
permalink: /research/library/stress-discrepancy-normalization/
alternate_url: /fa/research/library/stress-discrepancy-normalization/
lang: en
dir: ltr
title: "Stress discrepancy near zero: choosing a tolerance scale for hyperelastic calibration"
description: "A worked comparison of relative stress errors and mixed absolute-relative tolerances, with practical guidance for testing constitutive model adequacy."
kicker: Mechanics reference library
lede: "A percentage error alone becomes ill-conditioned when the measured stress approaches zero."
---

This educational guide accompanies the site author's research. Its numerical example is hypothetical, not an experiment or a result of the cited preprint.

## Why a relative error can be misleading

Consider a measured stress component y and a prediction p, both in kPa. The residual e = p − y has stress units. The purely relative residual &#124;e&#124;/&#124;y&#124; is undefined at y = 0 and may be enormous for a small absolute measurement error near zero. This is a particular concern for small strains, unloaded reference states and stress components that vanish by symmetry.

One alternative is to specify an absolute uncertainty allowance a > 0 and a dimensionless proportional allowance b ≥ 0. The mixed bounded-error criterion

|p − y| ≤ a + b|y|

accepts a prediction when its deviation is no larger than the declared allowance. Its normalized score is &#124;p − y&#124;/(a + b&#124;y&#124;), with scores at or below 1 accepted. This is an observation-centered illustrative criterion; it is not the exact atlas metric. A positive a prevents the denominator from vanishing.

## Worked example

Suppose a calibrated stress observation system has a hypothetical absolute allowance of 0.2 kPa and proportional allowance of 3%. Compare three observations:

| Observed y (kPa) | Predicted p (kPa) | Absolute error (kPa) | Pure relative error | Mixed allowance (kPa) | Normalized score |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 0 | 0.1 | 0.1 | Undefined | 0.2 | 0.500 |
| 0.1 | 0.2 | 0.1 | 100% | 0.203 | 0.493 |
| 10 | 10.4 | 0.4 | 4% | 0.5 | 0.800 |

All three observations pass the hypothetical mixed criterion. The large percentage at 0.1 kPa reflects division by a small value, not necessarily an experimentally significant mismatch. A prediction of 0.5 kPa at y = 0 would instead have score 2.5 and fail.

The allowances must come from instrument characterization, repeat measurements or other defensible uncertainty estimates. They are not tuning constants to increase until a preferred constitutive law passes. The sum a + b&#124;y&#124; is appropriate as a conservative bound when both contributions are bounded separately; it is not automatically the standard deviation of independent random errors.

## From residuals to family adequacy

For measured components i with positive allowances s_i, one possible bounded-error family score is the infimum over admissible parameters of the maximum component score &#124;p_i(θ) − y_i&#124;/s_i. With a continuous observation map on compact parameter support, the minimum is attained. A family passes if that minimum is at most 1. A pointwise bound differs from an RMS error: an RMS can dilute a large mismatch at a single loading state.

For example, a normalized residual vector (0.1, 0.1, 1.2) has an RMS of approximately 0.698 but a maximum of 1.2. Under the stated componentwise bound it fails. The choice between these criteria depends on whether the uncertainty specification is a joint deterministic envelope or a statistical model. Neither criterion in isolation establishes a confidence level or proves that the law is physically correct.

For real force, geometry and displacement measurements, define the discrepancy in the measured observation space or propagate the relevant uncertainties through the forward observation model. Components may share correlated errors. A conservative envelope can be useful without modeling correlations, but a statistical inference procedure generally requires a justified covariance or likelihood model. Validate against held-out loading conditions and distinguish numerical optimization error from material mismatch.

## Connection to the constitutive compatibility atlas

The 2026 public preprint by Asadi and Laksari constructs pressure-independent stress-response representations of incompressible isotropic hyperelastic families. Its methods address near-zero stress normalization and distinguish the symmetric response distance used for atlas construction from the candidate-centered observation score used for inference. Its operating tolerance is specific to its configured response metric, domain and admissible parameter supports. The simple mixed criterion above illustrates the motivation for avoiding a vanishing denominator, not a reproduction or replacement of that formulation. The preprint's adequacy threshold is not a universal measurement uncertainty specification.

As an independent experimental context, Abbasi and colleagues (2026) compare hyperelastic law identification and discovery using force and full-field displacement data from natural rubber tests, including validation on other specimen geometries. Such experiments underscore why the observation type and noise characterization matter; their work is not evidence that the particular illustrative allowances above are suitable for rubber.

## References

- Asadi, A., and Laksari, K. (2026). Noise-Aware Constitutive Compatibility Atlas for Hyperelastic Material Characterization. bioRxiv preprint, not peer reviewed. [DOI 10.64898/2026.10.12.758616](https://doi.org/10.64898/2026.10.12.758616) · [Public full text](https://pmc.ncbi.nlm.nih.gov/articles/PMC13742692/) · [Publication overview](/publications/constitutive-compatibility-atlas/).
- Abbasi et al. (2026). Discovery of Hyperelastic Constitutive Laws from Experimental Data with EUCLID. Experimental Mechanics 66, 877–908. [DOI](https://doi.org/10.1007/s11340-026-01290-6).

Related: [Constitutive model selection and adequacy](/research/library/constitutive-model-selection/), [Noise-aware inverse problems](/research/library/noise-aware-inversion/), [all research guides](/research/library/).
