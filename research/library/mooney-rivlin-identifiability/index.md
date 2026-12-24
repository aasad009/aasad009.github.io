---
layout: research-topic
permalink: /research/library/mooney-rivlin-identifiability/
alternate_url: /fa/research/library/mooney-rivlin-identifiability/
lang: en
dir: ltr
title: "Mooney–Rivlin parameter identifiability"
description: "Technical guide to mooney–rivlin parameter identifiability: methods, assumptions and primary research."
kicker: Mechanics reference library
lede: "Technical guide to mooney–rivlin parameter identifiability: methods, assumptions and primary research."
---

## Governing concepts

For incompressible W = C10(I1 − 3) + C01(I2 − 3), infinitesimal shear modulus μ = 2(C10 + C01). Under homogeneous uniaxial stretch λ with traction-free lateral surfaces, nominal stress is 2(C10 + C01/λ)(λ − λ⁻²). Near λ = 1, sensitivities approach collinearity.

## Research evidence and limitations

Use consistent stress measures and finite complementary loads where feasible. Report uncertainty in the individual coefficients and their sum. OED investigates load-dependent separability; PI-UNet investigates spatial coefficient recovery in controlled synthetic 3D benchmarks.

## Why can a fitted Neo-Hookean coefficient change with stretch?

A recent experimental calibration study by Fan and colleagues (2026, *Materials*) reports fitting silicone rubber using stretch-dependent segments and weighted loading data. Such a strategy motivates a diagnostic question: is a change in fitted coefficient evidence of changing intrinsic material properties, or of the limitations of the selected constitutive form?

For an incompressible, homogeneous, isotropic specimen in uniaxial tension with traction-free lateral faces, define the apparent Neo-Hookean coefficient from nominal stress P as C_app = P/[2(λ − λ⁻²)], away from λ = 1. A constant-coefficient Neo-Hookean law predicts constant C_app. A two-parameter Mooney–Rivlin law instead predicts C_app = C10 + C01/λ. Thus a systematic variation in this diagnostic can arise even when the underlying Mooney–Rivlin coefficients are constant.

As an analytical illustration, choose C10 = 0.6 kPa and C01 = 0.4 kPa:

| Stretch λ | Apparent Neo-Hookean coefficient (kPa) |
| ---: | ---: |
| 1.02 | 0.9922 |
| 1.50 | 0.8667 |
| 2.00 | 0.8000 |

These values are calculated from the stated law, not experimental measurements. For independent additive nominal-stress errors with standard deviation s_P and exact stretch, the diagnostic has standard deviation s_P/[2&#124;λ − λ⁻²&#124;]. The division becomes noise-sensitive close to the undeformed state. Plotting C_app against 1/λ can reveal deviations from the expected linear trend, but fitting the original stress data with their uncertainty weights is preferable to unweighted fitting of the transformed data. If stretch is also uncertain, this simple variance expression no longer suffices.

The published [Asadi and Laksari OED study](https://doi.org/10.1016/j.jmbbm.2025.107104) uses the stress–material Jacobian to quantify sensitivity within a chosen family and to choose informative loading configurations. The diagnostic above is general constitutive algebra, not a result measured in that paper. A companion experimental strategy is to compare constant-coefficient models using withheld deformation modes, consistent stress measures, and repeated tests. If using a piecewise law in finite-element simulations, also check stress continuity, appropriate tangent behavior, and whether the formulation derives from a consistent energy; a smaller calibration residual alone establishes none of these. Rate dependence, damage, compressibility and measurement artifacts can also generate systematic trends.

The calibration studies in *Materials* below address different fitting approaches; they do not establish that this diagnostic or the OED protocol has been experimentally validated for every silicone formulation.

## Selected references

- Asadi & Laksari. [Optimal Experimental Design for Repeatable Hyperelastic Material Characterization](/publications/optimal-experimental-design/). 2025, JMBBM. [DOI](https://doi.org/10.1016/j.jmbbm.2025.107104) · [PubMed](https://pubmed.ncbi.nlm.nih.gov/40614648/).
- Asadi & Laksari. [Stress-Constrained Physics-Informed UNet for Voxel-Wise Multiparameter Hyperelastic Inversion in Volumetric Medical Imaging](/publications/pi-unet/). 2026, Annals of Biomedical Engineering. [DOI](https://doi.org/10.1007/s10439-026-04321-4) · [PubMed](https://pubmed.ncbi.nlm.nih.gov/42542989/).
- Ogden, Saccomandi & Sgura (2004). [Fitting hyperelastic models to experimental data](https://doi.org/10.1007/s00466-004-0593-y).
- Treloar (1944). [Stress-strain data for vulcanised rubber under various types of deformation](https://doi.org/10.1039/TF9444000059).

- Fan et al. (2026). [Piecewise Parameter Optimization of the Neo-Hookean Model for Hyperelastic Silicone Rubber with Large Deformation](https://doi.org/10.3390/ma19132789). *Materials*, 19(13), 2789.
- Hou et al. (2022). [Parameters Identification of Rubber-like Hyperelastic Material Based on General Regression Neural Network](https://doi.org/10.3390/ma15113776). *Materials*, 15(11), 3776.

This educational guide is associated with the site author's coauthored research and is not a peer-reviewed article.

[All research guides](/research/library/)
