---
layout: research-topic
permalink: /research/library/differentiable-fem-versus-stress-residual-inversion/
alternate_url: /fa/research/library/differentiable-fem-versus-stress-residual-inversion/
lang: en
dir: ltr
title: "Differentiable finite elements versus stress-residual inverse elasticity"
description: "Compare adjoint gradients through a converged nonlinear finite-element solve with direct stress-residual calibration from measured deformation, using a checked scalar example."
kicker: Mechanics reference library
lede: "Two ways to differentiate an inverse mechanics problem, and why they are not interchangeable when observations are noisy or incomplete."
---

## Which quantities are differentiated?

In a quasi-static inverse problem, the material parameters must explain measured mechanical observations. Two approaches differ in where they enforce equilibrium.

In **reduced-space finite-element calibration**, the free displacement degrees of freedom u are computed for each trial parameter vector θ by solving a discretized force balance R(u, θ) = 0, with prescribed boundary conditions. The objective J(u, θ) can measure disagreement between predicted and measured displacements, reactions, or other observables. The displacement field is an implicit function of θ.

In **measured-kinematics stress-residual inversion**, a displacement-derived deformation field is treated as an input. Trial material coefficients generate stresses, and the objective penalizes violations of equilibrium and measured boundary reactions. There is no need to solve a new nonlinear forward equilibrium problem for every material update in this formulation. It instead requires sufficiently informative, accurate kinematics and an appropriate stress and observation model. These two formulations can agree for noiseless, compatible data but generally minimize different quantities when the measurements contain error.

## Differentiate the converged finite-element equilibrium

Suppose the residual is differentiable and its tangent K = ∂R/∂u is nonsingular on the constrained free degrees of freedom at a converged solution. Differentiating R(u(θ), θ) = 0 gives

**du/dθ = −K⁻¹ R_θ.**

For a scalar objective J, introduce the adjoint vector λ by solving Kᵀλ = (∂J/∂u)ᵀ. The reduced objective gradient, written as a row vector, is

**dJ/dθ = ∂J/∂θ − λᵀ R_θ.**

This expression includes explicit parameter dependence in the loss, for example through measured reaction forces. Automatic differentiation can evaluate the residual derivatives, while the adjoint avoids computing a separate displacement sensitivity for every parameter. A scalar objective typically requires one adjoint linear solve per loading case after the nonlinear forward solve. It does not eliminate the forward solve, and its accuracy depends on the residual, tangent, convergence and boundary constraints. In mixed formulations, the state and tangent also include the relevant pressure variables.

## Worked example: check the gradient against a perturbation

Consider a dimensionless one-degree-of-freedom nonlinear spring with equilibrium R(u,k) = ku + u³ − 3 = 0. This is an illustrative scalar model, not a tissue constitutive law or a result from either cited paper. At k = 2, the equilibrium is u = 1, with tangent K = k + 3u² = 5. Suppose the observed displacement is d = 0.8 and the objective is J = (u − d)²/2.

The implicit sensitivity is du/dk = −u/K = −0.2, so dJ/dk = (u − d)(−0.2) = −0.04. Re-solving the nonlinear equilibrium at k ± 0.00001 and taking the centered difference gives -0.0400000000, consistent with the adjoint result.

If instead the measured displacement is held fixed and the objective is one-half the squared force residual, the residual is R(d,k) = 2 × 0.8 + 0.8³ − 3 = −0.888. Its derivative with respect to k is d = 0.8, giving a loss gradient of −0.7104. The gradients differ because one loss uses a displacement discrepancy and the other uses a force discrepancy. In this scalar example both objectives have the same zero-misfit parameter if the single observation can be matched exactly. With multiple noisy observations, their optimal estimates need not coincide. Neither the magnitude of these gradients nor their ratio establishes which inverse method is better; units, uncertainty weights and conditioning matter.

## Connection to PI-UNet and differentiable constitutive learning

In the published [Stress-Constrained Physics-Informed UNet for Voxel-Wise Multiparameter Hyperelastic Inversion in Volumetric Medical Imaging](https://doi.org/10.1007/s10439-026-04321-4), Asadi and Laksari (2026) use deformation-derived volumetric input channels and predict spatial Mooney–Rivlin coefficients. Their Methods (equations 2–8) describe a stress-divergence equilibrium loss, plus a boundary-average traction loss evaluated using the candidate parameter fields and observed kinematics. The neural network is optimized for the prescribed multi-loading dataset. The study does not differentiate through a nonlinear finite-element equilibrium solve during each network update, nor does it establish transfer to unseen loads or clinical measurements.

An independent 2026 study by [Regazzoni, Hyperelastic constitutive model discovery with differentiable finite elements and structure-preserving neural networks](https://doi.org/10.1007/s00466-026-02850-2) takes a different route. It embeds a nonlinear finite-element equilibrium solve in learning a constitutive law from partial mechanical observations. Its sensitivity formulation combines automatic differentiation of constitutive quantities with an algebraic adjoint of the discrete equilibrium, without unrolling every Newton iteration. The inverse target is a learned material law rather than two voxel-wise coefficients of a prescribed constitutive family. The papers therefore illustrate complementary inverse strategies, not a controlled head-to-head comparison.

## How to choose and test the formulation

- Use direct stress-residual calibration when dense displacement measurements are available and differentiating them to the required spatial order is sufficiently reliable.
- Consider a reduced-space differentiable forward solver when observations are sparse, the unobserved state must be predicted, or matching measured displacements is central to the objective. An adjoint cannot recover information absent from the experiments.
- For either approach, specify the measurement operator, force and displacement uncertainties, constitutive assumptions, boundary conditions, regularization, and parameter constraints. Compare costs including all nonlinear solves and training, rather than only the final inference.
- Check reduced gradients with centered finite differences over a range of step sizes and solver tolerances. Check stress-residual gradients against finite differences at fixed measured kinematics. In heterogeneous solids, treat interfaces and differentiation stencils consistently.
- After fitting, use an independent loading experiment to evaluate predicted observations with a converged forward model. Near-zero training loss is not evidence of unique material identification.

Related guides: [Physics-informed AI for inverse problems](/research/library/physics-informed-ai-solid-mechanics/), [weak-form versus strong-form inverse elasticity](/research/library/weak-form-versus-strong-form-inverse-elasticity/), and [noise-aware hyperelastic inverse problems](/research/library/noise-aware-inversion/).

This educational comparison is part of Amirreza Asadi's research reference library. The scalar calculation is newly prepared explanatory material; no additional experiments, clinical results or independent validation of PI-UNet are claimed.

## Selected reading

- Asadi, A., and Laksari, K. (2026). Annals of Biomedical Engineering. [Original PI-UNet paper](https://doi.org/10.1007/s10439-026-04321-4).
- Regazzoni, F. (2026). Computational Mechanics, published September 6, 2026. [Differentiable finite elements and structure-preserving neural networks](https://doi.org/10.1007/s00466-026-02850-2).
