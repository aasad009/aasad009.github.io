---
layout: research-topic
permalink: /research/library/block-correlated-hyperelastic-design-benchmark/
alternate_url: /fa/research/library/block-correlated-hyperelastic-design-benchmark/
lang: en
dir: ltr
title: "Designing hyperelastic tests with shared instrument drift: a block-covariance benchmark"
description: "Runnable two-session Mooney–Rivlin design benchmark comparing mixed and separated loading modes under random shared stress offsets."
kicker: Reproducible mechanics tools
lede: "The same four measurements may have different information when instrument offsets are shared within sessions."
---

## Why group loading modes within a calibration session?

[Asadi and Laksari (2025), Optimal experimental design for repeatable hyperelastic material characterization](https://doi.org/10.1016/j.jmbbm.2025.107104), *Journal of the Mechanical Behavior of Biomedical Materials*, 170, 107104, develops stress–material Jacobian criteria for choosing loading modes, stretches and measurement counts. Section 2.2, Table 2 and Eq. 6 motivate this separate educational benchmark. The website author is a coauthor. The article's diagonal stress-error covariance example is generalized here to a known block covariance; this is not a reproduction of its experimental results.

Consider an incompressible isotropic Mooney–Rivlin material. At fixed uniaxial (UT) and equibiaxial (EB) stretches λ, axial and in-plane nominal stresses have sensitivity rows u = 2(λ − λ⁻²)(1, 1/λ) and v = 2(λ − λ⁻⁵)(1, λ²), respectively, with respect to (C₁₀,C₀₁). Assume exact stretches and reference area, identical material across observations, and one scalar stress observation per test.

In each independent measurement session, suppose a zero-mean random stress offset with SD τ affects every measurement equally; independent residual noise has SD s > 0. For n observations in a session, Σ = s²I + τ²11ᵀ. Unlike a fixed unknown calibration bias, this is a random-effects model with known variance. Information adds across independent sessions: F = Σ_sessions JᵀΣ⁻¹J. The implementation decomposes each session into its mean sensitivity and deviations, avoiding direct inversion of a large covariance matrix.

## Compare the same four observations

Both plans use two sessions, each with two observations, and exactly two UT and two EB measurements. The mixed plan records one UT and one EB in each session; the separated plan records two UT in one and two EB in the other. Under the assumed model, the covariance of the two mode-average observations for the mixed plan is (s²I + τ²11ᵀ)/2; for the separated plan it is (s²/2 + τ²)I. If the sensitivity rows are independent, the information determinant ratio (mixed/separated) is exactly 1 + 2τ²/s². When τ = 0 the two plans are equivalent.

| Quantity | Default synthetic value |
| --- | ---: |
| UT stretch | 1.50 |
| EB stretch | 1.30 |
| Independent stress SD | 1 kPa |
| Shared session offset SD | 2 kPa |
| Mixed determinant (kPa⁻⁴) | 8.8140 |
| Separated determinant (kPa⁻⁴) | 0.9793 |
| Mixed / separated determinant | 9.00 |

The mixed plan has a threefold smaller joint covariance ellipse area in this example, because its information determinant is ninefold larger. It does not necessarily minimize every marginal variance. These are manufactured inputs, not measured drift or a proposed universal protocol.

## Reproduce and adapt

Download [block-design.js](block-design.js), then run with Node.js (no dependencies):

```sh
node block-design.js
node block-design.js 1 2 1.5 1.3
node block-design.js --test
```

Arguments: independent stress SD, shared session offset SD (both kPa), UT stretch, EB stretch. Import information(blocks,s,t) for other two-parameter sensitivity rows. Covariance is null for numerically rank-deficient designs; the determinant is reported as zero in that case. 16 core regression checks were executed before staging. See [README](README.txt), [license](LICENSE.txt), and [citation metadata](CITATION.cff).

## Practical limitations

Do not mix tests if switching fixtures changes the stress offset, introduces history effects, or compromises specimen integrity. Estimate within- and between-session covariance from suitable repeats; account for drift trends, cross-channel effects, specimen variability, uncertainty in variance estimates and costs. This calculation assumes identical offsets in stress units, not raw force units, independent sessions, known covariance and a linear unconstrained material fit. It is not evidence that pairing always improves experimental precision. Dette, Pepelyshev and Zhigljavsky (2016), [Optimal designs in regression with correlated errors](https://doi.org/10.1214/15-AOS1361), provides independent statistical context on optimal designs with dependent observations.

Related: [correlated measurement noise](/research/library/correlated-measurement-noise-inverse-elasticity/), [cost-constrained allocation](/research/library/cost-constrained-hyperelastic-test-allocation/), [paired specimen comparisons](/research/library/paired-specimen-loading-mode-comparison/), [original OED paper](/publications/optimal-experimental-design/).
