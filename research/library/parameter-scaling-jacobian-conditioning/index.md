---
layout: research-topic
permalink: /research/library/parameter-scaling-jacobian-conditioning/
alternate_url: /fa/research/library/parameter-scaling-jacobian-conditioning/
lang: en
dir: ltr
title: "Why parameter scaling changes stress–material Jacobian conditioning"
description: "Choose dimensionless parameter scales before comparing hyperelastic loading protocols; a worked Mooney–Rivlin example shows why conditioning and determinant criteria behave differently."
kicker: Mechanics reference library
lede: "A condition number measures sensitivity in chosen coordinates. Changing those coordinates can change which experiment looks best, even when the data and material model are unchanged."
---

## Start with the observation and the parameter scales

For a vector of observed stresses y with known positive definite covariance R, let J be the derivative of the mean predicted stress with respect to material coefficients θ. The [published stress–material Jacobian framework by Asadi and Laksari (2025)](https://doi.org/10.1016/j.jmbbm.2025.107104) uses determinant and condition-number criteria to compare loading configurations (Section 2.2, equations 5–6 and Table 2). In particular, the information matrix is Jᵀ R⁻¹ J under the stated local noise assumptions. The following parameter-scaling exercise is an educational extension, not a reported result of that article.

Define dimensionless coordinates q through θ = θref + S q, where S is a fixed nonsingular scaling matrix. For diagonal S, its positive entries might be physically meaningful reference magnitudes or absolute estimation tolerances. If R = LLᵀ, the whitened sensitivity in the new coordinates is A = L⁻¹ J S. Compute its singular values, not the condition number of an arbitrary mixture of stresses and parameter units.

The local information in q is Fq = Sᵀ Jᵀ R⁻¹ J S. The condition number of A is the ratio of its largest to smallest singular value (infinite if there is a null direction); the condition number of Fq is its square for full column rank. Full column rank is unchanged by nonsingular scaling. But condition number, smallest eigenvalue, and trace of inverse information generally depend on S.

## A concrete two-test comparison

Take a homogeneous isotropic incompressible Mooney–Rivlin material, W = C10(I1 − 3) + C01(I2 − 3), and assume prescribed stretches are exact and each measured nominal stress has independent 1 kPa standard deviation. Both coefficients are in kPa. Under uniaxial tension with free transverse faces, the nominal stress is Pᵤ = 2(λ − λ⁻²)(C10 + C01/λ). Under equibiaxial tension with free thickness direction it is Pₑ = 2(λ − λ⁻⁵)(C10 + λ²C01). Measure one stress in each test.

The two Jacobian rows are respectively 2(λ − λ⁻²)(1, 1/λ) and 2(λ − λ⁻⁵)(1, λ²). Choose the uniaxial and equibiaxial stretches independently from {1.1, 1.2, 1.3, 1.4, 1.5}. Of the 25 candidate pairs, compare these two:

| Protocol (UT, EB) | κ(A), scales (1, 1) kPa | κ(A), scales (1, 5) kPa | det Fq, scales (1, 1) kPa | det Fq, scales (1, 5) kPa |
| --- | ---: | ---: | ---: | ---: |
| (1.50, 1.30) | 4.922 | 16.179 | 19.832 | 495.789 |
| (1.50, 1.20) | 5.286 | 14.406 | 6.791 | 169.783 |

The first protocol minimizes κ(A) on this grid with equal scales; the second minimizes it with the unequal scales. Neither result is a claim that these are optimal laboratory protocols. The unequal scale is an illustrative choice of coordinate metric, not a measured material property. For a two-by-two A, let t be the sum of its squared entries and d = det(A)². The larger squared singular value is (t + √(t² − 4d))/2; κ(A) equals that value divided by √d when d is positive. These formulas reproduce the table.

## Why D-optimal ranking behaves differently

For the same fixed S across all designs, det Fq = det(S)² det Fθ. Thus a fixed nonsingular reparameterization multiplies every full-rank information determinant by the same positive factor. In this example the factor is 25. Ranking by D-optimality is unchanged, although the numerical determinants change. This does not extend to comparing models with different numbers of parameters or to a different scaling matrix for each candidate design. A nonlinear reparameterization can be treated locally using its derivative at a common nominal parameter point; changing the point or prior requires a separate analysis.

A covariance estimate in q coordinates should be mapped back to physical coefficients by Cov(θ̂) = S Cov(q̂) Sᵀ. The scaling itself cannot create information. Nor does it correct biased measurements, an incorrect constitutive law or an unknown boundary condition.

## Practical checklist

1. Define the actual observations (force, nominal stress, or full-field displacement) and estimate their covariance. Whiten the rows.
2. Choose parameter scales before evaluating candidate designs. For Ogden models, for example, a stiffness coefficient and a dimensionless exponent do not share units. Use fixed, documented scales; do not divide by a nominal parameter that may be zero.
3. Report the rank, scaled singular values, design criterion, and predicted covariance in physical units. Recheck conclusions over plausible nominal parameters for nonlinear models.
4. If a coefficient or a particular predicted response matters more than balanced relative sensitivity, choose an objective that represents that requirement, rather than selecting solely by condition number.
5. Check feasibility, independent validation loads, and model adequacy. A well-conditioned local fit need not extrapolate reliably.

Houari, Caylak and Ostwald (2026) independently examine model assessment using information-based parameter stability together with fit and validation in [Verification-, Stability-, and Validation-Based Model Selection for Incompressible Rubber-Like Materials](https://doi.org/10.1002/pamm.70250). Their study motivates distinguishing calibration quality from parameter robustness; it is not a validation of the scaling example above.

## References and related resources

- Amirreza Asadi and Kaveh Laksari (2025). [Optimal experimental design for repeatable hyperelastic material characterization](https://doi.org/10.1016/j.jmbbm.2025.107104). Journal of the Mechanical Behavior of Biomedical Materials, 170, 107104. Published peer-reviewed article. [PubMed](https://pubmed.ncbi.nlm.nih.gov/40614648/).
- Fadoua Houari, Ismail Caylak and Richard Ostwald (2026). [Verification-, Stability-, and Validation-Based Model Selection for Incompressible Rubber-Like Materials](https://doi.org/10.1002/pamm.70250). Proceedings in Applied Mathematics and Mechanics, 26, e70250.

Related: [Fisher information and optimal loading](/research/library/fisher-information-hyperelasticity/), [prediction-target experimental design](/research/library/prediction-target-hyperelastic-design/), [robust Ogden experimental design](/research/library/ogden-robust-experimental-design/). The site author coauthored the 2025 study. This AI-assisted educational guide is not a separate peer-reviewed publication.
