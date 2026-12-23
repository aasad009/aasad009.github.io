---
layout: research-topic
permalink: /research/library/rotation-consistency-physics-informed-inverse-elasticity/
alternate_url: /fa/research/library/rotation-consistency-physics-informed-inverse-elasticity/
lang: en
dir: ltr
title: "Rotation consistency in physics-informed inverse elasticity"
description: "Distinguish material objectivity from network equivariance and test diagonal strain channels under rigid rotations before using volumetric inverse material maps."
kicker: Mechanics reference library
lede: "An objective constitutive equation does not automatically make the inverse neural network coordinate-consistent. A finite-strain manufactured check makes the distinction explicit."
---

## What should remain unchanged when the observer rotates?

For an isotropic hyperelastic material in a fixed reference domain, let F be the deformation gradient, B = F Fᵀ the left Cauchy–Green tensor and J = det F. Superpose a spatially uniform proper rotation Q on the current configuration, so F* = QF. Then B* = Q B Qᵀ, while F*ᵀ F* = Fᵀ F and J* = J. An objective energy has W(QF) = W(F). For a differentiable objective energy, first Piola–Kirchhoff stress transforms as P* = QP. Thus Div P* = Q Div P for constant Q, and the reference traction P N rotates as a spatial vector; the reference normal N is unchanged in this particular test.

The underlying scalar material coefficients at the same reference point should not change under this transformation. This does not mean the inverse problem is unique. It means that physically equivalent observations should not acquire different interpretations merely because of the observer.

## Why diagonal tensor channels are a useful diagnostic

Use the manufactured isochoric deformation F = diag(√2, 1/√2, 1). Rotate its current configuration by 45 degrees around the third axis. The following entries are for raw B (also the isochoric tensor in this J = 1 example), before any normalization:

| Quantity | Before rotation | After rotation |
| --- | ---: | ---: |
| B₁₁ | 2 | 1.25 |
| B₂₂ | 0.5 | 1.25 |
| B₃₃ | 1 | 1 |
| B₁₂ | 0 | 0.75 |
| trace B | 3.5 | 3.5 |
| second invariant of B | 3.5 | 3.5 |
| det B | 1 | 1 |

The rotated diagonal alone cannot reconstruct the shear component. Indeed, rotation by −45 degrees gives the same diagonal and opposite B₁₂. These two tensors have the same invariants but different spatial stress orientations. In a mechanics implementation, retain the full kinematic tensor for stress evaluation; an invariant-only feature set is not a replacement for oriented stress and traction data. Channel normalization by itself does not restore the missing orientation information.

This is a manufactured tensor example, not an experiment on a trained PI-UNet. It establishes a feature-representation distinction, not a measured reconstruction error.

## Test the complete inverse pipeline

1. Keep the reference grid and material coefficients fixed. Construct a known deformation with a nontrivial tensor and rotate the current positions, rather than simply rotating displacement vectors about their reference positions. Recompute displacements as x* − X.
2. Rotate vector-valued reactions consistently, using the same load identities. For the general rigid transformation, a scalar normal-force observation alone may not encode the rotated vector; either use the complete reaction vector or restrict the test to transformations for which the observation operator is known.
3. Recompute the input channels and physical stresses using the original preprocessing policy. Verify invariants, P* = QP and traction transformation before evaluating a network.
4. Compare the recovered scalar fields at identical reference voxels, e.g. report RMS difference divided by the RMS magnitude of the baseline field (with a declared nonzero floor), alongside known-parameter error where available. Run both the same fitted mapping and separately refitted inversions if those are distinct use cases; record optimizer seeds.
5. Test rotations that preserve the discrete grid first, then arbitrary rotations in a separate experiment involving rotated reference geometry and resampling. In the latter experiment, scalar maps must be spatially aligned before comparison. Record interpolation and boundary-mask errors separately. A componentwise robust penalty may itself change numerically after a rotation, even when a vector residual transforms correctly.

Possible architectural responses include full tensor features with transformation-aware operations, invariant features coupled to a consistent oriented physics operator, canonical alignment when well-defined, and rotation augmentation. None alone establishes uniqueness, robustness to noise, or resolution independence. Invariant compression may discard useful load-direction information, and augmentation is not an exact equivariance guarantee.

## Connection to published PI-UNet and neural operators

Asadi and Laksari's published 2026 PI-UNet study uses four prescribed loading cases and extracts normalized diagonal components of the modified left Cauchy–Green tensor as twelve input channels. The stress calculation uses the nonlinear Mooney–Rivlin constitutive law, with reference-configuration equilibrium and mean boundary reaction constraints (Methods, equations 1–8). Its evidence is recovery of spatial material coefficients in controlled synthetic volumetric benchmarks. The paper does not report an independent rotation-generalization test; the protocol above is a proposed diagnostic, not a reported result or a criticism based on measured model failure.

A complementary scientific ML development is EqGINO (Kim and colleagues, ICML 2026), a Fourier neural operator designed to respect discrete geometric symmetries in 3D PDE surrogate learning. Its stated exact guarantee concerns the discretized domain's symmetries, not all continuous rotations at finite resolution. Pati and Mallikarjunaiah (2026) instead develop invariant-based hyperelastic energy networks. These are distinct targets: a PDE solution surrogate, a learned constitutive energy and a voxel-wise inverse material map. Their respective structural guarantees do not transfer automatically to the other targets.

The site author coauthored PI-UNet. This educational guide is not a peer-reviewed study or clinical validation.

Related: [registered displacements and deformation gradients](/research/library/registration-displacement-to-deformation-gradient/), [physics-informed AI in solid mechanics](/research/library/physics-informed-ai-solid-mechanics/), and [equilibrium versus constitutive consistency](/research/library/hard-equilibrium-versus-constitutive-consistency/).

## References

- Asadi, A., and Laksari, K. (2026). Stress-Constrained Physics-Informed UNet for Voxel-Wise Multiparameter Hyperelastic Inversion in Volumetric Medical Imaging. *Annals of Biomedical Engineering*. [Published DOI](https://doi.org/10.1007/s10439-026-04321-4) · [Paper overview](/publications/pi-unet/).
- Kim, S., Song, J., Shin, S., Cho, G., Kim, S., and Park, C. (2026). EqGINO: Equivariant Geometry-Informed Fourier Neural Operators for 3D PDEs. *Proceedings of the 43rd International Conference on Machine Learning*, PMLR 306, 58996–59026. [Proceedings](https://proceedings.mlr.press/v306/kim26bp.html).
- Pati, C., and Mallikarjunaiah, S. M. (2026). Decoupling deformation modes: a physically interpretable neural network for hyperelastic constitutive modeling. *Computational Mathematics and Modeling*. [DOI](https://doi.org/10.1007/s10598-026-09752-1).
