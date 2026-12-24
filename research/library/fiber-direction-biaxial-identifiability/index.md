---
layout: research-topic
permalink: /research/library/fiber-direction-biaxial-identifiability/
alternate_url: /fa/research/library/fiber-direction-biaxial-identifiability/
lang: en
dir: ltr
title: "Can biaxial normal stresses identify an unknown fiber direction?"
description: "A worked anisotropic hyperelastic example shows why normal-stress measurements can miss reflected fiber orientations, and how signed shear observations can resolve the ambiguity."
kicker: Mechanics reference library
lede: "Even an informative isotropic loading protocol may leave orientation ambiguity when a material has a preferred direction."
---

## Separate stiffness information from directional information

A material with an unknown reinforcing direction can require different measurements from an isotropic material. A fit to normal-force curves need not reveal the sign of an off-axis orientation.

The published work by [Asadi and Laksari (2025)](https://doi.org/10.1016/j.jmbbm.2025.107104) uses a stress–material Jacobian to assess loading configurations. Section 2.2 permits multiple stress components from one deformation state and constructs a local information matrix from their sensitivities. The paper evaluates classical isotropic incompressible models; the single-fiber model below is a separate illustrative extension, not a result reproduced from the article. The website author is a coauthor of that paper.

## A homogeneous single-fiber example

Let the reference fiber direction be a = (cos θ, sin θ, 0), with θ in radians and a and −a representing the same unoriented axis. Consider the illustrative energy per reference volume

W = μ(I₁ − 3)/2 + k(I₄ − 1)²/2,

where I₄ = a · C a, C = FᵀF, μ > 0 and k > 0 are in kPa. Use this energy only on the tensile-fiber branch I₄ > 1; no claim about compression or global stability is made.

Prescribe a homogeneous incompressible equal-stretch deformation F = diag(λ, λ, λ⁻²), λ > 1. This is not necessarily the deformation produced by equal applied forces on anisotropic tissue. Since I₄ = λ², the Cauchy stress is

σ = −p I + μ FFᵀ + 2k(λ² − 1)(Fa) ⊗ (Fa).

The in-plane isotropic and hydrostatic contributions cancel in the normal-stress difference D = σ₁₁ − σ₂₂ and do not contribute to the off-diagonal shear. Defining A = 2λ²(λ² − 1), and Q = 2σ₁₂ for convenience, gives

D = Ak cos(2θ), Q = Ak sin(2θ).

Normal-stress differences alone at any number of such equal-stretch levels determine only the combination k cos(2θ). Even if both individual normal stresses are measured, they are unchanged under θ → −θ for this model and deformation. Measuring their sum may add stiffness information but does not remove the reflection ambiguity. These statements concern the specified loading path, not all biaxial or off-axis protocols.

## What an independent signed shear observation adds

With both D and Q at a known λ, the two unknowns can be reconstructed algebraically:

- k = sqrt(D² + Q²)/A.
- θ = atan2(Q, D)/2, modulo π.

The Jacobian for the two observations with respect to (k, θ) is

| Observation | ∂/∂k | ∂/∂θ |
| --- | ---: | ---: |
| D | A cos(2θ) | −2Ak sin(2θ) |
| Q | A sin(2θ) | 2Ak cos(2θ) |

Its determinant is 2A²k, nonzero for λ > 1 and k > 0. This is a local rank calculation; the algebraic inverse additionally establishes uniqueness modulo π in this ideal model. The angle is undefined when k = 0, and very small k or λ near 1 makes estimation sensitive to noise.

### Numerical example

For λ = 1.2, k = 10 kPa, and θ = +30°:

| Quantity | +30° | −30° |
| --- | ---: | ---: |
| D (kPa) | 6.3360 | 6.3360 |
| σ₁₂ (kPa) | 5.4871 | -5.4871 |

The signed shear separates the reflected orientations. The following minimal Python example evaluates the tensor-derived observations directly and recovers the parameters.

```python
import numpy as np
lam, k, theta = 1.2, 10.0, np.deg2rad(30.0)
F = np.diag([lam, lam, lam**-2])
a = np.array([np.cos(theta), np.sin(theta), 0.0])
v = F @ a
fiber = 2*k*(v @ v - 1)*np.outer(v, v)
D, Q = fiber[0, 0]-fiber[1, 1], 2*fiber[0, 1]
A = 2*lam**2*(lam**2-1)
print(np.hypot(D, Q)/A, np.rad2deg(np.arctan2(Q, D)/2))
```

## Implications for a real test

Before choosing a biaxial protocol for anisotropic material, specify which traction components the fixture actually measures and whether off-axis shear reactions can be transmitted and calibrated. A free-shear fixture may not sustain the prescribed homogeneous deformation in this example. An ordinary two-axis tensile machine does not automatically provide a signed shear measurement. Alternatives include independently measuring fiber direction, changing the imposed deformation and orientation, or using an appropriately validated full-field inverse problem. Recompute the observation Jacobian for that actual boundary-value problem.

Propagate the covariance of the raw observations when forming D and Q. In particular, doubling the measured shear multiplies its variance by four; the unweighted determinant above is a rank diagnostic, not a universal noise-weighted design score. Include angle units, calibration cross-talk, deformation uncertainty and possible fiber dispersion or multiple families. No clinical or tissue-specific material estimates follow from the example.

Independent experimental context: [Matjeka et al. (2026), Anisotropic hyperelastic properties of porcine pericardium under equibiaxial loading: implications for aortic valve design](https://doi.org/10.3389/fbioe.2026.1840657), Frontiers in Bioengineering and Biotechnology 14, 1840657, Section 2.1, describes orientation marking, specimen alignment and force-controlled biaxial tests. Their protocol is not a validation of the prescribed equal-stretch example above. [Fehervary et al. (2018), How important is sample alignment in planar biaxial testing of anisotropic soft biological tissues? A finite element study](https://doi.org/10.1016/j.jmbbm.2018.06.024), Journal of the Mechanical Behavior of Biomedical Materials 88, 201–216, reports in its abstract that misalignment can impair parameter recovery in their simulated test configuration; the threshold is model- and specimen-dependent.

## Original publication and related guides

Amirreza Asadi and Kaveh Laksari (2025). *Optimal experimental design for repeatable hyperelastic material characterization*. Journal of the Mechanical Behavior of Biomedical Materials, 170, 107104. Published article DOI: [10.1016/j.jmbbm.2025.107104](https://doi.org/10.1016/j.jmbbm.2025.107104).

- [Original publication overview](/publications/optimal-experimental-design/)
- [Unequal biaxial stretch and isotropic parameter identifiability](/research/library/unequal-biaxial-stretch-identifiability/)
- [Fisher information in hyperelasticity](/research/library/fisher-information-hyperelasticity/)
