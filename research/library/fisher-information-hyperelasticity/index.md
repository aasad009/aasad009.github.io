---
layout: research-topic
permalink: /research/library/fisher-information-hyperelasticity/
lang: en
dir: ltr
title: "Fisher information and optimal loading for hyperelastic parameter estimation"
description: "A worked example connecting stress sensitivity, parameter covariance, information determinant and experimental design."
kicker: Mechanics reference library
lede: "A worked example connecting stress sensitivity, parameter covariance, information determinant and experimental design."
---

## From measured stress to uncertainty

For observations y = g(θ; d) + ε, with θ the constitutive parameters, d the loading design, and Gaussian noise of known parameter-independent covariance Σ, the local Fisher information matrix is I = JᵀΣ⁻¹J, where J = ∂g/∂θ. Under regularity assumptions its inverse bounds the covariance of unbiased estimators and approximates uncertainty near a well-conditioned fit. This is a local result, not a guarantee of global identifiability.

## Worked example: redundant versus complementary measurements

Let two candidate dimensionless sensitivity matrices be J₁ = [[1, 1], [1, 1.1]] and J₂ = [[1, 1], [1, −1]], with independent unit-variance noise. These are illustrative linearized models, not measured hyperelastic stresses.

For J₁, det(J₁ᵀJ₁) = det(J₁)² = 0.01. For J₂, J₂ᵀJ₂ = 2I₂, where I₂ is the identity matrix, so det(J₂ᵀJ₂) = 4. Both designs use two measurements, but the second separates the two parameters much better. If noise varies across measurements, the same calculation should use whitened sensitivities Σ⁻¹/²J.

D-optimal design maximizes the information determinant (usually its log); A-optimal design minimizes the trace of inverse information; E-optimal design maximizes the smallest information eigenvalue. The criteria answer different uncertainty questions. Parameter scaling and noise assumptions should be declared. A determinant can be large yet still conceal poor conditioning if other directions have very large sensitivities.

## Relevance to hyperelastic mechanics

Asadi and Laksari (2025) investigate stress–material Jacobian criteria for loading-mode, stretch and measurement-count selection. When the constitutive family is itself uncertain, even excellent within-family information does not guarantee family discrimination. The compatibility atlas preprint addresses that distinct question using response-set compatibility under declared tolerances.

## Selected reading

- [Optimal experimental design for repeatable hyperelastic material characterization (Asadi & Laksari, 2025)](https://doi.org/10.1016/j.jmbbm.2025.107104). [Paper summary](/publications/optimal-experimental-design/).
- [Fitting hyperelastic models to experimental data (Ogden et al., 2004)](https://doi.org/10.1007/s00466-004-0593-y).
- [Noise-aware constitutive compatibility atlas (Asadi & Laksari, 2026 preprint)](https://doi.org/10.64898/2026.10.12.758616), not peer reviewed.

Related: [model discrimination](/research/library/model-discrimination/) and [parameter identifiability](/research/library/mooney-rivlin-identifiability/).

[All research guides](/research/library/)
