---
layout: research-topic
permalink: /research/library/plane-stress-hyperelastic-thickness-stretch/
alternate_url: /fa/research/library/plane-stress-hyperelastic-thickness-stretch/
lang: en
dir: ltr
title: "How do you eliminate thickness stretch in a compressible hyperelastic plane-stress model?"
description: "Derive a positive thickness-stretch solution for a compressible neo-Hookean plane-stress material, compare the incompressible limit, and verify a consistent in-plane tangent."
kicker: Mechanics reference library
lede: "Zero thickness stress does not imply zero thickness strain or exact volume preservation."
---

This educational guide on Amirreza Asadi's research website accompanies his coauthored constitutive modeling research. The calculation is a constitutive implementation example, not a new experimental result.

## Three different assumptions

For a thin homogeneous isotropic solid with a traction-free thickness direction, take a local block-diagonal deformation gradient with positive principal in-plane stretches a and b, thickness stretch z, and J = abz. This is a material-point example in principal axes; it neglects transverse shear, bending through the thickness, and edge effects.

* Plane stress imposes σ₃₃ = 0 and allows z to adjust.
* Plane strain imposes z = 1 and allows nonzero thickness reaction stress.
* Exact incompressibility imposes J = 1; in plane stress the pressure must also be chosen to satisfy zero thickness stress.

A two-dimensional constitutive model that simply omits the third direction need not reproduce any of these three-dimensional reductions.

## A positive closed-form thickness solution

Use a particular compressible neo-Hookean energy per reference volume,

**W = μ(I₁ − 3 − 2 ln J)/2 + k(J − 1)²/2**, where I₁ = a² + b² + z², μ > 0 and k > 0.

This is the total-invariant variant discussed in Section 3.1.2 of [Ahmadi et al. (2025)](https://doi.org/10.1007/s00707-025-04310-z), not the isochoric-invariant split. Linearization at the reference state gives initial shear modulus μ and bulk modulus K = k + 2μ/3; the coefficient k alone is not the bulk modulus.

The principal Cauchy stresses are σᵢ = μ(λᵢ² − 1)/J + k(J − 1). Let s = ab. Multiplying σ₃₃ = 0 by J > 0 gives

    f(z) = μ(z² − 1) + ksz(sz − 1)
         = (μ + ks²)z² − ksz − μ = 0.

The two roots have opposite signs, so exactly one is physically admissible:

    z = [ks + sqrt((ks)² + 4μ(μ + ks²))] / [2(μ + ks²)].

For fixed a and b, the thickness stress vanishes at this root. Subtracting σ₃₃ from σ₁₁ eliminates the common volume term, leaving σ₁₁ = μ(a² − z²)/J and nominal stress P₁₁ = μ(a² − z²)/a. The corresponding expression for P₂₂ replaces a by b. Nominal stress uses the reference cross-sectional area.

As k/μ tends to infinity, z tends to 1/s and J tends to one. The incompressible limit in plane stress has P₁₁ = μ(a² − s⁻²)/a. It does not follow by merely inserting J = 1 into a compressible stress formula at arbitrary k: the incompressibility pressure survives the limit.

## Worked comparison

Choose μ = 10 kPa, a = 1.5 and b = 1.2. These are illustrative inputs, not calibrated material parameters.

| k/μ | Thickness stretch z | J | Plane-stress P₁₁ (kPa) |
| ---: | ---: | ---: | ---: |
| 2 | 0.678361 | 1.221050 | 11.932175 |
| 10 | 0.589694 | 1.061450 | 12.681737 |
| 100 | 0.559347 | 1.006825 | 12.914206 |
| 1000 | 0.555939 | 1.000690 | 12.939544 |
| Incompressible limit | 0.555556 | 1 | 12.942387 |

For k/μ = 100, fixing z = 1 instead produces a thickness Cauchy stress of k(s − 1) = 800 kPa. This is a constrained reaction for the chosen deformation, not a prediction for a free thin sheet.

## Consistent in-plane material derivative

The thickness solution changes when the in-plane stretches change. Differentiating f(z,s) = 0 gives

    dz/ds = −kz(2sz − 1) / [2(μ + ks²)z − ks].
    dz/da = b dz/ds    (b held fixed).
    dP₁₁/da = μ[1 + z²/a² − (2z/a)(dz/da)].

The denominator is the positive discriminant square root at the admissible root. Holding z fixed during differentiation would omit the last term; a finite-element implementation needs the reduced consistent tangent, including other in-plane components and the chosen tensor/stress conventions. The scalar derivative here is not a complete element tangent.

Reproduce the values and check the derivative using Python:

```python
from math import sqrt

def response(a, b, mu, k):
    s = a*b
    A = mu + k*s*s
    z = (k*s + sqrt((k*s)**2 + 4*A*mu))/(2*A)
    J = s*z
    P = mu*(a*a-z*z)/a
    dz_da = -b*k*z*(2*J-1)/(2*A*z-k*s)
    tangent = mu*(1+z*z/(a*a)-2*z*dz_da/a)
    residual = mu*(z*z-1)+k*J*(J-1)
    return z, J, P, tangent, residual

a, b, mu = 1.5, 1.2, 10.
h = 1e-6
for ratio in (2, 10, 100, 1000):
    k = ratio*mu
    z, J, P, t, r = response(a,b,mu,k)
    fd = (response(a+h,b,mu,k)[2]
          -response(a-h,b,mu,k)[2])/(2*h)
    print(ratio, z, J, P, r, abs(t-fd))
```

## Calibration and scope

When comparing candidate laws, apply the same loading geometry and observation operator to all candidates. In compressible plane stress the thickness solution depends on the law and its parameters, so the same measured in-plane stretches do not generally specify the same three-dimensional deformation. Independent thickness measurements can help check the assumed volume response; the example does not establish that bulk modulus is identifiable from a particular data set. For other energies, solve the actual thickness equilibrium equation and check admissible branches and stability. The closed form above is specific to the stated energy and positive coefficients.

The original [Noise-Aware Constitutive Compatibility Atlas for Hyperelastic Material Characterization](https://doi.org/10.64898/2026.10.12.758616) by Amirreza Asadi and Kaveh Laksari (bioRxiv preprint, October 14, 2026) compares seven incompressible isotropic constitutive families. Its Section 2.2 restricts the deformation domain to volume-preserving principal stretches. Applying an atlas-style comparison to compressible plane-stress measurements would require a different forward observation map, a volumetric constitutive law and renewed domain validation. This guide is an educational extension, not a compressible atlas reported in that preprint.

## References and related reading

- Ahmadi, M., McBride, A., Steinmann, P., and Saxena, P. (2025). Plane stress finite element modelling of arbitrary compressible hyperelastic materials. *Acta Mechanica*, 236, 3975–3994. [DOI](https://doi.org/10.1007/s00707-025-04310-z). Sections 3.1 and 3.1.2 describe the reduction and the energy used here.
- Asadi, A., and Laksari, K. (2026). Noise-Aware Constitutive Compatibility Atlas for Hyperelastic Material Characterization. bioRxiv preprint. [DOI](https://doi.org/10.64898/2026.10.12.758616).
- Related guides: [bulk modulus identifiability](/research/library/bulk-modulus-identifiability/), [lateral constraint in compression](/research/library/lateral-constraint-soft-material-compression/), and [constitutive atlas publication](/publications/constitutive-compatibility-atlas/).
