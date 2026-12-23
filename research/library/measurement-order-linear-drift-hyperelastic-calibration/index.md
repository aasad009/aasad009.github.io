---
layout: research-topic
permalink: /research/library/measurement-order-linear-drift-hyperelastic-calibration/
alternate_url: /fa/research/library/measurement-order-linear-drift-hyperelastic-calibration/
lang: en
dir: ltr
title: "Can measurement order reduce the effect of linear force drift in hyperelastic calibration?"
description: "Compare two six-reading loading schedules with identical stretch levels using a stress-material Jacobian and an unknown time-dependent instrument baseline."
kicker: Mechanics reference library
lede: "When a force baseline drifts during a test, the order of otherwise identical measurements can change the information available for material identification."
---

## Separate loading level from measurement time

[Asadi and Laksari (2025)](https://doi.org/10.1016/j.jmbbm.2025.107104) formulate experimental configuration selection using the sensitivities of observed stresses to material coefficients (Section 2.2, equations 3 and 6–7). For independent observations with unchanged noise, simply reordering rows of the stress–material Jacobian does not change its information matrix. But an unknown instrument drift can couple the order of these rows to time. The analysis below is a separate educational illustration of that extension, not an experimental finding of the published paper. The website author coauthored the original study.

## A baseline that varies linearly with time

For a homogeneous incompressible Mooney–Rivlin specimen, known uniaxial stretch and traction-free lateral surfaces, take nominal stress as the observation:

y_i = 2(λ_i − λ_i⁻²) C10 + 2(1 − λ_i⁻³) C01 + b + d t_i + ε_i.

Here b is an unknown constant stress offset (kPa), d is a linear drift rate (kPa per time unit), t_i is centered measurement time, and ε_i are independent zero-mean errors of common known variance s². A constant known reference area is required to convert a drifting force baseline to this stress baseline. The model assumes a repeatable elastic response at each state; it does not account for real material relaxation.

Let X contain the two material sensitivity columns, Z = [1, t] contain the two baseline columns, and P = I − Z(ZᵀZ)⁻¹Zᵀ. For distinct measurement times, Z has rank two. The material information after estimating the baseline is the Schur complement

F_eff = Xᵀ P X / s².

If the drift slope is known but the offset remains unknown, use only the constant column in Z. Centering time and the columns of X makes the extra information loss from an unknown slope proportional to the outer product (Xᵀt)(Xᵀt)ᵀ/(tᵀt). Thus, if each loading level is measured at symmetric times, Xᵀt = 0 and the unknown slope costs no additional material information under these assumptions.

## Six readings with the same three stretch levels

Set A = 1.00, B = 1.20, C = 1.50, and take times −2.5, −1.5, −0.5, 0.5, 1.5, 2.5 in equal time units. Assume s = 1 kPa. These settings are illustrative, not recommendations for a particular tissue. The A readings are ideal undeformed zero-stress references; a real specimen at nominal stretch one may not satisfy that condition.

| Schedule | det(F_eff), slope known, offset unknown | det(F_eff), slope and offset unknown | Retained determinant |
| --- | ---: | ---: | ---: |
| A A B B C C | 0.168755 | 0.014465 | 8.57% |
| A B C C B A | 0.168755 | 0.168755 | 100% |

Determinants are in kPa⁻⁴. The two schedules have exactly the same stretch levels and counts. The symmetric schedule retains 11.67 times the material information determinant of the grouped schedule when estimating both baseline terms. This is a determinant ratio, not a proportional improvement in each individual standard error or a guarantee of a good fit. With these levels, both full augmented designs are identifiable, but the grouped design is more vulnerable to the unknown slope.

## Reproduce the comparison

```python
import numpy as np

t = np.arange(6, dtype=float) - 2.5
s = 1.0
for lam in ([1, 1, 1.2, 1.2, 1.5, 1.5],
            [1, 1.2, 1.5, 1.5, 1.2, 1]):
    l = np.asarray(lam)
    X = np.column_stack((2*(l-l**-2), 2*(1-l**-3)))
    for Z in (np.ones((6, 1)), np.column_stack((np.ones(6), t))):
        Q, _ = np.linalg.qr(Z, mode="reduced")
        R = X - Q @ (Q.T @ X)
        F = R.T @ R / s**2
        print(np.linalg.det(F))
```

## When a symmetric schedule is appropriate

The NIST/SEMATECH [Engineering Statistics Handbook, section 2.3.3.1.2](https://itl.nist.gov/div898/handbook/mpc/section3/mpc3312.htm) describes cancelling linear instrument drift using regularly timed comparison measurements. The same algebra motivates the illustrative symmetric loading schedule here; the NIST example concerns instrument calibration, not validation of a hyperelastic protocol.

For real mechanical experiments, check an unloaded instrument or stable reference before and after testing, record actual timestamps, and distinguish sensor baseline changes from specimen relaxation, irreversible deformation, hysteresis, and temperature-dependent material properties. Reversal of stretch may itself cause a different material response; do not interpret that as a sensor drift. If reversals are inappropriate, consider independently calibrated baselines or appropriately blocked repeat tests, and evaluate the actual observation model. Unequally spaced measurements, nonlinear drift, correlated noise, unknown reference area, or different force channels require revising the projection. An information matrix cannot diagnose those model failures on its own.

Independent experimental context: Abbasi et al. (2026), [Discovery of Hyperelastic Constitutive Laws from Experimental Data with EUCLID](https://doi.org/10.1007/s11340-026-01290-6), Experimental Mechanics 66, 877–908, describes natural rubber experiments and compares conventional fitting with model discovery from force and full-field data. It is relevant to experimental observation selection, but is not evidence that linear drift was present in those tests or that this schedule was tested there.

## Original publication and related guides

Amirreza Asadi and Kaveh Laksari (2025). Optimal experimental design for repeatable hyperelastic material characterization. Journal of the Mechanical Behavior of Biomedical Materials, 170, 107104. Published article: [10.1016/j.jmbbm.2025.107104](https://doi.org/10.1016/j.jmbbm.2025.107104).

- [Original paper and supplementary resources](/publications/optimal-experimental-design/)
- [Unknown constant force offset](/research/library/force-zero-offset-hyperelastic-calibration/)
- [Hold time and material calibration](/research/library/hold-time-hyperelastic-calibration/)
- [Fisher information for hyperelasticity](/research/library/fisher-information-hyperelasticity/)
