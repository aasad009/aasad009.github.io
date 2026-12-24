---
layout: research-topic
permalink: /research/library/adaptive-residual-sampling-inverse-elasticity/
alternate_url: /fa/research/library/adaptive-residual-sampling-inverse-elasticity/
lang: en
dir: ltr
title: "Residual-adaptive sampling for physics-informed inverse elasticity"
description: "When adaptive collocation helps inverse elasticity, how to preserve a volume-weighted loss, and how to validate sampling near material interfaces."
kicker: Mechanics reference library
lede: "A worked guide to distinguishing adaptive residual sampling from changing the mechanical objective in heterogeneous material reconstruction."
---

## What does residual-adaptive sampling change?

A strong-form physics-informed inverse elasticity model evaluates mechanical balance at selected locations. In a quasi-static reference configuration without body forces, the residual is r(X) = Div P(X), where P is the first Piola–Kirchhoff stress obtained from deformation and the candidate constitutive field. When the deformation and material fields vary rapidly, the residual may be unevenly distributed. Sampling more points near a large residual can focus computation on difficult regions, but a large residual may also originate from noisy displacement derivatives, inaccurate boundary conditions or model mismatch rather than an incorrect material coefficient.

There are two distinct choices: refine the representation of the field, or change the points used to evaluate its loss. A denser set of collocation points does not create new independent displacement measurements. On a regular voxel grid, evaluating more points in a small region is not equivalent to increasing the resolution of the imaging system.

## Preserve the volume objective, or deliberately change it

Let a finite grid have N equal-volume admissible interior voxels, and let g_i be the nonnegative local loss at voxel i (for example, a normalized squared residual). The reference objective is L = (1/N) sum_i g_i. If locations I_1,...,I_M are sampled independently with replacement using probabilities q_i > 0, the average of g at those points estimates sum_i q_i g_i, not necessarily L.

An unbiased estimator of the original volume average is

**L_hat = (1/M) sum_j g_(I_j) / (N q_(I_j)).**

This identity follows by averaging over the sampling distribution at a fixed candidate field. For unequal-volume cells, replace 1/N with each cell's volume fraction. Sampling probabilities can be updated from a previous residual evaluation, but for an unbiased stochastic gradient of the original objective they should be held fixed during that gradient computation, with the importance weights treated as constants. Sampling without replacement requires a different estimator based on inclusion probabilities.

A deliberately unweighted adaptive loss is also a possible design choice. It emphasizes selected regions, but it should be described as a different weighting of equilibrium error, not simply a cheaper approximation of the original volume mean.

## Worked example: a thin high-residual region

Suppose 10% of the volume has a dimensionless residual magnitude of 4 and the other 90% has a magnitude of 1. This is a constructed example with a squared loss, not a measurement or a PI-UNet result. Uniform volume sampling gives the expected loss 0.1 × 16 + 0.9 × 1 = 2.5. An adaptive sampler instead chooses the high-residual region with probability 0.5, uniformly within each region.

| Quantity | High-residual region | Remaining region |
| --- | ---: | ---: |
| Volume fraction | 0.1 | 0.9 |
| Squared residual | 16 | 1 |
| Adaptive selection probability | 0.5 | 0.5 |
| Importance multiplier | 0.2 | 1.8 |
| Weighted sample value | 3.2 | 1.8 |

The unweighted adaptive sample mean has expectation 8.5. The weighted mean has expectation 2.5, matching the uniform volume objective. For independent single draws in this fixed example, the uniform estimator has variance 20.25 and the weighted adaptive estimator has variance 0.49. Averaging M independent draws divides these variances by M. This illustrates that a suitable sampling distribution can reduce estimator variance while preserving the objective; it does not guarantee lower variance of the parameter gradient or faster convergence in a nonlinear inverse problem.

## Connection to volumetric PI-UNet and recent adaptive PINNs

The published [Stress-Constrained Physics-Informed UNet for Voxel-Wise Multiparameter Hyperelastic Inversion in Volumetric Medical Imaging](https://doi.org/10.1007/s10439-026-04321-4) by Asadi and Laksari (2026) reconstructs two Mooney–Rivlin coefficient fields using a multi-loading volumetric strain stack. Its Methods describe finite-difference stress divergence on the voxel grid, a Huber equilibrium penalty and a separate loaded-face average traction penalty. Training uses full three-dimensional volumes. The reported assessment uses controlled synthetic examples rather than independent clinical measurements.

A relevant independent study, [Zhu et al. (2026)](https://doi.org/10.1002/nme.70427), describes a residual-adaptive PINN for large-deformation heterogeneous hyperelastic inverse problems. Its published abstract reports adding collocation points based on residuals and estimating relative shear modulus distributions from sparse strain observations in numerical studies. The observation type and inverse target differ from the volumetric two-coefficient PI-UNet problem. Neither paper establishes that importance-weighted adaptive voxel sampling improves PI-UNet, and the comparison is not a claim of superiority.

For PI-UNet, a possible implementation would retain the full-grid convolutional field representation and finite-difference stencil, then sample only valid residual evaluation locations. Computing the full stress field and network activations may still dominate memory and runtime; reducing the number of evaluated loss entries alone does not establish a computational saving. A patch-based implementation would also require sufficient receptive-field context, valid stencil halos, and consistent boundary reactions.

## A practical comparison protocol

- Compare uniform and adaptive strategies with the same material law, input strain data, loaded-face constraints, optimizer budget and initializations. Include an unweighted adaptive objective and an importance-weighted version if both are tested.
- Keep some uniform sampling support throughout the valid interior, so no admissible region receives zero probability. Avoid treating an interface-crossing finite-difference error as a physical body force; verify traction continuity or use appropriate weak-form tests.
- Evaluate the final residual over a common full grid, not just the adaptive training points. Compare coefficient errors, interface localization, independent forward predictions and reaction-force errors.
- Repeat under multiple noise realizations and independently varied measurement resolution; report computational wall time and peak memory. Low residual error alone does not establish material identifiability.
- If predicting unseen loads or geometries is claimed, reserve independent test conditions. The published PI-UNet study does not include a separate held-out loading protocol.

This educational resource is part of Amirreza Asadi's reference library; Asadi is a coauthor of the cited PI-UNet study. The numerical example is an analytical illustration, not new experimental evidence.

## Selected reading

- Asadi & Laksari (2026), Annals of Biomedical Engineering. [Published PI-UNet article](https://doi.org/10.1007/s10439-026-04321-4) · [Paper summary](/publications/pi-unet/).
- Zhu, Lu, Li & Liu (2026), International Journal for Numerical Methods in Engineering 127(17), e70427, published online September 4, 2026. [Robust inverse identification of heterogeneous hyperelastic materials under large deformation via residual-adaptive physics-informed neural networks](https://doi.org/10.1002/nme.70427).

Related: [Weak versus strong equilibrium losses](/research/library/weak-form-versus-strong-form-inverse-elasticity/), [noise-aware inversion](/research/library/noise-aware-inversion/), [stress-constrained UNets](/research/library/stress-constrained-unet/).
