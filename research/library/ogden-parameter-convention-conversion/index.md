---
layout: research-topic
permalink: /research/library/ogden-parameter-convention-conversion/
alternate_url: /fa/research/library/ogden-parameter-convention-conversion/
lang: en
dir: ltr
title: "How to convert Ogden parameters between Abaqus and the classical convention"
description: "Convert Ogden coefficients without changing the strain energy, check the initial shear modulus, and validate the conversion with worked uniaxial stresses."
kicker: Mechanics reference library
lede: "Two Ogden material cards can describe exactly the same law with different coefficient values, including different signs."
---

This author-associated educational guide explains a material-card conversion. The numerical values are illustrative, not fitted tissue properties or a new experimental study. The website author coauthored the constitutive compatibility atlas cited below.

## Match the energy, not the parameter names

For incompressible isotropic hyperelasticity, let the positive principal stretches satisfy λ₁λ₂λ₃ = 1. Denote the dimensionless Ogden exponents by αᵢ, and let S(α) = λ₁^α + λ₂^α + λ₃^α − 3.

Two commonly used forms have different normalizations:

- Shear-modulus-normalized (the Abaqus Ogden convention): W = Σᵢ (2mᵢ/αᵢ²) S(αᵢ).
- Classical convention: W = Σᵢ (qᵢ/αᵢ) S(αᵢ).

Here mᵢ and qᵢ both have stress units; the letters are chosen to avoid confusing two quantities commonly printed as μᵢ. For every nonzero exponent, matching coefficients gives

**qᵢ = 2mᵢ/αᵢ; mᵢ = αᵢqᵢ/2.**

Keep the exponents unchanged, and convert each pair separately. This equality matches the entire energy, not just a particular tension curve. Equal energies yield the same pressure-independent stress differences and consistent material derivatives under the same assumptions. A negative exponent changes the sign of the converted coefficient when mᵢ is positive; it is not by itself evidence of negative stiffness.

## Check the initial shear modulus

In homogeneous simple shear of small amount γ, the principal logarithmic stretches are approximately γ/2, −γ/2 and 0. Expanding S gives α²γ²/4 to leading order. Comparing the energy with μ₀γ²/2 yields

- Normalized form: μ₀ = Σᵢ mᵢ.
- Classical form: μ₀ = Σᵢ αᵢqᵢ/2.

For a single term with α = 2, the two coefficients coincide and the energy reduces to Neo-Hookean. For two terms with exponents +2 and −2, the incompressible energy is Mooney–Rivlin with C10 = m₁/2 and C01 = m₂/2. In the classical form those same coefficients are q₁/2 and −q₂/2. These identities are useful material-card regression checks, but are not general stability guarantees.

## Worked two-term example

Choose the following hypothetical normalized coefficients.

| Term | α | Normalized m (kPa) | Classical q (kPa) |
| ---: | ---: | ---: | ---: |
| 1 | 4 | 6 | 3 |
| 2 | −2 | 4 | −4 |

Both forms give initial shear modulus 10 kPa. Copying the numbers 6 and 4 directly into the classical convention instead gives μ₀ = 8 kPa and changes the finite-strain response.

For homogeneous traction-free uniaxial loading with axial stretch λ, the lateral stretches are λ^−1/2. Differentiate the reduced energy with respect to λ to obtain tensile-positive axial nominal stress:

P = Σᵢ (2mᵢ/αᵢ)(λ^(αᵢ−1) − λ^(−αᵢ/2−1)).

In the classical convention, replace 2mᵢ/αᵢ by qᵢ. This is force per original area, not true stress. The corresponding axial Cauchy stress is λP for the assumed incompressible homogeneous deformation.

| Axial stretch | Correct nominal stress, either convention (kPa) | Unconverted classical input (kPa) |
| ---: | ---: | ---: |
| 0.80 | −8.135875 | −4.834250 |
| 1.00 | 0 | 0 |
| 1.20 | 5.133074 | 5.210593 |
| 1.50 | 12.050926 | 15.657407 |

The unconverted card can look close at a particular stretch and still be wrong elsewhere. Over stretches 0.70–1.80 at increments of 0.01, direct numerical evaluation of the two converted energies and nominal stresses agreed to floating-point precision. Central differences of the classical reduced energy (step 10⁻⁵) reproduced the normalized analytic nominal stress within 8.0 × 10⁻⁹ kPa. These are equation checks, not a run of either commercial solver.

## Before transferring a calibrated material card

1. Record the source energy formula, stress and length units, exponent convention, fitted domain, and reference configuration.
2. Compare coefficients multiplying each stretch-power sum. Verify μ₀ analytically, then verify stresses at several tension and compression states, and a second deformation mode.
3. Compare the volumetric energy separately if the model is compressible; a shear-term conversion cannot fix a different bulk penalty, elastic volume definition, thermal split or pressure convention.
4. Use the actual solver-version documentation and single-element tests with identical deformation and boundary conditions before transferring a complete model. Do not infer admissibility from the conversion alone.

The direct coefficient mapping is singular at α = 0. In the normalized form, for incompressible stretches, S(α) = (α²/2)Σⱼ(ln λⱼ)² + O(α³); the limit of an individual term at fixed m is mΣⱼ(ln λⱼ)². Do not enter a zero exponent or infinite classical coefficient into a solver unless a documented limiting implementation supports it.

## Connection to constitutive compatibility

Asadi and Laksari's public 2026 preprint defines one- and two-term Ogden families with the shear-modulus-normalized energy in Section 2.1 and Table 1, separates the stiffness scale from shape, and treats the zero-exponent limit analytically. Reproducing its family responses in another parameter convention requires preserving those energies and the corresponding admissible supports. Apparent disagreement caused by coefficient normalization is an implementation error, not evidence that two constitutive families are incompatible. This guide's example is independent of the preprint's reported numerical tests.

Ogden's original work and later biomechanics review provide the classical form. The Abaqus theory documentation provides the normalized form. Comparing the equations is more reliable than comparing symbols across articles or software. 

## References

- Asadi, A., and Laksari, K. (2026). Noise-Aware Constitutive Compatibility Atlas for Hyperelastic Material Characterization. bioRxiv preprint, not peer reviewed. [DOI 10.64898/2026.10.12.758616](https://doi.org/10.64898/2026.10.12.758616) · [Public full text](https://pmc.ncbi.nlm.nih.gov/articles/PMC13742692/) · [Publication overview](/publications/constitutive-compatibility-atlas/).
- Ogden, R. W. (1972). Large deformation isotropic elasticity – on the correlation of theory and experiment for incompressible rubberlike solids. Proceedings of the Royal Society A 326, 565–584. [DOI](https://doi.org/10.1098/rspa.1972.0026).
- [An introduction to the Ogden model in biomechanics: benefits, implementation tools and limitations (2022)](https://pmc.ncbi.nlm.nih.gov/articles/PMC9784101/), Section 1.
- [Abaqus 2026 theory documentation: hyperelastic material behavior](https://docs.software.vt.edu/abaqusv2026/English/SIMACAETHERefMap/simathe-c-hyperelastic.htm), Ogden form.

Related: [Ogden exponent sign identifiability](/research/library/ogden-exponent-sign-identifiability/) · [Nested hyperelastic models](/research/library/nested-hyperelastic-models/) · [Parameter scaling and Jacobian conditioning](/research/library/parameter-scaling-jacobian-conditioning/).
