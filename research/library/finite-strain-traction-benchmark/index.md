---
layout: research-topic
permalink: /research/library/finite-strain-traction-benchmark/
alternate_url: /fa/research/library/finite-strain-traction-benchmark/
lang: en
dir: ltr
title: "Finite-strain boundary traction verification benchmark"
description: "A runnable verification of reference and current area force integration for finite-deformation inverse elasticity, with uniaxial and tilted-face test cases."
kicker: Reproducible mechanics tools
lede: "Check whether a boundary reaction uses the correct stress measure, face normal and area before using it in an inverse solver."
---

## What does a boundary force constrain?

A load cell reports force, not a stress tensor. Dividing that force by the original face area yields a reference-area mean traction; dividing by the deformed area instead yields a current-area mean traction. At finite deformation these are not interchangeable.

The published [stress-constrained PI-UNet article by Asadi and Laksari (2026)](https://doi.org/10.1007/s10439-026-04321-4) uses first Piola–Kirchhoff stress in the reference-configuration equilibrium and boundary-reaction losses (Methods, Eqs. 2 and 5–8). The following independent manufactured examples provide a small implementation check for that kind of force constraint. They are not the article's experiments or neural-network results.

## Two equivalent computations

For an orientation-preserving deformation gradient F, let J = det(F), σ denote Cauchy stress, and N be the outward unit reference normal. Nanson's relation gives the oriented current area vector per unit reference area as cof(F) N = J F⁻ᵀ N. The first Piola stress is P = σ cof(F). Thus the reference traction is PN, while the current traction is σn, where n is the normalized current area vector. The resultant on a uniformly stressed affine face of original area A₀ is A₀ PN, or equivalently A σn using the deformed area A.

The included code compares the cofactor formula against an independent geometric construction: deform two orthonormal reference tangent vectors by F and cross them to recover the oriented area vector. This catches common normal, transpose and area convention errors. See also the stress-measure derivation in [A Geometric Theory of Surface Elasticity and Anelasticity (2026)](https://doi.org/10.1007/s00332-026-10246-y).

## Worked synthetic checks

Use a 100 mm² original face and stress values in kPa. The force conversion is 1 kPa × 1 mm² = 0.001 N.

| Case | Current/reference area | Reference traction (kPa) | Resultant force (N) |
| --- | ---: | --- | --- |
| Incompressible uniaxial stretch 1.5, axial Cauchy stress 12 kPa | 0.666667 | (8, 0, 0) | (0.8, 0, 0) |
| Affine stretch and shear, outward normal along reference x | 0.854400 | (9, 0.4, 0) | (0.9, 0.04, 0) |

For the uniaxial case, multiplying 12 kPa by the original 100 mm² gives 1.2 N, a 50% overestimate relative to the correct 0.8 N. For the second case, F has rows (1.5, 0.3, 0), (0, 0.8, 0), (0, 0, 1). The prescribed Cauchy stress has rows (12, 2, 0), (2, 4, 0), (0, 0, 2) kPa. The face changes orientation as well as area; the resultant is a vector, not merely a scalar axial stress.

## Run the verification

Download [traction.js](traction.js), then run:

```sh
node traction.js
```

No dependencies are needed. The executed mathematical core passed 13 checks covering determinant, analytic force, independently constructed tangent-area vectors for coordinate and oblique faces, orientation reversal, rigid rotation and inverted-element rejection. The script prints the test names and numerical values. [License](LICENSE.txt) · [Citation metadata](CITATION.cff) · [README](README.txt).

## Use and limitations

This is a manufactured constant-stress, affine geometry check. It verifies a stress/area transformation, not whether a particular constitutive law produces the prescribed stress, whether a material field is identifiable, or whether an inverse solver is accurate. A nonuniform face requires numerical integration of local PN over reference surface elements; unweighted nodal means are only justified for suitable uniform sampling. Compare the same reaction sign convention and measured force components. In an imaging experiment, geometry, face orientation and force measurement may be uncertain. Nearly singular deformation gradients require additional conditioning checks. For clinical or experimental validation, these synthetic identities are necessary checks, not sufficient evidence.

Related: [PI-UNet publication](/publications/pi-unet/) and [stress-constrained UNet overview](/research/library/stress-constrained-unet/). This educational resource is maintained on Amirreza Asadi's research site; it is not a separately peer-reviewed publication.
