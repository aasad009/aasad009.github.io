---
layout: research-topic
permalink: /research/library/registration-displacement-to-deformation-gradient/
alternate_url: /fa/research/library/registration-displacement-to-deformation-gradient/
lang: en
dir: ltr
title: "From registered image displacements to a physical deformation gradient"
description: "Check transform direction, physical voxel spacing and coordinate conventions before calculating finite strains for nonlinear elastography."
kicker: Mechanics reference library
lede: "A finite-deformation sanity check for converting image registration output into material-coordinate kinematics."
---

## Establish the direction of the map

A displacement field is not sufficient documentation of a registration transform. Before computing finite strains, identify its source and target coordinate systems, units, and whether it maps material points in the reference image to the loaded image or maps loaded points back to the reference.

Let X denote the reference physical position and x = φ(X) = X + u(X) the loaded position. The material deformation gradient is F = ∂φ/∂X = I + Grad u, the right Cauchy–Green tensor is C = FᵀF, and the local volume ratio is J = det F. A registration package can instead return ψ(x) = φ⁻¹(x), a backward map used to resample an image. When both maps are smooth and locally invertible, ∂ψ/∂x = F(X)⁻¹ at the corresponding point x = φ(X). Recover the forward gradient at the corresponding reference position, not at an unrelated voxel. Negating the backward displacement at the same grid point is not generally the inverse transformation.

## Two numerical checks before processing a volume

Consider an illustrative affine compression along x, with stretch 0.8 and the other two stretches equal to 1. This is a kinematic test, not a model of a freely contracting incompressible specimen. The forward displacement is uₓ = −0.2Xₓ and the backward displacement is vₓ = 0.25xₓ.

| Quantity | Correct forward map | Backward map mistakenly treated as forward |
| --- | ---: | ---: |
| Axial stretch | 0.8 | 1.25 |
| Volume ratio J | 0.8 | 1.25 |
| Axial Green–Lagrange strain (C₁₁ − 1)/2 | −0.18 | 0.28125 |

A compression would be interpreted as expansion. Both determinants are positive, so a simple folding check cannot identify this direction error.

Now consider a physical grid with sampling intervals (1, 1, 2) mm. A z displacement increases by 0.2 mm between adjacent z samples. The correct ∂u_z/∂Z is 0.1 and F₃₃ = 1.1; using a 1 mm interval in every direction yields 0.2 and F₃₃ = 1.2. Neither a finer reconstruction grid nor a constitutive regularizer automatically removes this systematic error.

More generally, for reference physical coordinates X = A i + b, where i is the voxel-index vector and the columns of A encode spacing and orientation, the physical derivative of a displacement expressed in a common physical basis is (∂u/∂i) A⁻¹. If the displacement is expressed in voxel units, convert its components into the common physical basis first, using the appropriate grid transform. When reference and loaded images have different grids, convert their point coordinates to a shared physical basis before forming displacement. Do not infer coordinate conventions from array shape.

## Registration quality and mechanics quality are different

A field with positive sampled Jacobian determinants can still be inaccurate. Liu and colleagues (2024) show that a single central-difference determinant test can miss folding in discrete image transformations. Babaniyi, Rodrigues and Richards (2026) assess mechanics-based regularization of ultrasound registration using simulated images and phantom acquisitions. These studies concern registration quality; neither establishes the accuracy of a subsequent arbitrary hyperelastic inversion.

A suggested preprocessing acceptance test:

1. Record the source/target image geometry, axis order, spacing, orientation, units, mapping direction and transform interpolation convention.
2. Generate known rigid translations, a rigid rotation and an affine stretch on the same grids. Check the recovered displacement components and F. A rigid rotation should give C = I and J = 1; a rigid translation should give F = I.
3. Check forward/backward composition at corresponding physical points and quantify deviations from identity; treat interpolation and boundary errors separately.
4. Compare estimated displacement with independent landmarks or calibrated phantom motion, and check strain errors as well as registration overlap. Inspect local orientation and discretization-dependent folding, not only a mean determinant.
5. Carry the physical reference geometry and boundary reactions into the inverse mechanics model. Derivatives used in reference-coordinate equilibrium must be consistent with that geometry. Keep uncertain or invalid samples explicit rather than interpreting them as measured strain.

## Connection to volumetric hyperelastic inversion

Asadi and Laksari (2026, University of California, Riverside) use finite-element displacement fields interpolated onto a regular grid to construct multi-loading strain inputs for stress-constrained PI-UNet. Their network estimates Mooney–Rivlin parameter fields with reference-coordinate equilibrium and boundary-reaction constraints. The published tests are controlled synthetic benchmarks; registration of actual MRI or ultrasound displacement images is a separate experimental challenge. The sanity checks above are proposed implementation checks for that upstream stage, not reported tests of the published network. They do not establish clinical validity, dynamic MRE applicability or generalization to unseen loads.

For related measurement issues, see [displacement-noise propagation](/research/library/noise-aware-inversion/) and [through-plane motion in ultrasound](/research/library/ultrasound-plane-motion-elastography/).

## References

- Asadi, A., and Laksari, K. (2026). Stress-Constrained Physics-Informed UNet for Voxel-Wise Multiparameter Hyperelastic Inversion in Volumetric Medical Imaging. *Annals of Biomedical Engineering*. [DOI](https://doi.org/10.1007/s10439-026-04321-4) · [Paper overview](/publications/pi-unet/).
- Liu, Y., Chen, J., Wei, S., Carass, A., and Prince, J. (2024). On Finite Difference Jacobian Computation in Deformable Image Registration. *International Journal of Computer Vision*, 132, 3678–3688. [DOI](https://doi.org/10.1007/s11263-024-02047-1).
- Babaniyi, O. A., Rodrigues, R., and Richards, M. S. (2026). Momentum equation-based regularization and image registration for two-dimensional ultrasound elasticity imaging. *Applied Mathematics in Science and Engineering*, 34(1), 2650854. [DOI](https://doi.org/10.1080/27690911.2026.2650854).

This educational guide is associated with the authors' research website; it is not a peer-reviewed article. [All research guides](/research/library/).
