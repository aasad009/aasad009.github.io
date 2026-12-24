---
layout: research-topic
permalink: /research/library/physics-informed-loss-identifiability/
alternate_url: /fa/research/library/physics-informed-loss-identifiability/
lang: en
dir: ltr
title: "Why a low physics-informed loss does not guarantee identifiable material parameters"
description: "Stress-scale ambiguity, boundary reactions and experimental information in physics-informed inverse elasticity."
kicker: Mechanics reference library
lede: "Stress-scale ambiguity, boundary reactions and experimental information in physics-informed inverse elasticity."
---

## An analytical ambiguity in displacement-controlled inversion

Consider a quasi-static elastic body with negligible body forces, fully prescribed displacement on part of its boundary and zero traction elsewhere. Suppose its energy density can be written W(F; a) = a W₀(F), where a is a positive material scale. Then P(F; a) = a P₀(F). For a fixed observed deformation satisfying Div P₀ = 0, multiplying a by any positive constant preserves equilibrium and the zero-traction conditions. A residual-only loss cannot distinguish those scales.

A simple example is a homogeneous incompressible neo-Hookean bar with free lateral surfaces and prescribed axial stretch λ. Its nominal axial stress is μ(λ − λ⁻²). At λ = 1.2, this is approximately 0.50556 μ. Both μ = 10 kPa and μ = 20 kPa yield the same homogeneous deformation under displacement control, but nominal stresses of approximately 5.06 and 10.11 kPa, respectively. A measured reaction force, together with the reference area, distinguishes these idealized cases.

This argument assumes homogeneous scaling, no nonzero prescribed traction or body force that breaks the symmetry, and consistent boundary conditions. Spatial parameter variations, multiple load cases and additional physics may change the identifiability analysis.

## Implications for scientific machine learning

A neural-network loss can combine measurement mismatch, equilibrium residual, boundary-reaction mismatch and regularization. Its components carry different units; normalize by physically meaningful scales, state weighting, and check sensitivity to those choices. A small loss may coexist with model-form error, weak parameter sensitivity, missing boundary information or excessively strong regularization.

Use sensitivity singular values, multistart fits, profile likelihood or other uncertainty diagnostics to detect ambiguity. Where possible, test predictive consistency on additional independent loading. More network capacity does not create missing physical information.

## Selected reading

- [Physics-informed neural networks for forward and inverse problems (Raissi et al., 2019)](https://doi.org/10.1016/j.jcp.2018.10.045).
- [Optimal experimental design for repeatable hyperelastic material characterization (Asadi & Laksari, 2025)](https://doi.org/10.1016/j.jmbbm.2025.107104): stress sensitivity and load selection. [Paper summary](/publications/optimal-experimental-design/).
- [Stress-constrained PI-UNet (Asadi & Laksari, 2026)](https://doi.org/10.1007/s10439-026-04321-4): equilibrium and boundary-reaction constraints in nonlinear 3D inversion. [Paper summary](/publications/pi-unet/).
- [Noise-aware constitutive compatibility atlas (Asadi & Laksari, 2026 preprint)](https://doi.org/10.64898/2026.10.12.758616): family-level ambiguity, not peer reviewed.

Related: [Mooney–Rivlin identifiability](/research/library/mooney-rivlin-identifiability/) and [optimal design](/research/library/optimal-experimental-design/).

[All research guides](/research/library/)
