---
layout: research-topic
lang: en
dir: ltr
permalink: /research/library/biaxial-apron-force-bias/
alternate_url: /fa/research/library/biaxial-apron-force-bias/
title: "Can the specimen apron bias biaxial hyperelastic calibration?"
description: "A worked equibiaxial force example and experimental checks for load transferred outside a biaxial specimen's central gauge region."
kicker: Mechanics reference library
lede: "Even precise load cells and accurate central stretch measurements cannot guarantee a correct stress estimate if the specimen surrounding the gauge region also carries load."
library_added: "2026-12-25"
library_order: 30
library_topic: design
library_title: "Biaxial specimen apron and force bias"
library_summary: "Distinguish central gauge stress from the additional force transmitted by surrounding material."
title_fa: "اثر حاشیهٔ نمونه بر نیروی آزمون دومحوره"
summary_fa: "تنش ناحیهٔ مرکزی را از نیروی اضافی منتقل‌شده به‌وسیلهٔ مادهٔ پیرامون آن تفکیک کنید."
library_diagram:
  steps:
    - [biaxial, "Surrounding material", "مادهٔ پیرامونی"]
    - [specimen, "Gauge region", "ناحیهٔ سنجش"]
    - [stretch, "Biased modulus", "مدول منحرف‌شده"]
  takeaway: "In a hypothetical equibiaxial test, an extra 0.040 N of reaction raises the fitted modulus by 25.1%."
  takeaway_fa: "در یک آزمون دومحورهٔ فرضی، نیروی واکنش اضافی 0.040 N مدول برازش‌شده را 25.1 درصد افزایش می‌دهد."
---

## Why the boundary geometry matters

In a planar biaxial test with rakes or sutures, extra material outside the central measurement region (the specimen apron) can help secure the specimen. But the surrounding material can also transmit load and constrain deformation. Dividing the total reaction by a nominal gauge cross-sectional area then need not recover the central stress.

Di Leonardo and colleagues [reported this effect in silicone specimens with different apron shapes and sizes](https://doi.org/10.1016/j.jmbbm.2023.106291) (JMBBM, 2024). Their experimental and numerical study found that the apron can stiffen the measured response and investigated cuts to mitigate that effect. This is a mechanical boundary artifact, not electronic cross-talk. Separately, a [2025 study of deep fascia](https://doi.org/10.3389/fbioe.2025.1494793), Section 2.1.3, used a central optical gauge and discussed the importance of specimen geometry in multi-mode tests.

The related published article by Amirreza Asadi and Kaveh Laksari, [Optimal experimental design for repeatable hyperelastic material characterization](https://doi.org/10.1016/j.jmbbm.2025.107104), JMBBM 170, 107104 (2025), coauthored by this site's author, derives stress expressions for idealized homogeneous deformation modes and assesses material sensitivity (Section 2.2 and Table 2). The following calculation extends that design perspective to a hypothetical observation error; it is not a reported experiment from either paper.

## Worked equibiaxial example

Consider an incompressible isotropic neo-Hookean material with shear modulus μ. For ideal homogeneous equibiaxial tension, the principal stretches are λ, λ, λ⁻². With zero through-thickness traction, the nominal in-plane stress is P = μ(λ − λ⁻⁵). Let A₀ be the reference cross-sectional area of one loaded gauge edge. The ideal resultant on that edge is Fg = A₀P. All forces below refer to one edge, not a sum over opposed edges.

In a simplified observation model, Fmeas = Fg + Fa, where Fa is an additional reaction attributed to surrounding material. This is a diagnostic surrogate, not a solution of the coupled boundary-value problem. If the experimenter assumes Fa = 0, the fitted modulus is μfit = Fmeas/[A₀(λ − λ⁻⁵)], using consistent units.

Take λ = 1.20, μ = 10 kPa, A₀ = 20 mm² and a hypothetical extra reaction Fa = 0.040 N.

| Quantity | Ideal gauge model | With extra measured reaction |
| --- | ---: | ---: |
| Stretch | 1.20 | 1.20 |
| Edge reaction (N) | 0.15962 | 0.19962 |
| Inferred nominal stress (kPa) | 7.9812 | 9.9812 |
| Fitted shear modulus (kPa) | 10.000 | 12.506 |

The modulus bias is +25.1%. The assumed extra reaction is arbitrary and not a measured apron force or a recommended correction factor.

## What the sensitivity calculation can miss

In the ideal model the force sensitivity to μ is A₀(λ − λ⁻⁵). If an unknown constant fraction c of the ideal reaction is added by the apron, Fmeas = (1 + c)A₀μ(λ − λ⁻⁵). Only the product (1 + c)μ is identifiable from this simplified force curve. Repeating stretches or recording identical reactions on two symmetric axes cannot separate these two unknowns. A large ideal-model sensitivity therefore does not guarantee an unbiased estimate.

Actual apron effects need not be proportional to the ideal force; they can depend on stretch, geometry, grip arrangement and constitutive properties. Including these variables in a realistic forward model and independently validating that model is preferable to subtracting an arbitrary force.

## Practical design and validation

1. Record the gauge and outer specimen geometry, thickness, attachment locations, and force normalization convention. Preserve these details across specimens.
2. Measure both in-plane stretch fields in the central region, and inspect spatial gradients and shear rather than relying on actuator travel alone.
3. Where appropriate, compare otherwise matched specimens with differing apron geometries. Pilot any cuts or modified grips on expendable samples; avoid assuming they preserve the desired stress state.
4. Simulate the actual geometry, attachments and loading paths if the central stress cannot be inferred reliably from edge reactions. Check sensitivity to the boundary assumptions and validate against independent force and displacement data.

A homogeneous central strain field is useful but does not by itself prove that all the measured reaction passes through the nominal gauge section. For heterogeneous or anisotropic tissues, or when grip damage or slippage occurs, the simple scalar calculation above is not a correction method.

## Related reading

- [Published OED article (2025), DOI 10.1016/j.jmbbm.2025.107104](https://doi.org/10.1016/j.jmbbm.2025.107104).
- [Earlier SB3C oral abstract record, SBC2025-162330](/research/presentations/sb3c-2025-optimal-experiment/): related work, not independent validation; original full abstract not archived here.
- [Biaxial force-channel cross-talk](/research/library/biaxial-force-channel-crosstalk/): a distinct measurement-system artifact.
- [Fisher information and optimal loading](/research/library/fisher-information-hyperelasticity/): how to evaluate sensitivity of the chosen observation model.
