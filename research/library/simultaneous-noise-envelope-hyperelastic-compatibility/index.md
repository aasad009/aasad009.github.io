---
layout: research-topic
lang: en
dir: ltr
permalink: /research/library/simultaneous-noise-envelope-hyperelastic-compatibility/
alternate_url: /fa/research/library/simultaneous-noise-envelope-hyperelastic-compatibility/
title: "Pointwise versus simultaneous noise envelopes in hyperelastic compatibility"
description: "Calculate the joint coverage of stress measurement envelopes and distinguish deterministic model compatibility from statistical confidence."
kicker: "Mechanics reference library"
lede: "A 95% interval for each stress measurement is not a 95% envelope for the entire loading protocol."
library_added: "2026-12-24"
library_order: 2
library_topic: models
library_title: "Pointwise versus simultaneous noise envelopes"
library_summary: "Calculate how the number of stress observations changes the probability that every residual stays inside its interval."
title_fa: "پوش عدم‌قطعیت نقطه‌ای در برابر هم‌زمان"
summary_fa: "محاسبه کنید که تعداد مشاهدات تنش چگونه احتمال قرار گرفتن همهٔ باقیمانده‌ها در بازه را تغییر می‌دهد."
library_diagram:
  steps:
    - [noise, "Individual errors", "خطاهای منفرد"]
    - [bounds, "Joint envelope", "پوش مشترک"]
    - [validation, "Check coverage", "بررسی پوشش"]
  takeaway: "With ten independent Gaussian errors, ten individual 95% intervals jointly cover only 59.9% of repetitions."
  takeaway_fa: "برای ده خطای گاوسی مستقل، ده بازهٔ منفرد ۹۵ درصدی فقط در ۵۹٫۹ درصد تکرارها به‌طور هم‌زمان پوشش می‌دهند."
---

This educational guide is written for Amirreza Asadi's research website. The site author coauthored the primary Atlas preprint; the calculation below is general statistical theory, not a new experimental or Atlas validation result.

## A tolerance is not necessarily a confidence level

For hyperelastic calibration, let the measured stress observations be yᵢ, model responses be rᵢ(θ), and positive deterministic tolerances be bᵢ. A candidate passes a componentwise compatibility rule if every residual magnitude is at most its corresponding bᵢ for at least one admissible parameter vector θ. This is a feasibility statement, conditional on the declared tolerances and the candidate family.

In [Noise-Aware Constitutive Compatibility Atlas for Hyperelastic Material Characterization](https://doi.org/10.64898/2026.10.12.758616), Asadi and Laksari (2026, bioRxiv preprint, not peer reviewed), Section 2.3 distinguishes the symmetric distance used to construct the atlas from the candidate-centered observation score used for inference. The latter minimizes the largest scaled observation discrepancy over the admissible parameter set. The preprint declares a 3% analysis tolerance; it does not identify that number with a 95% probability of coverage. DOI: 10.64898/2026.10.12.758616.

The observation score in the Atlas uses normalization based on the candidate response. By contrast, the example below uses fixed measurement-error scales known independently of the constitutive fit. Its coverage multipliers cannot be transferred directly to the Atlas score without calibrating that score under an appropriate observation model.

If instead each bᵢ is calculated from random measurement errors to obtain a specified confidence level, the calibration must distinguish marginal coverage from simultaneous coverage.

## A known-response Gaussian example

Assume n preselected stress observations in kPa, with a fixed correct response rᵢ, exact loading states, and independent errors εᵢ distributed as N(0, σ²), where σ = 0.2 kPa is known. Thus yᵢ = rᵢ + εᵢ. We are not fitting parameters in this calculation.

Let Φ denote the standard normal cumulative distribution. For a positive multiplier c, the probability that one error magnitude does not exceed cσ is 2Φ(c) − 1. Independence gives the probability that **all** n errors stay within the envelope:

`P(all pass) = [2Φ(c) − 1]^n`

Choosing c = Φ⁻¹(0.975) gives exactly 95% marginal coverage. For 95% simultaneous coverage under independence, solve instead:

`c = Φ⁻¹((1 + 0.95^(1/n))/2)`

| Number of observations n | Joint coverage using 95% marginal intervals | Multiplier for 95% joint coverage | Joint half-width (kPa) |
| ---: | ---: | ---: | ---: |
| 1 | 95.00% | 1.960 | 0.392 |
| 10 | 59.87% | 2.800 | 0.560 |
| 100 | 0.592% | 3.474 | 0.695 |

Values are rounded from the Gaussian CDF and inverse CDF. For ten observations, a fixed true response has a 40.13% chance of at least one interval violation using the nominal individual 95% intervals. This is not a rejection rate for a fitted constitutive family, because fitting may absorb some discrepancies.

## How to use this distinction in an inverse problem

When the correct response belongs to an admissible family, accepting a family whenever at least one admissible parameter vector predicts a response inside the simultaneous observation envelope retains the true family whenever the true response passes. Under the example's assumptions, this gives a lower bound of 95% on true-family retention; it is not a probability that an accepted family is correct. With several compatible families, the rule can retain more than one. Model discrepancy, uncertain loading, inappropriate parameter bounds and numerical solver error can invalidate the interpretation.

For dependent errors with valid marginal Gaussian distributions and known scales, Bonferroni gives a conservative simultaneous rule without assuming independence: use the multiplier Φ⁻¹(1 − 0.05/(2n)). For ten observations this is about 2.807. If a validated joint noise model is available, simulate the maximum absolute standardized measurement error using that model and estimate its 95th percentile. Include calibration and preprocessing uncertainty when they materially affect the residual vector. If the design is selected adaptively, reproduce the selection procedure when calibrating coverage.

Do not widen a deterministic engineering tolerance simply to achieve a statistical target. If the required joint envelope is wider than the intended engineering accuracy, report that the measurement system does not support the intended claim.

## Limitations and reporting

These calculations assume a finite list of observations, not a continuous deformation domain. They do not certify agreement between sampling points. Gaussian errors have unbounded support, so the envelope is probabilistic, not a hard instrument error limit. If the scales depend on unknown parameters, a statistical guarantee requires valid calibration for the true parameter, not merely inserting estimates into a formula. When testing a fitted residual statistic or comparing alternative models, use a separately justified test calibration.

Report the observation count, stress units and scale, dependence assumptions, how the multiplier was obtained, whether the target is marginal or simultaneous coverage, the admissible parameter domain, and whether the tolerance is deterministic or probabilistic. These details make negative compatibility results and apparent agreement interpretable.

## Sources and related reading

- Asadi, A., and Laksari, K. (2026). Noise-Aware Constitutive Compatibility Atlas for Hyperelastic Material Characterization. bioRxiv preprint, not peer reviewed. [DOI 10.64898/2026.10.12.758616](https://doi.org/10.64898/2026.10.12.758616) · [Public full text, Section 2.3](https://pmc.ncbi.nlm.nih.gov/articles/PMC13742692/).
- Batlle, P., Patil, P., Stanley, M., Ruiz Lupon, J., Owhadi, H., and Kuusela, M. (2025). Simultaneous Frequentist Calibration of Confidence Regions for Multiple Functionals in Constrained Inverse Problems. [arXiv preprint 2510.11708](https://arxiv.org/abs/2510.11708). Section 1 explains simultaneous versus marginal coverage for constrained linear inverse problems. It does not validate the hyperelastic example or the Atlas threshold.

Related: [Stress discrepancy normalization](/research/library/stress-discrepancy-normalization/), [Correlated measurement noise](/research/library/correlated-measurement-noise-inverse-elasticity/), [Mechanics reference library](/research/library/).
