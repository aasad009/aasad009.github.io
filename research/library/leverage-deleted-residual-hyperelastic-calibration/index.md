---
layout: research-topic
permalink: /research/library/leverage-deleted-residual-hyperelastic-calibration/
lang: en
dir: ltr
title: "Can a high-leverage stress measurement hide its own calibration error?"
description: "A reproducible Mooney–Rivlin regression diagnostic contrasts ordinary residuals, leverage and leave-one-out errors for a biased high-stretch observation."
kicker: Mechanics reference library
lede: "A measurement can contribute important information yet pull the fit toward its own error, leaving a misleadingly small residual."
alternate_url: /fa/research/library/leverage-deleted-residual-hyperelastic-calibration/
library_added: "2026-12-24"
library_order: 5
library_topic: "design"
library_title: "Can a small residual conceal calibration error?"
library_summary: "Compare ordinary and deleted residuals for a high-leverage stress observation."
title_fa: "آیا باقیماندهٔ کوچک می‌تواند خطای واسنجی را پنهان کند؟"
summary_fa: "باقیماندهٔ معمولی و باقیماندهٔ حذف‌شده را برای یک مشاهدهٔ تنش با اهرم بالا مقایسه کنید."
library_diagram:
  steps:
    - ["sample","High stretch","کشش زیاد"]
    - ["fit","Fit stress","برازش تنش"]
    - ["error","Delete one point","حذف یک نقطه"]
  takeaway: "In this manufactured example, a 1 kPa bias leaves only a 0.01172 kPa ordinary residual at the high-leverage observation."
  takeaway_fa: "در این مثال ساختگی، خطای 1 kPa در مشاهدهٔ دارای اهرم بالا تنها باقیماندهٔ معمولی 0.01172 kPa بر جای می‌گذارد."
---

## Information before fitting and influence after fitting

In [Optimal experimental design for repeatable hyperelastic material characterization](https://doi.org/10.1016/j.jmbbm.2025.107104), Asadi and Laksari (2025) compare loading configurations using the stress–material Jacobian J and metrics derived from JᵀJ (Section 2.2, equations 3 and 5–7). The site author coauthored that published work. The following is a separate educational application of standard linear regression diagnostics, not an experiment reported in the paper.

For exact prescribed stretches, a linear-in-coefficients constitutive law and independent equal-variance stress errors, write measured stress y = Xc + ε, with X the full-column-rank stress sensitivity matrix in the chosen stress convention. In unconstrained least squares, the fitted stress is Hy, where H = X(XᵀX)⁻¹Xᵀ. The leverage hᵢ = Hᵢᵢ measures the influence of observation i on its own fitted value: a change δ in that measured stress changes the fitted value at that row by hᵢδ. Leverage depends on the design, not the measured stress values.

The ordinary residual eᵢ = yᵢ − (Hy)ᵢ changes by only (1 − hᵢ)δ. Its variance under the assumed noise model is σ²(1 − hᵢ). A high-leverage point can therefore have a small ordinary residual even when it changes the calibrated coefficients substantially. If deletion leaves a full-rank design, the deleted prediction residual is exactly eᵢ/(1 − hᵢ). If hᵢ = 1, deletion destroys rank and this formula cannot be used. See [NIST regression diagnostics](https://itl.nist.gov/div898/software/dataplot/refman1/auxillar/regrdiag.htm) for the statistical background.

## Worked example: an isolated high stretch

Use a homogeneous incompressible Mooney–Rivlin solid with traction-free lateral faces in uniaxial tension. For coefficients C10 and C01 in kPa, the nominal stress is

P(λ) = 2(λ − λ⁻²)(C10 + C01/λ).

Generate stresses using C10 = 5 kPa and C01 = 3 kPa at four stretches, then add a hypothetical 1 kPa bias to the largest-stretch observation only. The other observations are exact in this manufactured illustration.

| Stretch | Observed nominal stress (kPa) | Leverage | Ordinary residual (kPa) |
| ---: | ---: | ---: | ---: |
| 1.1 | 4.22765 | 0.18505 | 0.07104 |
| 1.2 | 7.58333 | 0.38040 | 0.03137 |
| 1.3 | 10.35184 | 0.44627 | −0.07451 |
| 1.8 | 20.88477 | 0.98828 | 0.01172 |

The fit using all four observations returns (6.05606, 1.69550) kPa. Removing the largest stretch and refitting recovers (5, 3) kPa, and the deleted prediction error at λ = 1.8 is 1 kPa. The ordinary residual at that stretch is only about 1.17% of the imposed bias. These numbers do not represent typical errors in any particular apparatus or material.

The example can be reproduced with NumPy:

```python
import numpy as np
l = np.array([1.1, 1.2, 1.3, 1.8])
a = 2*(l-l**-2)
X = np.column_stack([a,a/l])
y = X @ [5.,3.]
y[-1] += 1
c = np.linalg.lstsq(X,y,rcond=None)[0]
Q,_ = np.linalg.qr(X,mode="reduced")
h = np.sum(Q**2,axis=1)
e = y-X@c
c_deleted = np.linalg.lstsq(X[:-1],y[:-1],rcond=None)[0]
assert np.allclose(e[-1]/(1-h[-1]),y[-1]-X[-1]@c_deleted)
print(c,h,e,c_deleted)
```

The numeric values and deleted-residual identity were checked by an independent direct two-by-two least-squares calculation during staging. In real calibration use QR or SVD rather than explicitly forming the inverse of the normal matrix.

## Use the diagnostic without discarding valuable data

An influential measurement is not necessarily wrong. A high-stretch observation may genuinely constrain a coefficient that the lower-stretch observations barely distinguish. Check raw load and deformation records, calibration, specimen damage, and whether the high-stretch state is reproducible. Report both the all-data fit and a justified sensitivity analysis; do not remove a point simply because it changes the result. Additional independent measurements in feasible informative states may reduce dependence on a single reading. The deleted residual is a diagnostic of this fitted dataset, not independent validation; extrapolation from the remaining stretch range can also be uncertain.

Independent experimental work by Petronienė and colleagues (2026) compares constitutive fits to compression measurements of fibrous materials using fit-quality statistics and cites the stress–material Jacobian in Section 2.3 (reference 47). Their material systems differ from the ideal homogeneous incompressible example here; that paper does not establish the illustrative leverage result. Fit agreement and sensitivity to individual observations are separate questions.

For unequal independent known variances, apply the regression diagnostic to the whitened design and response. Correlated errors require a covariance-aware analysis and physically meaningful deletion groups. Nonlinear, constrained, regularized and errors-in-variables fits require modified diagnostics; the exact ordinary least-squares identity does not automatically transfer. This guide does not establish physical model adequacy, experimental accuracy or clinical performance.

## References and related resources

- Amirreza Asadi and Kaveh Laksari (2025). [Optimal experimental design for repeatable hyperelastic material characterization](https://doi.org/10.1016/j.jmbbm.2025.107104). Journal of the Mechanical Behavior of Biomedical Materials, 170, 107104. Published journal article.
- Jūratė Jolanta Petronienė, Rimantas Stonkus, Andrius Dzedzickis and Vytautas Bučinskas (2026). [Rectification of Material Model for Fibrous Materials in Compressive Mode](https://doi.org/10.3390/ma19071329). Materials, 19(7), 1329.
- [NIST Dataplot: Regression Diagnostics](https://itl.nist.gov/div898/software/dataplot/refman1/auxillar/regrdiag.htm).
- [Designing for missing measurements](/research/library/missing-measurement-hyperelastic-experimental-design/) concerns information before fitting; [replicate lack-of-fit testing](/research/library/replicate-lack-of-fit-hyperelastic-calibration/) concerns model adequacy; [original OED publication](/publications/optimal-experimental-design/) and [research library](/research/library/).

This AI-assisted, author-associated educational guide is not a separate peer-reviewed publication.
