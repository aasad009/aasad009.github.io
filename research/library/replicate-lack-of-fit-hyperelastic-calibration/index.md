---
layout: research-topic
permalink: /research/library/replicate-lack-of-fit-hyperelastic-calibration/
alternate_url: /fa/research/library/replicate-lack-of-fit-hyperelastic-calibration/
lang: en
dir: ltr
title: "Can replicate stress measurements distinguish noise from hyperelastic model lack of fit?"
description: "A worked Mooney–Rivlin lack-of-fit test separates within-level measurement variability from systematic disagreement with a constitutive response."
kicker: Mechanics reference library
lede: "Budget both distinct loading states and independent repetitions if the goal includes testing model adequacy, not just estimating coefficients."
---

## Two different reasons for a residual

In [Optimal experimental design for repeatable hyperelastic material characterization](https://doi.org/10.1016/j.jmbbm.2025.107104), Asadi and Laksari (2025) use the stress–material Jacobian to compare deformation-controlled experiments (Section 2.2, Eqs. 3 and 6–7). The site author coauthored that published study. The example below is a separate educational application of classical regression theory, not a result reported in the original paper.

A full-rank sensitivity matrix can support precise parameter estimation within a chosen family while the family still fails to explain the mean response. To distinguish systematic mismatch from random scatter at the measured states, include independent repetitions at identical conditions and more distinct states than fitted coefficients.

## Partition the residual sum of squares

For homogeneous incompressible Mooney–Rivlin uniaxial loading with free lateral contraction, nominal stress in kPa is

P(λ) = 2C10(λ − λ⁻²) + 2C01(1 − λ⁻³).

Let g distinct stretch levels have rᵢ observations each, n = sum rᵢ, and let p = 2 coefficients be estimated by unconstrained least squares with a full-rank sensitivity matrix. Assume exact stretch, independent Gaussian additive stress errors with common unknown variance, and an identical underlying mean response within each replicated condition.

Denote the observed stresses by yᵢⱼ, their within-level means by mᵢ, and the fitted prediction by P̂ᵢ. The total residual sum of squares decomposes exactly:

- Pure error: SS_PE = sum over i,j of (yᵢⱼ − mᵢ)², with n − g degrees of freedom.
- Lack of fit: SS_LOF = sum over i of rᵢ(mᵢ − P̂ᵢ)², with g − p degrees of freedom.
- Total residual: SS_PE + SS_LOF, with n − p degrees of freedom.

This follows by expanding yᵢⱼ − P̂ᵢ = (yᵢⱼ − mᵢ) + (mᵢ − P̂ᵢ); the cross term sums to zero within each group. Under the null hypothesis that the mean response belongs to the linear model, the two scaled sums of squares are independent chi-squared variables. The statistic

F = [SS_LOF/(g − p)] / [SS_PE/(n − g)]

has an F distribution with g − p and n − g degrees of freedom under the stated assumptions. Both degrees of freedom must be positive. See the [NIST/SEMATECH statistical handbook](https://itl.nist.gov/div898/handbook/pmd/section4/pmd446.htm) for the general replicate-based test.

## Worked example: six hypothetical measurements

Construct three means at stretches 1.1, 1.3 and 1.6 using C10 = 10 kPa and C01 = 5 kPa, adding a deliberate 1 kPa discrepancy at the middle level. Create two readings per level, 0.1 kPa below and above each mean. This deliberately constructed data set is not a random draw or an experimental finding.

| Stretch | Reading 1 (kPa) | Reading 2 (kPa) |
| ---: | ---: | ---: |
| 1.10 | 7.857926 | 8.057926 |
| 1.30 | 20.514019 | 20.714019 |
| 1.60 | 31.646094 | 31.846094 |

The fitted coefficients are approximately 8.2553 and 7.8593 kPa. Pure error is 0.060000 kPa²; lack of fit is 0.711470 kPa². With 3 pure-error and 1 lack-of-fit degrees of freedom, F = 35.5735 and the nominal upper-tail p-value is 0.00943. If these were independent Gaussian observations with the stated assumptions, this would reject the mean model at a prespecified 5% level. Here the p-value is only a demonstration of the procedure, not empirical evidence of material behavior.

```python
import numpy as np
from scipy.stats import f

x = np.array([1.1, 1.3, 1.6])
J = np.column_stack((2*(x-x**-2), 2*(1-x**-3)))
means = J @ [10., 5.] + np.array([0., 1., 0.])
Y = means[:, None] + np.array([-.1, .1])
X, y = np.repeat(J, 2, axis=0), Y.ravel()
theta = np.linalg.lstsq(X, y, rcond=None)[0]
pe = np.sum((Y-Y.mean(axis=1, keepdims=True))**2)
lof = 2*np.sum((Y.mean(axis=1)-J@theta)**2)
sse = np.sum((y-X@theta)**2)
assert np.allclose(sse, pe+lof)
stat = (lof/1)/(pe/3)
print(theta, pe, lof, stat, f.sf(stat, 1, 3))
```

## Design implications and limits

With six observations at only two distinct, full-rank loading levels, the two-coefficient model can interpolate both group means and there are zero lack-of-fit degrees of freedom. With six distinct unreplicated states there are no pure-error degrees of freedom. Three distinct states with two independent observations each permit both estimates in this simple example. This is a minimum illustrative arrangement, not a power analysis or a universal protocol.

Use the [stress–material sensitivity and information matrix](/research/library/fisher-information-hyperelasticity/) to screen feasible levels, then budget repetitions and distinct states separately. Examine residual patterns by mode, stretch and test order. A rejection does not identify the cause: constitutive misspecification, grip effects, biased stress or stretch measurements and history dependence can all cause systematic mismatch. Failure to reject is not proof of adequacy, particularly with few degrees of freedom. A test of the measured states is not a test of extrapolation.

As related context, Friedrichs, Dammaß, Kalina and Kästner's [September 2026 preprint](https://arxiv.org/abs/2609.13001) investigates how calibration deformation coverage affects generalization of neural hyperelastic models using synthetic and experimental full-field data. Its abstract motivates independent validation at other loads; it does not validate the replicate-based F test here. Retain independent validation data at relevant loading modes.

The exact F distribution above is specific to fixed-design, unrestricted linear least squares and independent homoscedastic Gaussian errors. Nonlinear fitted exponents, active bounds, estimated weights, correlated observations, specimens with different mean responses and preconditioning may invalidate it. Replication must correspond to the intended source of variability; repeated camera frames or points from a single drifting curve need not be independent observations. Plan power for scientifically meaningful deviations and use an appropriate uncertainty model if these assumptions do not hold.

## References and related guides

- Amirreza Asadi and Kaveh Laksari (2025). Optimal experimental design for repeatable hyperelastic material characterization. Journal of the Mechanical Behavior of Biomedical Materials 170, 107104. Published journal article. [DOI 10.1016/j.jmbbm.2025.107104](https://doi.org/10.1016/j.jmbbm.2025.107104) · [Publication page](/publications/optimal-experimental-design/).
- NIST/SEMATECH e-Handbook of Statistical Methods, [Section 4.4.4.6: testing for missing or misspecified model terms](https://itl.nist.gov/div898/handbook/pmd/section4/pmd446.htm).
- Friedrichs, K., Dammaß, F., Kalina, K. A., and Kästner, M. (2026). Reliable training of neural hyperelastic models via full-field data. [arXiv:2609.13001](https://arxiv.org/abs/2609.13001), preprint submitted September 11, 2026; abstract consulted, journal publication not verified.

Related: [Residual degrees of freedom](/research/library/residual-degrees-of-freedom-hyperelastic-calibration/), [Constitutive model selection and adequacy](/research/library/constitutive-model-selection/), [Discriminating models through additional loading](/research/library/model-discrimination/), [Research library](/research/library/).
