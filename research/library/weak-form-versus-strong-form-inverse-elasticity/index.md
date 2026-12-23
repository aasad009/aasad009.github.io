---
layout: research-topic
permalink: /research/library/weak-form-versus-strong-form-inverse-elasticity/
alternate_url: /fa/research/library/weak-form-versus-strong-form-inverse-elasticity/
lang: en
dir: ltr
title: "Weak-form versus strong-form equilibrium losses in physics-informed inverse elasticity"
description: "How virtual work, stress divergence, test functions and boundary reactions affect the reconstruction of heterogeneous elastic properties."
kicker: Mechanics reference library
lede: "A practical comparison of pointwise stress-divergence residuals and virtual-work residuals, including an analytical noise example and an inverse-model validation checklist."
---

## What changes when equilibrium is enforced through virtual work?

For a quasi-static body in its reference configuration, let u be the displacement, F = I + Grad u the deformation gradient, P the first Piola–Kirchhoff stress, and b the force per reference volume. For a hyperelastic model, P depends on F and the unknown constitutive parameters. The strong balance is Div P + b = 0, with traction P N = t on the traction boundary.

A pointwise physics-informed loss penalizes the residual of this differential equation at collocation points or grid locations. Alternatively, multiply the equilibrium equation by a virtual displacement v, integrate by parts, and choose v to vanish on the prescribed-displacement boundary. The weak residual is

**R(v) = ∫Ω P : Grad v dV − ∫Ω b · v dV − ∫Γt t · v dA.**

The exact balance implies R(v) = 0 for all admissible virtual displacements. A finite numerical implementation enforces only a selected collection of these integrals, using quadrature and appropriately scaled test functions. This is not the same as simply minimizing the total potential energy with respect to unknown material coefficients.

| Feature | Strong residual | Weak residual |
| --- | --- | --- |
| Spatial operation | Differentiates stress | Integrates stress against derivatives of known test functions |
| Displacement derivatives | Typically second derivatives for displacement-based constitutive stress, plus derivatives of material fields | Typically first derivatives in constitutive stress |
| Discretization choices | Collocation, grid differences or automatic differentiation | Test space, quadrature, domain and boundary geometry |
| Potential limitation | Sensitivity to differentiation noise and interface treatment | Residual components invisible to an insufficient test space |

This distinction concerns the mechanical loss, not whether the network uses convolutions, coordinate multilayer perceptrons or operator-aligned features.

## A worked example: high-frequency displacement errors

Consider a one-dimensional linear elastic bar, unit length L = 1 m, modulus E = 100 kPa, constant area and negligible body force. This deliberately simplified example illustrates differentiation order, not the accuracy of nonlinear tissue reconstruction. Add a displacement perturbation δu = A sin(kx), where A = 0.0001 m and k = nπ/L for positive integer n. The stress perturbation is E A k cos(kx).

The root-mean-square strong residual from this perturbation is E A k²/√2. For a virtual displacement v = sin(kx)/k, its derivative is cos(kx), and v vanishes at both ends. The weak perturbation per unit volume is (1/L) ∫₀ᴸ E A k cos²(kx) dx = E A k/2. The chosen scaling keeps the maximum virtual strain equal to one for every n.

| Mode n | RMS strong residual (kPa/m) | Matched weak residual per volume (kPa) |
| ---: | ---: | ---: |
| 1 | 0.06979 | 0.01571 |
| 8 | 4.46647 | 0.12566 |

Increasing the mode number eightfold increases the strong residual 64-fold and the matched weak residual eightfold. The two residuals have different units; compare their growth rates, not their raw magnitudes. With only the first-mode test function, the eighth-mode weak residual is exactly zero by trigonometric orthogonality. Thus a weak form can reduce differentiation demands but also conceal local disequilibrium if its test functions are insufficient. Noise covariance, quadrature, material discontinuities and normalization matter in real data.

## How this relates to the published PI-UNet study

Asadi and Laksari's 2026 [Stress-Constrained Physics-Informed UNet for Voxel-Wise Multiparameter Hyperelastic Inversion in Volumetric Medical Imaging](https://doi.org/10.1007/s10439-026-04321-4) uses a nearly incompressible Mooney–Rivlin constitutive model. The published Methods (pp. 5–6 of the PDF, equations 2–8) describe an interior stress-divergence loss and a separate loaded-face mean-traction loss, with finite differences for spatial derivatives. The model reconstructs two spatial material coefficient fields in controlled synthetic volumetric benchmarks.

A weak-form replacement would be a distinct implementation to test, not a feature evaluated in that paper. In particular, measured resultant forces cannot specify arbitrary spatial boundary work: a virtual field that is constant on a measured loaded face can use its resultant force; a spatially varying virtual field generally requires spatial traction information or a justified model of the traction distribution. Alternatively, choose virtual fields supported inside the body and retain a separate reaction mismatch. Interior tests alone need not establish an absolute stiffness scale.

Independent 2026 work by Ghezeljehmeidan, van Driel and Dauwels uses discrete-operator eigenmodes as features and virtual test functions in inverse elasticity. Their [operator-aware PINN article](https://doi.org/10.1088/2632-2153/ae8071) illustrates a variational alternative; the [TU Delft bibliographic record and abstract](https://research.tudelft.nl/en/publications/operator-aware-physics-informed-neural-networks-for-forward-and-i/) describe the method. It does not establish that this alternative outperforms the published nonlinear voxel-wise PI-UNet under matched observations.

## A matched validation protocol

- Keep the same constitutive family, displacement data, boundary-resultant information and material masks for each loss formulation.
- Use test functions at multiple spatial scales; refine the quadrature and test space independently. At material interfaces, verify traction continuity and avoid differentiating across voids.
- Normalize residuals consistently; compare reconstruction accuracy, independent reaction prediction and error in held-out forward deformations, rather than comparing loss values with different units.
- Sweep displacement noise and resolution. Check sensitivity to test selection, regularization, initialization and parameter scaling. Report computational cost and uncertainty separately.
- Preserve the same load cases for a controlled comparison, then add a genuinely independent load for predictive validation. The published PI-UNet study did not use a separate held-out loading protocol.

This educational guide is authored for the reference library of Amirreza Asadi, a coauthor of the PI-UNet paper. The worked example is analytical and illustrative, not an additional experimental result or evidence of clinical performance.

## Selected reading

- Asadi & Laksari (2026), Annals of Biomedical Engineering. [Published PI-UNet article](https://doi.org/10.1007/s10439-026-04321-4) · [Paper summary](/publications/pi-unet/).
- Ghezeljehmeidan, van Driel & Dauwels (2026), Machine Learning: Science and Technology 7(4), 045013. [Operator-aware physics-informed neural networks for forward and inverse problems in solid mechanics](https://doi.org/10.1088/2632-2153/ae8071).

Related: [Stress-constrained UNets](/research/library/stress-constrained-unet/), [noise-aware inverse problems](/research/library/noise-aware-inversion/) and [limits of physics-informed loss](/research/library/physics-informed-loss-identifiability/).

[All research guides](/research/library/)
