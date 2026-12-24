---
layout: research-topic
permalink: /research/library/prediction-target-hyperelastic-design/
alternate_url: /fa/research/library/prediction-target-hyperelastic-design/
lang: en
dir: ltr
title: "Prediction-target experimental design for hyperelastic calibration"
description: "Runnable comparison of D-optimal parameter estimation and target-stress uncertainty minimization for homogeneous Mooney–Rivlin tests."
kicker: Reproducible mechanics tools
lede: "A design that estimates all material coefficients jointly need not predict a particular stress most precisely."
---

## Which quantity should an experiment optimize?

[Optimal experimental design for repeatable hyperelastic material characterization, Asadi and Laksari (2025)](https://doi.org/10.1016/j.jmbbm.2025.107104) evaluates the stress–material Jacobian to select loading modes, levels and measurement counts (Methods §2.2 and Table 2). This separate manufactured example compares two information objectives: joint coefficient precision and the predicted stress variance for a specified application. It is a tutorial extension, not a replication of the paper's results.

Assume a homogeneous incompressible isotropic Mooney–Rivlin material with W = C₁₀(I₁ − 3) + C₀₁(I₂ − 3), coefficients in kPa, exact prescribed stretches, and independent nominal-stress observations with known common standard deviation s. Uniaxial nominal stress is Pᵤ = 2(λ − λ⁻²)(C₁₀ + C₀₁/λ), with free transverse faces. Equibiaxial in-plane nominal stress is Pₑ = 2(λ − λ⁻⁵)(C₁₀ + λ²C₀₁), with free thickness direction.

For a pair of measurements let A contain their two sensitivity rows and F = AᵀA/s². For full-rank A, the covariance of the unrestricted linear least-squares estimate is F⁻¹. D-optimal design maximizes det F. If the target is the mean nominal stress at another specified deformation, its sensitivity row c gives the prediction variance c F⁻¹ cᵀ. Minimize this variance to select a prediction-target (c-optimal) design among the same full-rank candidates. This is uncertainty in the fitted mean stress, not in a future noisy observation; add future independent observation variance when appropriate.

## A two-observation benchmark

Choose two distinct configurations from ten candidates: uniaxial (UT) or equibiaxial (EB) at stretches 1.1, 1.2, 1.3, 1.4 and 1.5. Set s = 1 kPa. The target is uniaxial nominal stress at stretch 1.25, not itself a candidate calibration measurement. Enumerate all 45 pairs.

| Objective | Selected pair | det F (kPa⁻⁴) | Target variance (kPa²) |
| --- | --- | ---: | ---: |
| Joint coefficient precision | UT 1.50, EB 1.50 | 83.675369 | 0.281494 |
| Target mean stress precision | UT 1.50, EB 1.20 | 6.791327 | 0.246095 |

The prediction-target design reduces target variance by 12.6%, even though its determinant is smaller. It is not uniformly better for other targets. These are synthetic calculations, not measurements.

## Run the benchmark

Download [prediction-design.js](prediction-design.js) and run with Node.js (no packages):

```sh
node prediction-design.js
node prediction-design.js EB 1.25 1
```

Optional arguments specify target mode (UT or EB), stretch and calibration observation SD in kPa. The script enumerates pairs, rejects singular systems and prints both designs. The mathematical core passed 15 executed checks, including independent expanded stress derivatives, rank deficiency, inverse-matrix evaluation and noise scaling. [README](README.txt) · [License](LICENSE.txt) · [Citation metadata](CITATION.cff).

## Why a prediction target matters

Makhool, Cloidt and Balzani's [2026 experimental study on coated woven fabrics](https://doi.org/10.1007/s11340-025-01257-z) compares homogeneous calibration with a full-field identification strategy and evaluates structural predictions against experiments. Their anisotropic membrane problem differs from this simple isotropic example; it motivates assessing intended predictions explicitly.

The benchmark assumes independent, equally precise scalar stress readings, an exact constitutive family and unconstrained estimation. Its fixed grid is not a global optimization over arbitrary stretches, counts, costs or loading histories. Near singularity the numerical determinant test is heuristic; general designs need rank-revealing solvers. A single target may be estimable even for some singular designs, but this implementation excludes them to preserve joint identifiability. Model discrepancy, stretch uncertainty, correlation, parameter bounds and unknown boundary conditions require a different uncertainty analysis. Validate predictions on independent loads and specimens.

Related: [OED paper](/publications/optimal-experimental-design/), [two-test design calculator](/research/library/mooney-rivlin-two-test-design-calculator/), [cost-constrained measurement allocation](/research/library/cost-constrained-hyperelastic-test-allocation/). This is an author-associated educational resource developed with AI assistance, not a separate peer-reviewed publication.
