---
layout: research-topic
permalink: /research/library/joint-infeasibility-three-hyperelastic-tests/
alternate_url: /fa/research/library/joint-infeasibility-three-hyperelastic-tests/
lang: en
dir: ltr
title: "Can every pair of hyperelastic tests fit while all three cannot?"
description: "A three-test Mooney–Rivlin example with exact pairwise witnesses and a joint infeasibility certificate under bounded measurement errors."
kicker: Mechanics reference library
lede: "Pairwise agreement between experiments is not sufficient to establish a single common constitutive parameter vector."
---

This author-associated tutorial is a synthetic calculation, not experimental evidence or a reproduction of the original Atlas algorithm.

## Three feasible pairs, one infeasible triplet

Consider incompressible isotropic Mooney–Rivlin elasticity with strain energy W = a(I₁ − 3) + b(I₂ − 3), where a and b lie in an illustrative box [0, 10] kPa. Homogeneous simple shear of amount γ produces Cauchy shear stress τ = 2γ(a + b). In homogeneous uniaxial loading with traction-free lateral faces, the axial nominal stress at stretch λ is P = 2(λ − λ⁻²)(a + b/λ).

For known deformations, divide each stress observation by its nonzero prefactor. This defines a scaled observation q in kPa, not the raw stress. The following hypothetical measurements use a bound of ±0.05 kPa on q, equivalent to different raw-stress bounds.

| Test | State | Raw stress (kPa) | Raw absolute bound (kPa) | Scaled observation q (kPa) |
| --- | --- | ---: | ---: | ---: |
| A: simple shear | γ = 0.5 | 6 | 0.05 | 6 |
| B: uniaxial tension | λ = 2 | 14 | 0.175 | 4 |
| C: uniaxial compression | λ = 0.5 | −63 | 0.35 | 9 |

The resulting predictions are qA = a + b, qB = a + b/2 and qC = a + 2b. Each pair has a parameter witness that matches the measured centers exactly:

| Tests retained | a (kPa) | b (kPa) | Prediction for excluded test (kPa, scaled) |
| --- | ---: | ---: | ---: |
| A and B | 2 | 4 | qC = 10 |
| A and C | 3 | 3 | qB = 4.5 |
| B and C | 7/3 | 10/3 | qA = 17/3 |

All three witnesses obey the declared coefficient box, but they are different vectors. A single material state requires the same coefficients in every experiment.

## An exact contradiction

For every a and b, the predictions obey qC = 3qA − 2qB. Under the first two measurement intervals, the right-hand side lies between 9.75 and 10.25 kPa. The third measurement requires qC between 8.95 and 9.05 kPa. The gap is at least 0.70 kPa. No coefficients, even outside the illustrative box, satisfy all three.

Equivalently, the measured centers violate the linear identity by 1 kPa. If all three scaled absolute bounds are ε, the triangle inequality gives 1 ≤ (1 + 3 + 2)ε, so ε must be at least 1/6 kPa. To attain the bound, qA must decrease by 1/6, qB increase by 1/6, and qC increase by 1/6. Solving gives a = 5/2 and b = 10/3 kPa, yielding qA = 35/6, qB = 25/6 and qC = 55/6. Thus the minimum common scaled bound is exactly 1/6 kPa for these observations.

The threshold measures the contradiction; it does not justify changing independently established measurement bounds until a model passes.

## Locate conflicting constraints without blaming one experiment

When a bounded-error fit fails, test whether the full feasible set is empty, then remove one observation or protocol group at a time and recompute feasibility. If a subset is infeasible, continue reducing it until every single removal makes it feasible. The resulting inclusion-minimal conflict need not be unique or the smallest possible conflict. Here all three pairs are feasible, so the triplet is itself an inclusion-minimal conflict. For nonlinear constitutive families, this procedure requires a reliable feasibility oracle; a local optimizer's failure is not an infeasibility certificate.

This is different from the [pairwise response-compatibility guide](/research/library/pairwise-constitutive-compatibility/), which considers overlap between predicted responses, and from the [two-test feasibility benchmark](/research/library/bounded-error-parameter-feasibility/). Here the issue is joint consistency of multiple observations with one common parameter vector.

## Connection to the original Atlas

Asadi and Laksari's 2026 bioRxiv preprint retains ambiguity and allows rejection of the configured family library when the specified comparison cannot be satisfied. The example above illustrates a general bounded-error feasibility diagnostic, not the paper's normalized response discrepancy or an implemented Atlas feature. The preprint addresses incompressible isotropic families on a bounded deformation domain; a conflict in this two-coefficient model does not reject every family.

Independent work by Friedrichs, Dammaß, Kalina and Kästner (2026), [Reliable training of neural hyperelastic models via full-field data](https://arxiv.org/abs/2609.13001) (arXiv preprint), investigates how deformation coverage and constitutive flexibility affect generalization. That study addresses a different calibration setting; it does not validate the synthetic conflict calculation here.

The example assumes known homogeneous deformation, consistent stress conventions, exact scaling factors, a common material state and componentwise bounded measurement errors. Different specimens, friction, uncertain reference configurations, correlated uncertainties, compressibility or history dependence can alter the inference. An identified conflict cannot uniquely attribute error to a particular test or prove a particular alternative law correct.

## Primary reference

Asadi, A., and Laksari, K. (2026). Noise-Aware Constitutive Compatibility Atlas for Hyperelastic Material Characterization. bioRxiv preprint, posted October 14, 2026; not peer reviewed. [DOI 10.64898/2026.10.12.758616](https://doi.org/10.64898/2026.10.12.758616) · [PubMed record](https://pubmed.ncbi.nlm.nih.gov/42999324/) · [Publication page](/publications/constitutive-compatibility-atlas/).

Related: [When no hyperelastic model fits](/research/library/empty-compatibility-set-shear-tests/), [all research guides](/research/library/).
