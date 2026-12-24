---
layout: research-topic
permalink: /research/library/ogden-exponent-sign-identifiability/
alternate_url: /fa/research/library/ogden-exponent-sign-identifiability/
lang: en
dir: ltr
title: "Can planar tension distinguish positive and negative Ogden exponents?"
description: "An exact ambiguity in axial planar-tension measurements of incompressible Ogden models, with a worked comparison of transverse reaction and uniaxial stress."
kicker: Mechanics reference library
lede: "An excellent fit to one loading curve need not determine the sign of a constitutive exponent."
---

## An exact ambiguity, not just a noisy fit

Consider the incompressible isotropic one-term Ogden energy W = 2μ(λ₁^α + λ₂^α + λ₃^α − 3)/α², where μ > 0 is the infinitesimal shear modulus, α ≠ 0, and the principal stretches have product one. This convention matters: other implementations assign different meanings to their coefficients.

The principal Cauchy stress is σᵢ = −p + (2μ/α)λᵢ^α, with p enforcing incompressibility. Differences of principal stresses remove p. For homogeneous planar tension (sometimes called pure shear), prescribe (λ, 1, 1/λ), with a traction-free thickness face. The axial stress then is

σ₁ = (2μ/α)(λ^α − λ^−α).

Replacing α by −α leaves this expression unchanged for every λ. Even noiseless axial stress measurements over an entire stretch range therefore cannot distinguish the two signs. The corresponding nominal axial stress σ₁/λ has exactly the same ambiguity. This is a global ambiguity; a local sensitivity calculation near one nonzero exponent need not expose the other solution.

For a two-term Ogden model with fixed exponents +a and −a (a > 0) and separate shear-modulus contributions μ₊ and μ₋, the two axial planar-tension sensitivity columns coincide. The curve can identify only their sum, regardless of how many stretches are measured. This particular fixed-exponent linear inverse problem is rank deficient.

## Which additional observation changes the result?

The transverse reaction holding λ₂ = 1 is not generally zero. Under the same thickness-free condition,

σ₂ = (2μ/α)(1 − λ^−α).

It changes when the sign of α changes. Alternatively, uniaxial tension with free lateral faces has stretches (λ, λ^−1/2, λ^−1/2), giving

σᵤ = (2μ/α)(λ^α − λ^−α/2).

Unlike the planar axial response, this is generally different for the two signs. For the fixed ±a two-term problem, an axial planar observation and a transverse reaction at a nonunit planar stretch give independent sensitivity rows: the first row has equal nonzero entries while the transverse entries differ. This is an algebraic statement for an ideal homogeneous test, not a guarantee of good conditioning.

## Worked example

Use μ = 5 kPa and α = ±4; the table lists Cauchy stresses in kPa. These are illustrative theoretical values, not measured tissue properties.

| Stretch | Planar axial, either sign | Planar transverse, +4 | Planar transverse, −4 | Uniaxial, +4 | Uniaxial, −4 |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 1.10 | 1.953 | 0.792 | 1.160 | 1.594 | 1.317 |
| 1.30 | 6.265 | 1.625 | 4.640 | 5.661 | 3.350 |
| 1.50 | 12.162 | 2.006 | 10.156 | 11.545 | 5.131 |

At λ = 1.30, the axial planar responses agree exactly, whereas the transverse predictions differ by about 3.016 kPa. If both candidate predictions are fixed and the transverse measurement has a known absolute error bound e, their admissible observation intervals are disjoint when the difference exceeds 2e. For example, e = 0.5 kPa would separate these two fixed hypotheses. It does not establish that every free-exponent or multi-term refit would be separated.

A practical implementation should compute each predicted force using the appropriate current or reference area, rather than compare a nominal measured stress directly with a Cauchy stress. Central differences of the energy restricted to the axial planar and uniaxial paths independently reproduce the tabulated axial stresses (multiply the energy derivative with respect to λ by λ). Across the six exponent/stretch combinations and both paths, the largest discrepancy was 6.9 × 10⁻¹⁰ kPa with step 10⁻⁵.

## Experimental design implications

[Asadi and Laksari (2025)](https://doi.org/10.1016/j.jmbbm.2025.107104) analyze the sensitivity of stress observations to constitutive parameters, including fixed-exponent Ogden models. Their Methods (Section 2.2, Table 2 and Sections 2.4–2.5) distinguish loading modes and observed components. The example here applies that principle to a specific sign ambiguity; it is an educational derivation, not a reported result of their study. The website author coauthored that published article.

Before fitting a model, specify whether the lateral or transverse reaction is measured, and whether the fixture really maintains planar deformation. Compare both sign hypotheses where physically admissible. Use force and geometry uncertainty in the observation covariance. After calibration, validate under an independent loading path. A sign restriction imposed from prior physical evidence may remove this algebraic ambiguity, but a numerical optimizer selecting one sign does not independently justify that restriction.

The assumptions include incompressibility, isotropy, hyperelasticity, homogeneous deformation and prescribed stretches. Real grips, friction, finite aspect ratios, material anisotropy, damage and time dependence can invalidate the ideal equations. Positive initial shear modulus alone does not guarantee stability over arbitrary finite deformation. Check stability and the relevant loading domain separately. Horgan and Murphy's 2025 work discusses the relation between stretch and invariant energy descriptions and illustrates its use for shear and torsion; different descriptions of the same energy are not independent material evidence.

## Selected reading

- Asadi, A., and Laksari, K. (2025). [Optimal experimental design for repeatable hyperelastic material characterization](https://doi.org/10.1016/j.jmbbm.2025.107104). Journal of the Mechanical Behavior of Biomedical Materials 170, 107104. [Paper overview](/publications/optimal-experimental-design/).
- Horgan, C. O., and Murphy, J. G. (2025). [Some Remarks on the Principal Stretch Versus Invariant Formulation for Constitutive Modeling of Incompressible Isotropic Hyperelastic Materials](https://doi.org/10.1007/s10659-025-10142-8). Journal of Elasticity 157, 50.
- [Abaqus documentation: fitting hyperelastic constants](https://docs.software.vt.edu/abaqusv2026/English/SIMACAETHERefMap/simathe-c-fithyperconst.htm), nominal stress equations for Ogden loading modes.

Related: [Robust design with uncertain Ogden exponents](/research/library/ogden-robust-experimental-design/), [Fisher information](/research/library/fisher-information-hyperelasticity/), [Unequal biaxial stretch identifiability](/research/library/unequal-biaxial-stretch-identifiability/), [All research guides](/research/library/).
