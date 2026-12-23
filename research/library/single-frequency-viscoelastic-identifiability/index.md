---
layout: research-topic
permalink: /research/library/single-frequency-viscoelastic-identifiability/
alternate_url: /fa/research/library/single-frequency-viscoelastic-identifiability/
lang: en
dir: ltr
title: "Can a single oscillation frequency identify a viscoelastic relaxation time?"
description: "A worked complex-modulus example shows why storage and loss measurements at one frequency do not uniquely determine an equilibrium modulus, branch modulus and relaxation time."
kicker: Mechanics reference library
lede: "A complete force-displacement loop can be informative without uniquely identifying a material law. Frequency selection matters when the unknowns include a relaxation time."
---

## What an oscillatory test measures

In a small sinusoidal perturbation about a specified stationary state, a linear viscoelastic specimen can have both an in-phase stress component and an out-of-phase component. Their amplitudes divided by strain amplitude define the storage modulus E′ and loss modulus E″, respectively. The loss modulus is not an additional hyperelastic coefficient. For a strictly rate-independent hyperelastic material at a fixed state, with no experimental artifacts, an elastic cycle returns the stored energy.

For a component tested in compression, the analogous measured storage and loss stiffnesses have units of force per displacement. They depend on specimen shape and boundary conditions as well as material properties; they must not automatically be interpreted as material moduli.

A recent independent example is Grządziela and Kluczyk's [November 2026 study of rubber-metal isolators](https://doi.org/10.3390/ma19224903). Their tests characterize dynamic stiffness evolution under cyclic compression. Their equivalent-linear Maxwell formulation uses constrained relaxation times; the available observations do not uniquely resolve the full spectrum. Changes during cycling also cannot be uniquely attributed to damage without separating thermal and history effects.

## Worked example: infinitely many fits at one frequency

Consider a linear equilibrium spring with modulus E∞ in parallel with one Maxwell branch with modulus E₁ and positive relaxation time τ. For steady harmonic strain at angular frequency ω = 2πf, write x = ωτ. Solving the branch equation τσ̇₁ + σ₁ = τE₁ε̇ gives the complex modulus:

E′ = E∞ + E₁ x²/(1 + x²), and E″ = E₁ x/(1 + x²).

Suppose the measured values at frequency f₀ are E′ = 3 MPa and E″ = 1 MPa. Solving these two equations in terms of an arbitrary positive x gives E₁ = (1 + x²)/x MPa and E∞ = (3 − x) MPa. Every x between 0 and 3 therefore gives positive moduli and the same two observations, despite a different τ = x/(2πf₀).

| ω₀τ | E∞ (MPa) | E₁ (MPa) | E′ at 2f₀ (MPa) | E″ at 2f₀ (MPa) |
| ---: | ---: | ---: | ---: | ---: |
| 0.5 | 2.50 | 2.50 | 3.750 | 1.250 |
| 1 | 2.00 | 2.00 | 3.600 | 0.800 |
| 2 | 1.00 | 2.50 | 3.353 | 0.588 |

All three illustrative parameter sets agree exactly at f₀ but predict different responses at twice that frequency. The example is analytical, not measured material data. Repeating the same frequency and amplitude in this linear stationary model improves precision but cannot break the ambiguity.

## Designing a more informative experiment

The [published experimental-design framework of Asadi and Laksari (2025)](https://doi.org/10.1016/j.jmbbm.2025.107104), coauthored by this site's author, uses stress sensitivities with respect to material parameters to select informative deformation-controlled hyperelastic observations (Methods 2.2, equations 3 and 6). The harmonic example is an extension of the sensitivity-design principle to a different observation model; the original paper does not identify viscoelastic relaxation spectra.

For harmonic measurements, stack storage and loss observations across frequencies and differentiate them with respect to the unknown moduli and relaxation times. At a single frequency the sensitivity matrix has two rows and three columns, so its rank cannot exceed two. With additional frequencies, check rank and conditioning using sensible parameter scales and measurement covariance rather than assuming that adding rows guarantees identifiability.

- Record local strain and force with synchronized acquisition, quantify phase error and check fixture inertia and compliance. 
- Choose frequencies covering the transition of the loss response when feasible. For a single Maxwell branch its loss contribution peaks near ωτ = 1; in the low- and high-frequency limits different parameters become difficult to separate.
- Use a sufficiently small perturbation to check the linear approximation. Document preload, amplitude, temperature, conditioning and the time of measurement. Test whether the state changes while measuring a frequency sweep.
- Compare a relaxation hold or a separate held-out frequency with the predicted response. For multiple Maxwell branches, inspect uncertainty and consider justified regularization or fewer parameters.
- If the goal is equilibrium hyperelastic calibration, establish that the equilibrium response is adequately measured before optimizing finite-strain deformation modes. A good dynamic fit alone does not establish that.

The model assumes stationary, linear viscoelastic behavior and known strain. It does not describe evolving cyclic softening, temperature, large-strain anisotropy or nonlinear hysteresis. A single additional frequency is not a general guarantee of stable recovery for arbitrary relaxation spectra.

## Related reading

- Asadi, A. and Laksari, K. (2025). Optimal experimental design for repeatable hyperelastic material characterization. Journal of the Mechanical Behavior of Biomedical Materials, 170, 107104. [Original article](https://doi.org/10.1016/j.jmbbm.2025.107104).
- Grządziela, A. and Kluczyk, M. (2026). Cycle-Dependent Softening of Rubber-Metal Vibration Isolators Under Harmonic Compression. Materials, 19(22), 4903. [Original article](https://doi.org/10.3390/ma19224903).
- [Hold-time effects in hyperelastic calibration](/research/library/hold-time-hyperelastic-calibration/).
- [Bulk calibration and lattice impact](/research/library/bulk-hyperelastic-calibration-lattice-impact/).
- [Residual set and reference length](/research/library/residual-set-reference-length/).
