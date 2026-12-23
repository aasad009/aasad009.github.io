---
layout: research-topic
permalink: /research/library/bulk-hyperelastic-calibration-lattice-impact/
alternate_url: /fa/research/library/bulk-hyperelastic-calibration-lattice-impact/
lang: en
dir: ltr
title: "When can bulk hyperelastic calibration predict lattice impact?"
description: "Separate constituent calibration, strain-rate effects, geometry and independent structural validation when transferring a bulk polymer law to lattice impact simulation."
kicker: Mechanics reference library
lede: "A good fit to a bulk compression curve does not necessarily establish dynamic predictive accuracy for a cellular structure. A ramp-loading example explains one reason why."
---

## What needs to transfer?

An architected polymer lattice may deform by strut bending, axial stretching, buckling and contact. A constitutive law calibrated on a solid coupon is a model of the constituent, not a constitutive law of the entire cellular specimen. In a resolved finite-element model, the constituent law is assigned to the solid struts; the effective lattice response emerges from the geometry, boundary conditions and loading history. A homogenized continuum model would instead require a separate effective constitutive characterization.

An independent study by Loiselle, Turnier-Trottier and Brailovski ([Applied Sciences, 2026](https://doi.org/10.3390/app162010160)) calibrated two hyperelastic models using bulk compression and compared predicted impact responses of laser powder bed-fused TPU lattices against impact experiments. The authors reported geometry-dependent discrepancies and identified higher-rate characterization and additional deformation modes as opportunities for improvement. This is an example of why transfer must be assessed against independent structural data rather than coupon fit alone.

## Separate deformation-mode information from rate information

The [experimental-design paper by Asadi and Laksari (2025)](https://doi.org/10.1016/j.jmbbm.2025.107104) develops a stress–material sensitivity matrix for selecting informative deformation-controlled measurements (Section 2.2 and Table 2). Its studied hyperelastic laws are isotropic and incompressible; synthetic calibration examples assess parameter recovery under measurement noise. That framework motivates choosing complementary coupon tests, such as compression and shear, when the constituent will experience mixed deformation modes.

A rate-independent hyperelastic energy W(F) assigns stress from the current deformation, not the speed or history by which it was reached. Inertia in a dynamic finite-element simulation can still make the *structural* response rate-dependent, even if the material is rate-independent. But inertia does not supply missing constituent relaxation, hysteresis or rate sensitivity. A well-conditioned sensitivity matrix for elastic coefficients cannot identify relaxation times that are absent from the constitutive law.

## Worked example: equal final strain, different ramp times

Consider an illustrative small-strain linear viscoelastic solid consisting of an equilibrium spring of modulus E∞ and one relaxing Maxwell branch of modulus E1 and relaxation time τ. It is not a finite-strain TPU model or a fit to the cited lattice experiment.

With zero initial stress and a constant strain rate εf/T during a ramp of duration T, the relaxation modulus is E(t) = E∞ + E1 exp(−t/τ). Integrating the linear hereditary stress relation over the ramp yields

σ(T) = E∞ εf + E1 εf (τ/T)[1 − exp(−T/τ)].

Take E∞ = 1 MPa, E1 = 2 MPa, τ = 0.1 s and εf = 0.1. These are illustrative numbers, not measured properties.

| Ramp duration (s) | Strain rate (1/s) | End-of-ramp stress (MPa) |
| ---: | ---: | ---: |
| 1 | 0.1 | 0.1200 |
| 0.1 | 1.0 | 0.2264 |
| 0.01 | 10.0 | 0.2903 |

At long ramp times the Maxwell contribution approaches zero; at very short ramp times the stress approaches (E∞ + E1) εf. A single elastic fit at the slow rate cannot predict both limits at the same strain. The ratio τ/T is a useful screening quantity for this *particular* relaxation mechanism, not a universal criterion for lattice impact.

## A practical validation sequence

1. Characterize solid coupons from the same material and manufacturing process as the lattice; document orientation, conditioning, temperature and repeatability.
2. Use representative deformation modes and strain ranges. Select complementary observations using the sensitivities of the actual measured quantities, including force rather than stress if that is the observation operator.
3. Compare force–displacement curves across loading speeds and include hold or cyclic tests when relaxation or hysteresis matters. If rate effects exceed measurement and prediction tolerances, consider a suitable rate-dependent law and design tests to identify its additional parameters.
4. Build a resolved lattice model with measured geometry, appropriate contact and boundary conditions. Check mesh and time-step convergence and quantify sensitivity to strut diameter and manufacturing defects separately from material parameters.
5. Reserve lattice tests for independent validation. Compare force or acceleration histories, displacement, peak loads and absorbed or returned energy as relevant. Record uncertainty and failures across topologies and loading conditions; avoid tuning to the held-out data.

The coupon rate does not directly equal the local material strain rate during lattice impact. Evaluate representative strut-level deformation histories from a preliminary simulation, then refine the coupon protocol where practicable. If a validated prediction requires a different material model, increasing the number of slow elastic tests alone will not solve that model discrepancy.

## Scope and limitations

This guide explains a calibration-transfer workflow; it does not establish a validated TPU impact model, certify protective equipment, or report a new lattice experiment. A small-strain relaxation example illustrates time-scale effects only. Finite deformation, compressibility, anisotropy, plasticity, damage and temperature can require different constitutive assumptions. The original OED study does not validate dynamic lattice impact or the relaxation model above.

## Selected references

- Asadi, A., and Laksari, K. (2025). Optimal experimental design for repeatable hyperelastic material characterization. Journal of the Mechanical Behavior of Biomedical Materials, 170, 107104. [DOI](https://doi.org/10.1016/j.jmbbm.2025.107104). Original study by the author of this website and his coauthor.
- Loiselle, M., Turnier-Trottier, W., and Brailovski, V. (2026). Impact simulation of laser powder bed-fused polymeric lattice structures using Mooney-Rivlin and Yeoh hyperelastic material models: Calibration and comparison. Applied Sciences, 16(20), 10160. [DOI](https://doi.org/10.3390/app162010160).
- Related guide: [Fisher information and optimal loading](/research/library/fisher-information-hyperelasticity/).
