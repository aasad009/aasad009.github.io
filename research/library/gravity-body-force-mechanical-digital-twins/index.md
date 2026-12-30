---
layout: research-topic
permalink: /research/library/gravity-body-force-mechanical-digital-twins/
lang: en
dir: ltr
title: "When does gravity bias material calibration in mechanical digital twins?"
description: "A static self-weight benchmark shows how gravity and hydrostatic buoyancy affect reaction balance and apparent stiffness in soft-material phantom calibration."
kicker: Mechanics reference library
lede: "Sufficiently slow loading can make inertial effects negligible, but body forces can remain. A stress residual and a reaction measurement must refer to the same loading model."
alternate_url: /fa/research/library/gravity-body-force-mechanical-digital-twins/
library_added: "2026-12-24"
library_order: 3
library_topic: "computation"
library_title: "When does gravity bias material calibration?"
library_summary: "Compare self-weight and buoyancy in a linear hanging-rod calculation."
title_fa: "چه زمانی گرانش واسنجی ماده را دچار سوگیری می‌کند؟"
summary_fa: "وزن خود نمونه و شناوری را در محاسبهٔ یک میلهٔ آویختهٔ خطی مقایسه کنید."
library_diagram:
  steps:
    - ["specimen","Hanging rod","میلهٔ آویخته"]
    - ["balance","Include weight","لحاظ وزن"]
    - ["compare","Apparent modulus","مدول ظاهری"]
  takeaway: "For the assumed linear rod, omitting weight underestimates modulus by 33.99% in air and 2.39% in the submerged excess-stress model."
  takeaway_fa: "برای میلهٔ خطی فرض‌شده، حذف وزن مدول را در هوا 33.99% و در مدل تنش اضافی غوطه‌ور 2.39% کمتر برآورد می‌کند."
---

## Why a stationary specimen can fail a zero-divergence check

[Asadi and Laksari (2026), Stress-Constrained Physics-Informed UNet for Voxel-Wise Multiparameter Hyperelastic Inversion in Volumetric Medical Imaging](https://doi.org/10.1007/s10439-026-04321-4), published in Annals of Biomedical Engineering, estimate two spatially varying Mooney–Rivlin coefficients from multi-load volumetric deformation and accessible reactions in synthetic benchmarks. Their Methods use reference-configuration stress equilibrium without body forces (Eq. 2) and face-averaged boundary reactions (Eqs. 7–8). This is a specific modeling assumption, not a general statement that every stationary specimen has zero stress divergence. The following diagnostic is general mechanics and a proposed extension for phantom validation, not a result or clinical validation of PI-UNet. This guide belongs to Asadi's author-maintained research library.

Let P denote the first Piola–Kirchhoff stress, rho0 reference mass density, and g the acceleration vector due to gravity. Static equilibrium in the reference domain is

```text
Div_X P + rho0 g = 0.
Integral_boundary P N dA + Integral_volume rho0 g dV = 0.
```

Other applied body forces must be added consistently. Pressure applied by an external liquid is a surface traction, not automatically a replacement for the solid density term. A hydrostatic pressure decomposition can, for a homogeneous incompressible solid fully immersed in a stationary liquid, express the remaining equilibrium using a density contrast. Do not both subtract buoyancy in the body-force term and apply the full hydrostatic pressure again.

## Manufactured benchmark: a hanging soft rod

Use a uniform slender rod of reference length L, area A, small-strain Young's modulus E, and density rho. Let x run downward from the fixed upper end; a known tensile end traction T acts at x = L. Ignore air buoyancy, lateral constraint and geometric nonlinearities. The axial equilibrium and displacement follow:

```text
d sigma / dx = -rho g
sigma(x) = T + rho g (L - x)
epsilon(x) = sigma(x) / E
u(L) = (T L + rho g L^2 / 2) / E
upper reaction magnitude = A (T + rho g L)
```

In this linear benchmark, treating the lower-end traction T as a spatially uniform stress while fitting the total elongation from the stress-free reference would yield

```text
E_apparent = T L / u(L) = E / (1 + rho g L / (2 T)).
```

For an illustrative fully submerged counterpart, take the solid as incompressible in the small-strain limit and use excess axial stress after removing the surrounding hydrostatic pressure. The same one-dimensional expressions hold with rho replaced by rho - rho_fluid and T interpreted as the applied excess tensile traction. Hydrostatic loading on all wetted surfaces is implicit in this approximation.

Take L = 0.1 m, A = 100 mm², E = 10 kPa, T = 1 kPa, rho = 1050 kg/m³, rho_fluid = 1000 kg/m³, and g = 9.81 m/s². These are manufactured inputs, not measurements of a particular tissue or phantom.

| Quantity | In air | Fully submerged, excess-stress model |
|---|---:|---:|
| Upper-minus-lower stress | 1030.05 Pa | 49.05 Pa |
| Difference in axial reaction magnitude | 0.10300 N | 0.00491 N |
| Total extension | 15.150 mm | 10.245 mm |
| Apparent modulus if weight is omitted | 6.601 kPa | 9.761 kPa |
| Relative modulus bias | -33.99% | -2.39% |

The dimensionless ratio rho g L / T is a useful screening scale for this loading arrangement. The numerical illustration gives a mean axial engineering strain of 15.15% in air (10.25% submerged), with a maximum local strain of 20.30% in air at the support. These strains are not necessarily small; the expressions are exact only within the assumed linear rod model and are not quantitative finite-strain predictions. Fitting displacement increments between two states at unchanged gravity cancels the additive self-weight term in this particular linear model. It does not generally remove prestress, changing geometry or contact effects in nonlinear mechanics.

## Practical simulation-to-measurement checks

1. Record specimen mass, reference volume, fluid density, orientation, support and load-cell location. Define which surfaces are wetted and what the force tare includes.
2. Verify the sum of signed reactions and applied external forces against specimen weight; for an immersed specimen, include hydrostatic forces consistently and avoid double counting.
3. Use the gravity-inclusive residual on synthetic displacement fields with known material parameters before fitting experimental fields. In a finite-strain model, use reference density and reference volume with first Piola stress; do not mix current and reference measures.
4. Compare a vertical and horizontal loading protocol or change immersion density under otherwise controlled conditions. Recompute contact, fixture forces and initial configuration; a rotation alone is not necessarily an identical experiment.
5. Check recovery of the same material parameters and predict a separate loading state with a forward solver. Report force and displacement errors independently.

Body-force inclusion is not a cure for poor parameter identifiability, unknown residual stress or imperfect measurement operators. The simple rod is not a model of a patient, a poroelastic specimen or a deformable fluid-coupled system. For a nonlinear simulation, recover or explicitly model the gravity-loaded initial state, rather than silently treating it as stress free.

## Independent literature and related reading

- Griesenauer et al. (2018), [Toward quantitative quasistatic elastography with a gravity-induced deformation source for image-guided breast surgery](https://doi.org/10.1117/1.JMI.5.1.015003), Journal of Medical Imaging 5(1), 015003. Their study uses changes in gravitational orientation as a known mechanical excitation for image-based elasticity estimation, with a linear constitutive model. It does not validate the rod example or PI-UNet.
- Khalifa et al. (2026), [A computational framework for patient-specific breast modelling with anatomically informed Cooper's ligament networks](https://doi.org/10.1016/j.clinbiomech.2026.106880), Clinical Biomechanics 138, 106880. This published study compares different ligament architectures under gravitational loading; its abstract supports the importance of structural anatomy in predicted deformation. It does not establish the accuracy of a gravity correction for other organs.

Related guides: [inertia versus quasi-static equilibrium](/research/library/inertia-quasistatic-mechanical-digital-twins/), [preloaded reference configurations](/research/library/preloaded-reference-hyperelastic-imaging/), [reaction moments](/research/library/reaction-moments-mechanical-digital-twin/), [held-out loading validation](/research/library/held-out-loading-validation-inverse-elasticity/), and the [primary PI-UNet publication](/publications/pi-unet/).
