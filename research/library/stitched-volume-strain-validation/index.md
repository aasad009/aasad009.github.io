---
layout: research-topic
permalink: /research/library/stitched-volume-strain-validation/
alternate_url: /fa/research/library/stitched-volume-strain-validation/
lang: en
dir: ltr
title: "How can volume-stitching artifacts bias strain reconstruction?"
description: "A zero-strain test and a quantitative seam-error example for stitched volumetric displacement measurements used in inverse elastography."
kicker: Mechanics reference library
lede: "A smooth-looking stitched image is not evidence that displacement and strain remain accurate across the acquisition seams."
---

## Why seams deserve a separate validation test

Extended-field-of-view imaging may combine overlapping volumes acquired in different positions. Stitching can introduce spatially structured correspondence errors, even when the composite image looks plausible. For mechanical inversion, the relevant quantity is not merely image intensity agreement but the accuracy of the deformation map and its spatial derivatives.

Use consistent physical coordinates and a common reference for the undeformed and deformed acquisitions. A common translation of both coordinate systems is not itself a strain artifact. The concern is a differential registration or stitching bias between acquisitions, or between displacement estimates derived from different tiles. Save tile geometry, overlap masks, transform direction and acquisition order.

## Worked example: a differential offset at a tile boundary

Suppose the actual specimen is stationary and the true displacement is zero. In one direction, displacement estimates on the right tile have a residual offset of 0.10 mm relative to the left tile. At a seam-adjacent point, assume the left and right samples of a centered derivative are 2 mm apart (voxel spacing h = 1 mm).

The apparent displacement gradient along X is 0.10 / 2 = 0.05. For this illustrative error field, with all other gradients zero, F = diag(1.05, 1, 1), so J = 1.05 and the Green–Lagrange strain Eₓₓ = (1.05² − 1)/2 = 0.05125. The inferred strain is about 5.13% although the real specimen did not deform.

| Diagnostic | Exact stationary specimen | Example with seam bias |
| --- | ---: | ---: |
| Displacement difference across stencil | 0 mm | 0.10 mm |
| Axial displacement gradient | 0 | 0.05 |
| J | 1 | 1.05 |
| Green–Lagrange axial strain | 0 | 0.05125 |

This calculation models a bias in the *estimated displacement field*, not a measured scanner error. It does not predict the magnitude or direction of material-parameter error. A displacement jump is not a differentiable physical deformation; the reported derivative is a numerical artifact. Blending the tiles can distribute the error rather than eliminate it.

## A practical commissioning test

1. Acquire two independent unloaded volumes using the same number of tiles, overlap, positioning, reconstruction and registration settings planned for the loading experiment. A duplicated digital image cannot characterize acquisition repeatability.
2. Register the repeated acquisitions and compute displacement and finite-strain fields with the same pipeline intended for the loaded data. Retain the original tile and overlap masks and the measurement-validity mask.
3. Summarize displacement bias and strain error separately for tile interiors, overlaps and seam-adjacent neighborhoods. Report sample counts, median absolute error, a high percentile and maps, rather than pooling all voxels into one error estimate. Report the stencil width in physical units.
4. Compare seam-local statistics before and after alternative alignment or blending choices using the same held-out scans. Validate nonzero deformation separately using a known affine deformation or calibrated phantom; repeated unloaded scans cannot establish loaded accuracy.
5. Where feasible, compare independent estimates in overlapping tiles in a common coordinate basis before blending. Do not treat those estimates as independent when they share raw images. If a seam region cannot be trusted, retain its mask and propagate that limitation into the inverse problem. It is not a physical traction-free boundary.
6. Before interpreting a material interface coincident with a tile seam, test whether it persists under a different tiling position or in an independent acquisition. Compare against measured boundary reactions and held-out loads; satisfying an integral reaction alone cannot prove local kinematics are accurate.

A relevant acceptance threshold depends on the expected deformation, material contrast, spatial resolution and downstream sensitivity. No universal percentage is asserted.

## Relation to original and independent research

The published study by Asadi and Laksari at the University of California, Riverside used finite-element displacement fields interpolated to a regular voxel grid, derived strain inputs across several loading cases, and enforced equilibrium and mean boundary-reaction consistency in a stress-constrained UNet. See the [original PI-UNet article](https://doi.org/10.1007/s10439-026-04321-4), Methods and Fig. 2. The study used controlled synthetic benchmarks; the seam test above is a proposed measurement-quality check before transferring such a method to experimental imaging. It is not a demonstrated correction in that paper or evidence of clinical or dynamic MRE validation.

In an independent imaging context, the published abstract of Tambe and colleagues (2026) describes repeated zero-strain scans to assess stitching-associated uncertainty in digital volume correlation of a metal foam using extended-field-of-view synchrotron tomography. This is an example of the measurement problem in another modality and material, not a numerical error estimate transferable to soft tissue or ultrasound. The institutional bibliographic record and abstract were accessible; full-text methods were not available for this guide, so no detailed method or quantitative finding is attributed here.

## References and related guides

- Asadi, A., & Laksari, K. (2026). Stress-Constrained Physics-Informed UNet for Voxel-Wise Multiparameter Hyperelastic Inversion in Volumetric Medical Imaging. *Annals of Biomedical Engineering*. [Published article, DOI: 10.1007/s10439-026-04321-4](https://doi.org/10.1007/s10439-026-04321-4).
- Tambe, I., Laçaj, E., Olsson, P. A. T., Hallberg, H., Engqvist, J., Orbulov, I. N., & Hektor, J. (2026). Evaluation of stitching-induced strain uncertainties in extended-field-of-view in situ X-ray tomography. *Materials Characterization*, 240, 116852. [DOI: 10.1016/j.matchar.2026.116852](https://doi.org/10.1016/j.matchar.2026.116852); [institutional abstract](https://lup.lub.lu.se/search/publication/309383e4-2395-4653-82da-fd320385bebf).
- [Missing displacement voxels and strain masks](/research/library/missing-displacement-mask-strain-reconstruction/).
- [Registration coordinates and deformation gradients](/research/library/registration-displacement-to-deformation-gradient/).
- [Correlated measurement noise](/research/library/correlated-measurement-noise-inverse-elasticity/).

This educational resource is part of the research reference library of Amirreza Asadi. The calculation is an illustration, not new experimental evidence.
