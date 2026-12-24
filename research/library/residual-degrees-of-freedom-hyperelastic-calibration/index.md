---
layout: research-topic
permalink: /research/library/residual-degrees-of-freedom-hyperelastic-calibration/
alternate_url: /fa/research/library/residual-degrees-of-freedom-hyperelastic-calibration/
lang: en
dir: ltr
title: "Why a full-rank hyperelastic fit may have no residual degrees of freedom"
description: "Distinguish the minimum number of independent stress observations needed to identify material coefficients from the repetitions needed to estimate measurement variance."
kicker: Mechanics reference library
lede: "A two-parameter Mooney–Rivlin example separates identifiability, noise estimation and finite-sample confidence intervals."
---

## Two measurements can identify two coefficients — but cannot estimate their noise

The [published optimal experimental design study](https://doi.org/10.1016/j.jmbbm.2025.107104) by Asadi and Laksari (2025) uses stress sensitivities to choose loading modes, levels and measurement counts. Its Section 2.6 compares fits to synthetic uniaxial Mooney–Rivlin observations with prescribed percentage-dependent Gaussian stress noise. Section 4.3 and Figures 4–5 discuss the resulting precision and cross-loading predictions. The website author is a coauthor of that paper.

A distinct practical question arises when the measurement noise itself is unknown. A full-rank stress–material Jacobian can identify the coefficients of an ideal linear model, but does not guarantee enough residual degrees of freedom to estimate the noise from the same data. A design that is minimal for coefficient identification need not be sufficient for estimating experimental precision.

## Derivation under a deliberately simple noise model

Take incompressible isotropic Mooney–Rivlin energy W = C10(I1 − 3) + C01(I2 − 3). For homogeneous uniaxial loading with traction-free lateral faces, nominal axial stress is

P(λ) = 2C10(λ − λ⁻²) + 2C01(1 − λ⁻³).

Let the exact stretch levels define a fixed n-by-2 matrix J with rows [2(λ − λ⁻²), 2(1 − λ⁻³)]. For this example alone, use independent Gaussian additive stress errors with a common unknown standard deviation σ, and unconstrained least squares with both coefficients fitted. Then y = Jθ + ε and the fitted residual vector is r = y − Jθ̂.

When J has rank two, the orthogonal residual projector has rank n − 2. Its expected squared residual norm is (n − 2)σ². Consequently the unbiased residual variance estimator is s² = (rᵀr)/(n − 2), provided n > 2. This is the standard residual variance calculation described in the [NIST regression reference](https://www.itl.nist.gov/div898/handbook/pmd/section4/pmd431.htm).

For n = 2 and nonsingular J, the fit interpolates any measured stress pair exactly. A zero residual is therefore expected even for noisy observations; it supplies no estimate of σ. If independent calibration provides a credible known σ, the coefficient covariance is σ²(JᵀJ)⁻¹ even at n = 2. If σ is unknown and n > 2, estimate the covariance with s²(JᵀJ)⁻¹, and use the Student t quantile with n − 2 degrees of freedom for each marginal coefficient interval. Under the stated fixed-design Gaussian assumptions these are exact individual confidence intervals, not simultaneous intervals.

## Worked comparison: known noise versus estimated noise

Compare three protocols at two illustrative stretches, 1.2 and 1.8. Repeated rows represent genuinely independent stress observations from the same underlying response. All three matrices have rank two. To isolate the effect of residual degrees of freedom, use a known σ of 0.05 kPa in one calculation, and a hypothetical observed residual s of the same numerical value in the other. No measured or simulated residual data are implied by that choice.

| Stretch observations | Residual degrees of freedom | Known σ: 95% half-widths (C10, C01), kPa | Estimated s: 95% half-widths (C10, C01), kPa |
| --- | ---: | --- | --- |
| 1.2, 1.8 | 0 | 0.217, 0.368 | Not estimable from residuals |
| 1.2, 1.8, 1.8 | 1 | 0.206, 0.359 | 1.335, 2.326 |
| 1.2 × 3, 1.8 × 3 | 4 | 0.126, 0.213 | 0.178, 0.301 |

With one residual degree of freedom, the 97.5th percentile of Student t is approximately 12.706 rather than 1.960 for a standard normal. With four degrees of freedom it is about 2.776. Thus a third observation makes the residual variance estimable in principle, but is not necessarily sufficient for useful precision. The intervals are conditional illustrations, not recommendations for a particular tissue or test machine.

Reproduce the table using Python, NumPy and SciPy:

```python
import numpy as np
from scipy.stats import norm, t

for stretches in ([1.2, 1.8], [1.2, 1.8, 1.8],
                  [1.2]*3 + [1.8]*3):
    x = np.asarray(stretches)
    J = np.column_stack((2*(x-x**-2), 2*(1-x**-3)))
    # SVD-based covariance of the coefficient estimate
    U, singular, Vt = np.linalg.svd(J, full_matrices=False)
    cov_unit = (Vt.T / singular**2) @ Vt
    sd = 0.05 * np.sqrt(np.diag(cov_unit))
    df = len(x)-J.shape[1]
    print(df, norm.ppf(.975)*sd,
          t.ppf(.975, df)*sd if df > 0 else None)
```

## Experimental planning implications

* First identify complementary loading levels with an appropriately scaled [stress sensitivity and Fisher information calculation](/research/library/fisher-information-hyperelasticity/). Repeating a rank-deficient design does not recover missing parameter directions.
* Separately budget independent repetitions for measurement-variance estimation. With only two distinct stretch levels, these repetitions provide pure-error information under the common-response assumption, not a lack-of-fit test for the two-coefficient model. Include additional distinct levels or modes if model adequacy is also a goal.
* Distinguish repeated sensor readings, repeat tests on a specimen, and independent specimens. Shared drift, preconditioning, and biological variability can invalidate independence or the common-response assumption. Model those sources or use an appropriate hierarchical design.
* Use an external calibration or separate repeatability study if the fitting protocol must be minimal. If the variance differs by stress, use a justified weighting model rather than applying this constant-noise example directly. Correlations, nonlinear exponents, active bounds and regularization invalidate the simple exact t-interval construction.

Independent work by Houari, Caylak and Ostwald (2026), [Verification-, Stability-, and Validation-Based Model Selection for Incompressible Rubber-Like Materials](https://doi.org/10.1002/pamm.70250), also motivates separating fit quality from identification stability and predictive validation. That study is related context, not evidence for the confidence intervals above.

For the original study's design procedure and synthetic noise assumptions, consult the [published article](https://doi.org/10.1016/j.jmbbm.2025.107104) and the [guide to its archived calculations](/research/library/reproducing-published-hyperelastic-experimental-design/).

## Source and scope

Amirreza Asadi and Kaveh Laksari (2025). *Optimal experimental design for repeatable hyperelastic material characterization*. Journal of the Mechanical Behavior of Biomedical Materials, 170, 107104. Published journal article. DOI: [10.1016/j.jmbbm.2025.107104](https://doi.org/10.1016/j.jmbbm.2025.107104). The residual degrees-of-freedom example is an independent educational derivation, not a reported experiment or a result reproduced from the paper.
