---
layout: research-topic
permalink: /research/library/tensile-bending-alignment-hyperelastic-calibration/
alternate_url: /fa/research/library/tensile-bending-alignment-hyperelastic-calibration/
lang: en
dir: ltr
title: "Can unintended bending bias a hyperelastic tensile calibration?"
description: "Use opposing surface strain measurements to screen unintended bending before fitting a homogeneous uniaxial hyperelastic law."
kicker: Mechanics reference library
lede: "A precise force sensor does not establish that the strain field is uniform. Opposite-face strain measurements can reveal bending contamination before constitutive calibration."
---

## Why check alignment before optimizing stretches?

A uniaxial tensile calibration generally relates measured axial force and a representative stretch to a constitutive prediction under specified lateral boundary conditions. Grip rotation, eccentric load transfer and asymmetric specimen geometry may instead produce a strain gradient through the specimen. A local strain measured on just one face can then disagree with the axial deformation of the specimen as a whole.

[Asadi and Laksari (2025)](https://doi.org/10.1016/j.jmbbm.2025.107104), in Sections 2.1–2.2 and Table 2, derive stress expressions for idealized loading modes and use the stress–material Jacobian to design informative measurements. Optimizing measurement sensitivity assumes the observation model describes the actual experiment. The screening example below is a separate elementary mechanics illustration, not a result reported by the paper.

## Opposite-face measurements in a small-strain pilot

Consider a homogeneous rectangular specimen, with symmetric cross-section, initially straight, undergoing small axial strain and small bending about one principal cross-sectional axis. Under a linear axial strain distribution through the thickness h, the strain on the two opposing faces is

ε₊ = ε₀ + κh/2,  
ε₋ = ε₀ − κh/2.

Here ε₀ is the centerline axial strain and κ is the curvature change. The face average estimates ε₀; half the face difference estimates the bending contribution εᵦ = κh/2. The two strain measurements should correspond to the same axial gauge region, load state and reference configuration. Using absolute values, the ratio B = &#124;ε₊ − ε₋&#124; / &#124;ε₊ + ε₋&#124; quantifies the relative bending contribution in this approximation. Do not use this ratio when the mean strain is indistinguishable from zero; report the absolute difference and measurement uncertainty instead.

## Worked example: a 20% bending contribution

Assume a linear elastic tangent of 100 kPa, a mean axial strain of 0.020 and a bending contribution of 0.004. For linear elastic behavior with uniform modulus and a symmetric cross-section, the bending stress integrates to zero axial force; the nominal mean stress is 2 kPa. This is a hypothetical low-strain screening calculation.

| Strain input to a one-point modulus estimate | Strain | Apparent modulus (kPa) |
| --- | ---: | ---: |
| Higher-strain face | 0.024 | 83.33 |
| Lower-strain face | 0.016 | 125.00 |
| Average of the two faces | 0.020 | 100.00 |

Despite the same force reading, a single-face estimate is about 16.7% low or 25% high in this example. A bending contribution B = 0.20 does not imply symmetric modulus errors because modulus is estimated by dividing stress by strain. The arithmetic average recovers the assumed modulus only under the stated linear, symmetric assumptions.

## Practical screening workflow

1. Align the specimen and fixtures, record the gauge geometry, and collect unloaded reference images. Check the load cell zero and specimen position.
2. During a reversible low-load pilot, obtain synchronized local axial strains on opposing faces with suitably calibrated imaging or extensometry. If out-of-plane motion is significant, use an appropriate 3D measurement method.
3. Plot each face strain and their difference versus force. Compare the difference against measurement uncertainty and a predeclared tolerance derived from the intended parameter accuracy. There is no universal acceptable percentage for biological tissue.
4. If the difference is reproducible and large, investigate alignment, specimen shape, slip and actual boundary conditions. Recheck after correcting the fixture; if deformation remains heterogeneous, use an observation model that accounts for it rather than merely adding more stretch measurements.
5. Only after confirming that the selected observation model is appropriate should the loading levels be optimized using a sensitivity or information criterion.

[Standardized tensile testing of soft tissue using a 3D printed clamping system](https://pmc.ncbi.nlm.nih.gov/articles/PMC9041186/) (2020) provides an experimental example of positioning fixtures and surface strain measurement with digital image correlation (DIC). [Lin et al. (2025)](https://doi.org/10.3389/fbioe.2025.1493476) describe 3D optical strain measurements in cervical specimens during tensile testing. These demonstrate practical measurement approaches, not validation of the bending formula or a universal alignment threshold.

## Where the approximation breaks down

At finite strain, a nonlinear stress law need not satisfy mean stress = stress evaluated at mean strain; the stress must be integrated over the cross-section with the appropriate stress measure and deformation. Opposing face measurements alone may miss lateral bending, torsion, spatial heterogeneity, nonuniform cross-sections or grip effects. If the specimen is anisotropic or heterogeneous, asymmetric strain can be a real material response rather than fixture error. A small-strain pilot is a diagnostic, not a correction for arbitrary finite-strain tests. A full-field measurement and validated boundary-value model may be necessary.

## Sources and further reading

* Asadi, A., and Laksari, K. (2025). Optimal experimental design for repeatable hyperelastic material characterization. Journal of the Mechanical Behavior of Biomedical Materials, 170, 107104. [Original article](https://doi.org/10.1016/j.jmbbm.2025.107104).
* [Standardized tensile testing of soft tissue using a 3D printed clamping system](https://pmc.ncbi.nlm.nih.gov/articles/PMC9041186/) (2020).
* Lin et al. (2025). Noncontact optical 3D strain measurements in cervical soft tissues biomechanics by digital image correlation under tensile test: an experimental approach. [Original article](https://doi.org/10.3389/fbioe.2025.1493476).

[Related OED publication](/publications/optimal-experimental-design/) · [Stretch measurement uncertainty](/research/library/stretch-measurement-uncertainty/) · [Research library](/research/library/)
