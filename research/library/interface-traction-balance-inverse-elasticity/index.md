---
layout: research-topic
permalink: /research/library/interface-traction-balance-inverse-elasticity/
alternate_url: /fa/research/library/interface-traction-balance-inverse-elasticity/
lang: en
dir: ltr
title: "Checking internal interface traction balance in physics-informed inverse elasticity"
description: "Check internal force transmission across material interfaces using one-sided tractions and control-volume balance, rather than relying on a small bulk equilibrium loss."
kicker: Mechanics reference library
lede: "A two-layer verification example shows how separate bulk residuals can miss an unbalanced interface, and why the full stress tensor need not be continuous."
---

## What should be continuous across a material interface?

Consider a perfectly bonded interface in a quasi-static solid with no interfacial force source. In reference coordinates, let N point from the minus material into the plus material. The balance of force requires (P⁺ − P⁻)N = 0, where P is the first Piola–Kirchhoff stress and the same normal is used for both traces. Equivalently, the two tractions computed with the respective outward normals sum to zero. Perfect bonding also requires displacement continuity. Neither condition requires the entire stress tensor or deformation gradient to be continuous.

Separate equilibrium losses inside the two phases, Div P = 0, do not by themselves enforce the traction jump condition. A piecewise constant stress may have zero classical divergence inside each phase but a nonzero distributional divergence at the interface.

## A two-layer verification example

Use a one-dimensional, small-strain bar with two materials in series, constant area, no body force and an interface at x = 0. The following is an analytical illustration, not a hyperelastic experiment or a neural-network result. Take E₋ = 100 kPa and E₊ = 200 kPa with respective axial strains 0.02 and 0.01. Set displacement to zero at the interface and let it vary linearly in each phase; the displacement is continuous.

The axial stress is E times strain. Both phases carry 2 kPa. Now suppose an inverse model keeps the same measured strains but estimates E₊ = 250 kPa. The right stress becomes 2.5 kPa. Both piecewise stresses remain constant, so a test restricted to the phase interiors still reports zero divergence.

| Quantity | Consistent parameters | Incorrect right modulus |
| --- | ---: | ---: |
| Left stress (kPa) | 2 | 2 |
| Right stress (kPa) | 2 | 2.5 |
| Interior divergence in each phase | 0 | 0 |
| Interface traction jump (kPa) | 0 | 0.5 |

For a control interval of total width h that crosses the interface, the integrated axial stress divergence equals the stress at the right endpoint minus that at the left endpoint. In the incorrect case the integrated residual per unit area is 0.5 kPa; its average is 0.5/h kPa/m when h is measured in metres. For h = 2 mm the average is 250 kPa/m; for h = 4 mm it is 125 kPa/m. Both represent the same net imbalance. With an area of 100 mm², that imbalance corresponds to 0.05 N. This example explains why a pointwise or cell-averaged residual peak should not be compared across grids without accounting for the spatial support.

## From an interface check to a volumetric diagnostic

In a three-dimensional finite-strain model, choose a small reference control volume V enclosing part of an interface. With no body force, the flux integral over its closed reference boundary must vanish: ∫∂V PN dA = 0. Evaluate each boundary face with consistent orientation, reference area and stress measure. Internal fluxes should cancel when adjacent cells share a face and use a common numerical flux. Cancellation in the discretization alone does not prove the estimated constitutive field is correct; compare that flux with independently reconstructed one-sided tractions.

When the interface geometry is known, report the magnitude and components of (P⁺ − P⁻)N using one-sided stress estimates. When it is unknown, control volumes at multiple scales can flag suspicious regions without assigning phase labels in advance, but cannot uniquely localize an interface or establish its physical cause.

A practical test sequence:

1. Verify the mechanics operator on a two-phase bar with a known transmitted force; introduce a controlled traction mismatch and confirm detection.
2. Compare interior residuals, interface jump norms and integrated force imbalance separately. Include measured exterior reactions where available.
3. Refine grid and quadrature while varying interface orientation relative to the grid. Report sensitivity to masks, partial-volume mixing and smoothing.
4. For reconstructed materials, check the same diagnostics on independent loading states and compare with a forward solution when feasible. A small interface residual is necessary under the assumed model, not evidence of unique parameter recovery.

## Relationship to physics-informed inverse elasticity research

The published [PI-UNet study by Asadi and Laksari (2026)](https://doi.org/10.1007/s10439-026-04321-4) predicts voxel-wise Mooney–Rivlin parameter fields from multiple strain-derived volumetric inputs and enforces mechanical equilibrium through first Piola–Kirchhoff stress divergence and exterior face-averaged reaction constraints. Its synthetic benchmarks include heterogeneous inclusions. The one-sided interface and control-volume checks described here are proposed complementary diagnostics; this page does not claim the published implementation used explicit interface penalties or that these diagnostics improve its reported accuracy.

In independent work, [Kim, Jo and Jo (2026)](https://doi.org/10.3934/math.20261218) study forward linear elasticity with spring-type interface conditions, augmenting network coordinates to represent discontinuous displacement across subdomains. Their error analysis and numerical tests apply to their stated compressible linear-elastic formulation, not to finite-strain inverse parameter estimation. A spring interface permits displacement jumps; that condition must not be conflated with the perfect bond in the bar illustration above.

Real tissues may slip, debond, have distributed transition layers or sustain interfacial forces. An assumed perfect bond may then be inappropriate. Imaging noise, uncertain segmentation and discrete stress reconstruction also affect the diagnostic. The educational calculation is not clinical validation.

For related implementation checks see [weak versus strong equilibrium losses](/research/library/weak-form-versus-strong-form-inverse-elasticity/), [finite-strain boundary traction verification](/research/library/finite-strain-traction-benchmark/) and [regularization and spatial resolution](/research/library/regularization-resolution-inverse-elasticity/).

## Selected references

- Asadi, A., and Laksari, K. (2026). Stress-Constrained Physics-Informed UNet for Voxel-Wise Multiparameter Hyperelastic Inversion in Volumetric Medical Imaging. Annals of Biomedical Engineering. [DOI](https://doi.org/10.1007/s10439-026-04321-4) · [Publication page](/publications/pi-unet/).
- Kim, B., Jo, D., and Jo, G. (2026). Physics-informed neural network method for elasticity interface problems and its error analysis. AIMS Mathematics, 11(9), 30759–30781. [DOI](https://doi.org/10.3934/math.20261218).

This educational resource is associated with the site author's coauthored PI-UNet research. The worked example is an independent calculation, not a new research result.

[All research guides](/research/library/)
