---
layout: research-topic
permalink: /research/library/censored-stress-hyperelastic-experimental-design/
alternate_url: /fa/research/library/censored-stress-hyperelastic-experimental-design/
lang: en
dir: ltr
title: "How a clipped stress measurement changes hyperelastic experimental design"
description: "Account for a known measurement ceiling when comparing local Fisher information in Mooney–Rivlin calibration."
kicker: Mechanics reference library
lede: "A high-sensitivity deformation is not necessarily informative if the recording channel cannot resolve its stress."
---

## When the recording limit matters

A stress–material Jacobian describes how a predicted stress changes with material parameters. In their 2025 study, Asadi and Laksari compare loading modes, stretch levels and measurement counts using Jacobian-based information and conditioning criteria. Their information expression assumes a specified measurement error model (Methods §2.2, Eq. 6). The calculation here is an educational extension to a different observation model, not a result of that paper.

Suppose the recorded signal is clipped at a known upper threshold, but the test remains within all mechanical and specimen limits. A clipped value is not an exact stress measurement: if the clipping mechanism is known and flagged, it reports that the latent noisy measurement reached or exceeded the threshold. A missing or failed sensor reading does not necessarily convey that inequality. Never deliberately overload a load cell, exceed equipment ratings or extend a test past a safe limit to obtain censored observations.

## Information with a known upper recording ceiling

Let the latent observation be Y = m(θ) + ε, with ε normally distributed with known standard deviation s. Let L be a fixed recording ceiling. We observe Y when Y < L, and otherwise observe an explicit right-censoring indicator. Define z = (L − m)/s, with φ and Φ the standard normal density and cumulative distribution, and Q = 1 − Φ.

For an ordinary observation the score with respect to m is (Y − m)/s². For a censored observation the likelihood is Q(z), so its score is φ(z)/(s Q(z)). Taking the expected squared score gives

I_m = [Φ(z) − z φ(z) + φ(z)²/Q(z)]/s².

The first two terms come from integrating x² φ(x) from minus infinity to z; the third comes from the censoring event probability Q. Write the bracketed factor as w(z). Without a ceiling, w tends to one. Far above the ceiling, w tends to zero. It is not the probability of recording an uncensored measurement because the censoring event itself conveys some information.

With row sensitivity j = ∂m/∂θ, the expected parameter information for that observation is w(z) jᵀj/s². Sum these contributions only for independent observations. This is a prospective, local calculation at a nominal parameter vector, not an observed-data covariance estimate.

## Worked Mooney–Rivlin example

Use the homogeneous incompressible law W = C10(I1 − 3) + C01(I2 − 3), with traction-free transverse faces in uniaxial tension. The axial nominal stress at stretch λ is

P = 2(λ − λ⁻²)(C10 + C01/λ).

The row sensitivity is j = 2(λ − λ⁻²)[1, 1/λ]. Take C10 = 2 kPa, C01 = 1 kPa, independent stress error s = 0.5 kPa, and a hypothetical electronic recording ceiling L = 7.5 kPa (not a load-cell safety rating). The first measurement at λ = 1.2 has nominal stress 2.865 kPa and effectively no clipping risk. Compare three candidates for a second measurement:

| Second stretch | Predicted stress (kPa) | Information weight w | det(F), no ceiling (kPa⁻⁴) | det(F), known ceiling (kPa⁻⁴) |
| --- | ---: | ---: | ---: | ---: |
| 1.2 | 2.865 | 1.000000 | 0 | 0 |
| 1.5 | 5.630 | 0.999995 | 2.02506 | 2.02505 |
| 2.0 | 8.750 | 0.050340 | 22.26442 | 1.12078 |

The largest stretch would appear best if all stresses were recorded exactly up to Gaussian error, but it becomes less informative than 1.5 once clipping is included. At λ = 2.0, the clipping probability is approximately 99.38%. Repeating λ = 1.2 alone cannot distinguish both parameters because the two sensitivity rows are parallel.

The appropriate practical action is to reject the almost-always-clipped setting or select a suitably calibrated recording range within the safe operating envelope. The example compares only three assumed candidate settings, not a global optimum or a validated tissue protocol.

### Reproduce the calculation

```python
import numpy as np
from scipy.stats import norm

theta = np.array([2., 1.])
s, L = 0.5, 7.5

def row(lam):
    return 2*(lam-lam**-2)*np.array([1., 1./lam])

def weight(z):
    # log survival function avoids cancellation at positive z
    return norm.cdf(z)-z*norm.pdf(z)+np.exp(
        2*norm.logpdf(z)-norm.logsf(z))

for lam in (1.2, 1.5, 2.0):
    J = np.stack([row(1.2), row(lam)])
    m = J @ theta
    w = weight((L-m)/s)
    # Two rows/two parameters: det(J.T J)=det(J)^2.
    d = np.linalg.det(J)**2/s**4
    print(lam, m[1], w[1], d, d*np.prod(w))
```

## Before using the formula in a real experiment

- Verify the recording threshold and clipping flag independently of the specimen response; unknown limits, nonlinear sensor saturation, failure, hysteresis, quantization or stopping rules require other likelihoods.
- Convert force to the chosen stress measure using a documented area; an uncertain area changes both stress predictions and the effective ceiling. Do not assume constant Gaussian noise after an unverified conversion.
- Screen the feasible deformation range, load-cell capacity, grips and specimen integrity first. Evaluate the acquisition range across plausible material parameters, not merely one nominal prediction.
- Fit genuine censored data with its probability contribution, not by treating the ceiling as an exact observation or silently deleting it. If the data collection process stops or changes at the ceiling, model that process separately.
- Full local information rank still does not prove global identifiability, accurate material behavior, or successful validation under independent loading.

## Sources and related reading

- Asadi, A., and Laksari, K. (2025). Optimal experimental design for repeatable hyperelastic material characterization. *Journal of the Mechanical Behavior of Biomedical Materials*, 170, 107104. [DOI: 10.1016/j.jmbbm.2025.107104](https://doi.org/10.1016/j.jmbbm.2025.107104). The site author is a coauthor of this published study.
- Escobar, L. A., and Meeker, W. Q. (2001). The asymptotic equivalence of the Fisher information matrices for type I and type II censored data from location-scale families. *Communications in Statistics – Theory and Methods*, 30(10), 2211–2225. [DOI: 10.1081/STA-100106071](https://doi.org/10.1081/STA-100106071). Background on likelihood-based information for censoring; the fixed-known-noise derivation above is provided directly.
- Spencer, R., et al. (2026). Design of a Materials Testing 2.0 Creep Test Using the Virtual Fields Method and Open Source Tools. *Experimental Mechanics*. [DOI: 10.1007/s11340-026-01360-9](https://doi.org/10.1007/s11340-026-01360-9). This independent creep-test design study includes digital image correlation in its design loop because measurable strain fields constrain useful specimen geometry. It does not test clipped hyperelastic stresses or the numerical example here.

[Fisher information](/research/library/fisher-information-hyperelasticity/) · [Missing measurements](/research/library/missing-measurement-hyperelastic-experimental-design/) · [Stress-measure weighting](/research/library/stress-measure-weighting-hyperelastic-design/) · [Research reference library](/research/library/).
