---
layout: research-topic
permalink: /research/library/derived-tangent-stress-information/
alternate_url: /fa/research/library/derived-tangent-stress-information/
lang: en
dir: ltr
title: "Does fitting stress and its derived tangent double-count information?"
description: "A reproducible hyperelastic calibration example distinguishes independent incremental stiffness measurements from numerical slopes calculated from the same stress data."
kicker: Mechanics reference library
lede: "A slope computed from a recorded stress curve is not an additional independent observation. Account for its covariance before counting it in experimental design."
---

## Count observations, not derived columns

In [Optimal experimental design for repeatable hyperelastic material characterization](https://doi.org/10.1016/j.jmbbm.2025.107104), Asadi and Laksari (2025) use the stress–material Jacobian to evaluate deformation-controlled measurements (Section 2.2, equations 3 and 6–7). The website author coauthored that published study. The following example extends the observation bookkeeping using general linear Gaussian estimation theory; it is not a reported result of the paper.

Suppose y is a vector of n stress measurements at known stretches, with mean f(C), sensitivity J and independent errors of common known variance s². A finite-difference slope z = dᵀy is computed from those very same measurements, where d contains known finite-difference coefficients. Its predicted mean must be dᵀf(C), not the exact derivative unless a suitable approximation is justified.

The joint vector (y,z) has sensitivity A J and covariance s² A Aᵀ, with A obtained by stacking the n-dimensional identity and the row dᵀ. This covariance is singular: the last observation is a deterministic function of the first n. Because A has full column rank, Aᵀ(AAᵀ)⁺A = I (the superscript + denotes the Moore–Penrose pseudoinverse). Thus the information from the joint vector is exactly JᵀJ/s², just as for the original measurements alone. Equivalently, retain the raw readings and omit the redundant slope from the likelihood.

If instead the slope is treated as an independent observation with its correct marginal variance s² dᵀd, the apparent information gains an extra positive semidefinite term JᵀddᵀJ/(s² dᵀd). The marginal variance is correct, but the independence assumption is not.

## Worked example: three uniaxial stress readings

For homogeneous incompressible Mooney–Rivlin material with traction-free lateral surfaces, use nominal stress in kPa and known stretches 1.1, 1.3 and 1.5. The sensitivity row is [2(λ − λ⁻²), 2(1 − λ⁻³)] for the two coefficients in kPa. Assume s = 1 kPa. Compute the centered secant from the first and last readings, so d = [−2.5, 0, 2.5]. Its marginal variance is 12.5 kPa² per squared unit stretch.

| Observation treatment | Information determinant (kPa⁻⁴) |
| --- | ---: |
| Three raw readings only | 0.184228 |
| Raw readings and derived secant, joint covariance | 0.184228 |
| Raw readings and derived secant, incorrectly independent | 0.348789 |

The naive determinant is 1.893 times the correct value. This does not mean each parameter standard error is underestimated by that factor. These are synthetic design values, not measured material properties.

## Reproduce the calculation

```python
import numpy as np
l = np.array([1.1, 1.3, 1.5])
J = np.column_stack((2*(l-l**-2), 2*(1-l**-3)))
d = np.array([-2.5, 0., 2.5])
A = np.vstack((np.eye(3), d))
G = J.T @ J
H = A @ J
joint = H.T @ np.linalg.pinv(A @ A.T) @ H
g = d @ J
naive = G + np.outer(g, g)/(d @ d)
assert np.allclose(G, joint)
print([np.linalg.det(m) for m in (G, joint, naive)])
```

## When can incremental stiffness add information?

An independently acquired response, such as a separate small-amplitude loading experiment with its own noise, can contribute genuine information. Its sensitivity must be evaluated using the appropriate observation model, and its covariance with existing readings must still be considered. A separate measurement of the same sensitivity direction improves precision but does not necessarily increase rank. An independently measured wave response may have a different sensitivity direction altogether.

For example, Chantelot, Croquette and Lemoult (2026) report that guided-wave measurements on a stretched elastomer reveal distinctions between some constitutive models not resolved by the corresponding static tensile curve; their report also identifies remaining ambiguities. This is evidence for the value of complementary physical observations, not validation of the synthetic secant example or evidence that every dynamic test identifies every coefficient. Wave propagation and quasi-static path stiffness are different observables.

When slopes or moduli are reported with no raw data, use a covariance model justified by the measurement and processing procedure. Do not automatically assume independence between smoothed slopes, integrated energies, stresses or overlapping finite differences. If stretch uncertainty, specimen history, rate dependence or instrument drift matter, the simple fixed-stretch Gaussian model above is incomplete. Do not infer clinical performance from this calculation.

## References and related resources

- Asadi, A., and Laksari, K. (2025). Optimal experimental design for repeatable hyperelastic material characterization. Journal of the Mechanical Behavior of Biomedical Materials 170, 107104. Published journal article. [DOI 10.1016/j.jmbbm.2025.107104](https://doi.org/10.1016/j.jmbbm.2025.107104) · [Publication page](/publications/optimal-experimental-design/).
- Chantelot, P., Croquette, S., and Lemoult, F. (2026). Guided elastic waves informed material modelling of soft incompressible media. Proceedings of the Royal Society A 482(2347). [DOI 10.1098/rspa.2026.0254](https://doi.org/10.1098/rspa.2026.0254). Discussion based on the public institutional abstract and publication metadata.

Related: [Fisher information](/research/library/fisher-information-hyperelasticity/), [Estimating a path tangent under bounded stress noise](/research/library/tangent-stiffness-bounded-stress-noise/), [Correlated observation errors](/research/library/correlated-measurement-noise-inverse-elasticity/), [Research library](/research/library/).
