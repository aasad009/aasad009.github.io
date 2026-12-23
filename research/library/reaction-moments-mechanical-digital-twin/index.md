---
layout: research-topic
permalink: /research/library/reaction-moments-mechanical-digital-twin/
alternate_url: /fa/research/library/reaction-moments-mechanical-digital-twin/
lang: en
dir: ltr
title: "Using reaction moments to validate heterogeneous mechanical digital twins"
description: "A two-region mechanical example and finite-deformation force–moment comparison workflow for detecting spatial stiffness errors that a resultant force alone can miss."
kicker: Mechanics reference library
lede: "Two material maps can predict the same total reaction while placing that load in different parts of a specimen. A measured moment can sometimes expose the difference."
---

## A total force is not a spatial validation

A reconstructed material field may reproduce an integrated load without reproducing its spatial distribution. This matters when the intended use of a mechanical digital twin depends on local load sharing, such as a heterogeneous phantom under compression. Matching a global reaction is useful but does not uniquely establish local stiffness.

The [published PI-UNet study by Asadi and Laksari (2026)](https://doi.org/10.1007/s10439-026-04321-4) estimates voxel-wise Mooney–Rivlin coefficients using multiple strain volumes, stress equilibrium and face-averaged boundary-reaction constraints. Its Methods describe mean normal stresses rather than spatially resolved boundary tractions; its controlled benchmarks use synthetic observations. A moment measurement is a potential additional observation for future experimental validation, not a loss term or validated experimental capability reported in that paper.

## A two-region counterexample

Consider two independent axial springs attached to a rigid plate at current horizontal positions x = −10 and +10 mm relative to a fixed origin. The plate is constrained against rotation and receives the same incremental vertical displacement of 0.1 mm at both attachments. Assume positive linear tangent stiffnesses, vertical downward spring loads on the plate, and quasistatic response. The total downward force magnitude R and the signed out-of-plane moment M are

    R = f_left + f_right
    M = a (f_left − f_right)
    f_i = k_i Δu

where a = 10 mm and the positive moment is about the z axis for horizontal x and upward y. The guide or fixture must supply the opposing moment to prevent rotation.

| Model | Left stiffness (N/mm) | Right stiffness (N/mm) | Total force (N) | Moment (N mm) |
| --- | ---: | ---: | ---: | ---: |
| Heterogeneous | 8 | 2 | 1.0 | 6.0 |
| Uniform | 5 | 5 | 1.0 | 0.0 |

Both predict the same force–displacement slope of 10 N/mm and identical imposed plate motion. The moment distinguishes them. For this idealized two-spring model, both force and moment determine the two spring reactions: f_left = (R + M/a)/2 and f_right = (R − M/a)/2. A measurement of R alone constrains their sum, not their difference.

The numbers are an analytical illustration, not experimental data or a finite-element result. A continuous specimen has many more degrees of freedom; even all six components of a force–moment measurement cannot generally recover an arbitrary traction field or material map. Spring stiffness is not a material modulus.

## Comparing finite-element predictions with sensor measurements

For a loaded reference surface Γ₀, let P be the first Piola–Kirchhoff stress, N the outward reference normal, x(X) the current position of the reference material point X, and o the current sensor moment origin. The force and moment exerted on the specimen by surface traction are

    R = ∫Γ₀ P N dA₀
    M_o = ∫Γ₀ (x(X) − o) × (P N) dA₀

These expressions assume conventional continuum surface forces without independent surface couples. Equivalent current-surface integrals use Cauchy traction σn and current area. The lever arm is a current spatial vector even when traction is integrated over the reference area. A reaction on the fixture has the opposite sign to the corresponding force on the specimen. Numerical integration should use appropriate surface quadrature and the actual loaded region.

Changing moment origin from o to o′ gives M_o′ = M_o − (o′ − o) × R. Rotate both force and moment into the measured sensor axes after shifting to the correct origin. For example, a 1 mm lateral origin error under a 1 N vertical load can generate a 1 N mm moment error. That is substantial relative to the example's 6 N mm signal.

## A practical independent validation protocol

1. Calibrate sensor force and moment channels, including cross-talk, fixture tare, tool weight and position-dependent offsets. Establish the sensor origin and its orientation in the imaging coordinate system.
2. Record the actual specimen boundary motion and plate rotation alongside reactions. Verify that the intended rotational constraint is present rather than inferred from a command.
3. Fit material parameters using the designated calibration observations. Freeze the map, constitutive law and boundary model before an independent prediction.
4. Under an asymmetric loading that is sensitive to the intended material contrast, compute integrated force and moment from the forward model and compare them with synchronized observations. Report residual components and sensor uncertainty separately; do not compare N and N mm as if they have the same units.
5. If moments are used in a new inverse objective, scale residuals using justified uncertainty (including force–moment correlation when measured), assess parameter sensitivity, and retain a separate validation case. A discrepancy may reflect an origin error, friction, contact, alignment, geometry or fixture compliance rather than material heterogeneity.

A six-axis load cell only measures the net wrench transmitted through its load path. It cannot measure a moment reacted by a separate guide that bypasses the sensor. Likewise, a centrally loaded symmetric specimen can have zero moment for many distinct stiffness fields. Use a suitable load path and a loading configuration that makes the desired asymmetry observable; spatial displacement or independent localized measurements are still needed.

## Related research and scope

Zhang and colleagues' [2026 force–vision soft-tissue modeling study](https://doi.org/10.3390/biomimetics11100691) combined a six-axis force/torque sensor with optical deformation measurements and tested predictive consistency on phantoms. Its reported identification uses contact forces and marker motion; it is not evidence that a moment constraint alone identifies a material field. Chen and colleagues' [2026 MRI-based hand–forearm finite-element study](https://doi.org/10.3390/bioengineering13091015) assessed transfer of selected material combinations to a withheld indentation site in a single participant. It illustrates the importance of testing a fixed model at independent measurement locations, not the clinical validation of the method proposed here.

For the original volumetric hyperelastic inversion framework, see the [PI-UNet article](https://doi.org/10.1007/s10439-026-04321-4). For related implementation details, see the [finite-strain boundary traction benchmark](/research/library/finite-strain-traction-benchmark/), [fixture compliance diagnostic](/research/library/fixture-compliance-soft-material-digital-twin/) and [mechanical digital twin uncertainty guide](/research/library/digital-twin-predictive-uncertainty/).

This educational resource on Amirreza Asadi's research website explains a proposed verification and validation workflow associated with his coauthored work. It is not a separate peer-reviewed study or clinical recommendation.
