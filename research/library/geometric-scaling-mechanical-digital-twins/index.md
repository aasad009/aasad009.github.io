---
layout: research-topic
permalink: /research/library/geometric-scaling-mechanical-digital-twins/
alternate_url: /fa/research/library/geometric-scaling-mechanical-digital-twins/
lang: en
dir: ltr
title: "How force and displacement scale in geometrically similar mechanical digital twins"
description: "A finite-strain similitude test for force, displacement, stiffness and strain energy when transferring a hyperelastic model between geometrically similar specimens."
kicker: Mechanics reference library
lede: "A material law is not a force–displacement curve. A size change can alter the force and structural stiffness of a digital twin without changing its constitutive parameters."
---

## A geometric transfer check

Suppose a calibrated soft-material model is transferred from a small phantom to a geometrically similar larger phantom. Should the original material coefficients change? For a local, rate-independent hyperelastic continuum under comparable boundary loading, they need not. The reaction force, however, generally changes with the specimen size.

The [published PI-UNet article by Amirreza Asadi and Kaveh Laksari (2026)](https://doi.org/10.1007/s10439-026-04321-4) uses full-volume strain-derived observations from several prescribed loadings, together with equilibrium and boundary reaction constraints, to recover spatial Mooney–Rivlin parameters in synthetic 3D benchmarks. A geometrically scaled forward problem is a proposed verification test for transferring such material fields to mechanical digital twins. The article did not establish scale transfer in experiments or clinical populations.

## Finite-strain scaling

Let X be a reference position, x(X) its deformed position, and s > 0 a uniform length scale. Construct the larger reference domain by X' = sX and the corresponding deformation x'(X') = s x(X'/s). Differentiation gives the same deformation gradient F' = F at corresponding material points. If the constitutive coefficients at X' equal those at X'/s, the strain-energy density and first Piola–Kirchhoff stress are unchanged. For an incompressible formulation the pressure field must satisfy the corresponding scaled boundary-value problem.

Assume quasistatic equilibrium, negligible body forces, geometrically similar supports and prescribed displacements scaled by s (or equivalent unchanged reference tractions). Then equilibrium is preserved because reference stress divergence scales by 1/s. A reference surface element scales by s², so the resultant reaction force scales by s². Volume scales by s³.

| Quantity at corresponding deformation states | Larger/smaller ratio |
| --- | --- |
| Displacement or length | s |
| Deformation gradient, stress and energy density | 1 |
| Resultant force | s² |
| Moment about corresponding points | s³ |
| Tangent force–displacement stiffness | s |
| Stored strain energy | s³ |

The stiffness statement follows by differentiating R' = s²R with respect to the scaled displacement d' = sd along the corresponding loading path. These relations concern a particular scaled solution; they do not guarantee uniqueness or stability.

## Worked example: stretching two similar blocks

Take an incompressible neo-Hookean solid with shear modulus 10 kPa (0.010 N/mm²), freely contracting lateral faces and homogeneous uniaxial stretch λ = 1.2. Nominal axial stress is P = μ(λ − λ⁻²). The smaller specimen has reference length 20 mm and area 100 mm²; the larger has length 40 mm and area 400 mm².

| Quantity | Small | Large |
| --- | ---: | ---: |
| Prescribed extension | 4 mm | 8 mm |
| Nominal stress | 5.056 kPa | 5.056 kPa |
| Reaction force | 0.506 N | 2.022 N |
| Local tangent stiffness | 0.1079 N/mm | 0.2157 N/mm |
| Stored energy relative to λ = 1 | 1.067 N·mm | 8.533 N·mm |

The tangent is (A₀/L₀) μ(1 + 2λ⁻³). The strain energy is A₀L₀ μ(λ² + 2/λ − 3)/2. All values follow from these homogeneous analytical expressions, not from physical tests or a finite-element run.

A useful diagnostic is to compare force divided by a corresponding reference area against stretch, and to compare displacement fields after dividing by a characteristic length. Under the assumptions above, curves and normalized fields coincide; forcing the same dimensional force at both sizes would be a different loading problem.

## A verification protocol for a material-map digital twin

1. Run the original model and a uniformly scaled mesh with the same element topology and constitutive coefficients assigned at corresponding normalized coordinates. Scale displacement boundary conditions and any contact geometry.
2. Compare deformation gradients at corresponding integration points, resultant forces divided by s², reaction moments divided by s³, and total elastic energy divided by s³. Use consistent units and reference versus current areas.
3. If the test fails, inspect material-map interpolation, stress measure, displacement amplitude, geometry scaling, contact enforcement and mesh tolerances before recalibrating material parameters. Repeat mesh convergence as needed.
4. Only after the numerical check, test actual specimens of different sizes with independently measured geometry, synchronized forces and full-field kinematics. Keep these validation measurements out of the calibration objective.

## When the scaling law fails

Gravity at fixed acceleration produces a body force per unit volume that does not scale as 1/s; the dimensionless ratio of gravitational stress to material modulus changes with length. Inertia at fixed time history, surface tension, intrinsic material length scales, non-scaled inclusions or fiber structure, fixed contact tool dimensions, dimensional contact penalty parameters and drainage times can likewise break the similarity. Real anatomical geometries are generally not uniform scaled copies. The calculation is not a patient-specific transfer guarantee and does not address nonlocal, viscoelastic or poroelastic parameter identification.

## Related research and further reading

In an independent 2026 [force–vision parameter identification study](https://doi.org/10.3390/biomimetics11100691), Zhang and colleagues combined contact force and surface marker displacement measurements in multiple soft-tissue phantoms and examined prediction under held-out conditions. Their study concerns model-equivalent parameters and does not validate the exact similitude equations above. The 2026 [preprint by Kojanazarova, El Hadramy and Cattin](https://arxiv.org/abs/2608.20967) investigates geometry and stiffness transfer for learned soft-tissue simulators using gravity-loaded silicone beams. It is relevant precisely because gravity-loaded tests are not the body-force-free scaling case.

For related diagnostics, see [voxel material maps on finite-element meshes](/research/library/voxel-material-map-to-finite-element-mesh/), [reaction moments](/research/library/reaction-moments-mechanical-digital-twin/) and [held-out loading validation](/research/library/held-out-loading-validation-inverse-elasticity/). For the original voxel-wise inversion method, read [Asadi & Laksari, Annals of Biomedical Engineering (2026), DOI: 10.1007/s10439-026-04321-4](https://doi.org/10.1007/s10439-026-04321-4).

This author-associated educational guide on Amirreza Asadi's research website is not an independent peer-reviewed publication or clinical recommendation.
