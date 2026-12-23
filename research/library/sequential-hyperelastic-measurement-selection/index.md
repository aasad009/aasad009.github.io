---
layout: research-topic
permalink: /research/library/sequential-hyperelastic-measurement-selection/
alternate_url: /fa/research/library/sequential-hyperelastic-measurement-selection/
lang: en
dir: ltr
title: "Choosing the next measurement in hyperelastic material calibration"
description: "Use existing stress observations and a rank-one Fisher information update to select an additional loading mode and assess a coefficient-precision stopping rule."
kicker: Mechanics reference library
lede: "When some tests are already complete, evaluate the value of the next observation against the information already collected."
---

## Start with the measurements you have

A laboratory may have a pair of usable uniaxial measurements before it can decide whether to repeat one, acquire a biaxial measurement, or stop. The [published study by Asadi and Laksari (2025)](https://doi.org/10.1016/j.jmbbm.2025.107104) relates stress observations to constitutive coefficients through the stress–material Jacobian and adds independent measurement contributions to its information matrix (Methods §2.2, Eqs. 6–7). The following one-step design and stopping calculation is an educational extension, not a result reported in that article.

Let F be the positive definite information matrix of the available measurements and V = F⁻¹ the covariance of an unrestricted linear least-squares estimator with correctly specified Gaussian errors. For a candidate scalar stress measurement with sensitivity row j and independent known noise standard deviation s, set a = jᵀ/s. The updated information is F_new = F + aaᵀ.

The matrix determinant lemma gives det(F_new)/det(F) = 1 + aᵀVa. The Sherman–Morrison identity gives V_new = V − (Va)(Va)ᵀ/(1 + aᵀVa). Thus the largest value of aᵀVa selects the largest one-step determinant increase among feasible equal-cost candidates. It is not simply the measurement with the largest raw sensitivity. The existing covariance determines which sensitivity directions remain valuable.

## Example: two existing uniaxial readings

Assume homogeneous incompressible isotropic Mooney–Rivlin elasticity with W = C10(I1 − 3) + C01(I2 − 3), coefficients in kPa, exact stretches and traction-free transverse faces (UT) or thickness (EB). Use one axial or in-plane nominal stress channel per reading. Differentiating the corresponding stresses gives the sensitivity rows:

* Uniaxial (UT): 2(λ − λ⁻²)(1, 1/λ).
* Equibiaxial (EB): 2(λ − λ⁻⁵)(1, λ²).

Suppose UT at stretches 1.2 and 1.5 has already been measured, with independent 1 kPa stress noise. The two observations give det F = 0.126566 kPa⁻⁴; the coefficient standard deviations are 4.611 and 6.580 kPa. Consider three feasible alternatives for one extra measurement, each with the same stated noise.

| Next observation | det(F_new)/det(F) | C10 SD (kPa) | C01 SD (kPa) |
| --- | ---: | ---: | ---: |
| Repeat UT 1.5 | 2.000 | 4.296 | 6.265 |
| EB 1.2 | 62.233 | 1.006 | 1.010 |
| EB 1.5 | 783.528 | 0.640 | 0.362 |

For these candidates, EB at 1.5 gives the largest information gain. If both coefficient standard deviations must be at most 1 kPa, only that candidate satisfies the illustrative stopping rule. This threshold is chosen for demonstration, not as a material or clinical standard. In particular, a repeat can help reduce noise while still leaving the weakly constrained coefficient direction poorly resolved.

To reproduce the calculation, form J from the two UT rows, compute F = JᵀJ/(1 kPa)², and for each alternative add its outer product divided by the candidate noise variance. Take the square root of the diagonal of the inverse updated matrix for the two standard deviations. The displayed values use unrounded rows. No measured data or assumed true coefficient values are required in this exact linear model.

## When is it reasonable to stop?

1. Specify physically meaningful tolerances on coefficient or prediction uncertainty before selecting tests. A determinant improvement alone does not ensure that every coefficient is precise enough.
2. If the current information is singular, first assess rank and add an independent sensitivity direction. The inverse-based update above requires positive definite F.
3. Restrict candidate modes and stretches to experimentally feasible and safe states. Account for different test costs and for shared specimen, fixture or load-cell errors.
4. Verify constitutive adequacy and independent predictions; collecting more data under a wrong material law may give falsely narrow uncertainty. Precision is not accuracy.
5. In nonlinear problems re-evaluate the sensitivities and uncertainty as the fit evolves, and check global ambiguities. A local covariance estimate is not a guaranteed confidence region.

In the ideal linear Gaussian case with fixed known noise and sensitivities, covariance does not depend on observed stress values; sequential selection can be planned in advance if the same candidate set will remain available. Truly data-adaptive nonlinear or non-Gaussian designs are more difficult, and a greedy one-step rule is not a guarantee of globally optimal multi-stage design. Independent work by Cui, Koval, Herzog and Scheichl (2026) investigates scalable sequential Bayesian design using bounds on incremental information gain for PDE inverse problems. Its photoacoustic and other PDE examples motivate the broader sequential-design question, not experimental validation of this hyperelastic illustration.

## References and related resources

* Amirreza Asadi and Kaveh Laksari (2025). [Optimal experimental design for repeatable hyperelastic material characterization](https://doi.org/10.1016/j.jmbbm.2025.107104). Journal of the Mechanical Behavior of Biomedical Materials, 170, 107104. Published research article. [PubMed](https://pubmed.ncbi.nlm.nih.gov/40614648/).
* Tiangang Cui, Karina Koval, Roland Herzog and Robert Scheichl (2026). [Subspace Accelerated Measure Transport Methods for Fast and Scalable Sequential Experimental Design, with Application to Photoacoustic Imaging](https://doi.org/10.1137/25M1735329). SIAM/ASA Journal on Uncertainty Quantification. Discussion here is based on the public abstract.

Related: [Fisher information](/research/library/fisher-information-hyperelasticity/), [prediction-target experimental design](/research/library/prediction-target-hyperelastic-design/), [cost-constrained allocation](/research/library/cost-constrained-hyperelastic-test-allocation/).

The site author coauthored the 2025 paper. This AI-assisted educational guide is not a separate peer-reviewed publication.
