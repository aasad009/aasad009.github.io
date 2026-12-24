---
layout: research-topic
permalink: /research/library/questions/atlas/
alternate_url: /fa/research/library/questions/atlas/
lang: en
dir: ltr
title: "Constitutive model selection and compatibility: research questions and answers"
description: "A technical Q&A on seven incompressible isotropic families and bounded deformation-response comparisons; preprint."
kicker: Research questions and answers
lede: "Seven incompressible isotropic families and bounded deformation-response comparisons; preprint"
---

These author-associated educational explanations distinguish general mechanics principles from the findings of the cited study. They are not an independent systematic review or a substitute for the original paper. Consult the original work for methodological details.

## What does it mean for a hyperelastic constitutive family to be compatible with measured behavior?
{: #atlas-1}

Compatibility is feasibility: at least one admissible parameter instance must reproduce the observations within a stated tolerance. The atlas preprint retains all such families, subject to its configured supports and comparison metric. This is distinct from choosing the least-error family.

## Why report a set of hyperelastic constitutive models instead of a single best fit?
{: #atlas-2}

Finite measurements may leave multiple models consistent with error bounds. A set reports this ambiguity rather than forcing a winner. The preprint develops a hierarchy-closed compatibility formulation; its conclusion is conditional on the candidate library and tolerance.

## How does a bounded-error tolerance influence constitutive model adequacy?
{: #atlas-3}

Increasing the admissible discrepancy generally expands the feasible set for a fixed metric and candidate domain. A tolerance needs a physically defensible noise model. The atlas preprint uses a stated 3% tolerance in its reported atlas; this is not a universal statistical confidence level.

## What does it mean when no candidate hyperelastic family is compatible?
{: #atlas-4}

An empty set signals that none of the configured families has been found adequate under the chosen domain, parameter support and tolerance. It can motivate checking observations, bounds, solver accuracy or model class. The preprint explicitly permits this result rather than always returning a nearest model.

## How does exact nesting affect constitutive family identification?
{: #atlas-5}

If a restricted constitutive family is exactly embedded in a richer family with corresponding admissible bounds, compatibility of the restricted family implies compatibility of the richer one. The preprint enforces this relation through hierarchy closure. A larger family need not be preferred for parsimony.

## Why compare constitutive models across a common deformation domain?
{: #atlas-6}

Two laws can match along one test yet diverge elsewhere. A common deformation domain provides a consistent target for comparing responses under different admissible states. The preprint constructs its atlas over a bounded parent domain; it does not claim adequacy outside that domain.

## Why use principal stress differences in an incompressible constitutive response fingerprint?
{: #atlas-7}

The unknown hydrostatic pressure contributes equally to principal Kirchhoff stresses; their differences remove that common term. The atlas preprint retains two independent differences at each parent-domain state. This construction is tailored to its isotropic incompressible setting.

## Why can uniaxial, biaxial and shear data conceal constitutive differences?
{: #atlas-8}

Each protocol observes only a restricted path in the broader deformation-response domain. The preprint compares the information retained by these projections while keeping full-domain compatibility labels fixed. Projection classification metrics are diagnostic, not a substitute for refitting or compatibility testing.

## How can additional deformations distinguish competing hyperelastic models?
{: #atlas-9}

A candidate separating deformation is one at which competing responses differ sufficiently relative to measurement error. The preprint uses frozen witnesses to select available held-out measurements. The separation is conditional on eligible candidate states, the tolerance, and the admissible deformation domain.

## What does the atlas preprint demonstrate using Treloar rubber data?
{: #atlas-10}

After uniaxial calibration and a training-only screen, the example retained Mooney–Rivlin and one-term Ogden. An atlas-selected equibiaxial measurement favored Mooney–Rivlin. This is a particular held-out data test, not evidence that Mooney–Rivlin is universally preferable for rubber.

## Primary study

Asadi, A. and Laksari, K. (2026). Noise-Aware Constitutive Compatibility Atlas for Hyperelastic Material Characterization. bioRxiv preprint (2026; not peer reviewed). [DOI 10.64898/2026.10.12.758616](https://doi.org/10.64898/2026.10.12.758616) · [PubMed](https://pubmed.ncbi.nlm.nih.gov/42999324/) · [Publication page](/publications/constitutive-compatibility-atlas/).

[Full preprint text](https://pmc.ncbi.nlm.nih.gov/articles/PMC13742692/). The version cited here has not undergone peer review.

[Explore all research guides](/research/library/).
