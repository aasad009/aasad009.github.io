---
layout: research-topic
permalink: /research/library/bulge-pole-curvature-stress-calibration/
alternate_url: /fa/research/library/bulge-pole-curvature-stress-calibration/
lang: en
dir: ltr
title: "Can a spherical-cap assumption bias stress inferred from a bulge test?"
description: "Compare directly measured pole curvature with a spherical-cap approximation in membrane inflation and quantify how geometric assumptions affect stress inferred from pressure."
kicker: Mechanics reference library
lede: "Pressure and pole height do not uniquely specify the curvature of an inflated membrane."
---

## Measure the shape before treating pressure as material stress

In a thin, quasistatically inflated membrane, local normal equilibrium relates the pressure difference p to the principal membrane force resultants N₁ and N₂ (force per current length):

    p = κ₁ N₁ + κ₂ N₂.

The curvatures κ₁ and κ₂ are measured in the current configuration, with signs chosen consistently with the outward pressure. For a smooth axisymmetric pole with equal in-plane stresses, both curvatures equal 1/R and both resultants equal hσ, where h is current thickness. Thus σ = pR/(2h). This membrane approximation neglects bending and transverse normal stress relative to in-plane stress. Away from the pole or in an anisotropic membrane, equal curvature alone does not imply equal principal stresses; a single pressure value cannot generally resolve both.

The [published study by Asadi and Laksari (2025)](https://doi.org/10.1016/j.jmbbm.2025.107104) analyzes loading configurations using sensitivities of calculated stresses to hyperelastic material parameters (Methods, Section 2.2 and Table 2). The site's author coauthored that study. Its sensitivity principle motivates the observation-model check below; the paper did not report the illustrative bulge test.

## Two profiles with the same height

For an initially flat circular opening of radius a, a spherical cap of pole height w has radius Rcap = (a² + w²)/(2w). But the measured height and opening radius alone do not establish the cap shape.

For comparison, consider an axisymmetric parabolic profile z(r) = w(1 − r²/a²). At the pole its slope is zero and its curvature magnitude is 2w/a², so its local radius is Rlocal = a²/(2w). Both profiles meet the same opening at z(a) = 0 and have z(0) = w. They are hypothetical geometric profiles, not claimed equilibrium shapes of the same material.

Use a = 10 mm, w = 4 mm, independently measured current pole thickness h = 0.5 mm, and pressure difference p = 2 kPa.

| Quantity | Spherical-cap inference | Local parabolic pole |
| --- | ---: | ---: |
| Pole radius (mm) | 14.5 | 12.5 |
| Inferred pole stress (kPa) | 29.0 | 25.0 |

If the measured profile were parabolic near the pole and the membrane assumptions held, using the cap approximation would overestimate pole stress by 16.0%. The ratio is Rcap/Rlocal = 1 + (w/a)². This is specific to the two chosen profiles; real membranes can depart from a cap in either direction. It is not a correction factor for experimental bulge data.

## Consequences for calibration

A local stretch measurement paired with an incorrectly inferred stress can bias a stiffness fit. For a one-parameter constitutive law linear in stiffness, at a fixed known nonzero stretch, a multiplicative stress error gives the same multiplicative error in the fitted stiffness. In a multiparameter law the effect depends on the full sensitivity matrix and how the geometric error varies across states. More pressure levels do not automatically remove an incorrect geometric model.

For small errors at an equibiaxial pole, the first-order relative stress perturbation is

    δσ/σ ≈ δp/p + δR/R − δh/h.

Correlated errors must be propagated jointly; curvature inferred from a noisy profile involves differentiation and can be sensitive to the fit window. Thickness computed from an assumed deformation law is not an independent thickness measurement.

## Practical checks for a bulge experiment

1. Record the unloaded geometry, clamping aperture and pressure zero. A clamped membrane may already have a non-flat reference configuration.
2. Acquire synchronized pressure, surface shape and local deformation, with calibrated length scales. Resolve the near-pole profile from multiple directions where axisymmetry is uncertain.
3. Estimate curvature by a local smooth fit over several defensible window sizes, and report its uncertainty. Compare the measured pole radius with the spherical-cap prediction rather than silently imposing the latter.
4. Measure or justify current thickness, documenting any incompressibility assumption. If the membrane is heterogeneous, include its spatial geometry in the observation model.
5. If curvature, symmetry, bending or boundary conditions invalidate the simplified equilibrium relation, use a geometry-aware forward model and independent deformation observations. Validate against held-out states, not solely a fitted pressure–height curve.

## Independent research and limitations

Kulshrestha, Goswami and Volokh (2026) report an inverse finite-element formulation for bulge testing that solves for membrane geometry rather than imposing a prescribed analytical profile. Their paper uses experimental pressure and pole-displacement observations and accommodates non-flat reference configurations. Vandemaele and colleagues (2025) use synthetic bulge-test datasets to examine how spatial thickness and material variation affect virtual-fields calibration. These independent studies motivate attention to geometric assumptions; neither validates the illustrative two-profile calculation.

This guide assumes a thin membrane, negligible bending, smooth axisymmetry at the pole, equal in-plane pole stress and known current thickness. It is not an inflation stability analysis, a rupture limit or an experimentally validated stress correction.

## References and related guides

- Asadi, A., and Laksari, K. (2025). Optimal experimental design for repeatable hyperelastic material characterization. Journal of the Mechanical Behavior of Biomedical Materials, 170, 107104. [Original article](https://doi.org/10.1016/j.jmbbm.2025.107104).
- Kulshrestha, R., Goswami, M., and Volokh, K. (2026). A fully coupled inverse finite-element framework for material parameter calibration of hyperelastic membranes subjected to bulge test. International Journal of Engineering Science, 229, 104661. [Original article](https://doi.org/10.1016/j.ijengsci.2026.104661).
- Vandemaele, P., Maes, L., Fehervary, H., Avril, S., and Famaey, N. (2025). How robust is the virtual fields method with respect to experimental inhomogeneities for bulge inflation testing of hyperelastic materials? Journal of the Mechanical Behavior of Biomedical Materials, 167, 106965. [Original article](https://doi.org/10.1016/j.jmbbm.2025.106965).
- [Pressure–volume identifiability for spherical inflation](/research/library/spherical-inflation-pressure-volume-identifiability/).
- [Independent transverse measurement and volume checks](/research/library/uniaxial-volume-ratio-incompressibility-check/).
- [Experimental-design publication page](/publications/optimal-experimental-design/).
- [Research library](/research/library/).
