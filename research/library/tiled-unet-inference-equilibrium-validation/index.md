---
layout: research-topic
permalink: /research/library/tiled-unet-inference-equilibrium-validation/
lang: en
dir: ltr
title: "Can tiled UNet inference preserve equilibrium in voxel-wise inverse elasticity?"
description: "Distinguish memory-saving tiled inference from independent patch inversion, and test seam errors using full-volume material maps and stress equilibrium."
kicker: Scientific machine learning
lede: "A computational tile boundary is not a physical boundary. Local CNN predictions need context, while the inverse mechanics objective must still represent the complete specimen."
alternate_url: /fa/research/library/tiled-unet-inference-equilibrium-validation/
library_added: "2026-12-24"
library_order: 4
library_topic: "ai"
library_title: "Can tiled UNet inference preserve equilibrium?"
library_summary: "Test whether local convolutional predictions reproduce whole-volume stress and equilibrium."
title_fa: "آیا استنباط قطعه‌ای UNet تعادل را حفظ می‌کند؟"
summary_fa: "بررسی کنید که پیش‌بینی‌های کانولوشنی محلی، تنش و تعادل کل حجم را بازتولید می‌کنند یا نه."
library_diagram:
  steps:
    - ["volume","Full volume","حجم کامل"]
    - ["overlap","Input halos","حاشیه‌های ورودی"]
    - ["balance","Compare equilibrium","مقایسهٔ تعادل"]
  takeaway: "A one-voxel halo removes the artificial seam for this toy three-point convolution; real networks require architecture-specific checks."
  takeaway_fa: "در این کانولوشن سه‌نقطه‌ای ساده، حاشیهٔ یک‌وکسلی درز مصنوعی را حذف می‌کند؛ شبکه‌های واقعی به بررسی ویژهٔ معماری نیاز دارند."
---

## Why tile a volumetric inverse network?

A three-dimensional convolutional network can exceed GPU memory on fine imaging grids. One possible remedy is inference on overlapping subvolumes, keeping only the central predictions from each tile. This is different from acquiring and stitching multiple images: here the displacement and strain inputs are already registered on a common grid, and the question is whether the fitted network changes its output when its input is partitioned.

There are also two different computational problems. Fixed-weight inference asks whether a tiled evaluation reproduces a full-volume evaluation of the same network. Independent patch optimization asks whether separately fitted material fields satisfy a single specimen's mechanical constraints. Passing the first test does not establish the second.

## A manufactured seam test

Consider an eight-voxel one-dimensional row at 1 mm spacing, with a constant input of 2. A deliberately simple local predictor outputs the mean of three adjacent inputs, using zeros outside its supplied array. Interpret its outputs as illustrative axial stresses in kPa. This is a toy convolution, not a constitutive model or the PI-UNet architecture.

| Output | Voxels 1–8 (kPa) |
| --- | --- |
| Full row | 4/3, 2, 2, 2, 2, 2, 2, 4/3 |
| Two independent four-voxel tiles | 4/3, 2, 2, 4/3, 4/3, 2, 2, 4/3 |
| Tiles with one-voxel input halos, cropped to the core | 4/3, 2, 2, 2, 2, 2, 2, 4/3 |

The first and last outputs are affected by the chosen exterior padding in every method. Compare the same interior region instead. The artificial seam creates a stress error of 2/3 kPa at voxels 4 and 5. With the centered derivative (P[i+1] − P[i−1])/(2h), the magnitude of the spurious axial equilibrium residual reaches 1/3 kPa/mm at seam-neighboring voxels 3–6, whereas the full-row derivative there is zero. Adding the one-voxel halo reproduces the full-row output exactly in this manufactured example.

This calculation demonstrates an implementation artifact, not the magnitude of any error in a trained material-reconstruction network. In real finite-strain inversion the network predicts constitutive parameters, from which stress is computed using the measured kinematics. Even a small coefficient seam may alter the divergence of stress.

## How to verify memory-saving inference

1. Freeze network weights and set evaluation mode. Choose a reference volume small enough for full-volume inference. Keep loading channels, global preprocessing, normalization, coordinate conventions and physical voxel spacing identical.
2. Calculate the input context required for every retained output from the actual architecture, including downsampling and upsampling. Align tile origins and sizes with the network's sampling lattice. An overlap selected by visual inspection is not an equivalence guarantee.
3. Crop overlapping predictions to their valid cores and compare the assembled maps with full-volume maps, coefficient by coefficient. Report maximum absolute error, RMS error, seam-band error and interior error; repeat with displaced tile boundaries. If using blending, compare it separately with the full-volume reference.
4. Recompute the constitutive stress from the assembled maps and original full-volume kinematics. Evaluate equilibrium with physical derivative spacing and suitable stencil support across computational seams; include any smoothing context. Compare the measured boundary reaction residual on the specimen's actual loaded faces. Do not assign a traction-free condition to an artificial tile cut.
5. Check whether input-dependent global normalization, global attention or another nonlocal operation prevents exact finite-halo evaluation. Fixed running statistics can behave differently from statistics computed separately on each tile. If exact equivalence cannot be established, label the approximation and quantify it on held-out volumes.

For patchwise *optimization*, additionally ensure shared material values in overlaps and a consistent global mechanical objective. True interface conditions are imposed at material or physical domain interfaces, not arbitrarily at memory partitions. When the observation is a face-integrated reaction, separate arbitrary patch reactions are generally not measured. A globally consistent assembly and independent forward validation are needed; a low loss in each patch alone is insufficient.

## Connection to published PI-UNet and emerging neural solvers

The published PI-UNet study by Asadi and Laksari uses full three-dimensional input volumes, a multilevel encoder–decoder with skip connections, two output material coefficient fields, a stress-divergence objective and loaded-face reaction constraints (Materials and Methods, equations 1–8). Its validation concerns controlled synthetic three-dimensional benchmarks. The tiling test proposed here is not a reported PI-UNet result or a claim that its original implementation has seam errors.

Majurski and Bajcsy (2021; NIST publication record) demonstrate exact tiled evaluation for segmentation CNNs when architecture-specific context and alignment requirements are satisfied. That is useful background for verifying fixed-weight convolutional inference; it does not establish mechanical equilibrium or inverse identifiability.

Secchi, Balint and Maurizi (2026 preprint) explore a different use of local patches: a learned forward solver coupled across subdomains by iterative Schwarz updates for nonlinear solid equilibrium. That forward PDE approach illustrates the distinction between local network evaluation and global physical coupling. It is not evidence that independently fitted inverse material patches recover the correct constitutive parameters, and the preprint is not treated as peer-reviewed validation.

The site author coauthored the PI-UNet paper. This educational guide is not an independent study or clinical validation.

Related: [volume-acquisition stitching errors](/research/library/stitched-volume-strain-validation/), [internal interface traction balance](/research/library/interface-traction-balance-inverse-elasticity/), and [stress-divergence stencil verification](/research/library/centered-stress-divergence-checkerboard-benchmark/).

## References

- Asadi, A., and Laksari, K. (2026). Stress-Constrained Physics-Informed UNet for Voxel-Wise Multiparameter Hyperelastic Inversion in Volumetric Medical Imaging. Annals of Biomedical Engineering. [Published DOI 10.1007/s10439-026-04321-4](https://doi.org/10.1007/s10439-026-04321-4) · [Paper overview](/publications/pi-unet/).
- Majurski, M., and Bajcsy, P. (2021). Exact Tile-Based Segmentation Inference for Images Larger than GPU Memory. Journal of Research of the National Institute of Standards and Technology, 126, 126009. [DOI](https://doi.org/10.6028/jres.126.009) · [NIST publication record](https://www.nist.gov/publications/exact-tile-based-segmentation-inference-images-larger-gpu-memory).
- Secchi, P., Balint, D. S., and Maurizi, M. (2026). Neural-Schwarz Tiling for Geometry-Universal PDE Solving at Scale. [arXiv:2605.12343 (preprint)](https://arxiv.org/abs/2605.12343).

[Explore all research guides](/research/library/).
