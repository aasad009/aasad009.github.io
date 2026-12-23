---
layout: research-topic
permalink: /research/library/inertia-quasistatic-mechanical-digital-twins/
alternate_url: /fa/research/library/inertia-quasistatic-mechanical-digital-twins/
lang: en
dir: ltr
title: "When is a quasi-static mechanical digital twin biased by inertia?"
description: "An exact harmonic rod benchmark and a force-balance audit distinguish inertial error from material stiffness in displacement-driven soft-material calibration."
kicker: Mechanics reference library
lede: "A slow-looking displacement history is not evidence of quasi-static equilibrium. Check acceleration and reaction differences before attributing a force mismatch to material parameters."
---

## Why loading speed can matter even for a perfectly elastic material

In a mechanical digital twin, an inverse solver can compensate for a missing inertial force by adjusting material parameters. This is a model-form error, not necessarily measurement noise or viscoelasticity. Even a perfectly elastic specimen can exhibit frequency-dependent structural stiffness.

The published article by Amirreza Asadi and Kaveh Laksari (2026), [Stress-Constrained Physics-Informed UNet for Voxel-Wise Multiparameter Hyperelastic Inversion in Volumetric Medical Imaging](https://doi.org/10.1007/s10439-026-04321-4), reconstructs two Mooney–Rivlin coefficient fields using volumetric strain inputs, static stress balance and accessible boundary reactions in synthetic three-dimensional benchmarks. The article does not validate a dynamic inversion or a clinical digital twin. The following audit is a proposed downstream check for applying a static calibration to time-resolved experimental measurements. This educational guide is part of Asadi's author-maintained research library, not an independent evaluation of the paper.

## Momentum balance and a measurable check

In material coordinates, let P be the first Piola–Kirchhoff stress, ρ₀ the reference density, b the body force per unit mass and a the material acceleration. Balance of linear momentum requires

    Div P + ρ₀ b = ρ₀ a.

Integrating over the reference domain gives the resultant boundary force plus body force as the time derivative of total momentum. In the static, negligible-body-force limit, the right-hand side vanishes. When both end reactions are measured, their signed sum offers a direct check against the estimated volume integral of ρ₀ a. A zero net resultant does not guarantee small local inertia: acceleration contributions can cancel. In practice, use a suitable local or weak-form residual as well.

For small longitudinal motion in a uniform rod, an illustrative dimensionless indicator is z = ωL/c, where c = √(E/ρ), L is the rod length and ω is angular frequency. This is the ratio of the loading angular frequency to a characteristic wave-transit frequency. In an arbitrary three-dimensional heterogeneous specimen, the relevant time scales can instead depend on geometry, constraints, density, tangent moduli and structural modes. There is no universal frequency cutoff.

## Exact benchmark: a displacement-driven elastic rod

Consider an ideal one-dimensional rod of constant cross-section A, length L, density ρ and Young's modulus E. It is fixed at x = 0, and the other end has displacement U cos(ωt). Assume small strain, no damping, no body force and a purely harmonic response away from resonances (no free vibration). The one-dimensional equation is E uₓₓ = ρ uₜₜ. With k = ω/c and z = kL, its solution is

    u(x,t) = U sin(kx) / sin(z) cos(ωt).

The positive tensile force amplitudes at the driven end and fixed end are respectively

    F_tip  = EA k U cot(z)
    F_base = EA k U / sin(z).

These are signed cross-section stress amplitudes (the actual outward boundary force at the fixed end has opposite sign). Here take 0 < z < π/2 so both amplitudes are positive. The static reaction amplitude would be F_static = EA U/L. Thus

    F_tip / F_static  = z cot(z)
    F_base / F_static = z / sin(z).

The static limit is recovered as z tends to zero. For small z, the tip ratio is 1 − z²/3 + O(z⁴), and the base ratio is 1 + z²/6 + O(z⁴).

Use the following illustrative, not measured, inputs: E = 10 kPa, ρ = 1000 kg/m³, L = 50 mm, A = 100 mm², U = 0.5 mm. Choose z = 0.5, corresponding to f = 5.0329 Hz. The static force amplitude is 10 mN.

| Quantity | Value |
| --- | ---: |
| Driven-end force amplitude | 9.15244 mN |
| Fixed-end tensile force amplitude | 10.42915 mN |
| Fixed-end minus driven-end amplitude | 1.27671 mN |
| Apparent modulus inferred from static tip force | 9.15244 kPa |
| Apparent modulus inferred from static base force | 10.42915 kPa |

At maximum positive displacement the acceleration is negative. The signed net force F_tip − F_base equals the integrated acceleration force, −1.27671 mN. This check does not require material softening. Fitting a static model to the driven-end reaction alone underestimates E by 8.48%; fitting the fixed-end reaction overestimates E by 4.29%. Both estimates are wrong even though the constitutive law is exactly linear elastic. The example uses an ideal longitudinal rod, not a validated model of a nearly incompressible organ or an actual ultrasound experiment.

## Practical calibration and validation protocol

1. Synchronize force and image frames; record displacement in physical units and determine the motion time scale. Identify sensor-side moving mass and account for fixture inertia separately.
2. Repeat the same displacement amplitude at multiple sufficiently separated speeds, including a slower acquisition. Compare force and deformation at matched states; test for hysteresis and relaxation rather than assuming all speed dependence is inertial.
3. Estimate material acceleration using a time-resolved trajectory and a differentiation method with quantified noise and bandwidth. Compare the acceleration force to the experimental force uncertainty and the accuracy required for the intended prediction. Avoid taking noisy second differences without checking temporal resolution.
4. If possible measure both end reactions, use signed traction conventions, and account for gravity, pressure and all other boundary forces. Compare both global and spatial/weak-form momentum residuals.
5. If a static approximation is adequate within an application-specific tolerance, calibrate with the slow measurements and test on a held-out slow loading case. If it is inadequate, use an appropriate dynamic forward model with density, initial conditions and constitutive rate effects where justified. Do not force a static inverse solver to absorb these terms into its material map.

For an engineering twin, repeat the check after changes to geometry, supporting fixtures or the operating frequency. In a patient-specific model, physiological motion, unknown boundary conditions, registration and viscoelasticity can confound the separation. The simple rod ratios cannot establish clinical performance or prescribe acquisition speeds.

## Independent literature and further reading

- Heesterbeek and colleagues (2026), [Quasi-static in vivo elastography from internal displacement information only](https://doi.org/10.1007/s00466-026-02774-x), explicitly distinguish the momentum formulation from its inertia-neglecting static limit and report a proof-of-principle relative-stiffness reconstruction. That study is not a validation of PI-UNet or the rod example above.
- Boukraa and colleagues (2026), [Proof of concept for full-waveform inversion in ultrasound time-harmonic shear-wave elastography](https://doi.org/10.1088/1361-6560/ae6af4), investigate a wave-model-based inversion for driven ultrasound shear-wave measurements. This is a distinct dynamic regime; the publisher abstract motivates the distinction but does not establish a general frequency threshold.
- [PI-UNet publication and study scope](/publications/pi-unet/)
- [Force and image synchronization](/research/library/force-image-synchronization-hyperelastic-inversion/)
- [Single-frequency viscoelastic identifiability](/research/library/single-frequency-viscoelastic-identifiability/)
- [Held-out loading validation](/research/library/held-out-loading-validation-inverse-elasticity/)
