---
layout: research-topic
permalink: /research/library/mullins-preconditioning-identifiability/
alternate_url: /fa/research/library/mullins-preconditioning-identifiability/
lang: en
dir: ltr
title: "How does preconditioning affect hyperelastic parameter identifiability?"
description: "Distinguish loading-history-dependent stress softening from elastic parameter uncertainty using matched-stretch cyclic tests and an explicit sensitivity example."
kicker: Mechanics reference library
lede: "A repeatable stress curve after preconditioning does not necessarily reveal the stiffness of the virgin specimen. Loading history can be an unobserved parameter."
---

## Why compare the same stretch on different loading paths?

A purely hyperelastic constitutive law assigns stress to the current deformation for a fixed material state. If a rubber specimen returns to a given stretch after a previous excursion to a larger stretch, its measured stress may differ from the first loading curve. Stress softening associated with the largest previous deformation is commonly described as the Mullins effect. Relaxation, irreversible deformation, temperature and experimental artifacts can also change the observed response; the loop alone does not identify its cause.

An independent computational study by Mohammadkhani, Shahsavari and Baghani ([Materials, July 2026](https://doi.org/10.3390/ma19143073)) combines Neo-Hookean elasticity with an Ogden–Roxburgh stress-softening formulation for cyclic deformation of curved beams. The authors compare their solution with finite-element simulations and study the influence of uncertain material parameters. Their comparison is numerical rather than independent experimental confirmation of a particular polymer law.

The [original experimental-design study by Asadi and Laksari (2025)](https://doi.org/10.1016/j.jmbbm.2025.107104), coauthored by this site's author, uses a stress–material Jacobian to quantify information from loading modes and levels. Its Methods, Sections 2.1–2.2 and Table 2, describe deformation-controlled, isotropic incompressible hyperelastic examples. An extension to history-dependent behavior must account for the additional state variables before optimizing experiments.

## Worked example: two parameters that appear as one

For homogeneous incompressible uniaxial Neo-Hookean tension with traction-free lateral surfaces, define f(λ) = λ − λ⁻². The nominal stress is P = μ f(λ), with μ the shear modulus. Consider a deliberately simplified comparison of a virgin loading branch and a conditioned branch:

- Virgin branch: P_v = μ f(λ).
- Conditioned branch: P_c = a μ f(λ), with a dimensionless softening factor 0 < a ≤ 1.

The scalar a is assumed constant only on the illustrative conditioned branch. This is not a complete Mullins constitutive law; it specifies neither the evolution of a nor a dissipation potential. It should not be used to calculate general cyclic trajectories.

For conditioned measurements alone, each Jacobian row with respect to (μ, a) is (a f(λ), μ f(λ)). All such rows are proportional, regardless of the number of stretches. The parameters cannot be identified separately: only their product aμ is observed.

Suppose μ = 20 kPa and a = 0.8. The predicted stresses below are illustrative, not measured:

| Stretch | Virgin nominal stress (kPa) | Conditioned nominal stress (kPa) |
| ---: | ---: | ---: |
| 1.2 | 10.111 | 8.089 |
| 1.4 | 17.796 | 14.237 |
| 1.6 | 24.188 | 19.350 |

A rate-independent Neo-Hookean fit to the conditioned data returns 16 kPa, even with exact measurements. Additional conditioned stretches cannot distinguish that fit from a virgin stiffness of 20 kPa combined with a softening factor of 0.8.

If matched-stretch virgin and conditioned measurements are available at λ = 1.4, the two Jacobian rows are (f, 0) and (a f, μ f). The determinant is μ f², approximately 15.835 kPa with the stated parameter units. It is nonzero at this stretch for μ > 0. Under this toy observation model, the virgin modulus and branch factor can therefore be recovered separately. A nonzero determinant establishes local rank, not a general guarantee of precision. Noise weighting and parameter scaling matter when comparing numerical conditioning.

## A practical experiment-design sequence

1. Document specimen preparation, reference dimensions, temperature, loading speed and previous maximum deformation. Keep virgin loading data separate from subsequent cycles.
2. For a representative safe deformation range, compare loading and reloading forces at matched local stretches after controlled excursions. Record complete force and deformation histories.
3. Vary hold durations and rates in a controlled way to assess [time dependence](/research/library/hold-time-hyperelastic-calibration/). Check grip slip, reference changes and instrument drift; use matched specimens where prior loading cannot be reversed.
4. Define the intended prediction state (virgin, stabilized or evolving). If a stable conditioned response suffices, explicitly report the preconditioning protocol and calibrate that state. If changing history matters, choose a suitable history-dependent law and include its parameters and state initialization in the sensitivity analysis.
5. Reserve a separate loading history for validation, including a different maximum stretch where appropriate and within specimen limits. Assess whether predictions remain credible beyond the calibration cycles.

There is no universal preconditioning cycle count. Define a repeatability tolerance based on the application and measurement uncertainty; a stable loop can still be hysteretic or history dependent.

## Scope and selected references

This example concerns idealized branch-wise identifiability. It does not separate Mullins softening from viscoelasticity, permanent set or damage in real specimens and does not establish that the original experimental-design paper validated cyclic softening. The numerical values are generated solely for explanation.

- Asadi, A., and Laksari, K. (2025). Optimal experimental design for repeatable hyperelastic material characterization. Journal of the Mechanical Behavior of Biomedical Materials, 170, 107104. [Original article](https://doi.org/10.1016/j.jmbbm.2025.107104).
- Mohammadkhani, A., Shahsavari, H., and Baghani, M. (2026). A probabilistic framework for finite strain damage response of thick curved beams including the shear effect. Materials, 19(14), 3073. [Original article](https://doi.org/10.3390/ma19143073).
- Related guide: [Bulk calibration and lattice impact](/research/library/bulk-hyperelastic-calibration-lattice-impact/).
