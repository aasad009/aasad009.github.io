---
layout: research-topic
permalink: /research/library/arruda-boyce-series-locking-limit/
alternate_url: /fa/research/library/arruda-boyce-series-locking-limit/
lang: en
dir: ltr
title: "Does the five-term Arruda–Boyce model preserve chain locking?"
description: "Compare the full inverse Langevin eight-chain response with the five-term Arruda–Boyce series at equal initial shear modulus, and check the finite extensibility domain."
kicker: Mechanics reference library
lede: "A finite polynomial approximation can remain smooth precisely where the underlying molecular-chain model becomes singular."
---

This author-associated mechanics guide presents a reproducible mathematical comparison, not a new experimental study. The website author coauthored the constitutive compatibility atlas linked below.

## Chain stretch is not the largest principal stretch

Assume an isotropic, homogeneous, incompressible hyperelastic solid. With positive principal stretches satisfying λ₁λ₂λ₃ = 1, define I₁ = λ₁² + λ₂² + λ₃². The eight-chain model uses the root-mean-square chain stretch λc = √(I₁/3). For a freely jointed chain with N links, the limiting chain stretch is √N. The dimensionless extension x = λc/√N = √(I₁/(3N)) must be less than one. At the undeformed state x₀ = 1/√N; take N > 1.

Consequently, the chain limit corresponds to I₁ = 3N, not to setting an individual principal stretch equal to √N. For uniaxial loading I₁ = λ² + 2/λ; for equibiaxial loading I₁ = 2λ² + λ⁻⁴. The permitted stretch therefore depends on the deformation mode.

## Full chain response versus polynomial material card

Let G be the network energy scale (stress units), and define β = L⁻¹(x), where L(β) = coth β − 1/β. The freely jointed eight-chain energy, apart from a reference constant, is W = GN[xβ + ln(β/sinh β)]. Differentiation using L(β) = x gives

**2 dW/dI₁ = G β/(3x).**

Write the dimensionless multiplier g(x) = β/(3x). For incompressible simple shear with shear amount γ, the shear stress is Gg(x)γ. More generally, differences of principal Cauchy stress equal Gg(x)(λᵢ² − λⱼ²). Pressure cancels from these differences.

The common five-term series replaces the exact energy by

W₅ = G Σᵢ aᵢ (I₁ⁱ − 3ⁱ)/Nⁱ⁻¹, for i = 1,...,5,

where a = (1/2, 1/20, 11/1050, 19/7000, 519/673750).

Its multiplier is g₅(x) = 2 Σᵢ i aᵢ (3x²)ⁱ⁻¹. This is a finite polynomial, even at x = 1. In contrast, the inverse Langevin function diverges as x tends to one from below. The polynomial therefore does not enforce the full chain model's locking singularity. An implementation may impose a separate domain restriction; inspect the particular solver rather than assuming that polynomial evaluation enforces it.

## Compare at equal initial shear modulus

For a fair comparison, prescribe the same small-strain shear modulus μ₀ in both models: set G = μ₀/g(x₀) for the exact law and G₅ = μ₀/g₅(x₀) for the polynomial. Do not simply equate the network energy scales. Both normalized multipliers are one at the reference state.

Choose N = 5, an illustrative dimensionless value, not a measured molecular parameter. Numerically invert L by bisection. The table gives the stress multiplier relative to μ₀, so the ratio also describes the relative nonzero principal stress differences at any common deformation with the listed x.

| x | I₁ | Full multiplier | Five-term multiplier | Relative underprediction |
| ---: | ---: | ---: | ---: | ---: |
| 0.50 | 3.7500 | 1.0429 | 1.0424 | 0.05% |
| 0.70 | 7.3500 | 1.3696 | 1.3365 | 2.41% |
| 0.80 | 9.6000 | 1.8130 | 1.6320 | 9.98% |
| 0.90 | 12.1500 | 3.2246 | 2.1225 | 34.18% |
| 0.95 | 13.5375 | 6.1097 | 2.4795 | 59.42% |
| 0.99 | 14.7015 | 29.3143 | 2.8382 | 90.32% |
| 1.00 | 15.0000 | divergent limit | 2.9399 | not defined |

These differences are approximation errors for matched N and μ₀, not residuals from fitting two models to data. A refitted polynomial may perform differently inside a calibration interval; it still cannot reproduce an actual singularity at a finite invariant.

## Reproduce the comparison

The following Python code uses only the standard library; the bisection bracket is for 0 < x < 1.

```python
from math import sqrt, tanh
a = [1/2, 1/20, 11/1050, 19/7000, 519/673750]
N = 5
x0 = 1/sqrt(N)

def inverse_langevin(x):
    assert 0 < x < 1
    lo, hi = 0., 2/(1-x)
    for _ in range(100):
        b = (lo+hi)/2
        if 1/tanh(b)-1/b < x:
            lo = b
        else:
            hi = b
    return (lo+hi)/2

def full(x):
    return inverse_langevin(x)/(3*x)

def series(x):
    return 2*sum((i+1)*ai*(3*x*x)**i
                 for i, ai in enumerate(a))

for x in (.5, .7, .8, .9, .95, .99):
    f, p = full(x)/full(x0), series(x)/series(x0)
    print(x, 3*N*x*x, f, p, 100*(1-p/f))
```

## Calibration and implementation checklist

- Record the precise energy formula, N or limiting chain stretch convention, and whether the stiffness coefficient is a network scale or the actual initial shear modulus.
- Compare the maximum I₁ in calibration and intended simulations with 3N. In nearly incompressible implementations check the solver's isochoric invariant convention instead.
- Check series error over the intended domain against the measurement tolerance. A finite numerical answer outside the full-chain domain does not establish physical admissibility.
- Validate extrapolations using independent loading and consider rate dependence, damage, anisotropy and failure. Chain locking in an ideal model is not a measured rupture criterion.
- Do not equate positive shear stiffness or finite stress with general strong ellipticity.

## Connection to constitutive compatibility

Asadi and Laksari (2026), [Noise-Aware Constitutive Compatibility Atlas for Hyperelastic Material Characterization](https://doi.org/10.64898/2026.10.12.758616), bioRxiv preprint posted October 14, 2026, define candidate families using both their energy and parameter support. Their Section 2.1 excludes Gent parameter instances that reach locking within the parent domain. Arruda–Boyce is **not** one of the seven reported families. The present comparison is an independent educational extension of that domain-screening principle; it does not represent a result from the atlas or a validated eighth family. Adding it would require new candidate support, response generation and certification.

## References and related reading

- Arruda, E. M. and Boyce, M. C. (1993). A three-dimensional constitutive model for the large stretch behavior of rubber elastic materials. Journal of the Mechanics and Physics of Solids 41(2), 389–412. [DOI](https://doi.org/10.1016/0022-5096(93)90013-6).
- [Abaqus 2026: Hyperelastic behavior of rubberlike materials](https://docs.software.vt.edu/abaqusv2026/English/SIMACAEMATRefMap/simamat-c-hyperelastic.htm), Arruda–Boyce energy and test calibration.
- [Implementation of isotropic hyperelastic material models: a template approach](https://doi.org/10.1007/s00707-025-04235-7), Section 4.2.2, series-based implementation.
- [Gent locking domain](/research/library/gent-locking-domain/) and [Constitutive compatibility atlas publication](/publications/constitutive-compatibility-atlas/).
