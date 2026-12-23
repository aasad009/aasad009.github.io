---
layout: research-topic
permalink: /research/library/linear-vs-nonlinear-ai-elastography/
alternate_url: /fa/research/library/linear-vs-nonlinear-ai-elastography/
lang: en
dir: ltr
title: "Linear versus nonlinear physics-informed elastography"
description: "How constitutive assumptions, deformation amplitude and observation type affect neural-network reconstruction of soft-tissue mechanical properties."
kicker: Mechanics reference library
lede: "How constitutive assumptions, deformation amplitude and observation type affect neural-network reconstruction of soft-tissue mechanical properties."
---

## Choosing a constitutive and observation model

In small-strain isotropic linear elasticity, stress is determined by the Lamé parameters and infinitesimal strain ε = sym(Grad u). An inverse method may estimate Young's modulus and Poisson's ratio (or equivalent parameters). Finite-strain hyperelasticity instead uses an energy W(F), with first Piola–Kirchhoff stress derived consistently from the energy and constraints. For incompressible Mooney–Rivlin materials, W = C10(I1 − 3) + C01(I2 − 3), supplemented by an incompressibility constraint.

These models are not interchangeable. The infinitesimal shear modulus of the standard incompressible Mooney–Rivlin law is 2(C10 + C01). Consequently, a measurement dominated by infinitesimal shear response may constrain the sum rather than the two coefficients independently. Complementary finite deformations can add information about their different sensitivity patterns.

## Different experiments require different physics

Quasi-static displacement inversion uses an equilibrium equation. Dynamic shear-wave elastography needs an inertial term and may require viscoelasticity, attenuation, frequency dependence and wave-excitation modeling. The choice of imaging modality alone does not establish the governing mechanics. A method validated on quasi-static synthetic displacement fields should not automatically be described as validated for clinical magnetic resonance elastography (MRE).

The 2025 inverse elasticity PINN study reconstructs heterogeneous linear elasticity from noisy displacements. Asadi and Laksari (2026) address voxel-wise nonlinear Mooney–Rivlin inversion from controlled synthetic volumetric fields with boundary-reaction information. A separate MRE PINN study investigates tissue elasticity reconstruction using a different measurement regime. Each should be evaluated against its own observation assumptions.

## Practical validation checklist

- Match strain range and time dependence to the proposed constitutive law.
- Document loads, boundary measurements and displacement noise.
- Separate errors in individual material coefficients from errors in derived stiffness.
- Test held-out load predictions and resolution-dependent biases.
- Establish experimental or clinical validity independently of synthetic verification.

## Selected reading

- [Robust physics-informed inverse elasticity (2025)](https://doi.org/10.1002/advs.202508445).
- [Physics-informed neural networks for tissue elasticity reconstruction in MRE](https://pubmed.ncbi.nlm.nih.gov/38827227/).
- [Stress-constrained nonlinear volumetric PI-UNet (Asadi & Laksari, 2026)](https://doi.org/10.1007/s10439-026-04321-4). [Paper summary](/publications/pi-unet/).
- [Optimal experimental design for hyperelastic material characterization (Asadi & Laksari, 2025)](https://doi.org/10.1016/j.jmbbm.2025.107104).

Related: [noise-aware inversion](/research/library/noise-aware-inversion/) and [biomechanical imaging benchmarks](/research/library/biomechanical-imaging-benchmarks/).

For a worked example of incomplete through-plane measurements, see [2D ultrasound plane motion and volumetric inversion](/research/library/ultrasound-plane-motion-elastography/).

[All research guides](/research/library/)
