---
layout: research-topic
permalink: /research/library/pairwise-constitutive-compatibility/
alternate_url: /fa/research/library/pairwise-constitutive-compatibility/
lang: en
dir: ltr
title: "Why pairwise hyperelastic compatibility is not transitive"
description: "A simple-shear example shows why tolerance-based response overlap cannot be treated as an equivalence relation or closed transitively."
kicker: Mechanics reference library
lede: "A response can resemble two others within a tolerance even when those two are distinguishable from each other. Exact model nesting is a different relation."
---

This author-associated educational guide uses hypothetical calculations, not new experiments or reproduced Atlas results.

## A tolerance relation is not an equivalence relation

Suppose two predicted stress fingerprints are considered close when their distance is no greater than a fixed threshold. Even if the distance is a metric, closeness need not be transitive: a small discrepancy between A and B and another between B and C does not establish a small discrepancy between A and C. The triangle inequality permits the end-to-end distance to reach twice the threshold.

The [Noise-Aware Constitutive Compatibility Atlas for Hyperelastic Material Characterization](https://doi.org/10.64898/2026.10.12.758616), Asadi and Laksari (2026, bioRxiv preprint, not peer reviewed), represents families by admissible response manifolds and distinguishes a symmetric construction discrepancy from an observation-directed inference discrepancy (Methods §§2.1–2.3). Its hierarchy closure concerns exact containment of families with the specified supports. It should not be confused with taking the transitive closure of a graph of approximate matches.

## Worked simple-shear example

For an incompressible homogeneous Neo-Hookean solid with strain energy W = μ(I₁ − 3)/2 and known simple shear amount γ = 0.5, the Cauchy shear stress is μγ. Consider three fixed parameter instances:

| Instance | Shear modulus μ (kPa) | Predicted shear stress (kPa) |
| --- | ---: | ---: |
| A | 4 | 2 |
| B | 6 | 3 |
| C | 8 | 4 |

These are instances of the same family, not three different named constitutive laws. Use a fixed illustrative pairwise discrepancy threshold of 1.2 kPa. Distances A–B and B–C are each 1 kPa; A–C is 2 kPa. The first two pairs pass but the third fails. A graph would have edges A–B and B–C, but replacing that connected component by a clique would falsely declare A–C close.

The same example has an experimental interpretation. If the measurement error is bounded by ±0.6 kPa, the possible observations for each instance are:

| Instance | Possible measured stress (kPa) |
| --- | --- |
| A | [1.4, 2.6] |
| B | [2.4, 3.6] |
| C | [3.4, 4.6] |

A and B share possible observations in [2.4, 2.6], and B and C in [3.4, 3.6]. A and C have no common observation. At an observed stress of 2.5 kPa the retained instances are A and B; at 3.5 kPa they are B and C. No single observation retains all three. Here the threshold of 1.2 kPa is twice the individual error bound, because overlap asks whether *some* common observation exists. In contrast, testing one particular observation uses the individual bound of 0.6 kPa.

## Implications for continuous families and experimental reports

For a fixed observation operator H and uncertainty set E, define the possible measurement set of family M as all H(r) + e for admissible responses r in M and errors e in E. Family-pair ambiguity means two such measurement sets intersect. This is a different proposition from both families being compatible with the actual observed data. Pairwise intersections may involve different parameter instances or different observations.

A useful reporting workflow is:

1. Fix the deformation protocol, measured stress quantities, parameter bounds and error model before comparing candidates.
2. Compute compatibility for each family against the same observed data; report every retained family.
3. If mapping possible pairwise ambiguity before a test, preserve the individual edges and their witness observations or parameter instances. Do not infer missing edges from chains.
4. Propagate exact containment only when the smaller family's responses are genuinely included in the larger family's admissible response set, with the same observation operator and tolerance rule.
5. Distinguish continuous-set certification from sampling: a missed overlap in a finite grid is not proof of separation.

The independent study by Houari, Caylak and Ostwald (2026), [Verification-, Stability-, and Validation-Based Model Selection for Incompressible Rubber-Like Materials](https://doi.org/10.1002/pamm.70250), combines fit verification, parameter stability and predictive validation using Treloar data. Its ranking procedure addresses a complementary engineering decision; it does not establish transitivity of tolerance-based compatibility or validate this example.

The fixed scalar absolute error here is chosen solely to demonstrate the logical distinction. The Atlas uses response-dependent discrepancies and a bounded multiaxial parent domain, not this constant shear threshold. Real experiments may require correlated errors, uncertain deformations and continuous optimization. No inference about biological tissue properties, experimental performance or clinical applications follows from these numbers.

## Primary and related resources

- Asadi & Laksari (2026). [Noise-Aware Constitutive Compatibility Atlas for Hyperelastic Material Characterization](https://doi.org/10.64898/2026.10.12.758616). bioRxiv preprint. [Public full text](https://pmc.ncbi.nlm.nih.gov/articles/PMC13742692/) · [Publication page](/publications/constitutive-compatibility-atlas/).
- [Exact nesting and parameter supports](/research/library/nested-hyperelastic-models/).
- [Robust separating deformations](/research/library/robust-separating-deformation/).
- [All research guides](/research/library/).
