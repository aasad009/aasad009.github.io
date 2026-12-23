---
layout: research-topic
permalink: /research/library/thermal-cycle-history-identifiability/
alternate_url: /fa/research/library/thermal-cycle-history-identifiability/
lang: en
dir: ltr
title: "How can temperature and cycling effects be separated in rubber stiffness measurements?"
description: "A matched-temperature experimental design and worked sensitivity example separate thermal stiffness changes from loading-history effects."
kicker: Mechanics reference library
lede: "A stiffness decline during continuous cycling does not identify its cause. Independent temperature and history contrasts are needed before assigning changes to material damage."
---

## Why a single continuous cycling run is ambiguous

A force-displacement loop may change because of temperature, viscoelastic relaxation, previous maximum deformation, residual set, damage or instrumentation. The cycle count is also proportional to elapsed time at constant frequency. Ambient temperature is not necessarily the specimen temperature: dissipated mechanical work may heat the interior.

A concrete independent example is Grządziela and Kluczyk's [November 2026 study of rubber-metal vibration isolators](https://doi.org/10.3390/ma19224903). The authors measured cyclic stiffness changes and recovery but did not measure the rubber temperature during cycling. Their discussion explicitly leaves thermal and conditioning contributions unresolved. A separate October 2026 [conference proceedings paper by Tomposne Szule and Pere](https://doi.org/10.3390/engproc2026157027) illustrates how viscous dissipation can be incorporated as a volumetric source in a transient heat-conduction model for rubber and steel. Its idealized plane-strain calculation is not experimental validation of the thermal mechanism in the isolators.

The [published experimental-design framework of Asadi and Laksari (2025)](https://doi.org/10.1016/j.jmbbm.2025.107104), coauthored by this site's author, compares loading configurations using a stress-material Jacobian. Applying that design principle to temperature and history requires additional observations and parameters. The original study concerns hyperelastic identification, not a validated thermoviscoelastic damage model.

## Worked example: independent contrasts rather than more correlated samples

At a fixed probe amplitude, frequency and preload, let y be the measured storage stiffness normalized by a reference value. Define the dimensionless temperature contrast θ = (T − T₀)/10 K and a binary history contrast h (0 for a defined reference history, 1 for a defined cycled history). Consider a local additive approximation:

y = a + b θ + c h.

This is an observation model for a specified probe, not a constitutive law. Suppose an illustrative continuously cycled measurement provides only two states, (θ,h) = (0,0) and (1,1), with y = 1.00 and 0.90. The sensitivity rows with respect to (a,b,c) are (1,0,0) and (1,1,1). The two slopes appear only as their sum, b+c = −0.10. Neither repeating the same two conditions nor improving measurement precision can separate them.

Instead compare four controlled states:

| Specimen history | Temperature contrast θ | Illustrative normalized stiffness |
| --- | ---: | ---: |
| Reference | 0 | 1.00 |
| Reference | 1 | 0.96 |
| Cycled | 0 | 0.94 |
| Cycled | 1 | 0.90 |

The difference between warm and reference-temperature observations at the reference history is −0.04; the difference between cycled and reference histories at the reference temperature is −0.06. Thus a = 1, b = −0.04 and c = −0.06. The design matrix X has rows (1,0,0), (1,1,0), (1,0,1), (1,1,1). Its Gram matrix XᵀX has rows (4,2,2), (2,2,1), (2,1,2), with determinant 4 and rank 3. The two-state design has determinant zero. These are synthetic numbers, not measurements of any particular rubber.

The fourth contrast also permits a check for an interaction: y(1,1) − y(1,0) − y(0,1) + y(0,0). It is zero in this example. A nonzero contrast would motivate a temperature-history interaction term, but a saturated four-parameter fit to four means cannot independently establish predictive accuracy.

## Practical experimental design

- Use a defined probe configuration and measure force and local deformation together. Record the specimen temperature during cycling and during the probe; surface thermometry may miss internal gradients.
- Compare matched specimens or carefully planned histories, since loading history cannot generally be undone. Include a warmed but uncycled control and a cycled specimen probed at the reference temperature after a specified recovery protocol.
- Control or independently vary elapsed time, cooling, conditioning amplitude and probe frequency. Equilibrate temperatures when appropriate, and record recovery durations because thermal equilibration itself can alter material state. A cooled cycled sample is not automatically equivalent to a cycled sample measured immediately.
- Replicate conditions across specimens, randomize feasible test order, and account for uncertainty in temperature and stiffness. Check whether the probe itself changes history. If the target is intrinsic material properties, model geometry, bonding and boundary conditions rather than interpreting component stiffness directly as modulus.
- Hold out an independent thermal and mechanical history. Check prediction errors and uncertainty before transferring a calibrated law to different loading frequencies, cooling conditions or geometries.

This design separates contrasts only under the stated local observation assumptions. It does not identify damage, permanent set or a general thermal evolution law. If temperature, relaxation and history interact, additional state measurements and a suitable constitutive framework are needed.

## References and related reading

- Asadi, A., and Laksari, K. (2025). Optimal experimental design for repeatable hyperelastic material characterization. Journal of the Mechanical Behavior of Biomedical Materials, 170, 107104. [Original article](https://doi.org/10.1016/j.jmbbm.2025.107104).
- Grządziela, A., and Kluczyk, M. (2026). Cycle-Dependent Softening of Rubber-Metal Vibration Isolators Under Harmonic Compression. Materials, 19(22), 4903. [Original article](https://doi.org/10.3390/ma19224903).
- Tomposne Szule, V., and Pere, B. (2026). Thermomechanical Modeling of Automotive Rubber Components Under Cyclic Loading. Engineering Proceedings, 157(1), 27. [Proceedings paper](https://doi.org/10.3390/engproc2026157027).
- [Preconditioning and identifiability](/research/library/mullins-preconditioning-identifiability/).
- [Single-frequency viscoelastic identifiability](/research/library/single-frequency-viscoelastic-identifiability/).
- [Hold-time effects in hyperelastic calibration](/research/library/hold-time-hyperelastic-calibration/).
