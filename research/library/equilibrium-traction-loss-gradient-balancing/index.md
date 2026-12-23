---
layout: research-topic
permalink: /research/library/equilibrium-traction-loss-gradient-balancing/
alternate_url: /fa/research/library/equilibrium-traction-loss-gradient-balancing/
lang: en
dir: ltr
title: "Balancing equilibrium and traction losses in physics-informed inverse elasticity"
description: "Use dimensionless mechanical residuals and gradient diagnostics to distinguish unit dependence, loss imbalance and conflicting constraints in inverse elasticity."
kicker: Mechanics reference library
lede: "A practical check for composite physics losses: separate physical units, gradient magnitude and competing measurements before changing weights."
---

## Why equal loss values need not imply balanced training

For quasi-static finite-strain inversion without body forces, a volume residual is Div P and a reference-boundary residual is PN minus the measured traction, where P is first Piola–Kirchhoff stress and N is the reference normal. The first residual has units of stress per length; the second has units of stress. A raw sum of squared residuals can change its relative emphasis merely because the unit of length changes.

Choose a fixed characteristic length L₀ and positive stress scale S₀, then form dimensionless residuals:

- Interior: rₑ = (L₀/S₀) Div P.
- Boundary: rᵦ = (PN − t)/S₀, or the corresponding mean-traction discrepancy on an observed face.

For resultant forces instead of traction, use a force scale consistent with the measured area and reference configuration. Use fixed scales across comparisons and document quadrature, masks and reductions. For a face-average observation, compare the predicted face average rather than treating a single resultant as a spatially resolved stress map.

## Worked unit-conversion check

Suppose a scalar component of Div P is 20 kPa/m, the traction mismatch is 5 kPa, L₀ = 0.1 m and S₀ = 10 kPa. With a half-squared loss, the following are numerical values, not measured errors.

| Quantity | Metre representation | Millimetre representation |
| --- | ---: | ---: |
| Divergence value | 20 | 0.02 |
| Traction value (kPa) | 5 | 5 |
| L₀ | 0.1 | 100 |
| Dimensionless equilibrium residual | 0.2 | 0.2 |
| Dimensionless traction residual | 0.5 | 0.5 |
| Sum of dimensionless half-squared losses | 0.145 | 0.145 |

Without scaling, the numerical ratio of squared divergence to squared traction would change from 16 to 0.000016; this dimensionful ratio is not a meaningful physical weighting. For a Huber penalty, its transition threshold must also be interpreted consistently with the residual scale. Nondimensionalization is a starting point, not a derivation of statistical weights. If reliable noise covariances are known, an uncertainty-weighted objective can be appropriate; correlated residuals should not automatically be treated as independent.

## Inspect gradients, not only loss values

Let θ be the shared trainable parameters. For two dimensionless reduced losses E and B, record the norms of gₑ = ∇θ E and gᵦ = ∇θ B, and their cosine similarity when both norms are nonzero. Large norm imbalance and negative cosine similarity describe different problems: one term can dominate the update, or the terms can favor opposing changes. With adaptive optimizers, these raw gradients are diagnostic rather than an exact description of the preconditioned update.

An illustrative one-parameter model has E(θ) = (10θ + 1)²/2 and B(θ) = (θ − 1)²/2. At θ = 0 both losses equal 0.5, but their gradients are 10 and −1. The unweighted sum has a minimum at θ = −9/101. Giving E a fixed weight of 0.1 equalizes the two gradient magnitudes at zero and makes zero stationary, even though both residual magnitudes remain one. Gradient balancing can therefore alter the compromise without making incompatible constraints simultaneously feasible. No neural network was trained for this calculation.

## A diagnostic protocol before changing an inverse model

1. Check reference versus current coordinates, physical units, area conventions and boundary masks. Validate the discrete mechanics operator separately.
2. Define dimensionless residuals, then record each term's physical residual statistics and its reduced loss. Report how sampling or averaging affects the objective.
3. Measure separate gradient norms and cosine on the same shared parameter block and at the same iterate. Handle zero norms explicitly; repeat at a small number of training checkpoints.
4. If persistent imbalance remains, compare a fixed-weight baseline with a clearly specified alternative. Keep data, architecture, evaluation masks, stopping criteria and seed policy fixed. Log the weight trajectory for adaptive methods.
5. Compare physical equilibrium and reaction errors, parameter recovery where ground truth is available, and independent forward prediction. Do not select weights solely because a combined training loss decreases.

Conflict can arise from inconsistent observations, uncertain boundaries, model inadequacy or the parameterization itself. Gradient diagnostics alone cannot determine which explanation is correct. Reweighting cannot create absent constitutive sensitivity, guarantee uniqueness, or validate a clinical application.

## Relationship to published inverse mechanics

The published [PI-UNet study by Asadi and Laksari (2026)](https://doi.org/10.1007/s10439-026-04321-4) uses a voxel-wise Mooney–Rivlin representation, interior first Piola–Kirchhoff stress equilibrium and face-averaged boundary constraints. Its Methods describe mean-reduced Huber penalties, the sum of equilibrium and boundary terms without additional relative weights, and normalization of the loading-specific input tensor fields. Input normalization and residual nondimensionalization are distinct operations. The diagnostic protocol above is a proposed evaluation extension, not a claim that the original implementation used adaptive gradient balancing or that such balancing improves its reported results.

[Wang, Teng and Perdikaris (2021)](https://doi.org/10.1137/20M1318043) studied imbalanced backpropagated gradients in composite PINN objectives and proposed a gradient-statistics-based training method. More recently, [Dick and colleagues (2026)](https://doi.org/10.1137/25M1817601) examined locking-like training difficulties in nearly incompressible **linear** elasticity and proposed a decomposition into balanced equation subsystems. Their formulation differs from finite-strain voxel-wise constitutive inversion; its reported performance cannot be transferred to PI-UNet without a separate test.

For complementary checks, see [low-loss identifiability](/research/library/physics-informed-loss-identifiability/), [correlated measurement noise](/research/library/correlated-measurement-noise-inverse-elasticity/) and [held-out mechanical validation](/research/library/held-out-loading-validation-inverse-elasticity/).

This educational resource is associated with the site author's coauthored research. Its examples are independent analytical illustrations, not peer-reviewed benchmark results.

## Selected references

- Asadi, A., and Laksari, K. (2026). Stress-Constrained Physics-Informed UNet for Voxel-Wise Multiparameter Hyperelastic Inversion in Volumetric Medical Imaging. Annals of Biomedical Engineering. [DOI](https://doi.org/10.1007/s10439-026-04321-4) · [Publication page](/publications/pi-unet/).
- Wang, S., Teng, Y., and Perdikaris, P. (2021). Understanding and Mitigating Gradient Flow Pathologies in Physics-Informed Neural Networks. SIAM Journal on Scientific Computing. [DOI](https://doi.org/10.1137/20M1318043).
- Dick, J., Ko, S., Le Gia, Q. T., Mustapha, K., and Park, S. H. (2026). A Decomposition-Based Robust Training of Physics-Informed Neural Networks for Nearly Incompressible Linear Elasticity. SIAM Journal on Scientific Computing. [DOI](https://doi.org/10.1137/25M1817601).

[All research guides](/research/library/)
