---
layout: research-topic
permalink: /research/library/ogden-robust-experimental-design/
alternate_url: /fa/research/library/ogden-robust-experimental-design/
lang: en
dir: ltr
title: "Robust experimental design when the Ogden exponent is uncertain"
description: "A worked comparison of local and worst-case information criteria for selecting hyperelastic loading protocols before the material parameters are known."
kicker: Mechanics reference library
lede: "How to evaluate candidate loading protocols over uncertain constitutive parameters instead of optimizing at a single nominal material."
---

## Why the nominal material matters

For a constitutive law that is nonlinear in its unknown parameters, the stress–material Jacobian depends on those parameters. A loading protocol that gives excellent local sensitivity at one plausible material may perform poorly at another. This matters before the first calibration, when the material properties are precisely what the experiment is meant to determine.

[Asadi and Laksari (2025)](https://doi.org/10.1016/j.jmbbm.2025.107104) develop a stress–material Jacobian framework for experimental design. Their Section 2.2, Equations (3), (4) and (6), motivates local sensitivity and information analysis; Sections 2.4–2.5 discuss fixed-exponent Ogden fits and maps across exponent pairs. The free-exponent example below uses a different parameterization and objective. It is an educational extension, not a reproduction of their reported optima. The website author coauthored the original paper.

## A two-parameter uniaxial example

Consider a homogeneous, incompressible, isotropic one-term Ogden energy, using the convention W = 2μ(λ₁^α + λ₂^α + λ₃^α − 3)/α², with μ > 0 and α > 0. In uniaxial deformation, the lateral stretches are λ⁻¹/², with traction-free lateral faces. The nominal axial stress is

P(λ; μ, α) = 2μ(λ^α − λ^(−α/2))/(αλ).

Use dimensionless parameter coordinates θ = (log(μ/μref), α), with μref = 1 kPa. Write x = log λ, u = exp(αx), v = exp(−αx/2). The two sensitivities are

∂P/∂θ₁ = P,

∂P/∂α = 2μ[αx(u + v/2) − (u − v)]/(α²λ).

Both have units of stress. For independent nominal-stress observations with known SD s = 1 kPa, divide each sensitivity row by s before forming the information matrix F = JᵀJ from the whitened Jacobian J. For two rows a and b, det F = (a₁b₂ − a₂b₁)². Identical or proportional rows give zero determinant regardless of their magnitude.

## Compare two candidate protocols

Assume μ = 1 kPa for illustration and consider two equally costly two-observation designs: A uses tension at λ = 1.20 and 1.50; B uses compression at λ = 0.75 and tension at 1.25. These are hypothetical feasible sets, not recommendations for particular tissues or testing rigs. The exponent is uncertain between 1 and 6.

| Exponent α | det F, A | det F, B |
| ---: | ---: | ---: |
| 1 | 0.0012233 | 0.0055699 |
| 2 | 0.0030544 | 0.0052511 |
| 4 | 0.0162191 | 0.0054115 |
| 6 | 0.0819476 | 0.0068099 |

At α = 4, A has the larger determinant. At α = 1, B has the larger determinant. Thus the preference reverses even with unchanged noise and measurement count.

Evaluate both protocols over 51 equally spaced exponents from 1 to 6 in steps of 0.1. Their minimum sampled determinants are 0.0012233 (A) and 0.0051875 (B), so B wins the sampled worst-case comparison. Their arithmetic means of log determinant are −4.5525 (A) and −5.1914 (B), so A wins the equal-weight mean-log comparison. These objectives represent different priorities: protection against the least informative sampled material versus typical log information under a discrete uniform prior. Neither is a continuous-domain guarantee or a global optimization over all possible experiments.

To reproduce the table, evaluate the two sensitivity formulas at each stretch, divide by s, square the two-row determinant, and repeat for each exponent. Central finite differences of nominal stress with respect to both parameter coordinates, using step 10⁻⁵, agreed with the analytical sensitivities to within 5 × 10⁻¹¹ kPa across this example's grid.

## Practical workflow

1. Specify realistic parameter ranges or a prior from independent pilot measurements and material knowledge.
2. Define feasible loading modes, stretches, equipment limits and measurement costs before comparing designs.
3. Compute the actual observation sensitivity and noise covariance for each candidate and plausible parameter state. Force or displacement observations require different forward operators.
4. Compare the minimum and average log determinant, the smallest information eigenvalue, and the individual marginal uncertainties. Do not hide singular parameter states by silently regularizing them.
5. Acquire a pilot dataset, update parameter uncertainty, then reassess which additional loading observations are worthwhile. Validate predictions under independent loading.

The average local log determinant is a surrogate, not the expected information gain of a full nonlinear Bayesian inverse problem. For an application in which a prediction rather than parameter precision matters most, consider a goal-oriented objective instead. Zhong and colleagues' [2026 study of goal-oriented Bayesian design](https://doi.org/10.1137/24M1649344) develops a computational framework for nonlinear observation and prediction models. That independent work does not validate the Ogden example above.

## Assumptions and limits

This example assumes known stretch, constant independent stress noise, homogeneous elastic deformation, a selected constitutive family and positive exponents in a restricted range. It holds μ fixed when evaluating the candidate states, but treats it as an unknown in the local Jacobian. It does not address model mismatch, compression friction, buckling, viscoelasticity, specimen damage, correlated measurement error or nonlinear posterior multimodality. A locally informative fit is not proof of global uniqueness or physical validity.

## Selected reading

- Amirreza Asadi and Kaveh Laksari (2025). [Optimal experimental design for repeatable hyperelastic material characterization](https://doi.org/10.1016/j.jmbbm.2025.107104). Journal of the Mechanical Behavior of Biomedical Materials, 170, 107104 (published article). [Paper summary](/publications/optimal-experimental-design/).
- Zhong, Shen, Catanach and Huan (2026). [Goal-Oriented Bayesian Optimal Experimental Design for Nonlinear Models Using Markov Chain Monte Carlo](https://doi.org/10.1137/24M1649344). SIAM/ASA Journal on Uncertainty Quantification.

Related: [Fisher information and loading](/research/library/fisher-information-hyperelasticity/), [stretch measurement uncertainty](/research/library/stretch-measurement-uncertainty/), and the [fixed-family Mooney–Rivlin design calculator](/research/library/mooney-rivlin-two-test-design-calculator/).

[All research guides](/research/library/)
