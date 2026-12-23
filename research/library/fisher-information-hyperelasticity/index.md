---
layout: research-topic
permalink: /research/library/fisher-information-hyperelasticity/
alternate_url: /fa/research/library/fisher-information-hyperelasticity/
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

## Which Jacobian should be used for force or full-field displacement data?

The Jacobian must differentiate the observation actually fitted. For an ideal homogeneous uniaxial specimen with known reference cross-sectional area A₀, force is f = A₀P, where P is nominal stress. If j is the row of stress sensitivities, the force sensitivity is A₀j. With independent force noise of variance s_f², this measurement contributes A₀²jᵀj/s_f² to information. Converting force to nominal stress gives variance s_f²/A₀² and exactly the same contribution. This invariance assumes known area and identical data; converting units does not create information.

For example, consider A₀ = 10 mm², a nominal stress sensitivity of 2 MPa per unit of a dimensionless material parameter, and force standard deviation 1 N. Since 1 MPa = 1 N/mm², the force sensitivity is 20 N per unit and the information contribution is 400. The corresponding nominal stress standard deviation is 0.1 MPa, which again gives 400. If the area is uncertain or the stretch is noisy, this simple variance transformation is insufficient: model those uncertainties or propagate their effects, including correlations.

For heterogeneous specimens with full-field displacement measurements, a different observation operator is needed. In finite element model updating, for instance, differentiate the predicted displacement and reaction-force data with respect to the material parameters, under the same boundary conditions and mesh assumptions used in the inversion. Stack the observed components, and whiten using their joint error covariance before computing information. Do not count prescribed displacements as additional independent observations of the unknown material. Under displacement control, an overall stiffness scale can be unobservable from displacement alone in some models; reaction forces can help resolve it. Regularization can stabilize a fit without making the measurements themselves informative.

The [published stress–material Jacobian study](https://doi.org/10.1016/j.jmbbm.2025.107104) by Asadi and Laksari gives stress expressions for ideal homogeneous tests and motivates the observation-based design principle (Table 2 and Section 2.2). The force conversion above is an illustrative calculation, not a reported experimental result. Extending that design principle to full-field inverse problems requires the new observation operator and its noise model; its performance is not established by the original homogeneous examples.

A complementary approach is the virtual fields method. [Nikolov, Zhu and Estrada (2026)](https://doi.org/10.1111/str.70031) investigate sensitivity-based virtual fields and the informativeness of volumetric deformation data. Their method uses virtual-work residuals rather than simply stacking independent stress observations. When comparing designs through residual sensitivities, account for correlations introduced by shared displacement and reaction-force data; different virtual fields are not automatically independent measurements. The 2026 study assesses simulated noisy volumetric data and the influence of sample geometry and loading. It is independent of the original OED paper.

## Relevance to hyperelastic mechanics

Asadi and Laksari (2025) investigate stress–material Jacobian criteria for loading-mode, stretch and measurement-count selection. When the constitutive family is itself uncertain, even excellent within-family information does not guarantee family discrimination. The compatibility atlas preprint addresses that distinct question using response-set compatibility under declared tolerances.

## Selected reading

- Amirreza Asadi and Kaveh Laksari (2025). [Optimal experimental design for repeatable hyperelastic material characterization](https://doi.org/10.1016/j.jmbbm.2025.107104). Journal of the Mechanical Behavior of Biomedical Materials, 170, 107104 (published research article). [PubMed](https://pubmed.ncbi.nlm.nih.gov/40614648/) · [Paper summary](/publications/optimal-experimental-design/).
- Nikolov, Zhu and Estrada (2026). [Variation-Matching Sensitivity-Based Virtual Fields for Hyperelastic Material Model Calibration](https://doi.org/10.1111/str.70031). Strain, 62(1), e70031.
- [Fitting hyperelastic models to experimental data (Ogden et al., 2004)](https://doi.org/10.1007/s00466-004-0593-y).
- [Noise-aware constitutive compatibility atlas (Asadi & Laksari, 2026 preprint)](https://doi.org/10.64898/2026.10.12.758616), not peer reviewed.

Related: [model discrimination](/research/library/model-discrimination/) and [parameter identifiability](/research/library/mooney-rivlin-identifiability/).

[All research guides](/research/library/)
