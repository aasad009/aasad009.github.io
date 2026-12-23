---
layout: research-topic
permalink: /research/library/shear-modulus-versus-finite-strain-stiffening/
alternate_url: /fa/research/library/shear-modulus-versus-finite-strain-stiffening/
lang: en
dir: ltr
title: "Why equal initial shear moduli do not imply equal finite-strain responses"
description: "Compare Neo-Hookean and second-order Yeoh simple-shear responses, derive an exact two-point refitting bound, and select strain amplitudes under bounded stress error."
kicker: Mechanics reference library
lede: "Two incompressible materials can have the same infinitesimal shear stiffness but different shear curvature. A finite-strain test can reveal that difference even after the simpler law is refitted."
---

This author-associated educational guide presents an illustrative analytical calculation, not new material measurements or a peer-reviewed study.

## Separate stiffness scale from finite-strain shape

Consider homogeneous simple shear F = I + γ e₁ ⊗ e₂, with engineering shear γ, for an incompressible isotropic elastic solid. The first invariant satisfies I₁ − 3 = γ². For a Neo-Hookean energy W = μ(I₁ − 3)/2 and a second-order Yeoh energy W = C₁₀(I₁ − 3) + C₂₀(I₁ − 3)², the Cauchy shear stress follows by differentiating the energy along this shear path:

**Neo-Hookean:** τ = μγ.

**Yeoh:** τ = 2C₁₀γ + 4C₂₀γ³.

Both have the same initial shear modulus μ₀ = 2C₁₀ if μ is chosen to match that value. The initial slope cannot distinguish C₂₀. For nonzero γ, the secant shear stiffness of Yeoh is μ₀ + 4C₂₀γ², while the tangent stiffness is μ₀ + 12C₂₀γ². These two stiffness measures should not be used interchangeably.

This distinction is geometric as well as constitutive: the shear stress here is the pressure-independent off-diagonal Cauchy component, not the axial stress or a tensile Young's modulus.

## Worked example: allow the simpler model to refit

Choose illustrative parameters C₁₀ = 5 kPa and C₂₀ = 5 kPa, so μ₀ = 10 kPa and the target is τ(γ) = 10γ + 20γ³ kPa. The values below are not fitted tissue or rubber properties.

A fair comparison allows the Neo-Hookean candidate to fit its own positive modulus m, instead of fixing it to 10 kPa. Suppose exact positive shear amplitudes a and b are measured (0 < a < b) and the criterion is the maximum absolute shear-stress discrepancy over these two points. Write tₐ = τ(a), tᵦ = τ(b). For this stiffening target the best constant modulus balances the two residuals with opposite signs:

**m* = (tₐ + tᵦ)/(a + b).**

The minimum achievable maximum discrepancy is

**e* = (a tᵦ − b tₐ)/(a + b) = 4C₂₀ ab(b − a).**

To see the bound, subtract the two candidate residuals after cross-multiplying by b and a. The modulus term cancels, leaving a fixed discrepancy no greater than (a + b) times the maximum residual magnitude. The balanced modulus attains that bound. This result requires exactly these two positive amplitudes, a uniform absolute stress tolerance, and an admissible unrestricted positive Neo-Hookean modulus.

| Shear amplitudes (a, b) | Target stresses (kPa) | Best NH modulus (kPa) | Minimum maximum residual (kPa) |
| --- | --- | ---: | ---: |
| 0.10, 0.20 | 1.020, 2.160 | 10.60 | 0.040 |
| 0.25, 0.50 | 2.8125, 7.500 | 13.75 | 0.625 |

Under a hypothetical absolute tolerance of 0.10 kPa about these exact target stresses, the first protocol retains a Neo-Hookean candidate while the second excludes every positive Neo-Hookean modulus. Yeoh itself fits both exact targets. The tolerances and parameters are illustrative and are not those of the atlas preprint. If measurement errors also perturb the target stresses by up to 0.10 kPa independently, the minimum maximum residual can change by at most 0.10 kPa; the second example remains separated at a 0.10 kPa acceptance tolerance even under that perturbation.

## Choose measurements that expose curvature

For an ideal two-amplitude experiment with b fixed, constant absolute stress uncertainty and positive C₂₀, the factor a(b − a) is maximized at a = b/2. This is an exact result for the stated two-point separation objective, not a universal optimal experimental design. If uncertainties are relative, strains are noisy, material response is rate dependent, or boundary effects make shear nonuniform, the optimum can change. Adding a third measurement also changes the refitting problem.

Use raw stress or force with an appropriate uncertainty model rather than dividing noisy stresses by γ near zero. Confirm the shear field, specimen geometry and rate history; independently validate fitted predictions under another loading mode when the intended application requires it. Positive tangent stiffness along this particular shear path does not certify global material stability or suitability for arbitrary finite deformations.

## Connection to constitutive model compatibility

Asadi and Laksari's 2026 public preprint treats initial shear modulus as a scale and the remaining constitutive parameters as response-shape coordinates. Sections 2.1–2.3 define seven incompressible isotropic candidate families, including Neo-Hookean and second-order Yeoh, and distinguish the full parent response representation from projections onto standard loading protocols. The analysis retains all families compatible with a prescribed discrepancy tolerance. The two-point calculation here illustrates why an apparently adequate small-amplitude fit can remain ambiguous even when the simpler law is freely refitted. It is not a reconstruction of the preprint's numerical results or its normalized discrepancy metric.

Independent industrial-rubber work by Trainotti and colleagues uses finite-strain calibration, stability checks and separate characterization of time-dependent response; their dynamic calibration neglects nonlinear elastic contributions only under a stated small-amplitude approximation. This reinforces the importance of specifying the measurement regime when interpreting a modulus, not a claim that the illustrative parameters represent their specimens.

## References

- Asadi, A., and Laksari, K. (2026). Noise-Aware Constitutive Compatibility Atlas for Hyperelastic Material Characterization. bioRxiv preprint, not peer reviewed. [DOI 10.64898/2026.10.12.758616](https://doi.org/10.64898/2026.10.12.758616) · [Public full text](https://pmc.ncbi.nlm.nih.gov/articles/PMC13742692/) · [Publication overview](/publications/constitutive-compatibility-atlas/).
- Trainotti et al. (2026; online 9 December 2025). A Structured Methodology for the Experimental Characterization and Modeling of Industrial Rubbers. Experimental Techniques, 50, 763–790. [DOI 10.1007/s40799-025-00857-7](https://doi.org/10.1007/s40799-025-00857-7).

Related: [Gent locking limits](/research/library/gent-locking-domain/), [Constitutive model nesting](/research/library/nested-hyperelastic-models/), [Model discrimination](/research/library/model-discrimination/), [all research guides](/research/library/).
