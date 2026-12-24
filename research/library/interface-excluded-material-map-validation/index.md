---
layout: research-topic
permalink: /research/library/interface-excluded-material-map-validation/
alternate_url: /fa/research/library/interface-excluded-material-map-validation/
lang: en
dir: ltr
title: "Interface-excluded errors versus full-region errors in elastography"
description: "A reproducible geometric example and reporting protocol for compartment-interior, interface-band and full-region errors in voxel-wise material maps."
kicker: Mechanics reference library
lede: "Accurate material estimates deep inside an inclusion do not by themselves establish accurate recovery at its boundary. Report the excluded volume and compare on fixed spatial supports."
---

## What does an interface-excluded error measure?

When a heterogeneous material map is compared with a reference, a narrow region near a material boundary can contain interpolation artifacts, mixed measurements and genuine reconstruction error. Excluding that region can help isolate the ability to recover a homogeneous compartment's material coefficients, but changes the estimand. The interior statistic is not the error over the entire compartment. Nor does a smooth-looking interface establish the spatial resolution of an inverse method.

Use an independently defined reference region M on a common physical grid. Define an interior I(d) as points of M farther than a stated physical distance d from its boundary, and a boundary band B(d) = M minus I(d). Use physical distances, including anisotropic voxel spacing, rather than an unexplained number of voxels. For a nonnegative pointwise error e (for example, absolute relative error where the reference coefficient is nonzero), equal-volume voxels give

mean_M(e) = f mean_I(e) + (1 − f) mean_B(e),

where f is the retained fraction of M. For unequal voxel or cell volumes use volume weights. For RMSE the corresponding identity holds for squared RMSE, not RMSE itself. If a compartment has no interior after exclusion, report it as undefined, not zero.

## A geometric sensitivity example

Assume an ideal spherical inclusion of radius R and a one-sided inner exclusion band of thickness d = 1 mm. In continuous geometry, f = (1 − d/R)³ for R greater than d. Suppose the absolute relative error averages 3% inside the retained region and 30% in the excluded band. These assumed errors are not measurements or simulation results.

| Radius (mm) | Retained volume (%) | Interior error (%) | Full-region error (%) |
| ---: | ---: | ---: | ---: |
| 5 | 51.20 | 3.00 | 16.18 |
| 10 | 72.90 | 3.00 | 10.32 |
| 20 | 85.74 | 3.00 | 6.85 |

The same 3% interior error can coexist with substantially different whole-region errors. A fixed physical exclusion distance preferentially removes smaller features. In a planar slab of thickness t, excluding d from both faces retains max(0, 1 − 2d/t) of its volume when lateral edges are ignored. Thin structures can disappear from the interior analysis altogether. Actual voxel counts will differ from the continuous-volume formula, particularly for small or irregular inclusions. Compute the actual retained fraction on the evaluation grid.

## A proposed reporting protocol

1. Register the reference labels and material map in a common physical coordinate system. Specify how categorical labels and continuous coefficient fields were resampled; do not derive the reference region from the predicted map.
2. Fix the evaluation support before tuning the inversion. Report full-region and interior errors for each coefficient, plus the error in the interface band. Record both the valid-measurement coverage and the fraction retained after exclusion; these are different quantities.
3. Show sensitivity to several predeclared physical exclusion widths including zero. Report each compartment's physical volume or voxel count at every width. Do not average away small compartments or select a width because it makes one method look better.
4. Assess boundary localization separately using overlap, physical surface distances, volume bias and profiles normal to the reference boundary. An overlap score cannot establish correct coefficient amplitudes; a coefficient error cannot establish correct localization.
5. In a physical phantom, distinguish independently measured bulk reference properties from a known voxel-wise material field. Report uncertainty in inclusion geometry, reference testing, registration and material homogeneity. Do not call a separately tested coupon exact ground truth at every voxel.

For example, Newman, Ghaboussi and Insana (2026) used ultrasound measurements in gelatin phantoms and compared modulus imaging with independently characterized material samples. Their Methods §§2.4–2.5 describe the separate mechanical tests and ultrasound force-displacement acquisition. This is a useful independent example of a reference-property measurement strategy; it does not validate the hypothetical exclusion-band errors above, or the PI-UNet method.

## Connection to stress-constrained volumetric hyperelastic inversion

Asadi and Laksari's published 2026 PI-UNet study predicts two Mooney–Rivlin coefficient fields from simulated volumetric deformation and boundary-reaction information. Its Methods section on network outputs and assessment distinguishes the two predicted coefficients from the derived shear-modulus surrogate, and separates the gray/white-matter compartment-interior numerical errors from analyses using complete masks. The latter include interface voxels in the full-field displays and region-overlap analyses. This distinction matters when interpreting the synthetic benchmark's reported compartment errors. The distance-based protocol proposed here is an educational extension, not a claim that the article used a particular exclusion width or produced the example table.

The study used controlled synthetic mechanical data, including for the MRI-derived geometry. It does not establish experimental ultrasound or MRI registration accuracy, dynamic MRE applicability, or clinical validity. In experimental work, reference-label uncertainty and model-form discrepancy can affect both interior and boundary estimates.

## References and related guides

- Asadi, A., and Laksari, K. (2026). Stress-Constrained Physics-Informed UNet for Voxel-Wise Multiparameter Hyperelastic Inversion in Volumetric Medical Imaging. *Annals of Biomedical Engineering*. Published journal article. [DOI](https://doi.org/10.1007/s10439-026-04321-4) · [PubMed](https://pubmed.ncbi.nlm.nih.gov/42542989/) · [Paper overview](/publications/pi-unet/).
- Newman, W., Ghaboussi, J., and Insana, M. F. (2026). 3d elastic-modulus imaging using ultrasound linear arrays and efficient data-driven training strategies. *Biomechanics and Modeling in Mechanobiology*, 25, 34. [DOI](https://doi.org/10.1007/s10237-026-02056-8).
- [Regularization and spatial resolution](/research/library/regularization-resolution-inverse-elasticity/) — attenuation and noise in inverse reconstruction.
- [Biomechanical imaging benchmarks](/research/library/biomechanical-imaging-benchmarks/) — validation of measurement and mechanical inversion.
- [Missing displacement measurements](/research/library/missing-displacement-mask-strain-reconstruction/) — valid support for deformation-gradient estimates.

This educational resource is on the website of a coauthor of the PI-UNet article. The worked example is general geometry and arithmetic, not new peer-reviewed research. [All research guides](/research/library/).
