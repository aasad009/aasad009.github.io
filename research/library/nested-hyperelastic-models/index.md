---
layout: research-topic
permalink: /research/library/nested-hyperelastic-models/
alternate_url: /fa/research/library/nested-hyperelastic-models/
lang: en
dir: ltr
title: "Nested hyperelastic models: when parameter bounds change compatibility"
description: "A worked Neo-Hookean and Mooney–Rivlin example showing why exact model nesting depends on admissible parameter supports, observation operators and tolerance."
kicker: Mechanics reference library
lede: "A richer strain-energy formula need not contain the smaller model after parameter constraints are imposed."
---

This educational guide is associated with the site author's research. The derivation below is a standalone illustrative calculation, not a reported experiment or a new peer-reviewed study.

## What must be nested?

A constitutive family consists of an energy function **and** its admissible parameter set. Write its observation set as R = {g(θ): θ admissible}, where g is the forward map for a particular experiment. If R_A is a subset of R_B, every observation compatible with A is also compatible with B, provided both use the same discrepancy and tolerance. This follows because every feasible witness in A has a matching witness in B. For an infimum-based distance to these sets, the distance to B cannot exceed the distance to A.

The inclusion must hold for the actual supports and observation map, not merely for the unconstrained energy formulas. Conversely, failure of a restricted family does not imply failure of a richer family. Passing both tests does not establish which energy is physically correct, nor which extrapolates better.

## Worked example: Neo-Hookean inside Mooney–Rivlin

For an incompressible isotropic solid let I₁ and I₂ be the first and second invariants of the deformation tensor. Write the Neo-Hookean energy as W = c(I₁ − 3) and the two-parameter Mooney–Rivlin energy as W = C₁(I₁ − 3) + C₂(I₂ − 3). All coefficients have stress units.

The mapping C₁ = c, C₂ = 0 gives identical energies, stresses and predictions under identical mechanics. Thus the Neo-Hookean family is embedded if the richer admissible support includes this mapping for every allowed c.

For homogeneous uniaxial extension with axial stretch λ and traction-free lateral faces, the principal stretches are (λ, λ^−1/2, λ^−1/2). The axial nominal stress is

P = 2(C₁ + C₂/λ)(λ − λ^−2).

For λ > 1, define a transformed observation q = P/[2(λ − λ^−2)]. Then q = C₁ + C₂/λ. This is a convenient transformation for the following calculation, not a recommendation to divide noisy stress measurements close to λ = 1.

Consider a Neo-Hookean target c = 5 kPa measured without error at λ = 1.2 and 1.5. Both transformed target values are 5 kPa. If the Mooney–Rivlin support permits C₂ = 0 and C₁ = 5 kPa, the target is exactly reproduced.

Now impose a hypothetical calibration constraint C₂ ≥ 1 kPa and C₁ ≥ 0. The two predictions must differ by C₂(1/1.2 − 1/1.5) = C₂/6, at least 1/6 kPa. Since the target values are equal, at least one prediction must deviate by at least 1/12 kPa. This lower bound is attained at C₁ = 4.25 kPa and C₂ = 1 kPa.

| Stretch | Target q (kPa) | Restricted MR q (kPa) | Absolute discrepancy (kPa) |
| ---: | ---: | ---: | ---: |
| 1.2 | 5.00000 | 5.08333 | 0.08333 |
| 1.5 | 5.00000 | 4.91667 | 0.08333 |

With the illustrative maximum absolute discrepancy in q, the restricted Mooney–Rivlin family fails a 0.05 kPa tolerance but passes a 0.10 kPa tolerance. The Neo-Hookean target passes both. At only one stretch, a suitable C₁ can instead compensate for C₂ ≥ 1 kPa. The additional stretch exposes the constraint.

The numerical bound uses a deliberately simplified observation metric, exact stretches and noiseless target values. A fixed tolerance in transformed q corresponds to different absolute stress tolerances at different stretches. Real calibration should propagate measurement uncertainty through the observation operator and account for force, geometry and stretch errors.

## What to check before imposing hierarchy closure

1. Derive the parameter embedding, including limiting cases. An asymptotic limit need not be an admissible finite parameter value.
2. Verify that the mapped parameters satisfy the richer family's scale and shape bounds and every stability or domain constraint.
3. Use the same boundary conditions, stress measure, experimental observation operator and discrepancy definition across families.
4. If sampling or numerical optimization misses a valid embedded witness, distinguish that numerical failure from physical incompatibility. Test exact embeddings directly rather than relying only on a coarse parameter grid.
5. Report the whole compatible family set separately from any secondary simplicity preference.

Stability is a separate requirement from goodness of fit. For example, Yan and colleagues (2026) incorporate checks of material stability into an equilibrium-constrained hyperelastic calibration framework. Such constraints should be evaluated consistently before claiming nesting in a restricted admissible library.

## Connection to the constitutive compatibility atlas

The public 2026 preprint by Asadi and Laksari defines a family using its energy and parameter support, represents seven incompressible isotropic families in a common deformation-response domain, and closes compatibility labels under exact embeddings. Its methods distinguish the response-to-response construction metric from the candidate-centered observation score used for inference. Its reported hierarchy includes Neo-Hookean within Mooney–Rivlin. The hypothetical lower bound on C₂ above is not the preprint's support or tolerance; it illustrates why changing support can change the validity of that inclusion. Neither this example nor the preprint establishes adequacy for arbitrary anisotropic, compressible, viscoelastic or damage models.

## References

- Asadi, A., and Laksari, K. (2026). Noise-Aware Constitutive Compatibility Atlas for Hyperelastic Material Characterization. bioRxiv preprint, not peer reviewed. [DOI 10.64898/2026.10.12.758616](https://doi.org/10.64898/2026.10.12.758616) · [PubMed](https://pubmed.ncbi.nlm.nih.gov/42999324/) · [Publication overview](/publications/constitutive-compatibility-atlas/).
- Yan et al. (2026). An Equilibrium Constrained Genetic Algorithm (ECGA) calibration framework for isotropic hyperelastic constitutive models with application to an elastomeric foam material. Computer Methods in Applied Mechanics and Engineering. [DOI](https://doi.org/10.1016/j.cma.2026.118978).

Related: [Constitutive model selection and adequacy](/research/library/constitutive-model-selection/), [Discriminating hyperelastic laws through additional loading](/research/library/model-discrimination/), [all research guides](/research/library/).
