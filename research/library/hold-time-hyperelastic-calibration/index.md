---
layout: research-topic
permalink: /research/library/hold-time-hyperelastic-calibration/
alternate_url: /fa/research/library/hold-time-hyperelastic-calibration/
lang: en
dir: ltr
title: "Does hold time bias stiffness estimated in a hyperelastic tensile test?"
description: "Use repeated fixed-stretch holds to distinguish measurement noise from time-dependent stress in constitutive calibration."
kicker: Mechanics reference library
lede: "A loading configuration can be highly informative for a constitutive model and still return a biased parameter if the specimen response depends on time."
---

## Check the material response before optimizing loading

In a purely hyperelastic description, stress is determined by the deformation and the constitutive parameters. A specimen held at a fixed deformation, with unchanged boundary conditions and material state, therefore has no intrinsic stress relaxation in this description. If measured force changes during a hold, the time-independent description may be inadequate; instrument drift, grip slip, temperature changes and other experimental artifacts must also be considered.

[Asadi and Laksari (2025)](https://doi.org/10.1016/j.jmbbm.2025.107104) develop a stress–material Jacobian approach to select informative hyperelastic loading modes and levels. Their Methods (Sections 2.1–2.2 and Table 2) give stress relations for idealized incompressible isotropic constitutive models. The following example illustrates a separate experimental adequacy check before applying that framework. It is not a result reported by the original paper.

## Worked example: a single stretch with four observation times

For incompressible Neo-Hookean uniaxial tension with traction-free lateral faces, nominal stress P = μ(λ − λ⁻²), where μ is the shear modulus and λ is axial stretch. Suppose an idealized specimen with μ = 20 kPa is rapidly brought to λ = 1.3 and held. For illustration only, prescribe a single exponentially decaying transient:

P(t) = μ(λ − λ⁻²)[1 + 0.3 exp(−t/τ)].

Here τ is a positive relaxation time, t is elapsed hold time, and the initial transient is 30% of equilibrium stress. This is an illustrative stress history for this hold, not a general finite-strain viscoelastic constitutive law.

If each observation is independently interpreted using the time-independent Neo-Hookean equation, the apparent modulus is μ_app = P(t)/(λ − λ⁻²).

| Elapsed time / τ | Nominal stress (kPa) | Apparent shear modulus (kPa) |
| --- | ---: | ---: |
| 0 | 18.415 | 26.000 |
| 1 | 15.729 | 22.207 |
| 3 | 14.377 | 20.299 |
| 5 | 14.194 | 20.040 |

The same stretch gives a different apparent material parameter depending on when the force is recorded. The equilibrium nominal stress in this example is 14.166 kPa. Additional measurements at the same early hold time can reduce random measurement noise but cannot eliminate the systematic bias caused by this transient.

## A practical screening protocol

1. Specify the reference geometry, preconditioning, loading rate and force/displacement acquisition settings.
2. Select a feasible representative stretch and record the entire force history during a displacement hold. Use local deformation measurements where practical to check that the specimen deformation is actually constant.
3. Compare repeated holds using a prespecified stress-change tolerance based on instrument resolution and the application's required parameter accuracy. Compare distinct loading rates or matched specimens if loading history or damage could confound the result.
4. If changes exceed the tolerance, investigate drift, specimen slip and other artifacts before attributing the signal to material relaxation. If time dependence persists, consider a time-dependent constitutive model or a clearly defined protocol-specific apparent stiffness rather than treating all observations as independent equilibrium hyperelastic stresses.
5. Once the observation model is defensible, optimize loading modes and stretch levels using the appropriate sensitivity matrix, then validate against an independent loading protocol.

The time needed to reach a useful plateau is specimen- and application-dependent. In the toy exponential example, a transient below 1% of equilibrium requires t/τ greater than ln(30), approximately 3.40. This is not a universal hold duration.

## Limits and independent evidence

A plateau over a finite observation interval does not prove equilibrium or rate independence. [Bogoni, Wollner and Holzapfel (2026)](https://doi.org/10.1016/j.jmps.2026.106547) investigated porcine aorta using multistep relaxation at different stretch rates and reported evidence of rate-dependent relaxed responses. Their experiment illustrates why the relaxed response itself should be checked rather than assumed to be history independent. Tissue anisotropy, fluid redistribution, damage, degradation and temperature may matter; the simple exponential illustration does not identify those mechanisms.

## Related reading

- Asadi, A. and Laksari, K. (2025). Optimal experimental design for repeatable hyperelastic material characterization. Journal of the Mechanical Behavior of Biomedical Materials, 170, 107104. [Original article](https://doi.org/10.1016/j.jmbbm.2025.107104).
- Bogoni, F., Wollner, M. P. and Holzapfel, G. A. (2026). Experimental investigation on the rate dependence of the equilibrium relations in aortic tissue. Journal of the Mechanics and Physics of Solids, 211, 106547. [Original article](https://doi.org/10.1016/j.jmps.2026.106547).
- [Reference-area uncertainty in stiffness identification](/research/library/reference-area-stiffness-identifiability/).
- [SB3C 2025 conference presentation record](/research/presentations/sb3c-2025-optimal-experiment/) (related research program; original abstract text not verified).
