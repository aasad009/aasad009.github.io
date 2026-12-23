---
layout: research-topic
permalink: /research/library/reference-area-stiffness-identifiability/
alternate_url: /fa/research/library/reference-area-stiffness-identifiability/
lang: en
dir: ltr
title: "Can additional tensile loading identify stiffness when specimen area is uncertain?"
description: "Separate shared reference-area uncertainty from random load noise in hyperelastic testing, with a worked Mooney–Rivlin example."
kicker: Mechanics reference library
lede: "Even a well-conditioned stress–material Jacobian cannot resolve an unknown multiplicative calibration factor from force data alone."
---

## The reference area is part of the measurement model

A tensile machine measures force, not nominal stress directly. For a homogeneous specimen with uniform reference cross-sectional area A₀, axial force F and nominal stress P satisfy F = A₀P. Reference area is distinct from the current area used to calculate Cauchy stress. Measuring tissue thickness or width incorrectly introduces a shared scale error across the load curve, not independent stress noise at each stretch. The difficulty of measuring the cross-section of compliant, irregular specimens is documented in [this review of soft-tissue cross-sectional area measurement](https://doi.org/10.1111/os.12757). A [2024 systematic review and finite-element analysis of tensile-testing parameters](https://pmc.ncbi.nlm.nih.gov/articles/PMC11005100/) also highlights the importance of geometry and reporting conditions.

The published [Asadi and Laksari optimal experimental design study](https://doi.org/10.1016/j.jmbbm.2025.107104) develops a stress–material Jacobian for comparing loading configurations. Section 2.1 and Table 2 distinguish engineering and true stress, and Section 2.2 uses the material sensitivities in the design framework. The following calculation extends that reasoning to an uncertain reference area; it is not a result tested in the paper.

## An exact ambiguity in force-based calibration

Consider homogeneous, incompressible Mooney–Rivlin uniaxial loading with free lateral contraction. Let θ = (C10, C01) and let λ denote the measured axial stretch. The nominal axial stress is

P(λ; θ) = 2C10(λ − λ⁻²) + 2C01(1 − λ⁻³).

Write j(λ) = [2(λ − λ⁻²), 2(1 − λ⁻³)], so F = A₀ j(λ)θ. For any positive scalar k, replacing A₀ by kA₀ and θ by θ/k leaves every predicted force unchanged. This remains true however many stretches are sampled. In a force-based sensitivity matrix augmented by the unknown A₀, the area column is jθ and the two stiffness columns are A₀j. The area column is therefore an exact linear combination of the two stiffness columns. Adding further stretches cannot make the augmented matrix full rank.

For a single known area, a suitable loading range can distinguish C10 and C01. If area is unknown, force data can identify their products with area (and, when those products are identifiable and nonzero, their ratio), but not their absolute magnitudes. Similar scaling applies to other constitutive laws that have a common multiplicative stiffness parameter, provided the deformation field is fixed and the force observation is proportional to area.

## Worked example: a perfect fit with biased stiffness

Take true parameters C10 = 0.6 kPa, C01 = 0.4 kPa, with initial shear modulus μ₀ = 2(C10 + C01) = 2 kPa. Assume a uniform specimen with true reference area 100 mm². The reported area is Aₘ = (1 + e)A₀. Dividing force by Aₘ yields fitted parameters θ̂ = θ/(1 + e), even with exact force and stretch and a full-rank stress sensitivity matrix.

| Reference-area error e | Fitted C10 (kPa) | Fitted C01 (kPa) | Fitted μ₀ (kPa) | Stiffness bias |
| ---: | ---: | ---: | ---: | ---: |
| −10% | 0.6667 | 0.4444 | 2.2222 | +11.11% |
| −5% | 0.6316 | 0.4211 | 2.1053 | +5.26% |
| 0% | 0.6000 | 0.4000 | 2.0000 | 0% |
| +5% | 0.5714 | 0.3810 | 1.9048 | −4.76% |
| +10% | 0.5455 | 0.3636 | 1.8182 | −9.09% |

At stretches 1.15, 1.50 and 2.00, the true stresses are approximately 0.7466, 1.8296 and 2.8000 kPa. The first and last stress sensitivity rows have a nonzero two-by-two determinant (−1.01889). Nevertheless, using an area of 105 mm² and the corresponding biased coefficients reproduces the same force curve exactly in this idealized model. Independent calculations using the stated equations reproduce the numerical table. These are illustrative calculations, not specimen measurements.

## How to design a test around shared uncertainty

If the reference area has a small, independent, centered relative measurement uncertainty with standard deviation sₐ, its first-order contribution to the nominal-stress covariance is sₐ² ppᵀ, where p is the vector of nominal stresses. Independent force noise adds a separate covariance term after conversion by area. The area term is correlated across the curve; treating it as independent at each stretch wrongly suggests that it averages away as more points are recorded.

A practical protocol is to:

1. Measure the cross-section independently in the same reference configuration used for stretch. Record measurement locations, uncertainty and whether the section is uniform.
2. Verify force calibration and estimate shared area uncertainty separately from pointwise noise.
3. Screen feasible deformation designs using the stress–material Jacobian and a covariance or nuisance-parameter model consistent with the observations. Report parameter scaling and the measurement assumptions.
4. Use independently calibrated geometry or other independent dimensional information to constrain the common stiffness scale; merely increasing the number of force samples cannot remove the exact ambiguity above.
5. Validate the calibrated material on independent load data, including uncertainty in geometry and, for nonuniform specimens, an appropriate finite-element observation operator.

These equations do not replace geometric modeling where grip effects, local thickness variation, compressibility or nonuniform deformation matter. A common area error differs from an additive load-cell zero error and from stretch measurement error. Different deformation modalities can remove other parameter dependencies, but only an independent constraint on the scale can break this particular multiplicative invariance under its stated assumptions.

## References and related resources

- Amirreza Asadi and Kaveh Laksari (2025). [Optimal experimental design for repeatable hyperelastic material characterization](https://doi.org/10.1016/j.jmbbm.2025.107104). Journal of the Mechanical Behavior of Biomedical Materials, 170, 107104 (published research article).
- [Shape or size matters? Towards standard reporting of tensile testing parameters for human soft tissues: systematic review and finite element analysis](https://pmc.ncbi.nlm.nih.gov/articles/PMC11005100/) (2024).
- [Cross-sectional area measurement techniques of soft tissue: a literature review](https://doi.org/10.1111/os.12757) (2020).
- [Fisher information and optimal loading](/research/library/fisher-information-hyperelasticity/)
- [Stretch measurement uncertainty](/research/library/stretch-measurement-uncertainty/)
- [SB3C 2025 conference presentation record](/research/presentations/sb3c-2025-optimal-experiment/) (related bibliographic record, not independent experimental evidence).

This educational guide is associated with the site author's coauthored research. It is not a peer-reviewed article or a report of new experimental results.

[All research guides](/research/library/)
