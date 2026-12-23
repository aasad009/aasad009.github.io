---
layout: research-topic
permalink: /research/library/robust-loss-outliers-hyperelastic-inversion/
alternate_url: /fa/research/library/robust-loss-outliers-hyperelastic-inversion/
lang: en
dir: ltr
title: "Robust loss functions and outliers in hyperelastic parameter identification"
description: "Compare least squares and Huber loss with a reproducible calibration example; distinguish residual outliers from high-leverage observations and constitutive mismatch."
kicker: Mechanics reference library
lede: "A robust residual penalty can reduce the influence of a corrupted stress measurement, but it cannot guarantee identifiability or eliminate high-leverage bias."
---

This educational note on Amirreza Asadi's research website addresses the choice of residual loss during calibration, after selecting experiments. It is not a new experimental study.

## How residual weighting changes the inverse problem

The published study by Asadi and Laksari (2025), [Optimal experimental design for repeatable hyperelastic material characterization](https://doi.org/10.1016/j.jmbbm.2025.107104), uses the stress–material Jacobian to assess loading configurations. Section 2.2 and Table 2 relate measured stresses to material coefficients under prescribed deformations. Its synthetic experiments investigate repeatability and information in different loading configurations. The robust regression example below is complementary general theory, not a result or method attributed to that paper.

Write a scalar standardized residual as r_i = (y_i − f_i(θ))/s_i, where y_i is the observed stress, f_i is the model prediction, and s_i is a positive independently estimated error scale in the same stress units. For independent observations, least squares minimizes the sum of r_i²/2. Huber regression instead minimizes the sum of ρδ(r_i), where δ > 0:

- For &#124;r&#124; ≤ δ, ρδ(r) = r²/2.
- For &#124;r&#124; > δ, ρδ(r) = δ&#124;r&#124; − δ²/2.

The derivative ψδ(r) is r within the quadratic region and δ times sign(r) outside it. Thus large standardized residuals have bounded residual score. In a nonlinear calibration, their contributions to the parameter gradient are still proportional to the corresponding scaled stress sensitivities J_i/s_i. Robust residual penalties do not bound those sensitivities or repair missing independent loading directions.

## A reproducible one-coefficient example

For incompressible neo-Hookean uniaxial loading, nominal stress P = μ(λ − λ⁻²), with shear modulus μ. To isolate the statistical issue, consider a hypothetical scaled local observation model y_i = a_i θ + e_i, with θ a dimensionless stiffness coefficient and all errors scaled by a common known stress uncertainty. The numbers below are deliberately simplified sensitivities and observations, not values or loading protocols from the published study.

Assume true θ = 10. In the first case, three independent observations equal 10 and one corrupted observation equals 30, all with a_i = 1. Least squares gives their mean, 15. With δ = 2, the Huber score equation near θ = 10 is 3(10 − θ) + 2 = 0, giving θ = 10.6667. The fourth residual remains outside the quadratic region, while the first three remain inside.

Now consider three a_i = 1 observations equal to 10 and one higher-sensitivity observation with a_i = 10 and y_i = 120, rather than its uncontaminated value of 100. The least-squares estimate is (30 + 1200)/(3 + 100) = 11.9417. All four residuals at that estimate have magnitude less than 2. Consequently, Huber regression with this threshold has the same optimum: the corrupted high-leverage observation has pulled the fit towards itself without producing a large fitted residual.

| Hypothetical case | Least squares | Huber, δ = 2 |
| --- | ---: | ---: |
| Equal sensitivities, one large error | 15.0000 | 10.6667 |
| High sensitivity, one corrupted observation | 11.9417 | 11.9417 |

The second result is a warning against using small fitted residuals as proof that observations are valid. It is not a recommendation to discard high-sensitivity loading states, which can carry valuable experimental information.

The following Python code reproduces both results by solving the monotone scalar score equation:

```python
def fit(a, y, delta=2):
    def score(t):
        return sum(ai * max(-delta, min(delta, yi-ai*t))
                   for ai, yi in zip(a, y))
    lo, hi = 0., 40.
    for _ in range(80):
        m = (lo+hi)/2
        if score(m) > 0:
            lo = m
        else:
            hi = m
    ls = sum(ai*yi for ai, yi in zip(a,y))/sum(ai*ai for ai in a)
    return ls, (lo+hi)/2

print(fit([1,1,1,1], [10,10,10,30]))
print(fit([1,1,1,10], [10,10,10,120]))
```

The bracket is sufficient for these two specific examples, not a general parameter-bound selection rule.

## What to check before trusting a robust fit

1. Define the measurement model and scale from independent calibration or repeated acquisitions; do not choose δ solely to minimize an attractive fitted error. The threshold 2 here is illustrative.
2. Examine raw force and deformation traces, instrument saturation, synchronization and spatial residual patterns. A true material inclusion, boundary-condition error or inadequate constitutive law may generate coherent large residuals; suppressing them can hide scientifically important disagreement.
3. Compare the ordinary fit with robust fits over documented thresholds and report the effective residual weights. Inspect sensitivity and leverage, and repeat the fit leaving out one independent acquisition at a time where sufficient data remain.
4. If errors are correlated, model their covariance explicitly. Applying scalar Huber loss after whitening is one possible specification, but results can depend on the whitening basis and contamination structure. It is not equivalent to independent robust weighting of the raw measurements.
5. Reassess data-only sensitivity rank and predictive uncertainty under the chosen error model. An ordinary inverse Fisher matrix from Gaussian least squares is not automatically a valid covariance estimator for an M-estimator. Consider a justified sandwich covariance or resampling independent experimental units, and test a frozen fit on independent loading.

Related literature includes Benaraba, Yebdri and Touati (2016), [Robust inversion for material parameters identification from correlated outlying observations](https://doi.org/10.1080/17415977.2014.995184), which develops a different weighting approach for correlated observations and leverage points in inverse FEM. Gambaruto (2026), [Local Polynomial Regression and Filtering for a Versatile Mesh-Free PDE Solver](https://doi.org/10.1002/fld.70069), investigates robust M-estimation and iteratively reweighted least squares for local polynomial fitting in fluid PDE benchmarks; it is a methodological analogy, not a validation of hyperelastic calibration.

For the design-stage perspective, see the [original OED publication](/publications/optimal-experimental-design/) and [Fisher information and optimal loading](/research/library/fisher-information-hyperelasticity/). For correlated errors, see [correlated measurement noise in inverse elasticity](/research/library/correlated-measurement-noise-inverse-elasticity/).

This author-associated educational guide is not a peer-reviewed article. Its analytical examples demonstrate statistical behavior in a scalar model; they establish neither robust performance in nonlinear multivariate hyperelastic inversion nor clinical validity.

[All research guides](/research/library/)
