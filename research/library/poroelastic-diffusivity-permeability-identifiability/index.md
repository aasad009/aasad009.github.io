---
layout: research-topic
lang: en
dir: ltr
permalink: /research/library/poroelastic-diffusivity-permeability-identifiability/
alternate_url: /fa/research/library/poroelastic-diffusivity-permeability-identifiability/
title: "Can poroelastic relaxation time identify permeability without a drained modulus?"
description: "A confined-compression example separates hydraulic diffusivity from intrinsic permeability using an independent equilibrium stiffness measurement."
kicker: "Mechanics reference library"
lede: "Two hydrated specimens can have the same diffusion time but different permeability. A time constant alone cannot separate the transport coefficient from the drained stiffness."
library_added: "2026-12-24"
library_order: 1
library_topic: design
library_title: "Does relaxation time identify permeability?"
library_summary: "Compare two modulus–permeability pairs and use drained stiffness to resolve the ambiguity."
title_fa: "آیا زمان واهلش، تراوایی را تعیین می‌کند؟"
summary_fa: "دو جفت مدول و تراوایی را مقایسه کنید و با اندازه‌گیری سختی زهکشی‌شده ابهام را برطرف کنید."
library_diagram:
  steps:
    - [time, "Same decay time", "زمان افت یکسان"]
    - [compression, "Drained stiffness", "سختی زهکشی‌شده"]
    - [parameters, "Separate parameters", "تفکیک پارامترها"]
  takeaway: "In this linear confined-compression example, a decay time determines diffusivity; a separate drained modulus resolves permeability when viscosity and geometry are known."
  takeaway_fa: "در این مثال فشارش محصور خطی، زمان افت ضریب پخش را تعیین می‌کند؛ با معلوم بودن گرانروی و هندسه، اندازه‌گیری مستقل مدول زهکشی‌شده تراوایی را مشخص می‌کند."
---

## What a relaxation time actually measures

In an ideal homogeneous, saturated, linear biphasic specimen with incompressible constituents, constant intrinsic permeability k (m²), known fluid dynamic viscosity η (Pa·s), and drained confined-compression aggregate modulus H_A (Pa), the one-dimensional consolidation diffusivity is D = k H_A / η (m²/s). This relation assumes Darcy flow, small strain and an elastic solid skeleton. It is not a universal equation for compressible, nonlinear, viscoelastic or anisotropic porous materials.

For a slab of full thickness h with one permeable face and one sealed face, the slowest diffusion mode has characteristic time τ = 4h²/(π² D). The geometric coefficient is specific to these ideal boundary conditions. Fit a late-time mode only when the measured observable contains that mode and faster modes have decayed. A generic exponential fit to arbitrary force data need not have this interpretation.

The distinction is useful when deciding which measurements to add to a material-characterization protocol. [Asadi and Laksari (2025), Optimal experimental design for repeatable hyperelastic material characterization](https://doi.org/10.1016/j.jmbbm.2025.107104), use stress sensitivities to select loading configurations for hyperelastic parameter recovery (Methods 2.1–2.2). That published work studies time-independent constitutive models; it does not estimate fluid permeability. The following calculation extends the design intuition to a separate idealized biphasic model. This educational resource is part of Amirreza Asadi's author-maintained research library.

## Two materials with the same decay time

Choose h = 2 mm and η = 0.001 Pa·s. For a small prescribed equilibrium compressive strain of magnitude 0.02, the magnitude of drained nominal stress in this linear confined model is H_A × 0.02.

| Quantity | Case A | Case B |
| --- | ---: | ---: |
| Aggregate modulus H_A | 20 kPa | 40 kPa |
| Intrinsic permeability k | 5 × 10⁻¹⁶ m² | 2.5 × 10⁻¹⁶ m² |
| Diffusivity D | 10⁻⁸ m²/s | 10⁻⁸ m²/s |
| Slowest decay time τ | 162.11 s | 162.11 s |
| Drained stress magnitude | 0.40 kPa | 0.80 kPa |

The normalized diffusion response has identical time dependence when initial and boundary conditions are equivalent in dimensionless form. The absolute drained stress differs by a factor of two. These are manufactured values, not experimental measurements. In particular, equality of the time constant does not imply equality of the full dimensional force history.

## Why an independent stiffness measurement helps

With fixed reference units for the logarithms and known h and η, the sensitivities of log D to log H_A and log k form the row [1, 1]. Repeating a measurement of D at a different thickness with the same material and correct geometry changes the dimensional time but does not add an independent material sensitivity. The sensitivity of log H_A to these same parameters is [1, 0]. Together the two rows have determinant −1, so they are locally independent.

For measured D and drained H_A, calculate:

```text
k = η D / H_A
D = 4 h² / (π² τ)
```

An error in H_A propagates inversely to the calculated permeability. For example, at exact D and η, a 25% overestimate of H_A produces a 20% underestimate of k. Reporting only a fitted time constant conceals this source of uncertainty.

## A measurement protocol and its limits

Use a well-characterized confined specimen and identify the actual drainage boundary. Record thickness, fluid composition, viscosity and temperature. Measure the equilibrium stress response over small strain increments to estimate the confined aggregate modulus rather than substituting an unconstrained Young's modulus. Use the transient to estimate diffusivity with a model matching the loading and drainage conditions. Check that a late-time equilibrium is supported by the data, and repeat at another thickness as a model check, not as an independent measurement of permeability. Where feasible, compare with a direct flow measurement. Carry modulus, viscosity, thickness and transient-fit uncertainties into the permeability estimate.

If intrinsic permeability changes with deformation, the skeleton relaxes independently, or the boundary is only partly permeable, this two-parameter inversion can fail. A good fit of a single decay time is not evidence of a unique nonlinear constitutive law, nor is this example a validated biological-tissue or clinical protocol.

## Sources and related reading

- Asadi, A. and Laksari, K. (2025). Optimal experimental design for repeatable hyperelastic material characterization. Journal of the Mechanical Behavior of Biomedical Materials 170, 107104. [Original published article, DOI 10.1016/j.jmbbm.2025.107104](https://doi.org/10.1016/j.jmbbm.2025.107104).
- *The Human Meniscus Behaves as a Functionally Graded Fractional Porous Medium under Confined Compression Conditions*, Applied Sciences 11, 9405 (2021). [DOI 10.3390/app11209405](https://doi.org/10.3390/app11209405). Section 3.1 gives the linear biphasic diffusion formulation with aggregate modulus and hydraulic mobility; the example above uses only that idealized limit.
- Miller, N. A., Moreira Lana, G. and Crosby, A. J. (2026). Poroelasticity of bottlebrush and linear polymer networks. Soft Matter, online ahead of print December 16. [DOI 10.1039/d5sm00811e](https://doi.org/10.1039/d5sm00811e). The published abstract describes indentation relaxation and the dependence of permeability on network structure; it motivates separating mechanical and transport properties, but does not validate the example.
- [Drainage length and poroelastic digital twins](/research/library/drainage-length-poroelastic-digital-twins/) — distinguishes boundary and length effects from intrinsic relaxation.
- [Hold time and hyperelastic calibration](/research/library/hold-time-hyperelastic-calibration/) — screens for time-dependent stress before static calibration.
