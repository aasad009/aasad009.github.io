---
layout: research-topic
permalink: /research/library/model-discrimination/
alternate_url: /fa/research/library/model-discrimination/
lang: en
dir: ltr
title: "Discriminating hyperelastic laws through additional loading"
description: "Technical guide to discriminating hyperelastic laws through additional loading: methods, assumptions and primary research."
kicker: Mechanics reference library
lede: "Technical guide to discriminating hyperelastic laws through additional loading: methods, assumptions and primary research."
---

## Governing concepts

After initial calibration, retain admissible parameter sets for each law. Compare their predicted response sets under feasible new deformations. Prefer states where differences exceed measurement uncertainty. A gap between nominal fitted curves does not establish separation between entire families.

## Research evidence and limitations

Refit candidates after acquiring new data and compare with equally budgeted baseline designs. The atlas preprint addresses family ambiguity; OED addresses parameter sensitivity within a chosen family. Both require careful definitions of observations, loading domain and uncertainty.

## Can a heterogeneous specimen replace multiple homogeneous loading tests?

A perforated tensile specimen can generate diverse local deformation states even when the applied boundary motion is simple. But a broad range of strain invariants does not by itself guarantee that the measured reaction forces and displacement fields discriminate candidate constitutive families. Boundary conditions, measurement sensitivity and noise matter.

Abbasi and colleagues (2026) compared conventional model calibration with EUCLID discovery using natural-rubber specimens, including perforated geometries, and assessed predictions on unseen specimens. Their state-space analysis shows why a simple high-stretch test and a heterogeneous specimen can be complementary: one can extend the stretch range while the other adds deformation diversity. This is evidence from their particular experimental campaign, not a universal guarantee of model uniqueness.

A practical family-adequacy workflow (general methodological guidance, not a reported atlas experiment):

1. Specify the material class, deformation domain and feasible loading and geometry choices.
2. Calibrate candidate families against the same measured quantities and uncertainty model.
3. Compare predictions of admissible parameter sets in observation space for an additional experiment, accounting for force and displacement noise and boundary uncertainty.
4. Acquire the chosen measurement and repeat the feasibility check; retain ambiguity when the prediction sets still overlap. Hold back another experiment for validation if resources permit.

A constitutive stress difference at a local deformation state is not directly equivalent to a measurable force or displacement difference in a heterogeneous specimen. An appropriate forward observation model is needed. This guidance complements the author-associated [constitutive compatibility atlas preprint](https://doi.org/10.64898/2026.10.12.758616); it does not establish that the atlas was validated on these perforated specimens.

## Selected references

- Asadi & Laksari. [Noise-Aware Constitutive Compatibility Atlas for Hyperelastic Material Characterization](/publications/constitutive-compatibility-atlas/). 2026, bioRxiv preprint (not peer reviewed). [DOI](https://doi.org/10.64898/2026.10.12.758616) · [PubMed](https://pubmed.ncbi.nlm.nih.gov/42999324/).
- Asadi & Laksari. [Optimal Experimental Design for Repeatable Hyperelastic Material Characterization](/publications/optimal-experimental-design/). 2025, JMBBM. [DOI](https://doi.org/10.1016/j.jmbbm.2025.107104) · [PubMed](https://pubmed.ncbi.nlm.nih.gov/40614648/).
- Abbasi et al. (2026). [Discovery of Hyperelastic Constitutive Laws from Experimental Data with EUCLID](https://doi.org/10.1007/s11340-026-01290-6). Experimental Mechanics, 66, 877–908. [Open full text](https://pmc.ncbi.nlm.nih.gov/articles/PMC13658330/).
- Ogden, Saccomandi & Sgura (2004). [Fitting hyperelastic models to experimental data](https://doi.org/10.1007/s00466-004-0593-y).
- Treloar (1944). [Stress-strain data for vulcanised rubber under various types of deformation](https://doi.org/10.1039/TF9444000059).

[All research guides](/research/library/)
