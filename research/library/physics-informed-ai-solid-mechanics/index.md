---
layout: research-topic
permalink: /research/library/physics-informed-ai-solid-mechanics/
lang: en
dir: ltr
title: "Physics-informed AI for inverse problems in solid mechanics"
description: "A technical comparison of coordinate PINNs, physics-constrained convolutional networks and conventional inverse finite elements for identifying solid material properties."
kicker: Mechanics reference library
lede: "A technical comparison of coordinate PINNs, physics-constrained convolutional networks and conventional inverse finite elements for identifying solid material properties."
---

## Three approaches to inverse mechanics

An inverse solid mechanics problem seeks parameters or material fields that explain measured displacements, strains or forces under a specified constitutive law and boundary-value problem. For finite deformation, the forward model typically involves F = I + Grad u and equilibrium Div P + B = 0 in the reference configuration. B denotes body force per reference volume. Material parameters enter through the constitutive relation for P.

| Approach | Unknown representation | Physics enforcement | Key trade-off |
| --- | --- | --- | --- |
| Inverse finite elements | Element parameters or a regularized field | Repeated forward equilibrium solves | Discretization and repeated-solve cost |
| Coordinate PINN | Neural functions of spatial coordinates | PDE residuals, boundary conditions or weak form | Optimization and sampling sensitivity |
| Physics-constrained convolutional network | Grid-aligned parameter fields | Discrete constitutive and equilibrium operators in the loss | Resolution, boundary handling and training-design dependence |

The last two categories can overlap: a physics-informed network need not be a coordinate MLP. A convolutional architecture can exploit spatial structure in voxel data, while enforcing mechanics through the loss. Neural operators are a separate family that learns mappings between functions; a convolutional inverse network is not necessarily a generalizable neural operator.

## What to compare experimentally

A convincing comparison should use the same observation operator, physical assumptions, admissible parameter ranges, noise and load information. Report the computational cost of fitting, training and inference separately. Measure reconstruction error on known parameters when possible and forward predictions under held-out loading. A low residual on observed data alone does not establish uniqueness.

Asadi and Laksari (2026) provide a finite-deformation example: their stress-constrained volumetric UNet estimates two Mooney–Rivlin parameters from synthetic displacement-derived information and boundary reactions. The evidence concerns controlled 3D benchmarks, not proof of cross-patient generalization or superiority over all PINNs. A 2025 study of inverse elasticity PINNs instead addresses spatially heterogeneous linear elastic properties from noisy displacement data. These approaches illustrate different constitutive and architectural choices.

## Selected reading

- [Physics-informed machine learning (Karniadakis et al., 2021)](https://doi.org/10.1038/s42254-021-00314-5): broad methodological context.
- [Physics-informed neural networks in computational solid mechanics (2024 review)](https://doi.org/10.1016/j.tws.2024.112495): numerical methods and applications.
- [Physics-informed machine learning in biomedical science and engineering (2026 review)](https://doi.org/10.1146/annurev-bioeng-110824-124907): PINNs, neural ODEs and neural operators.
- [Robust inverse elasticity PINN for noisy displacement data (2025)](https://doi.org/10.1002/advs.202508445): linear elasticity.
- [Stress-constrained PI-UNet for voxel-wise multiparameter hyperelastic inversion (Asadi & Laksari, 2026)](https://doi.org/10.1007/s10439-026-04321-4): nonlinear volumetric inverse imaging. [Paper summary](/publications/pi-unet/).

Related: [stress-constrained UNets](/research/library/stress-constrained-unet/) and [nonlinear inverse elastography](/research/library/nonlinear-inverse-elastography/).

[All research guides](/research/library/)
