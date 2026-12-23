---
layout: research-topic
permalink: /research/library/ultrasound-plane-motion-elastography/
alternate_url: /fa/research/library/ultrasound-plane-motion-elastography/
lang: en
dir: ltr
title: "Can 2D ultrasound displacement measurements support 3D hyperelastic inversion?"
description: "A worked finite-deformation counterexample and a practical checklist for plane stress, plane strain and volumetric elastography."
kicker: Mechanics reference library
lede: "A worked finite-deformation counterexample and a practical checklist for plane stress, plane strain and volumetric elastography."
---

## What a two-dimensional scan does not measure

A tracked ultrasound slice can provide two in-plane displacement components, but does not generally determine the through-plane displacement or derivatives. In a three-dimensional reference configuration, the deformation gradient is F = I + Grad u and local volume change is J = det F. Even if the tissue is incompressible, J = 1 constrains a determinant, not every missing entry of F.

Consider homogeneous uniaxial compression along x in an incompressible isotropic specimen with free lateral faces. An ideal symmetric deformation at axial stretch 0.9 has principal stretches (0.9, 1/sqrt(0.9), 1/sqrt(0.9)). The two lateral stretches are approximately 1.05409. A slice measuring x and y would observe a planar area ratio of about 0.94868, although the actual 3D volume ratio is 1. An algorithm that forces the in-plane area ratio to equal 1 at the same axial stretch would instead infer y-stretch 1/0.9 = 1.11111. That is about 5.4% too large relative to the true lateral stretch, and would imply a plane-strain rather than symmetric uniaxial deformation. This is an analytical illustration, not patient or phantom data.

## Distinguish the assumptions

| Model | What is assumed | When to consider it |
| --- | --- | --- |
| Plane strain | Through-plane strain and shear vanish in the idealized configuration | Long or strongly constrained specimen with approximately invariant deformation |
| Plane stress | Through-plane normal and shear stress vanish | Thin specimen with traction-free faces and appropriate geometry |
| Volumetric inversion | Three-dimensional kinematics and boundary conditions are supplied or inferred under an explicit model | Thick heterogeneous specimens, appreciable out-of-plane motion, or volumetric imaging |

Plane stress does not imply zero through-plane strain. Neither assumption follows simply from having a 2D image. In a general finite-deformation setting, even completing the missing normal stretch using incompressibility requires assumptions about the missing shear components.

## Registration and constitutive inversion are different stages

Babaniyi, Rodrigues and Richards (2026) compare mechanics-based regularizers for two-dimensional ultrasound image registration. Their study evaluates plane-strain and plane-stress approximations using simulated images and a phantom; it illustrates why an inappropriate incompressibility prior can bias tracked lateral motion. It is a study of displacement estimation, not a validation of arbitrary nonlinear constitutive parameter recovery from a slice.

The stress-constrained PI-UNet of Asadi and Laksari (2026, University of California, Riverside) addresses a downstream inverse problem. It takes multi-loading strain-derived volumes and uses equilibrium and boundary reaction information to estimate voxel-wise Mooney–Rivlin coefficients. Its tests use simulated full-volume deformation fields. A two-component ultrasound displacement map is not a drop-in replacement for these inputs, and the published study does not demonstrate clinical ultrasound or dynamic MRE inversion.

## Suggested validation workflow before connecting the stages

1. Document the measurement coordinate system, tracking uncertainty, voxel or pixel spacing, and observed displacement components. Use known rigid shifts to check component signs and units.
2. Compare competing plane assumptions against a 3D forward phantom model; include a case with deliberate out-of-plane motion. Quantify displacement and strain errors separately.
3. Measure load reactions and reference geometry. Do not treat an assumed zero through-plane gradient as an observation.
4. For a volumetric nonlinear inverse method, acquire the missing kinematics or explicitly model their uncertainty and test how alternate completions change recovered parameters.
5. Evaluate localization, parameter uncertainty and independent load predictions before considering any clinical interpretation.

This workflow is proposed as a validation plan, not a demonstrated combined method.

## References

- Babaniyi, O. A., Rodrigues, R., and Richards, M. S. (2026). Momentum equation-based regularization and image registration for two-dimensional ultrasound elasticity imaging. *Applied Mathematics in Science and Engineering*, 34(1). [DOI](https://doi.org/10.1080/27690911.2026.2650854).
- Kallel, F., and Ophir, J. (1997). A least-squares strain estimator for elastography. *Ultrasonic Imaging*, 19(3), 195–208. [DOI](https://doi.org/10.1177/016173469701900303).
- Asadi, A., and Laksari, K. (2026). Stress-Constrained Physics-Informed UNet for Voxel-Wise Multiparameter Hyperelastic Inversion in Volumetric Medical Imaging. *Annals of Biomedical Engineering*. [Original paper](https://doi.org/10.1007/s10439-026-04321-4) · [Paper overview](/publications/pi-unet/).

This educational guide is associated with the authors' research portfolio; it is not a peer-reviewed article. Related: [linear versus nonlinear elastography](/research/library/linear-vs-nonlinear-ai-elastography/) and [all research guides](/research/library/).
