---
layout: research-topic
permalink: /research/library/optimal-experimental-design/
alternate_url: /fa/research/library/optimal-experimental-design/
lang: en
dir: ltr
title: "Optimal experimental design and hyperelastic parameter identifiability"
description: "Technical guide to optimal experimental design and hyperelastic parameter identifiability: methods, assumptions and primary research."
kicker: Mechanics reference library
lede: "Technical guide to optimal experimental design and hyperelastic parameter identifiability: methods, assumptions and primary research."
---

## Governing concepts

Given observations y = g(θ; d) + ε, the stress–material Jacobian J contains derivatives of the predicted stresses with respect to parameters θ. For Gaussian errors of covariance Σ, local information is JᵀΣ⁻¹J. Small singular values indicate poorly constrained parameter combinations. D-optimal design maximizes the log determinant of a full-rank information matrix.

## Research evidence and limitations

Compare feasible tension, compression, biaxial and shear protocols at equal measurement cost. Scale parameters consistently and check robustness across nominal parameters and independent loads. The 2025 Asadi–Laksari study specifically develops stress–material Jacobian criteria for loading type, level and count; local conditioning does not prove global uniqueness.

## When repeated measurements share a calibration error

Repeated loading observations are not necessarily independent. Suppose a single scalar parameter θ is estimated from n observations yᵢ = aθ + b + eᵢ, where a is a known sensitivity, b is a common zero-mean calibration offset with variance τ², and the independent zero-mean measurement errors eᵢ have variance σ². Assume Gaussian errors, a ≠ 0, and known variances. The covariance matrix is Σ = σ²I + τ²11ᵀ. Under these assumptions, the sample mean divided by a is the generalized least-squares estimator.

The estimator variance is (σ²/n + τ²)/a². Equivalently, Fisher information is a²n/(σ² + nτ²). As n increases, the independent error averages away, but the shared offset does not. Treating all observations as independent with marginal variance σ² + τ² would instead predict variance (σ² + τ²)/(na²), incorrectly eliminating the common uncertainty as n grows.

For a dimensionless worked example, set a = 1, σ = 1, τ = 0.5:

| Number of observations | Correct parameter variance | Incorrect independent-error variance |
| ---: | ---: | ---: |
| 1 | 1.25 | 1.25 |
| 4 | 0.50 | 0.3125 |
| 16 | 0.3125 | 0.078125 |
| 64 | 0.265625 | 0.01953125 |

The limiting variance is 0.25, rather than zero. These are analytical illustrative values, not experimental findings. If the offset is instead an unknown fixed nuisance parameter with no prior or calibration data, repeating identical observations cannot separate it from θ at all.

For multiparameter hyperelastic calibration, form the actual stress–material Jacobian J for each candidate load, estimate the covariance Σ of the observations, and compare the eigenvalues or log determinant of JᵀΣ⁻¹J. With positive definite Σ = LLᵀ, compute the whitened Jacobian by solving L A = J; use the singular values of A rather than explicitly inverting Σ. Normalize parameter units consistently before comparing conditioning. Independent specimen-level offsets, correlated force/area errors and load-history effects require different observation models. Additional load modes may improve identifiability but do not automatically remove systematic bias.

This extension is motivated by [Asadi and Laksari's stress–material Jacobian framework](https://doi.org/10.1016/j.jmbbm.2025.107104), particularly Section 2.2 and Eq. (6), which relate local sensitivity to Fisher information using diagonal measurement covariance. The correlated-offset example above is an illustrative tutorial extension, not a result tested in that paper.

## Beyond memoryless hyperelasticity

The design variables for a history-dependent material may include loading rate, holds and unloading paths, in addition to stretch and mode. [Bhattacharya, Cao and Stuart (2026)](https://arxiv.org/abs/2603.12365) study Bayesian experimental design for history-dependent constitutive learning, including viscoelastic examples. The arXiv record also lists a [journal version](https://doi.org/10.1016/j.cma.2026.119022) in Computer Methods in Applied Mechanics and Engineering. This is a separate approach; extending the hyperelastic Jacobian framework to such problems requires a time-dependent forward model, sensitivity of the full measured trajectory, and a suitable noise model. The original 2025 study does not establish performance for these extensions.

## Selected references

- Asadi & Laksari. [Optimal Experimental Design for Repeatable Hyperelastic Material Characterization](/publications/optimal-experimental-design/). 2025, Journal of the Mechanical Behavior of Biomedical Materials, 170, 107104. [DOI](https://doi.org/10.1016/j.jmbbm.2025.107104) · [PubMed](https://pubmed.ncbi.nlm.nih.gov/40614648/).
- Ogden, Saccomandi & Sgura (2004). [Fitting hyperelastic models to experimental data](https://doi.org/10.1007/s00466-004-0593-y).
- Treloar (1944). [Stress-strain data for vulcanised rubber under various types of deformation](https://doi.org/10.1039/TF9444000059).

[All research guides](/research/library/)
