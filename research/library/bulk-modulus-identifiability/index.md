---
layout: research-topic
permalink: /research/library/bulk-modulus-identifiability/
alternate_url: /fa/research/library/bulk-modulus-identifiability/
lang: en
dir: ltr
title: "Can nearly incompressible hyperelastic experiments identify bulk modulus?"
description: "Derive hydrostatic bulk-modulus sensitivity for a split hyperelastic energy and quantify how pressure and volume measurement errors bound the estimated modulus."
kicker: Mechanics reference library
lede: "A large bulk modulus is often prescribed to approximate incompressibility. Measuring it independently is a different inverse problem, requiring informative volumetric observations."
---

This author-associated educational guide uses a transparent analytical example, not new experimental findings.

## Distinguish an assigned penalty from a measured material property

For a compressible isotropic hyperelastic solid, let F be the deformation gradient, J = det F > 0 the volume ratio, and F̄ = J^(−1/3) F the isochoric deformation gradient. Consider the particular additive energy per unit reference volume

**W(F) = Wiso(F̄) + K(J − 1)²/2**, with K > 0.

This quadratic volumetric term is one modeling choice. At fixed F its Cauchy stress contribution follows from dJ/dF = J F^(−T): the first Piola contribution is K(J − 1) J F^(−T), and the Cauchy contribution is K(J − 1) I. Thus the sensitivity of the mean Cauchy stress to K is J − 1. The isochoric contribution is traceless for this split. The volumetric contribution vanishes in stress at J = 1, regardless of K. The constitutive tangent to a volumetric perturbation need not vanish there.

In a prescribed homogeneous pure dilation or compression, F = J^(1/3) I, the isochoric stress vanishes for an isotropic stress-free reference law. Define positive compressive pressure p = −tr(σ)/3 and compression d = 1 − J. Then **p = Kd**. Under this specific energy, exact pressure and nonzero volume compression determine K = p/d. A simple shear deformation with J = 1 cannot do so through this fixed-deformation stress observation, even if the shear amplitude is large.

This does not mean every experiment involving a nearly volume-preserving specimen is insensitive to K: deformation fields may change when K changes under force or mixed boundary conditions. For those cases differentiate the full forward observation operator, including the equilibrium solution, rather than holding F fixed.

## Worked example: a small volume change can make K poorly constrained

Suppose measured compressive pressure pₘ and volume compression dₘ have independent deterministic error bounds εp and εd. For the quadratic law, assume positive true pressure and compression, and pₘ > εp. If dₘ > εd, all compatible positive moduli lie in the interval

**(pₘ − εp)/(dₘ + εd) ≤ K ≤ (pₘ + εp)/(dₘ − εd).**

The endpoints follow directly from the monotonicity of p/d in its positive numerator and denominator. If dₘ ≤ εd, arbitrarily small positive true compression is allowed, and the observations alone impose no finite upper bound on K.

For illustration take central observations generated at K = 1000 kPa, pressure uncertainty ±0.2 kPa and absolute volume-ratio uncertainty ±0.001 (0.1 percentage point). The following intervals are computed from the bounded-error model; they are not confidence intervals or measured tissue properties.

| Measured compression dₘ | Pressure pₘ (kPa) | Compatible K (kPa) |
| ---: | ---: | ---: |
| 0.0100 | 10.0 | 891–1133 |
| 0.0020 | 2.0 | 600–2200 |
| 0.0005 | 0.5 | 200–unbounded |

Even with the same nominal modulus and absolute instrument tolerances, the compatible range widens as the volume change becomes less distinguishable from measurement error. A useful pressure or displacement measurement must therefore resolve the relevant volumetric signal, not merely a large distortional strain.

## Experimental and numerical implications

- Separate the intended bulk response from the shear response. A calibrated shear modulus and an assumed Poisson ratio are not independent evidence of the bulk modulus.
- Measure pressure and volume using an appropriate hydrostatic or volumetric compression setup. If using confined compression or a different boundary configuration, account for shear stresses, friction, fixture compliance and specimen geometry through a suitable forward model; do not substitute an axial force for hydrostatic pressure without justification.
- Check the pressure and volume error budgets jointly. For imaging-derived J, registration, differentiation, spatial resolution and smoothing can produce errors that are correlated and spatially varying.
- Validate the selected volumetric energy over the relevant range of J. A small-strain modulus alone does not establish the finite-volume response or stability at extreme compression. Check finite-element convergence and suitable mixed formulations or other locking remedies separately from calibration.

Anssari-Benam and Saccomandi (2025) develop two compressible extensions of an incompressible constitutive family and compare responses against existing multiaxial experimental datasets. Their distinction between alternative forms of the deviatoric energy illustrates why the simple split above is an assumption, not a universal description of compressible solids.

## Connection to voxel-wise hyperelastic inversion

In their published PI-UNet study, Asadi and Laksari (2026) use nearly incompressible Mooney–Rivlin elasticity with a homogeneous prescribed bulk modulus in the synthetic finite-element benchmarks. The learned outputs are the two spatially varying shear-related coefficients C10 and C01; see Materials and Methods, equations (3)–(5), and the benchmark description. Their inversion is not a demonstrated spatial reconstruction of bulk modulus. The example above explains why extending a shear-focused inversion to an additional unknown K requires separate identifiability and measurement analysis. It does not reproduce the study's numerical results or establish clinical validity.

## References

- Asadi, A., and Laksari, K. (2026). Stress-Constrained Physics-Informed UNet for Voxel-Wise Multiparameter Hyperelastic Inversion in Volumetric Medical Imaging. Annals of Biomedical Engineering. [DOI](https://doi.org/10.1007/s10439-026-04321-4) · [Publication overview](/publications/pi-unet/). Original work by the site author and his coauthor.
- Anssari-Benam, A., and Saccomandi, G. (2025). Large Isotropic Elastic Deformations: On a Comprehensive Model to Correlate the Theory and Experiments for Compressible Rubber-Like Materials. Journal of Elasticity, 157, 31. [DOI](https://doi.org/10.1007/s10659-025-10122-y).
- [Abaqus documentation: Hyperelastic Behavior of Rubberlike Materials](https://docs.software.vt.edu/abaqusv2026/English/SIMACAEMATRefMap/simamat-c-hyperelastic.htm), sections on compressibility and volumetric tests.

Related: [Pressure-free stress fingerprints](/research/library/pressure-free-stress-fingerprints/), [Displacement gradients](/research/library/registration-displacement-to-deformation-gradient/), [Noise-aware inverse problems](/research/library/noise-aware-inversion/), [All research guides](/research/library/).
