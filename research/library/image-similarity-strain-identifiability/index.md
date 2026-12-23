---
layout: research-topic
permalink: /research/library/image-similarity-strain-identifiability/
alternate_url: /fa/research/library/image-similarity-strain-identifiability/
lang: en
dir: ltr
title: "Does a good image registration score establish accurate finite strain?"
description: "Why image similarity and inverse consistency cannot establish strain accuracy in regions with directional texture, with a finite-shear counterexample and validation checklist."
kicker: Mechanics reference library
lede: "Image similarity is a useful quality-control signal, but it does not identify all displacement gradients."
---

## Separate image agreement from mechanical measurement

A registration method estimates a map from reference coordinates X to deformed coordinates x. Under a simplified intensity-preservation model, a good map aligns the reference image with the moving image. A small intensity residual is useful for detecting poor matches, but does not demonstrate that the inferred displacement or its derivatives are correct. The local image gradient constrains motion along its own direction; motion tangent to an intensity level set may be poorly observed. Real ultrasound also violates perfect intensity preservation through decorrelation, probe motion and acquisition changes.

Caius and colleagues (2026) evaluate ultrasound radio-frequency (RF) frame quality by comparing a reconstructed post-compression frame with the measured one. Their simulations and phantom tests use correlation and mean-square discrepancy to distinguish poorer frame pairs. This is evidence for a quality-control procedure in the tested setting, not proof that every component of the displacement gradient is uniquely identified. The authors also examine clinical RF examples; their work is distinct from constitutive inversion and should not be used to certify a particular stiffness map.

## Worked counterexample: indistinguishable images, different finite strain

Let the reference texture in an idealized 3D region be I(X,Y,Z) = cos(kX) + cos(lZ), with nonzero frequencies k and l. It varies in two directions but not in Y. Consider two candidate forward maps:

- Identity: x = X, y = Y, z = Z.
- Simple shear: x = X, y = Y + 0.1 X, z = Z.

The inverse shear maps (x,y,z) to (x,y − 0.1x,z). Warping the reference texture with either inverse produces exactly cos(kx) + cos(lz) on common valid support. In this idealization the mean squared image difference between the candidates is zero; even inverse consistency cannot distinguish the two if each candidate is paired with its exact inverse.

For the shear, the deformation gradient F has unit diagonal and F_yX = 0.1; J = det F = 1. The Green–Lagrange strain E = (FᵀF − I)/2 has E_XX = 0.005, E_XY = E_YX = 0.05, and all other entries zero. For the identity all strain components are zero.

| Candidate | Image mismatch against the same texture | J | E_XX | E_XY |
| --- | ---: | ---: | ---: | ---: |
| Identity | 0 | 1 | 0 | 0 |
| Simple shear | 0 | 1 | 0.005 | 0.05 |

Thus even perfect intensity matching and volume preservation need not distinguish zero strain from a nonzero shear. The example uses noiseless continuous texture, no visible moving boundary, and a region shared by both mappings. It is a general mathematical counterexample, not a result from patient images or either cited study. Independent boundary observations or richer texture can eliminate this particular ambiguity; the example does not say that all ultrasound registration is nonunique.

## Proposed measurement validation before inversion

1. Record the actual tracked components, image spacing, transform direction, interpolation and valid support. Compare warped and measured images, but keep the original residual map rather than reporting a single score.
2. Inspect directional texture. In a local intensity-preserving linearization, the sum of outer products of physical-coordinate image gradients gives a structure tensor. A small eigenvalue flags a weakly observed direction, not a calibrated displacement uncertainty. Window size and modality matter.
3. Test known motion and strain on synthetic images with diverse texture directions and on a physical phantom. Include shear, not only translation. Compare each displacement component and finite-strain component against independently known motion where available.
4. Report the fraction of valid voxels, component-wise errors and sensitivity to registration regularization. Reject or propagate weakly observed components rather than treating them as exact zero. A frame-level pass does not make every voxel reliable.
5. Carry the validated measurement support and uncertainty into the mechanical inverse problem. Keep separately measured reactions and an independent load case for downstream verification.

## Relation to voxel-wise hyperelastic inversion

The published PI-UNet study by Amirreza Asadi and Kaveh Laksari (University of California, Riverside) derives a multi-loading strain stack from finite-element-generated 3D displacements, predicts two Mooney–Rivlin parameter fields, and constrains equilibrium and boundary reactions. Its Methods and workflow show that deformation information, not raw intensity agreement, supplies the kinematic input. A registration score alone cannot establish that equivalent experimental input is accurate. The checks above are proposed upstream measurement tests; they are not part of a demonstrated combined RF/PI-UNet pipeline. The paper does not validate dynamic MRE, clinical diagnosis or arbitrary patient-specific reconstruction.

## References and related implementation guides

- Caius, M., Wang, Z., Czarnota, G., and Samani, A. (2026). Data Quality Analyzer—Towards Optimal Radio-Frequency Frame Pair Selection for Ultrasound Elastography. *Bioengineering*, 13(6), 656. [DOI 10.3390/bioengineering13060656](https://doi.org/10.3390/bioengineering13060656).
- Asadi, A., and Laksari, K. (2026). Stress-Constrained Physics-Informed UNet for Voxel-Wise Multiparameter Hyperelastic Inversion in Volumetric Medical Imaging. *Annals of Biomedical Engineering*. [Original published article, DOI 10.1007/s10439-026-04321-4](https://doi.org/10.1007/s10439-026-04321-4) · [Publication overview](/publications/pi-unet/).
- [Registration coordinates and deformation gradients](/research/library/registration-displacement-to-deformation-gradient/).
- [Missing displacement voxels](/research/library/missing-displacement-mask-strain-reconstruction/).
- [Measurement validation benchmarks](/research/library/biomechanical-imaging-benchmarks/).

This educational guide is part of Amirreza Asadi's author-associated research portfolio; it is not a peer-reviewed paper or an independent replication.
