---
layout: research-topic
permalink: /research/library/paired-specimen-loading-mode-comparison/
alternate_url: /fa/research/library/paired-specimen-loading-mode-comparison/
lang: en
dir: ltr
title: "Should different loading modes be tested on the same soft-tissue specimen?"
description: "Separate specimen-to-specimen stiffness variation from loading-mode effects using paired mechanical tests, when the material and protocol permit them."
kicker: Mechanics reference library
lede: "Testing multiple deformation modes on the same specimen can help distinguish constitutive response from biological variation, but only when loading history and measurement conditions are controlled."
---

## Why specimen identity matters

A loading mode can provide an independent sensitivity direction for a constitutive parameter, while testing another specimen can provide information about variability in a population. These are different experimental objectives. A well-conditioned parameter fit to measurements pooled from different specimens does not guarantee that the fitted parameters describe any individual specimen.

[Asadi and Laksari (2025)](https://doi.org/10.1016/j.jmbbm.2025.107104) use a stress–material Jacobian to compare loading modes, stretch levels and measurement numbers (Sections 2.2–2.6 and Table 2). Their synthetic calibration example concerns recovery under prescribed measurement errors. The following design illustration adds a specimen-level variability model; it is not an experiment or result from that article.

## A paired versus independent-specimen comparison

Suppose two loading modes A and B yield estimates of an apparent stiffness in the same units, using a specified observation model for each mode. For specimen i, write

yᵢₐ = mₐ + bᵢ + εᵢₐ,  
yᵢᵦ = mᵦ + bᵢ + εᵢᵦ.

The quantities mₐ and mᵦ are population means for the two mode-specific estimators. The shared specimen effect bᵢ has zero mean and variance τ². The residual measurement errors have zero mean and variance s² and are independent of each other and the specimen effects. Specimens are assumed independent.

If both modes are measured on each of n specimens, the within-specimen difference cancels the shared effect bᵢ. The mean difference estimates Δ = mᵦ − mₐ, with variance 2s²/n. If each mode is instead measured on a separate group of n independent specimens, the difference of group means has variance 2(τ² + s²)/n.

## Worked example: equal numbers of mode measurements

Consider hypothetical between-specimen standard deviation τ = 4 kPa, residual standard deviation s = 1 kPa, and six observations in each mode. Both plans record twelve mode-specific estimates, but they use different numbers of specimens.

| Plan | Independent specimens | Measurements | Standard error of estimated mode contrast (kPa) |
| --- | ---: | ---: | ---: |
| Both modes on each specimen | 6 | 12 | 0.577 |
| Separate groups for the two modes | 12 | 12 | 2.380 |

Under these assumptions, the unpaired contrast has 4.12 times the standard error of the paired contrast. This is an analytical illustration, not a recommended sample size or a measured tissue variance. It concerns a contrast between apparent stiffness estimates, not a guarantee that hyperelastic parameters are identifiable.

The paired result depends on the specimen effect being shared additively. More generally, if the two measurements have covariance c and marginal variances vₐ and vᵦ, the paired mean difference has variance (vₐ + vᵦ − 2c)/n for independent pairs. The benefit may shrink or disappear when the modes have different specimen-specific effects or negatively correlated responses.

## How to plan the mechanical experiment

- For an individual-specimen multiparameter fit, prioritize independent sensitivity directions on that specimen when the modes can be applied without changing its material state. Recalculate the stress–material Jacobian using the actual measured quantities.
- For population inference, recruit independent specimens and donors; dense sampling of a single force curve does not replace independent biological replication. Record donor, specimen, mode, and loading sequence identifiers.
- Use a pilot protocol to check carryover, relaxation, damage and preconditioning. Counterbalance loading order where physically feasible, or use a controlled sequence with an explicit history model. If testing is destructive, use matched specimens or randomized groups and account for donor-level clustering.
- Fit paired data with an appropriate covariance or hierarchical model rather than assuming that all measured stress points are independent. Report uncertainty for both the individual-specimen fit and the population quantities of interest.

A shared scalar specimen effect is only a teaching model. Real specimens can differ in multiple constitutive parameters, geometry, anisotropy, and time dependence. Pairing cannot correct boundary-condition mismatch or non-identifiability, and repeated tests may themselves alter the specimen.

## Sources and further reading

- Asadi, A., and Laksari, K. (2025). Optimal experimental design for repeatable hyperelastic material characterization. *Journal of the Mechanical Behavior of Biomedical Materials*, 170, 107104. [Original paper](https://doi.org/10.1016/j.jmbbm.2025.107104). The website author is a coauthor.
- [Inverse identification of region-specific hyperelastic material parameters for human brain tissue](https://pmc.ncbi.nlm.nih.gov/articles/PMC10511383/) (2023). A primary study testing specimens in consecutive loading modes and discussing inter-specimen heterogeneity and inverse identification.
- Reiter et al. (2026). Mechanical characterization of human versus porcine brain tissue under large strains. *Biomechanics and Modeling in Mechanobiology*, 25, 26. [Original study](https://doi.org/10.1007/s10237-025-02040-8). Illustrates why the response across loading modes and anatomical regions matters; it is not the source of the illustrative variance values.

[Optimal experimental design guide](/research/library/optimal-experimental-design/) · [Cost-constrained test allocation](/research/library/cost-constrained-hyperelastic-test-allocation/) · [Preconditioning and identifiability](/research/library/mullins-preconditioning-identifiability/) · [Research reference library](/research/library/).
