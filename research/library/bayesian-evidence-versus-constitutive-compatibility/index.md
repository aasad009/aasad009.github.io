---
layout: research-topic
permalink: /research/library/bayesian-evidence-versus-constitutive-compatibility/
alternate_url: /fa/research/library/bayesian-evidence-versus-constitutive-compatibility/
lang: en
dir: ltr
title: "Bayesian model evidence versus bounded-error hyperelastic compatibility"
description: "An exact simple-shear example separates family feasibility, Bayesian evidence and posterior model probabilities, including the role of parameter priors."
kicker: Mechanics reference library
lede: "Two constitutive families can both reproduce a measurement within tolerance while receiving different Bayesian evidence. These statements answer different questions."
---

This author-associated educational note compares two inference approaches using a synthetic example. It is not an additional experiment or a reproduction of the original Atlas calculations.

## Two questions about the same observations

For a constitutive family M with admissible parameters θ, a bounded-error compatibility test asks whether at least one θ satisfies a specified discrepancy bound. Bayesian model comparison instead averages the likelihood of the observations over a normalized parameter prior. The resulting marginal likelihood (model evidence) is combined with the prior probability assigned to the family to obtain its posterior model probability.

In the [Noise-Aware Constitutive Compatibility Atlas](https://doi.org/10.64898/2026.10.12.758616), Asadi and Laksari (2026, bioRxiv preprint, not peer reviewed) investigate a set of compatible families rather than selecting a single winner. Methods §§2.1 and 2.3–2.4 specify bounded parameter supports, response-dependent discrepancy metrics and hierarchy closure. The supports are computational envelopes, not parameter probability distributions. The paper's external-data workflow also uses training-only information-criterion screening; those criteria are distinct from its compatibility decision and are not integrated Bayesian evidence.

## A tractable simple-shear example

Consider incompressible Neo-Hookean (NH) and Mooney–Rivlin (MR) strain energies, with W_NH = C₁₀(I₁ − 3) and W_MR = C₁₀(I₁ − 3) + C₀₁(I₂ − 3). For homogeneous simple shear at amount γ = 0.5, Cauchy shear stress in kPa equals C₁₀ for NH and C₁₀ + C₀₁ for MR. Assume known deformation, no other nuisance parameters, and a synthetic measured shear stress y = 4 kPa with deterministic error bound 0.5 kPa.

Use a common illustrative coefficient support [0, 10] kPa for each coefficient, with NH embedded in MR at C₀₁ = 0. Both families can reproduce the measurement exactly: C₁₀ = 4 for NH and (C₁₀, C₀₁) = (2, 2) for MR. Both satisfy the bounded-error criterion 3.5 ≤ predicted stress ≤ 4.5 kPa. These ranges are chosen solely for teaching and are not the Atlas supports.

For a separate probabilistic analysis of exactly this example, posit a uniform additive measurement error on [−0.5, 0.5] kPa. Its likelihood density is 1/kPa inside the tolerated stress band and zero elsewhere. Give NH a uniform prior on C₁₀ and MR independent uniform priors on the two coefficients, all on the above support.

The evidence is the prior mass of the compatible region times the constant likelihood density. For NH the acceptable interval has length 1 kPa out of 10 kPa. For MR the acceptable strip within the coefficient square has area (4.5² − 3.5²)/2 = 4 kPa² out of 100 kPa².

| Quantity | NH | MR |
| --- | ---: | ---: |
| Exact fitting instance exists | Yes | Yes |
| Compatible under fixed bounds | Yes | Yes |
| Prior mass inside tolerance band | 0.10 | 0.04 |
| Marginal likelihood density (1/kPa) | 0.10 | 0.04 |
| Posterior model probability, equal family priors | 5/7 | 2/7 |

The Bayes factor NH versus MR is 2.5. Under the specified priors and error distribution, NH receives more posterior mass even though MR contains NH and both are compatible. The feasible set is not a posterior distribution.

## Why this does not establish a uniquely correct law

The two shear stress maps depend on only one scalar combination of parameters. A single shear observation cannot identify the two MR coefficients separately. The evidence difference comes from the specified prior distributions of predicted stress, not a measurement that independently resolves the second coefficient.

Changing the prior can change evidence without changing the declared feasibility domain. For instance, assign NH a decreasing triangular prior density 2(10 − C₁₀)/100 on the same interval (with numerical coefficients expressed in kPa). Its mass in the accepted band becomes 0.12; MR's evidence remains 0.04/kPa and the Bayes factor becomes 3. The compatibility result is unchanged. Under a different noise distribution the evidence integral would also change. A Gaussian likelihood generally does not impose an exact deterministic rejection threshold.

The evidence calculation in this example is an integral over normalized priors, not the number of grid points that pass a tolerance test. Changing coordinates correctly requires transforming probability density with the Jacobian. Uniform priors assigned independently in different coordinates need not represent the same distribution. Model priors also affect posterior model probabilities.

## Practical reporting

For a bounded-error study, state the admissible domain, observation operator, error bound and numerical certification limitations, and report all retained families. For Bayesian comparisons, state the likelihood, priors, model probabilities, sensitivity to prior choices and predictive checks. A high relative posterior model probability does not establish absolute adequacy: all candidate models may predict poorly. Conversely, nonempty feasibility says nothing about how much probability mass a particular prior assigns to the feasible region.

A recent independent example, [Sanchez et al. (2026), Hierarchical Bayesian constitutive model selection for high-strain-rate soft material characterization](https://doi.org/10.1039/D5SM01193K), uses a hierarchical likelihood and physically informed priors to compare viscoelastic hydrogel models in inertial microcavitation rheometry (Soft Matter 22, 3207–3223). That is a different experimental regime from the quasistatic incompressible isotropic Atlas. It illustrates the importance of specifying a probabilistic observation model, not validation of the Atlas or of this simple-shear example.

The uniform-noise calculation here is intentionally idealized: it does not address correlated noise, specimen variability, uncertain deformation, viscoelasticity, parameter stability outside the test, or continuous manifold certification. No inference about tissue-specific properties or clinical performance follows from it.

## Primary and related resources

- Asadi & Laksari (2026). [Noise-Aware Constitutive Compatibility Atlas for Hyperelastic Material Characterization](https://doi.org/10.64898/2026.10.12.758616). bioRxiv preprint; [public full text](https://pmc.ncbi.nlm.nih.gov/articles/PMC13742692/) and [publication page](/publications/constitutive-compatibility-atlas/).
- [Bounded-error parameter feasibility](/research/library/bounded-error-parameter-feasibility/) — an executable continuous-parameter benchmark.
- [Nested hyperelastic models](/research/library/nested-hyperelastic-models/) — why exact containment matters.
- [All research guides](/research/library/).
