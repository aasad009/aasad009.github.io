---
layout: research-topic
permalink: /research/library/boundary-face-traction-quadrature-benchmark/
alternate_url: /fa/research/library/boundary-face-traction-quadrature-benchmark/
lang: en
dir: ltr
title: "Boundary face traction quadrature on nonuniform meshes: a runnable verification"
description: "Verify area-weighted mean reference traction and resultant force on a nonuniform triangulated face using an affine manufactured vector field."
kicker: Reproducible mechanics tools
lede: "An arithmetic average of local stress samples need not equal the measured resultant force divided by the loaded area."
---

## What does a mean boundary traction measure?

[Asadi and Laksari (2026), Stress-Constrained Physics-Informed UNet for Voxel-Wise Multiparameter Hyperelastic Inversion in Volumetric Medical Imaging](https://doi.org/10.1007/s10439-026-04321-4), *Annals of Biomedical Engineering*, uses mean boundary reaction information alongside equilibrium in synthetic volumetric inversion benchmarks (Methods, Eqs. 5–8). The site author is a coauthor. This separate verification example concerns reference-face quadrature on a nonuniform surface mesh, not the paper's regular voxel-grid implementation or its reported results.

For prescribed first Piola–Kirchhoff traction t = PN, with N the outward reference normal, the reference-area mean is the integral of t over the loaded reference face divided by its area A. The resultant force is that integral itself. On a planar triangle of area A_e with linearly interpolated nodal traction vectors t_1, t_2, t_3, the exact integral of the interpolant is A_e (t_1 + t_2 + t_3)/3. Sum those element integrals before dividing by total area. This is not the same as averaging triangle means without weights on a nonuniform mesh.

## Manufactured verification

Use a 10 × 10 mm planar reference face with rectangular strips of width 2 and 8 mm, each subdivided into two triangles. Prescribe a signed vector traction in kPa at coordinates (x,y) in mm:

```
t(x,y) = (2 + 0.6x, -1 + 0.2y, 0.1x - 0.2y)
```

Analytic integration over the square gives mean traction (5, 0, -0.5) kPa. Multiplying by 100 mm² and converting 1 kPa·mm² = 0.001 N yields resultant (0.5, 0, -0.05) N.

| Method | First component of mean (kPa) | First component of force (N) |
|---|---:|---:|
| Analytic integral | 5.0 | 0.50 |
| Area-weighted triangular integration | 5.0 | 0.50 |
| Equal-weight mean of triangle means | 4.1 | 0.41 |

The equal-weight estimate is 18% low in this synthetic example; it overrepresents the narrower strip. Moving the split changes the unweighted estimate even though the underlying field and loaded area remain identical. The area-weighted estimate is invariant for this affine field. Equal-area triangles are a special case where equal triangle weights are appropriate.

## Run and adapt

Download [face-quadrature.js](face-quadrature.js) and run with Node.js, no dependencies:

```sh
node face-quadrature.js
node face-quadrature.js 5
node face-quadrature.js --test
```

The optional argument is the strip split position in mm. The exported integrate function accepts non-overlapping 3D planar triangles, each with three reference vertices (mm) and three already-oriented traction vectors (kPa). It returns total area, weighted mean, resultant force and unweighted comparison. The mathematical core passed 16 executed checks, including analytic vector integration, remeshing invariance, a tilted geometric triangle and invalid input rejection. Node CLI integration was not independently run during staging.

[README](README.txt) · [Software license](LICENSE.txt) · [Citation metadata](CITATION.cff)

## Practical limitations

The code assumes a valid nonoverlapping mesh covering the loaded reference face, linear interpolation of known signed tractions on each flat triangle, consistent units and no unresolved edge contributions. It does not detect overlapping triangles, compute normals or stresses from deformation, integrate curved elements exactly, or recover missing values. Reversing triangle vertices does not flip an input traction that was already oriented; if deriving traction from stress, orient the normal explicitly. Higher-order stress variation or curved geometry requires suitable quadrature and convergence checks. A sensor measures the net load transmitted through its load path; a finite-element reaction from discrete virtual work may differ from a postprocessed stress integral even with correct quadrature. Compare the appropriate reaction component and actual loaded area. Neither agreement with this analytic test nor a matched resultant establishes local material identifiability or experimental accuracy.

For independent background on consistent finite-element recovery of distributed tractions, see [Haber (1985), A consistent finite element technique for recovery of distributed reactions and surface tractions](https://doi.org/10.1002/nme.1620211106), *International Journal for Numerical Methods in Engineering*, 21, 2013–2025. See also [Computing consistent reaction forces (FEniCSx numerical tour)](https://bleyerj.github.io/comet-fenicsx/tips/computing_reactions/computing_reactions.html) for an illustration of the virtual-work versus postprocessed stress distinction.

Related: [finite-strain traction verification](/research/library/finite-strain-traction-benchmark/), [reaction moments](/research/library/reaction-moments-mechanical-digital-twin/), [original PI-UNet publication](/publications/pi-unet/). This is an author-associated educational software resource, not a separate peer-reviewed publication.
