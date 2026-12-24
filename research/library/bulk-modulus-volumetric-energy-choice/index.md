---
layout: research-topic
permalink: /research/library/bulk-modulus-volumetric-energy-choice/
alternate_url: /fa/research/library/bulk-modulus-volumetric-energy-choice/
lang: en
dir: ltr
title: "Does the same bulk modulus imply the same finite-volume hyperelastic response?"
description: "Compare two volumetric hyperelastic energies at equal reference bulk modulus, derive hydrostatic pressures, and check finite-volume model sensitivity."
kicker: Mechanics reference library
lede: "A shared infinitesimal bulk modulus does not determine the pressure response at finite volume changes."
---

This educational guide on Amirreza Asadi's research website accompanies his coauthored work on nearly incompressible inverse mechanics. The examples are independent constitutive calculations, not results from the original study.

## Specify the volumetric energy, not only the modulus

Consider an isotropic hyperelastic solid with energy per reference volume W = W_iso + U(J), where J = det F > 0 and the isochoric contribution depends only on the volume-preserving part of F. In a pure homogeneous dilation F = J^(1/3) I, the isochoric part does not contribute stress. Use positive pressure for compression: p = −tr(σ)/3 = −U′(J), where σ is Cauchy stress. The volumetric first Piola stress is J U′(J) F^(−T).

For a stress-free reference, U′(1) = 0; the infinitesimal bulk modulus is K = U″(1) > 0. Compare two standard energy choices, as listed in Ahmadi et al. (2025), equations 2.10a–b:

* Quadratic: U_Q = K (J − 1)² / 2.
* Log-barrier form: U_B = K (J² − 1 − 2 ln J) / 4.

Their hydrostatic pressures are respectively p_Q = K(1 − J) and p_B = K(1/J − J)/2. Both have zero pressure and slope dp/dJ = −K at J = 1. Yet their exact signed pressure difference is

**p_B − p_Q = K (J − 1)² / (2J).**

For J < 1 the barrier form predicts a larger compressive pressure; for J > 1 it predicts a smaller tensile magnitude. The local pressure slope with respect to J is −K for Q and −K(1 + J⁻²)/2 for B. If a tangent bulk modulus is defined with logarithmic volumetric strain, use −J dp/dJ instead; it agrees with K at J = 1 but differs at finite J. State the definition when reporting a finite-strain modulus.

## Worked hydrostatic comparison

The following illustrative K = 100 kPa is not a fitted biological material constant. The values are in kPa; negative p indicates hydrostatic tension.

| Volume ratio J | Quadratic p | Barrier p | Signed difference |
|---:|---:|---:|---:|
| 0.80 | 20.0000 | 22.5000 | 2.5000 |
| 0.95 | 5.0000 | 5.1316 | 0.1316 |
| 0.99 | 1.0000 | 1.0051 | 0.0051 |
| 1.00 | 0.0000 | 0.0000 | 0.0000 |
| 1.05 | -5.0000 | -4.8810 | 0.1190 |
| 1.20 | -20.0000 | -18.3333 | 1.6667 |

At J = 0.95 the difference is only 0.1316 kPa; at J = 0.80 it is 2.5 kPa. For a hypothetical pressure-discrepancy tolerance of 0.2 kPa and exact J, the same prescribed K would not distinguish these particular predictions at 0.95, but would at 0.80. This is not a statistical rejection threshold, and it does not establish separation between entire model families if K is allowed to refit. For a genuine discrimination study, compare all admissible K values under a common uncertainty model and check volume measurement errors. Large volume compression may be inappropriate or physically unreachable for dense hydrated tissue.

The energies also differ in their limits: the quadratic energy and compressive pressure stay finite as J approaches zero; the barrier energy and compressive pressure diverge. Positive curvature in J alone is not a full three-dimensional stability or polyconvexity proof for the entire constitutive law.

## Reproduce the material-point check

```python
from math import log
K = 100.0  # kPa
Uq = lambda J: K*(J-1)**2/2
Ub = lambda J: K*(J*J-1-2*log(J))/4
pq = lambda J: K*(1-J)
pb = lambda J: K*(1/J-J)/2
h = 1e-5
for J in [0.5, 0.7, 0.8, 0.9, 0.95, 0.99, 1,
          1.01, 1.05, 1.1, 1.2, 1.5, 2]:
    for U, p in [(Uq, pq), (Ub, pb)]:
        assert abs(-(U(J+h)-U(J-h))/(2*h)-p(J)) < 1e-6
    assert abs(pb(J)-pq(J)-K*(J-1)**2/(2*J)) < 1e-10
```

Centered energy differences verify both pressure expressions; no commercial solver or physical experiment is used here.

## Relevance to nonlinear inverse elastography

Asadi and Laksari's published PI-UNet study used a nearly incompressible Mooney–Rivlin formulation with a prescribed homogeneous bulk modulus across its synthetic three-dimensional benchmarks. The inferred spatial fields were the two shear-related constitutive coefficients, not a recovered volumetric energy law. The paper's methods and limitations distinguish that controlled setting from broader constitutive and experimental validation.

When adapting such a formulation to data with appreciable volumetric changes, specify U(J), check the pressure sign and stress measure, verify the material tangent, and assess whether the available volume and reaction measurements constrain the chosen volumetric law. A hydrostatic material-point calculation does not demonstrate that a particular imaging experiment can identify this law. Porous flow, fluid exchange, rate dependence, uncertain reference volume and cavitation may invalidate a purely elastic volumetric model. Near-incompressible numerical conditioning also requires suitable discretization or mixed formulations.

## References and related guides

* Asadi, A., & Laksari, K. (2026). Stress-Constrained Physics-Informed UNet for Voxel-Wise Multiparameter Hyperelastic Inversion in Volumetric Medical Imaging. Annals of Biomedical Engineering. Published journal article. [DOI: 10.1007/s10439-026-04321-4](https://doi.org/10.1007/s10439-026-04321-4) · [Paper summary](/publications/pi-unet/).
* Ahmadi et al. (2025). Plane stress finite element modelling of arbitrary compressible hyperelastic materials. Acta Mechanica. [DOI: 10.1007/s00707-025-04310-z](https://doi.org/10.1007/s00707-025-04310-z), Section 2, equations 2.10a–b.
* Eisenträger et al. (2025). Implementation of isotropic hyperelastic material models: a »template« approach. Acta Mechanica 236, 1899–1934. [DOI: 10.1007/s00707-025-04235-7](https://doi.org/10.1007/s00707-025-04235-7), Section 4.2.
* Related: [Bulk modulus identifiability](/research/library/bulk-modulus-identifiability/), [plane-stress thickness elimination](/research/library/plane-stress-hyperelastic-thickness-stretch/), [volume-ratio checks](/research/library/uniaxial-volume-ratio-incompressibility-check/).

[Return to the mechanics reference library](/research/library/).
