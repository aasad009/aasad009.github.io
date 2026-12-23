---
layout: research-topic
permalink: /research/library/solid-cylinder-torsion-stress-calibration/
alternate_url: /fa/research/library/solid-cylinder-torsion-stress-calibration/
lang: en
dir: ltr
title: "When does solid-cylinder torsion measure the local hyperelastic shear law?"
description: "Distinguish integrated torque from surface shear stress in finite torsion, with an analytic example and calibration workflow."
kicker: Mechanics reference library
lede: "A torque sensor measures a cross-sectional integral, not a pointwise constitutive stress. A small-strain stress conversion need not remain valid at large shear."
---

## What a torque sensor actually measures

For a circular solid cylinder subjected to ideal uniform twist, the shear deformation grows with distance from the axis. Material near the outer surface therefore carries more of the moment than material near the center. The measured torque is an integral of the shear stress, rather than a local stress observation.

In their [2026 soft-material axial–torsion testing study](https://doi.org/10.1016/j.jmbbm.2026.107540), Woolley and colleagues used torque and rotation measurements and a linear torsion conversion for small-deformation shear modulus characterization. Their published abstract also describes combined axial–torsion measurements. This is motivation to distinguish the intended small-strain conversion from a finite-strain constitutive observation, not evidence that their reported calibration was biased.

## A finite-strain example with an exact torque integral

Consider a homogeneous incompressible isotropic cylinder with radius R, held at its reference axial length L and twisted through angle θ in radians. Assume axisymmetric simple torsion, no slip, negligible end effects, and no loss of stability. Let κ = θ/L and let r denote the radial coordinate (unchanged under this idealized deformation). The local shear amount is γ(r) = κr, and the outer shear amount is γ_R = κR.

As an educational example, take a generalized Neo-Hookean energy density

    W = μ (I₁ − 3)/2 + β (I₁ − 3)²/4,

where μ and β have stress units and are positive in this example. In simple torsion, I₁ − 3 = γ² and the circumferential–axial Cauchy shear stress is

    τ(r) = μγ(r) + βγ(r)³.

The hydrostatic constraint pressure does not contribute to this shear component. Integrating the moment of the shear traction over the end face gives

    T = 2π ∫₀ᴿ τ(r) r² dr
      = πR³ [μ γ_R/2 + β γ_R³/3].

This is a structural observation operator. Its coefficients are not the same as the coefficients of the outer-surface material stress.

In linear elastic torsion, the commonly used conversion τ_lin = TR/J_p, with polar second moment J_p = πR⁴/2, recovers the true outer stress when τ is proportional to r. For the nonlinear example, using the same formula produces

    τ_lin = 2T/(πR³)
          = μ γ_R + (2/3) β γ_R³.

The cubic contribution is reduced by one third compared with the local shear law, even when torque, radius and angle are measured without error.

## Numerical check

Take R = 5 mm, L = 10 mm, θ = 2 rad, μ = 100 kPa and β = 60 kPa. These are synthetic inputs, not measurements.

| Quantity | Value |
| --- | ---: |
| Outer shear amount | 1 |
| Torque | 0.027489 N m |
| True outer shear stress | 160 kPa |
| Stress obtained using linear conversion | 140 kPa |

The converted stress is 12.5% below the true outer stress for this example. Fitting the converted curve with the assumed local polynomial at multiple twist levels would recover μ and two-thirds of β under exact data, rather than the intended β. The 12.5% figure is not a general correction factor; a different strain energy, axial stretch or boundary condition changes the result.

## How to design the experiment

The published work by Asadi and Laksari (2025), [Optimal experimental design for repeatable hyperelastic material characterization](https://doi.org/10.1016/j.jmbbm.2025.107104), Journal of the Mechanical Behavior of Biomedical Materials 170, 107104, evaluates loading choices using sensitivities of predicted stresses to material parameters (Methods, Sections 2.1–2.2 and Table 2). This site's author is a coauthor of that publication. The present torque example is an educational application of that general design principle, not a torsion experiment or result reported in the paper.

For torque data, differentiate the torque observation itself. In the example, the sensitivity row for (μ, β) is

    ∂T/∂(μ, β) = πR³ [γ_R/2, γ_R³/3].

At one nonzero twist, there is only one equation for the two coefficients. At two distinct nonzero absolute shear amounts, the two rows are independent in this ideal model. Changing the sign of the same twist alone reverses the row but does not provide a new sensitivity direction. In real experiments, use measured torque noise and geometry uncertainty, rather than treating nominal converted stress as an independent observation.

A practical sequence is:

1. Record specimen radius, free gauge length, axial constraint or preload, angle and calibrated torque. Measure actual gauge rotation rather than assuming fixture angle equals specimen rotation.
2. Check for slip, instability, nonuniform deformation and end effects. Keep the chosen deformation range within the validated forward model.
3. Fit torque using a cross-sectional integral or a converged finite-element observation operator. Add axial reaction or independent loading modes only if modeled and measured consistently.
4. Validate predictions at withheld twist levels or on another suitable geometry. Report which stress measure and conversion were used.

Independent finite-torsion experiments by [Falope, Lanzoni and Tarantino (2025)](https://doi.org/10.1016/j.ijengsci.2025.104254) investigate both free and restrained torsion and the resulting axial effects. Their study provides context for making the axial boundary condition explicit; the example above does not reproduce their data.

## Limits and related reading

The derivation assumes a fixed-length, perfectly circular, incompressible specimen on the homogeneous torsion branch. It is not an instability calculation, a complete viscoelastic characterization, an analysis of finite free torsion, or an experimental validation. Thin-walled tubes, compressible solids, anisotropic tissues, finite axial preload and changing geometry require their own forward models. No private manuscript or unpublished results are used.

Related: [simple-shear normal-force identifiability](/research/library/simple-shear-normal-force-identifiability/), [geometric scaling in mechanical digital twins](/research/library/geometric-scaling-mechanical-digital-twins/), and the [original optimal experimental design publication](/publications/optimal-experimental-design/).
