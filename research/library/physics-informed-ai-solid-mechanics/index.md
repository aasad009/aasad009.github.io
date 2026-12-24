---
layout: research-topic
permalink: /research/library/physics-informed-ai-solid-mechanics/
alternate_url: /fa/research/library/physics-informed-ai-solid-mechanics/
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

## When is an inverse neural network an amortized neural operator?

Distinguish the unknown material field x, the measured data y, and the forward observation map G. A conventional inverse solver seeks x that minimizes a mismatch between G(x) and y with appropriate constraints or regularization. An amortized inverse model instead learns a mapping H from observations to estimates across a distribution of inverse problems. It can reduce the cost of repeated inference after training, but its training distribution and measurement assumptions still determine where it is reliable.

The target of that mapping matters:

| Inverse-learning target | Output | Independent validation needed |
| --- | --- | --- |
| Spatial parameter reconstruction | C10(x), C01(x), for an assumed Mooney–Rivlin family | New material distributions, geometries, loading protocols and measurement noise |
| Constitutive function discovery | A strain-energy function for a material | Unseen deformation paths, material families and experimental observations |
| Forward operator prediction | Displacement or stress for specified inputs | Unseen boundary conditions, material inputs and spatial discretizations |

For example, Asadi and Laksari's published PI-UNet study uses twelve strain-derived input channels from four loadings on a regular 3D voxel grid, with equilibrium and mean boundary-reaction constraints during optimization. Its assessment uses the prescribed loading protocol, not an independent held-out loading experiment. This is evidence of benchmark-specific heterogeneous parameter reconstruction, not of a universal amortized operator.

A complementary direction is the 2026 arXiv version of Flaschel, Liu and Kuhl's *Neural operators solve inverse problems for constitutive model discovery*. Their PANO and CANO architectures learn a mapping from displacement and reaction observations to strain-energy functions using simulated training data. That is a different inverse target from reconstructing two spatial coefficient maps. Their approach should not be treated as a demonstrated replacement for voxel-wise heterogeneous reconstruction. [arXiv version](https://arxiv.org/abs/2607.15049). [Journal bibliographic record](https://doi.org/10.1016/j.cma.2026.119435) (CMAME, volume 463, 2027 issue according to the institutional record).

A practical comparison would hold the observation information and constitutive assumptions constant, then report both reconstruction error and independent forward prediction error. For an amortized model with offline cost T, per-case inference time t, and conventional per-case solution time s, the simplified break-even count is T/(s − t) when s > t. For illustrative values T = 10 hours, s = 60 seconds and t = 1 second, the first integer count at which amortization is faster is 611 cases. These values are hypothetical, not measured performance of either paper. Include preprocessing, retraining and hardware costs in a real comparison.

The site author coauthored the PI-UNet article: Asadi, A., and Laksari, K. (2026), *Stress-Constrained Physics-Informed UNet for Voxel-Wise Multiparameter Hyperelastic Inversion in Volumetric Medical Imaging*, Annals of Biomedical Engineering. [Published DOI](https://doi.org/10.1007/s10439-026-04321-4). This comparison is educational, not peer-reviewed research or a clinical validation.

## Selected reading

- [Physics-informed machine learning (Karniadakis et al., 2021)](https://doi.org/10.1038/s42254-021-00314-5): broad methodological context.
- [Physics-informed neural networks in computational solid mechanics (2024 review)](https://doi.org/10.1016/j.tws.2024.112495): numerical methods and applications.
- [Physics-informed machine learning in biomedical science and engineering (2026 review)](https://doi.org/10.1146/annurev-bioeng-110824-124907): PINNs, neural ODEs and neural operators.
- [Robust inverse elasticity PINN for noisy displacement data (2025)](https://doi.org/10.1002/advs.202508445): linear elasticity.
- [Stress-constrained PI-UNet for voxel-wise multiparameter hyperelastic inversion (Asadi & Laksari, 2026)](https://doi.org/10.1007/s10439-026-04321-4): nonlinear volumetric inverse imaging. [Paper summary](/publications/pi-unet/).

Related: [stress-constrained UNets](/research/library/stress-constrained-unet/) and [nonlinear inverse elastography](/research/library/nonlinear-inverse-elastography/).

[All research guides](/research/library/)
