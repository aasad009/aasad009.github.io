---
layout: research-topic
permalink: /research/library/residual-set-reference-length/
alternate_url: /fa/research/library/residual-set-reference-length/
lang: en
dir: ltr
title: "How does residual set change the reference length in hyperelastic calibration?"
description: "Distinguish a shifted unloaded reference length from a loss of elastic stiffness by measuring recovery and using a local stress-strain sensitivity example."
kicker: Mechanics reference library
lede: "Residual deformation after unloading can make a material appear softer when the original gauge length is used. An unloaded reference measurement helps separate geometry from constitutive response."
---

## A change in reference is not necessarily a change in modulus

After cyclic loading, an elastomer may retain a nonzero strain when its external force returns to zero. This residual set is not automatically permanent: delayed viscoelastic recovery, temperature changes, grip slip or a changing gauge region can contribute. Record the unloaded length and the elapsed recovery time, rather than assuming every force-free configuration is identical to the original one.

The distinction matters in constitutive modeling. Franus and Jemioło ([Materials, May 2026](https://doi.org/10.3390/ma19101927)) developed a dissipative fiber-reinforced hyperelastic model and identified permanent deformation as a limitation of their formulation. An independent experimental study of elastomeric bearings ([Buildings, 2026](https://doi.org/10.3390/buildings16214472), Section 6.2 and conclusions) likewise reports both cyclic softening and residual set. Those observations motivate measuring the unloaded reference separately; neither paper establishes a universal residual-strain correction.

The [experimental-design study by Asadi and Laksari (2025)](https://doi.org/10.1016/j.jmbbm.2025.107104), coauthored by this site's author, derives stress sensitivities for deformation-controlled hyperelastic tests (Methods 2.1–2.2, Table 2). If the reference state evolves, that evolution needs to be accounted for in the observation model before applying the same sensitivity-design principle. The published study does not validate a permanent-set constitutive law.

## Worked example: a shifted zero-stress intercept

Let L₀ denote the original gauge length, and Lᵣ the force-free length at a specified recovery time. Define engineering strain e = (L − L₀)/L₀ and residual strain r = (Lᵣ − L₀)/L₀. The engineering strain relative to the recovered length is exactly (e − r)/(1 + r).

For a local illustrative model near the recovered configuration, write original-area nominal stress P = K(e − r). Here K is the local slope in the original strain coordinate, in kPa. This affine approximation is not a finite-strain elastoplastic law, and it does not represent the evolution of r. If a modulus is defined per unit recovered-reference strain while keeping the same stress normalization, it equals K(1 + r).

Take K = 300 kPa and r = 0.05. The following predictions are synthetic, not measured:

| Original engineering strain | Nominal stress (kPa) | Apparent secant slope P/e (kPa) |
| --- | --- | --- |
| 0.06 | 3.00 | 50.00 |
| 0.08 | 9.00 | 112.50 |
| 0.10 | 15.00 | 150.00 |

The secant slope through the original origin varies with strain even though the local slope K is constant. At e = 0.08, the apparent slope is 112.5 kPa instead of 300 kPa. A single loaded measurement cannot distinguish a shift in zero-stress strain from a change in slope.

For parameters (K, r), the sensitivity row of this local model is (e − r, −K). Two distinct strains produce a determinant K(e₂ − e₁), equal to 6 kPa for the first two rows above. Under the assumed affine model, slope and intercept are therefore locally identifiable from two distinct observations. With a short strain interval and noisy forces, the intercept estimate may nevertheless be poor. An independent measurement of Lᵣ directly constrains r and tests the shifted-reference hypothesis rather than merely fitting it.

## A practical measurement protocol

- Measure the original gauge length and cross-section under a documented low-load or force-free condition. Use specimen markers or local imaging rather than grip displacement alone.
- Record loading, unloading and recovery with the same force and length calibration. Measure the unloaded length at multiple specified recovery times. Distinguish observed residual strain from the asymptotic permanent set, which may remain uncertain.
- Compare local reloading slopes at matched strain relative to the recovered reference and under comparable rate, temperature and loading history. A difference in slope is not by itself a unique measure of damage.
- If calibrating a finite-strain model, explicitly choose the stress normalization and reference configuration; a change of reference generally affects areas and deformation gradients. For evolving inelastic deformation, use an appropriate internal-variable formulation and include its state evolution in the inverse problem.
- Reserve a separate loading and recovery history for validation. A uniaxial residual-length measurement alone cannot recover a general three-dimensional inelastic deformation tensor.

## Related reading

- Asadi, A., and Laksari, K. (2025). Optimal experimental design for repeatable hyperelastic material characterization. Journal of the Mechanical Behavior of Biomedical Materials, 170, 107104. [DOI](https://doi.org/10.1016/j.jmbbm.2025.107104).
- Franus, A., and Jemioło, S. (2026). Quasi-static deformations of fiber-reinforced materials based on hyperelasticity. Materials, 19(10), 1927. [DOI](https://doi.org/10.3390/ma19101927).
- [Shear behavior of low-damping steel-reinforced elastomeric bearings: experimental characterization and simplified nonlinear finite element modeling strategies](https://doi.org/10.3390/buildings16214472) (2026).
- [Preconditioning and stress softening](/research/library/mullins-preconditioning-identifiability/).
- [Hold-time effects in hyperelastic calibration](/research/library/hold-time-hyperelastic-calibration/).

This educational guide extends the experimental-design reasoning to an illustrative reference-state problem; it is not a report of new experiments or a validated material model.
