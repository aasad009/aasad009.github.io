---
layout: research-topic
permalink: /research/library/incremental-displacement-composition-elastography/
alternate_url: /fa/research/library/incremental-displacement-composition-elastography/
lang: en
dir: ltr
title: "How should incremental displacement maps be accumulated for finite-strain elastography?"
description: "Compose sequential image registration maps in physical coordinates before calculating deformation gradients; a two-shear example exposes artificial volume change caused by adding fields on an unchanged grid."
kicker: Mechanics reference library
lede: "Tracking small frame-to-frame motions can improve image correspondence, but the accumulated finite deformation must follow the same material points."
---

## Distinguish image coordinates from material trajectories

In a slowly loaded phantom, registering adjacent ultrasound or MR images may be easier than registering the first image directly to the final one. The resulting increments need not be expressed on the same coordinate grid or evaluated at the same material positions. Adding them voxel by voxel without checking this distinction can change the inferred deformation even when every individual registration is exact.

For forward maps in a common physical basis, let x₁ = φ₁(X) and x₂ = φ₂(x₁), where X is a point in the original configuration. Write φ₁(X) = X + u₁(X) and φ₂(x₁) = x₁ + u₂(x₁). The accumulated displacement is

u₀₂(X) = u₁(X) + u₂(X + u₁(X)).

The second increment must be sampled at the intermediate position. Its derivative contributes through the chain rule:

F₀₂(X) = F₂(φ₁(X)) F₁(X).

Here F₁ = I + Grad u₁ and F₂ = I + grad u₂ use their respective source configurations. If incremental displacements are already represented along common reference-material trajectories, summing those reference-indexed increments is valid. The error is adding increments defined on different configurations as though they were already aligned. Backward maps must instead be composed in the appropriate inverse order.

## Worked example: two individually volume-preserving shears

Embed the following two-dimensional affine maps in three dimensions, leaving the z coordinate unchanged. First apply x₁ = X + aY and y₁ = Y; then x₂ = x₁ and y₂ = y₁ + bx₁. Take a = 0.3 and b = 0.2. In-plane gradients are

- F₁ = [[1, 0.3], [0, 1]]
- F₂ = [[1, 0], [0.2, 1]]
- F₂F₁ = [[1, 0.3], [0.2, 1.06]].

Adding the two incremental displacement fields at the original coordinates instead gives the in-plane gradient [[1, 0.3], [0.2, 1]]. The product term ab = 0.06 is lost. For the corresponding three-dimensional gradients, J = det F and I₁ = tr(FᵀF) are:

| Quantity | Correct composition | Unwarped addition |
| --- | ---: | ---: |
| J | 1.0000 | 0.9400 |
| I₁ | 3.2536 | 3.1300 |

The incorrect calculation creates a 6% apparent volume loss, although both imposed shears preserve volume exactly. A volumetric penalty in a nearly incompressible hyperelastic model may then respond to a fictitious compression. The deviatoric strain invariants also change. This is a kinematic illustration, not an equilibrium solution for a specified specimen, an empirical error rate, or a PI-UNet performance result.

## Implementation and validation checklist

1. Record each registration's source and target images, direction, physical spacing, orientation and displacement units. Convert coordinates to a common physical basis before composition.
2. Carry reference positions through the sequence. Interpolate the next displacement at the transported positions; preserve an explicit validity mask for points leaving the imaged field of view. Do not set missing measurements to zero.
3. Calculate the final gradient in reference coordinates. Compare differentiating the composed map with multiplying the independently differentiated incremental maps on a smooth known test. They need not agree exactly on a discrete noisy grid; investigate disagreement as a numerical diagnostic.
4. Test rigid translations, rotations, sequential noncommuting shears, and forward/backward composition on calibrated synthetic images or phantom motions. Evaluate displacement, strain, local volume change and accumulated drift separately. Positive determinants alone do not establish registration accuracy.
5. Where correspondence permits, compare incremental tracking with direct first-to-last registration or independent landmarks. A frame with poor correspondence may contaminate every later accumulated state. Track uncertainty and invalid points across the sequence rather than treating increments as independent exact observations.
6. For a quasi-static inverse problem, pair each composed deformation state with its corresponding boundary reaction. Frame accumulation does not remove material relaxation, acquisition-time motion or force synchronization errors.

## Relation to the original research

The published [stress-constrained PI-UNet study by Asadi and Laksari (2026)](https://doi.org/10.1007/s10439-026-04321-4), conducted at the University of California, Riverside, reconstructs two spatially varying Mooney–Rivlin parameters from strain-derived volumetric inputs under multiple prescribed synthetic loading conditions, with stress equilibrium and boundary reaction constraints. The study obtains the deformation fields from finite-element simulations; it does not experimentally establish a sequential image-registration pipeline. Accurate accumulation of measured motions is a proposed upstream check for translating such a framework to incremental imaging acquisitions.

In independent work, [Babaniyi, Rodrigues and Richards (2026)](https://doi.org/10.1080/27690911.2026.2650854) compare mechanics-based regularization strategies for two-dimensional quasi-static ultrasound registration, including tracking across sequential frames. Their registration formulation maintains accumulated displacements relative to a common reference coordinate frame. Their simulated and phantom registration studies motivate careful trajectory bookkeeping, but do not validate three-dimensional nonlinear PI-UNet inversion.

The above procedure is for quasi-static configuration maps. Dynamic magnetic resonance elastography uses oscillatory displacement measurements and wave mechanics; it is not validated by this example.

## References and related guides

- Asadi, A., and Laksari, K. (2026). Stress-Constrained Physics-Informed UNet for Voxel-Wise Multiparameter Hyperelastic Inversion in Volumetric Medical Imaging. *Annals of Biomedical Engineering*. [Original article](https://doi.org/10.1007/s10439-026-04321-4).
- Babaniyi, O. A., Rodrigues, R., and Richards, M. S. (2026). Momentum equation-based regularization and image registration for two-dimensional ultrasound elasticity imaging. *Applied Mathematics in Science and Engineering*, 34(1), 2650854. [Article](https://doi.org/10.1080/27690911.2026.2650854).
- [Registration direction and physical deformation gradients](/research/library/registration-displacement-to-deformation-gradient/).
- [Force and image synchronization](/research/library/force-image-synchronization-hyperelastic-inversion/).
- [Observation-operator mismatch in inverse elasticity](/research/library/observation-operator-mismatch-inverse-elasticity/).

This educational guide is part of Amirreza Asadi's author-site research library. Its analytical example is independently calculated for explanation, not a new peer-reviewed or clinical study.
