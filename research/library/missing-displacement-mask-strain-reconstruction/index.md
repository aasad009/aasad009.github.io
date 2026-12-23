---
layout: research-topic
permalink: /research/library/missing-displacement-mask-strain-reconstruction/
alternate_url: /fa/research/library/missing-displacement-mask-strain-reconstruction/
lang: en
dir: ltr
title: "How should missing displacement voxels be handled before strain reconstruction?"
description: "A validity-mask and finite-difference test for preventing false strain at imaging dropouts, with practical checks for volumetric inverse elastography."
kicker: Mechanics reference library
lede: "An unmeasured displacement is not a zero displacement. Preserving this distinction is essential before differentiating an image-derived field."
---

## Separate measurement validity from material boundaries

Ultrasound tracking, image registration and digital volume correlation can lose correspondence inside a specimen, near an image boundary or where texture is weak. A numeric zero may represent either a valid stationary point or an invalid observation. Those are different states. Keep a separate validity mask in physical reference coordinates, rather than encoding missing observations as zero.

A measurement mask is also not automatically a mechanical domain mask. A missing image sample inside a continuous tissue does not create a traction-free surface. A physical void or a true specimen boundary must be modeled according to its geometry and boundary conditions.

## Worked test: a rigid translation with one invalid neighbor

Consider a one-dimensional displacement component along X in a 3D volume with voxel spacing h = 0.5 mm. Every material point translates by t = 0.4 mm along X, without rotation or deformation. The center sample and the left neighbor are valid; the right neighbor has no reliable correspondence.

The true displacement gradient is zero. If the right sample is mistakenly filled with zero, the centered approximation at the valid center becomes (0 − 0.4)/(2 × 0.5) = −0.4. The inferred deformation gradient is diagonal with entries (0.6, 1, 1); its determinant is 0.6 instead of 1. This would look like a local 40% volume loss under a purely rigid translation.

| Treatment at the valid center | Estimated ∂uₓ/∂X | J in this example |
| --- | ---: | ---: |
| Exact rigid motion | 0 | 1 |
| Centered stencil across zero-filled missing sample | −0.4 | 0.6 |
| Backward stencil using two valid samples | 0 | 1 |
| Reject incomplete stencil | Not estimated | Not estimated |

A one-sided difference is not a universal remedy. For independent equal-variance displacement noise σ², a centered difference using two valid samples has variance σ²/(2h²); a first-order backward difference has variance 2σ²/h², four times larger. The latter also has first-order truncation error for general smooth fields. Correlated registration errors change these variance expressions. Choose the stencil using both spatial support and uncertainty, not merely numerical availability.

The translation example is analytical and deliberately simple; it is not a measured clinical error, a reconstruction result from PI-UNet, or a claim that one-sided differentiation always preserves volume.

## Implement a mask-aware pipeline

1. Store displacement components, acquisition spacing, coordinate basis and validity separately. Preserve which voxels were directly measured, interpolated, or rejected.
2. Before evaluating each derivative, check the complete stencil for the relevant component. For full F, all required entries must have defensible support. Use a valid one-sided stencil or a local weighted affine fit only where the geometry and conditioning support it; otherwise mark the derivative missing.
3. Propagate validity through interpolation, smoothing, deformation-gradient calculation, stress evaluation and stress divergence. The stress-divergence mask may need a wider exclusion halo than the displacement mask. Avoid a convolution that silently treats invalid entries as stationary points.
4. If interpolating a dropout, treat the resulting field as an estimate constrained by a prior, not an extra independent measurement. Evaluate interpolation using deliberately withheld valid samples and known deformation tests, including holes of varying size and near material interfaces.
5. Distinguish actual material boundaries, where boundary conditions can be enforced, from interior image dropouts. When solving a forward/inverse mechanics problem on the full physical domain, missing observations need not prevent enforcement of equilibrium on a model-predicted field; do not substitute fabricated measured kinematics.
6. Test rigid translations, rotations and known affine deformations with artificial masks. Report error and retained coverage together. Compare parameter maps with and without reasonable dropout treatment and test against independent loads or reactions.

## Relation to original and independent research

Asadi and Laksari's published [stress-constrained PI-UNet study](https://doi.org/10.1007/s10439-026-04321-4), conducted at the University of California, Riverside, used strain-derived volumetric inputs from synthetic displacement fields and evaluated equilibrium and mean boundary-traction constraints. Its Methods describe central differences for interior stress gradients and one-sided differences at the computational domain boundary. The study did not establish robustness to experimental interior tracking dropouts; a measurement-validity strategy is a proposed extension, not a feature validated by that study. Quasi-static synthetic inversion is distinct from dynamic MRE and clinical diagnosis.

In a separate experimental materials context, Behboud and colleagues (2026) evaluated missing-point interpolation in 2D digital image correlation using the DIC Challenge 2.0 benchmark (Appendix A). They compared interpolation approaches and subset sizes using measurement and spatial resolution. This supports testing dropout handling explicitly; their oil-paint experiments do not validate a particular 3D ultrasound/MRI mask or tissue inversion pipeline.

## References and related guides

- Asadi, A., and Laksari, K. (2026). Stress-Constrained Physics-Informed UNet for Voxel-Wise Multiparameter Hyperelastic Inversion in Volumetric Medical Imaging. *Annals of Biomedical Engineering*. [Original published article](https://doi.org/10.1007/s10439-026-04321-4).
- Behboud, A. B., et al. (2026). A Multiscale In-Situ Experimental Method for Characterizing the Mechanical Response of Oil Paint. *Experimental Mechanics*, 66, 1173–1196. [Published article and Appendix A](https://doi.org/10.1007/s11340-026-01297-z).
- [Registration coordinates and deformation gradients](/research/library/registration-displacement-to-deformation-gradient/).
- [Observation-operator mismatch](/research/library/observation-operator-mismatch-inverse-elasticity/).
- [Correlated measurement noise](/research/library/correlated-measurement-noise-inverse-elasticity/).
- [Incremental displacement-map composition](/research/library/incremental-displacement-composition-elastography/).

This educational resource is part of the research reference library of Amirreza Asadi. The analytical test is a general illustration, not new experimental evidence.
