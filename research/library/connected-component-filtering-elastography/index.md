---
layout: research-topic
permalink: /research/library/connected-component-filtering-elastography/
alternate_url: /fa/research/library/connected-component-filtering-elastography/
lang: en
dir: ltr
title: "Can largest-component filtering hide a second inclusion in elastography?"
description: "A two-inclusion counting example and validation protocol for connected-component postprocessing of mechanical maps."
kicker: Mechanics reference library
lede: "A high voxel-wise overlap score can conceal a completely missed small inclusion. Evaluate mechanical-map accuracy and individual inclusion detection separately."
library_added: "2026-12-24"
library_order: 21
library_topic: imaging
library_title: "When does component filtering hide an inclusion?"
library_summary: "Compare voxel overlap and object recall after retaining only the largest region."
title_fa: "چه زمانی پالایش مؤلفه‌ها یک آخال را پنهان می‌کند؟"
summary_fa: "همپوشانی وکسلی و نرخ شناسایی آخال‌ها را پس از نگه‌داشتن بزرگ‌ترین ناحیه مقایسه کنید."
library_diagram:
  steps:
    - [inclusion, "Two inclusions", "دو آخال"]
    - [volume, "Keep largest", "نگه‌داشتن بزرگ‌ترین"]
    - [overlap, "Count missed objects", "شمارش آخال‌های ازدست‌رفته"]
  takeaway: "In the hypothetical 950/50-voxel example, Dice is 97.44% even though only one of two inclusions is detected."
  takeaway_fa: "در مثال فرضی آخال‌های 950 و 50 وکسلی، ضریب دایس 97.44% است، با آنکه فقط یکی از دو آخال شناسایی می‌شود."
---

## What does the largest-component rule assume?

A thresholded mechanical property map is a binary mask, not yet a list of independently verified inclusions. Connected-component analysis groups neighboring foreground voxels. In 3D, 6-connectivity uses shared faces; 26-connectivity also permits shared edges and corners. Retaining only the largest component imposes a single-object assumption. It may remove isolated false positives in a known single-inclusion phantom, but it can also discard genuine disconnected inclusions. This postprocessing step changes the mask, not the original constitutive parameter estimates.

## A counting example

Assume two separated inclusions occupy 950 and 50 equal-volume voxels. Assume thresholding identifies both perfectly, without any false positive voxels. After retaining only the largest component, the predicted mask has 950 true positive voxels and 50 false negative voxels. Let TP, FP and FN denote the corresponding counts; define voxel Dice as 2TP/(2TP + FP + FN). For this example only, define an inclusion as detected if its mask overlaps the prediction, with unambiguous one-to-one matching.

| Mask | TP voxels | FN voxels | Voxel Dice (%) | Inclusion recall (%) |
| --- | ---: | ---: | ---: | ---: |
| Before filtering | 1000 | 0 | 100.00 | 100 |
| Largest component only | 950 | 50 | 97.44 | 50 |

The latter Dice is 1900/1950. More generally, if two perfectly identified disjoint objects have total volume V and the removed object has volume fraction f, then the retained-mask Dice is 2(1 − f)/(2 − f). As f tends to zero, Dice approaches one, while object recall remains one half. These are illustrative counts, not imaging data or results of a trained model.

## A practical validation protocol

1. Use independently specified reference inclusion geometry and separately assessed material properties. Preserve the unthresholded coefficient maps, the thresholded masks and every intermediate postprocessed mask.
2. Declare connectivity, minimum physical component volume, closing radius and matching rule before evaluation. On anisotropic grids express size cutoffs in mm³ and morphological distances in mm, not an unexplained voxel count.
3. Compare no filtering, a predeclared minimum-size filter and largest-only filtering on the same test cases. Include phantoms with zero, one and multiple separated inclusions of different sizes and contrasts. Do not choose the rule on the held-out cases.
4. Report voxel Dice, component-level precision and recall, split/merge counts, per-inclusion size errors and coefficient errors. Define the matching threshold, treatment of unmatched objects and empty-mask cases. Evaluate parameter errors before segmentation so postprocessing cannot conceal material-map error.

An independent MRI segmentation study by Hindsholm and colleagues (2026, Methods §2.6) provides a useful example of reporting voxel overlap alongside object-level detection, explicitly specifying connectivity and a physical minimum lesion size. Its clinical multiple sclerosis task is different from mechanical inclusion reconstruction; neither its cutoff nor its performance transfers to elastography.

## Connection to published PI-UNet research

Asadi and Laksari's 2026 PI-UNet study evaluates two spatial Mooney–Rivlin coefficient maps using controlled synthetic volumetric deformation and boundary reaction information. Its Methods on unsupervised clustering describe a single synthetic tumor-like inclusion benchmark and a postprocessing rule that keeps the largest 26-connected component. The reported overlap metrics concern that controlled task; the single-object prior is not evidence that multiple disconnected mechanically distinct inclusions can be recovered. The counting example and proposed multi-inclusion tests above are educational extensions, not additional findings of that paper.

The study does not validate clinical tumor detection, multiple sclerosis segmentation, or dynamic magnetic resonance elastography. Mechanical contrast is not a diagnosis. A mechanically distinct inclusion can be missed because of acquisition resolution, constitutive mismatch, insufficient loading information or segmentation decisions; the example isolates only the final filtering step.

## References and related guides

- Asadi, A., and Laksari, K. (2026). Stress-Constrained Physics-Informed UNet for Voxel-Wise Multiparameter Hyperelastic Inversion in Volumetric Medical Imaging. Annals of Biomedical Engineering. Published journal article. [DOI 10.1007/s10439-026-04321-4](https://doi.org/10.1007/s10439-026-04321-4) · [PubMed](https://pubmed.ncbi.nlm.nih.gov/42542989/) · [Paper overview](/publications/pi-unet/).
- Hindsholm, A. M., et al. (2026). Longitudinal deep learning-based segmentation of multiple sclerosis lesions in a local clinical cohort. Frontiers in Radiology, 6, 1758276. [DOI 10.3389/fradi.2026.1758276](https://doi.org/10.3389/fradi.2026.1758276).
- [Interface-excluded versus full-region errors](/research/library/interface-excluded-material-map-validation/) — a separate question about the spatial support of material-error evaluation.
- [Biomechanical imaging benchmarks](/research/library/biomechanical-imaging-benchmarks/) — measurement and inversion validation.

This author-associated guide appears on the website of a coauthor of the PI-UNet paper. It is not a peer-reviewed research article. [All research guides](/research/library/).
