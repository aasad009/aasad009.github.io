---
layout: research-topic
permalink: /research/library/pressure-offset-face-reaction-benchmark/
alternate_url: /fa/research/library/pressure-offset-face-reaction-benchmark/
lang: en
dir: ltr
title: "Can a net reaction force determine incompressible pressure? A runnable verification"
description: "A manufactured finite-strain box example showing why closed-boundary force sums cannot resolve a uniform pressure offset, but signed face-resolved measurements can."
kicker: Reproducible mechanics tools
lede: "A vanishing global force residual is not evidence that the hydrostatic pressure has been determined."
---

## The observation matters

The published study by Amirreza Asadi and Kaveh Laksari (2026), [Stress-Constrained Physics-Informed UNet for Voxel-Wise Multiparameter Hyperelastic Inversion in Volumetric Medical Imaging](https://doi.org/10.1007/s10439-026-04321-4), *Annals of Biomedical Engineering*, uses displacement-derived volumetric strain inputs, first Piola–Kirchhoff stress equilibrium and boundary reaction information in controlled synthetic inversion benchmarks. The site author is a coauthor. The following is an independent educational verification of a limiting incompressible model, **not a reproduction of the paper's nearly incompressible formulation** or evidence of an error in it.

In exact incompressibility, with homogeneous affine deformation F and det F = 1, the Neo-Hookean first Piola stress is P = μF − p F⁻ᵀ. Here p is the incompressibility multiplier, not a material coefficient. Adding a spatially constant offset Δp shifts the stress by −Δp F⁻ᵀ. For an affine deformation this is a constant tensor; its reference divergence is zero. In fact, for sufficiently smooth compatible nonaffine F with det F = 1, the Piola identity also gives Div(cof F) = 0. The hydrostatic shift need not preserve individual prescribed tractions. Summing force vectors over the entire closed boundary cancels the shift, whereas signed traction on a known face generally changes.

## Manufactured example

Take a 10 mm reference cube, stretches (1.25, 1, 0.8), μ = 10 kPa, and p = 0 or 8 kPa. On a face with reference area A and outward normal ±eᵢ, the normal force component is ±A(μλᵢ − p/λᵢ). Convert kPa·mm² to N by multiplying by 0.001.

| Observation | p = 0 kPa | p = 8 kPa |
| --- | ---: | ---: |
| Signed positive x-face force (N) | 1.25 | 0.61 |
| Net signed force over the six faces (N) | (0, 0, 0) | (0, 0, 0) |

The x-face pressure sensitivity is −0.08 N/kPa. With known stretches and μ, and independent Gaussian force noise of standard deviation 0.02 N, the local pressure standard deviation from this one observation is 0.25 kPa. The closed-surface net force has zero pressure information; it cannot be substituted for the face measurement.

For arbitrary linear combinations of the signed face components, the code computes each observation's pressure slope a and baseline force b. With independent errors of standard deviation s, the weighted estimate is Σ a(y−b)/s² divided by Σ a²/s²; the latter denominator is scalar Fisher information. If it is zero, the pressure offset is unidentifiable. Correlated measurements need a full covariance, and uncertain μ or stretches require joint sensitivity analysis.

## Run the verification

Download [pressure-offset.js](pressure-offset.js) and run with Node.js (no dependencies).

```sh
node pressure-offset.js
node pressure-offset.js --test
```

The exported functions accept three reference side lengths (mm), three positive diagonal stretches with product one, μ and p (kPa), and arbitrary weighted sums of signed face force components. Face order is x−, x+, y−, y+, z−, z+. Component indices are 0, 1, 2. The test suite checks net force cancellation, single-face recovery, analytic sensitivity, uncertainty and invalid inputs. The mathematical core passed 17 checks in V8 during staging; the Node.js CLI and site build have not been independently tested.

[README](README.txt) · [Software license](LICENSE.txt) · [Citation metadata](CITATION.cff)

## Limitations and further reading

A uniform pressure offset is a gauge freedom only insofar as the boundary conditions and observation operator permit it. With known traction on an appropriate face, pressure is constrained. Fully prescribed displacement, incomplete force data, unknown material coefficients and a finite bulk modulus are different problems. The calculation does not estimate a heterogeneous pressure field, simulate image noise, validate a clinical method or determine the absolute pressure in a compressible constitutive model. It assumes known homogeneous affine deformation and exact volume preservation. The closed-boundary balance is still valuable as a consistency check.

For contemporary independent context on combining boundary displacement and reaction observations in hyperelastic law identification, see [Regazzoni (2026), Hyperelastic constitutive model discovery with differentiable finite elements and structure-preserving neural networks](https://doi.org/10.1007/s00466-026-02850-2), *Computational Mechanics* 78, 2415–2439. This is related methodological work, not validation of the present calculation.

Related: [finite-strain boundary traction verification](/research/library/finite-strain-traction-benchmark/), [pressure-free stress fingerprints](/research/library/pressure-free-stress-fingerprints/), [boundary nuisance parameters](/research/library/boundary-nuisance-parameter-identifiability/), [original PI-UNet publication](/publications/pi-unet/). This author-associated software resource is not a separate peer-reviewed publication.
