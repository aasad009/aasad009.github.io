---
layout: research-topic
permalink: /research/library/gent-locking-domain/
alternate_url: /fa/research/library/gent-locking-domain/
lang: en
dir: ltr
title: "Gent hyperelasticity: locking limits under uniaxial, biaxial and shear loading"
description: "Derive Gent model admissibility for uniaxial, equibiaxial and simple shear deformation, with a worked stress amplification example and a finite-element domain check."
kicker: Mechanics reference library
lede: "A Gent parameter pair fitted to one loading mode may be undefined under another. Check the deformation domain before comparing residuals."
---

This author-associated educational guide contains analytical examples, not newly measured material properties or a peer-reviewed study.

## What locks in the Gent model?

For an incompressible isotropic hyperelastic solid with deformation gradient F, let B = FFᵀ and I₁ = tr(B). Set A = I₁ − 3. The classical Gent energy is

**W = −(μ Jₘ/2) ln(1 − A/Jₘ)**,

where μ > 0 is the infinitesimal shear modulus and Jₘ > 0 is dimensionless. Its domain requires A < Jₘ. Define the dimensionless margin m = 1 − A/Jₘ. A zero margin is a constitutive singularity, not the numerical prediction of material fracture. Negative margins are outside the real-valued energy domain.

Under incompressibility, the Cauchy stress is σ = −p I + (μ/m) B, where p is the constraint pressure. Consequently, differences of principal Cauchy stresses are μ(λᵢ² − λⱼ²)/m. The corresponding Neo-Hookean law with the same μ has the same stress differences without the factor 1/m. Their ratio is therefore 1/m for nonzero differences at the same prescribed deformation. This factor also applies to homogeneous traction-free uniaxial and equibiaxial nominal stresses relative to the corresponding Neo-Hookean prediction, since the geometric conversion is unchanged.

As Jₘ tends to infinity, W tends to μA/2; for finite Jₘ, an experiment with A/Jₘ very small may give little evidence about limiting extensibility even if μ is well determined.

## The loading mode determines the admissible range

| Homogeneous loading | Principal stretches or deformation | A = I₁ − 3 |
| --- | --- | --- |
| Uniaxial, traction-free sides | (λ, λ^−1/2, λ^−1/2) | λ² + 2/λ − 3 |
| Equibiaxial, traction-free thickness | (λ, λ, λ^−2) | 2λ² + λ^−4 − 3 |
| Simple shear | F = I + k e₁ ⊗ e₂ | k² |

Here λ > 0 and k is engineering shear. For simple shear the domain is exactly &#124;k&#124; < √Jₘ, and the shear Cauchy stress is μk/(1 − k²/Jₘ). The same kinematic admissibility condition applies to local states regardless of how their boundary forces are measured.

For a deliberately illustrative value Jₘ = 3, compare uniaxial and equibiaxial stretch at identical λ. The table gives the first-invariant increment and the stress amplification relative to Neo-Hookean at fixed μ.

| λ | A, uniaxial | A, equibiaxial | Amplification, uniaxial | Amplification, equibiaxial |
| ---: | ---: | ---: | ---: | ---: |
| 1.10 | 0.0282 | 0.1030 | 1.0095 | 1.0356 |
| 1.25 | 0.1625 | 0.5346 | 1.0573 | 1.2168 |
| 1.50 | 0.5833 | 1.6975 | 1.2414 | 2.3033 |

The equibiaxial response shows stronger strain stiffening at these stretches because it approaches the first-invariant limit more rapidly. The λ = 1.50 biaxial example is hypothetical and is not one of the atlas preprint's embedded biaxial test points. These ratios assume exact prescribed homogeneous deformation and matched μ; they are not force amplification predictions for arbitrary heterogeneous specimens or independently refitted models.

## A domain-wide check before calibration

For a collection of admissible incompressible deformation states D, compute A_max = max over D of (I₁ − 3), using a supremum for a nonattained bound. On a compact domain, a finite Gent energy at every state requires Jₘ > A_max. A practical positive margin m_min may additionally be imposed for numerical robustness: require Jₘ ≥ A_max/(1 − m_min), with 0 < m_min < 1. This extra margin is an explicit modeling choice, not a universal safety or material constant.

For example, consider all principal stretches in [0.5, 2] whose product is one. In logarithmic stretch coordinates the feasible region is a hexagon in the plane of zero sum. The sum of exponentials defining I₁ is convex, so its maximum occurs at a vertex, all of which are permutations of (2, 1, 0.5) in stretch coordinates. Hence A_max = 4 + 1 + 0.25 − 3 = 2.25. For this continuous domain, Jₘ must exceed 2.25. If one chooses a hypothetical minimum margin of 0.1, Jₘ must be at least 2.5. This analytic bound is independent of mesh discretization.

For a finite-element simulation, evaluate the invariant and margin at integration points throughout the anticipated load history, not merely at imposed boundary stretches. Track the minimum margin in trial and accepted states; reject inadmissible parameter candidates rather than silently clipping the logarithm. Use suitable step control and consistent tangents. In a compressible formulation the relevant invariant may be the isochoric invariant rather than I₁; check the actual energy. A positive locking margin alone does not certify material stability, convergence, experimental feasibility, or suitability for fracture, anisotropy, or rate-dependent response.

## Connection to constitutive model compatibility

Asadi and Laksari's [2026 constitutive compatibility atlas preprint](https://doi.org/10.64898/2026.10.12.758616), Sections 2.1–2.2 and Table 1, includes Gent among seven incompressible isotropic families. It uses reciprocal locking parameter 1/Jₘ as a shape coordinate and excludes Gent states that encounter locking in the prescribed parent domain. The finite-domain calculation above explains why such a restriction matters: an apparent fit on a narrow path is not sufficient to establish a candidate's admissibility over the comparison domain. The illustrative positive-margin criterion and stress ratios are separate teaching calculations, not additional results reported by the preprint.

Grabs and Wirges' 2025 preprint compares multiple constitutive laws, including Gent, using experimental silicone membrane deformation data. Its membrane formulation and calibration procedure differ from the homogeneous examples here; model performance depends on the observations and assumptions, not solely on the presence of a stiffening singularity.

## References

- Gent, A. N. (1996). A New Constitutive Relation for Rubber. *Rubber Chemistry and Technology*, 69(1), 59–61. [DOI](https://doi.org/10.5254/1.3538357).
- Asadi, A., and Laksari, K. (2026). Noise-Aware Constitutive Compatibility Atlas for Hyperelastic Material Characterization. bioRxiv preprint, not peer reviewed. [DOI](https://doi.org/10.64898/2026.10.12.758616) · [Public full text](https://pmc.ncbi.nlm.nih.gov/articles/PMC13742692/) · [Publication overview](/publications/constitutive-compatibility-atlas/).
- Grabs, C., and Wirges, W. (2025). Data-Driven Approach to Hyperelastic Membranes. arXiv preprint. [arXiv:2504.07120](https://arxiv.org/abs/2504.07120).

Related: [Constitutive model selection](/research/library/constitutive-model-selection/), [Additional loading for model discrimination](/research/library/model-discrimination/), [all research guides](/research/library/).
