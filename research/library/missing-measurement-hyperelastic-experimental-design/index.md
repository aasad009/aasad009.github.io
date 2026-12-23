---
layout: research-topic
permalink: /research/library/missing-measurement-hyperelastic-experimental-design/
alternate_url: /fa/research/library/missing-measurement-hyperelastic-experimental-design/
lang: en
dir: ltr
title: "Designing hyperelastic tests that survive a missing measurement"
description: "Check whether loss of a force or stress observation makes hyperelastic parameters unidentifiable; a worked Mooney–Rivlin example compares nominal and worst-case information."
kicker: Mechanics reference library
lede: "The most informative complete experiment is not necessarily the most informative experiment after a measurement is lost."
---

## Why a redundant observation can be valuable

A failed force channel, unusable image, or rejected measurement can remove an entire sensitivity direction. In the [published experimental design framework of Asadi and Laksari (2025)](https://doi.org/10.1016/j.jmbbm.2025.107104), loading mode, level and measurement count are compared using the stress–material Jacobian. Section 2.2, equations 6–7, explains information accumulation for independent stress measurements. Here we extend that framework to a specific practical question: can a two-parameter calibration remain identifiable after any one observation is unavailable? This is an educational design exercise, not a dropout experiment reported in the original study.

Let jᵢ be a row of the stress–material Jacobian, with independent Gaussian measurement noise of known, parameter-independent standard deviation sᵢ. Define the whitened row aᵢ = jᵢ/sᵢ. For an available subset S, its information matrix is F(S) = Σᵢ∈S aᵢᵀaᵢ. With correlated noise, instead select the corresponding submatrix of the original observation covariance and recompute the whitened Jacobian; deleting a row from an already whitened correlated system is not generally equivalent.

For a design with n observations, compare the complete information determinant with the smallest determinant over the n scenarios in which one observation is absent. For two parameters, a positive worst-case determinant implies full column rank in every single-loss scenario, not necessarily useful precision. A practical design should also enforce an uncertainty or smallest-eigenvalue threshold in consistent parameter coordinates.

## Worked example: two Mooney–Rivlin coefficients

Assume a homogeneous, isotropic, incompressible material with W = C10(I1 − 3) + C01(I2 − 3), prescribed stretches and traction-free thickness. Use one nominal stress channel per observation, independent 1 kPa noise and coefficients in kPa. All observations below use stretch λ = 1.5. The nominal stress sensitivity rows for uniaxial tension (UT), planar tension (PT, λ₂ = 1) and equibiaxial tension (EB) are:

- UT: 2(λ − λ⁻²)(1, 1/λ).
- PT: 2(λ − λ⁻³)(1, 1), for the stretched direction only.
- EB: 2(λ − λ⁻⁵)(1, λ²), for one in-plane direction only.

These rows follow by differentiating the corresponding nominal stresses with respect to C10 and C01. They do not assume a second stress channel is available in PT or EB. At λ = 1.5 the rows are approximately (2.1111, 1.4074), (2.4074, 2.4074) and (2.7366, 6.1574).

Compare two candidate three-observation protocols. The first repeats UT twice; the second replaces one UT with PT. Each entry below is the determinant of the information matrix in the stated physical coefficient units.

| Protocol in observation order | All available | First lost | Second lost | Third lost | Worst single loss |
| --- | ---: | ---: | ---: | ---: | ---: |
| UT, UT, EB | 167.351 | 83.675 | 83.675 | 0 | 0 |
| UT, PT, EB | 154.364 | 67.819 | 83.675 | 2.870 | 2.870 |

The repeated-UT protocol has the larger complete-data determinant of these two candidates. However, losing EB leaves identical sensitivity directions and the two coefficients cannot be separated. The mixed-mode protocol retains two distinct sensitivity directions after any single loss. Its worst case is still weak: the remaining UT and PT observations have similar directions. A positive determinant is not a sufficient precision guarantee.

To reproduce the calculation, for any two rows a and b compute (a₁b₂ − a₂b₁)². For three rows, the determinant is the sum of this expression over all three pairs (the Cauchy–Binet identity). For each loss scenario, retain only the surviving pair. No fitted or measured material data are required for this linear-in-coefficients illustration.

## Plan for actual failure modes

1. Define what can fail: an individual observation, an entire load mode, a shared load cell, or all observations on one specimen.
2. Group observations accordingly and evaluate information after each plausible group is removed. If failure probabilities are supported by data, consider expected utility alongside a minimum acceptable precision constraint.
3. Account for unequal test costs, specimen variability, correlated errors, and whether repeats can actually be performed without changing material state. The example uses equal observation counts, not equal apparatus cost.
4. Check parameter uncertainty in physical units, not determinant alone. For nonlinear constitutive laws, repeat the local analysis over plausible coefficients.
5. If missingness depends on the measured response (for example, load-cell saturation or specimen rupture), simply omitting observations may bias estimates. Model the censoring or failure process; do not interpret the information calculation as proof of unbiasedness.

Independent work by White and colleagues (April 2026) considers robust experimental design under accelerometer failure in structural dynamics. Their [arXiv preprint](https://doi.org/10.48550/arXiv.2604.14497) motivates explicit sensor-loss scenarios, but its vibration experiments and optimization formulation do not validate the illustrative hyperelastic example here.

## References and related resources

- Amirreza Asadi and Kaveh Laksari (2025). [Optimal experimental design for repeatable hyperelastic material characterization](https://doi.org/10.1016/j.jmbbm.2025.107104). Journal of the Mechanical Behavior of Biomedical Materials, 170, 107104. Published peer-reviewed article. [PubMed](https://pubmed.ncbi.nlm.nih.gov/40614648/).
- Rebekah White, Chandler Smith, Drew Kouri, Jace Ritchie, Wilkins Aquino and Timothy Walsh (2026). [Robust Optimal Experimental Design Accounting for Sensor Failure](https://doi.org/10.48550/arXiv.2604.14497). arXiv:2604.14497, preprint, 16 April 2026.

Related: [Fisher information and optimal loading](/research/library/fisher-information-hyperelasticity/), [cost-constrained allocation](/research/library/cost-constrained-hyperelastic-test-allocation/), [parameter scaling](/research/library/parameter-scaling-jacobian-conditioning/). The site author coauthored the 2025 study. This AI-assisted educational guide is not a separate peer-reviewed publication.
