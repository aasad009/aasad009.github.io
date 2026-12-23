---
layout: research-topic
permalink: /research/library/questions/oed/
alternate_url: /fa/research/library/questions/oed/
lang: en
dir: ltr
title: "Hyperelastic optimal experimental design: research questions and answers"
description: "A technical Q&A on homogeneous incompressible isotropic constitutive calibration; synthetic experiment data."
kicker: Research questions and answers
lede: "Homogeneous incompressible isotropic constitutive calibration; synthetic experiment data"
---

These author-associated educational explanations distinguish general mechanics principles from the findings of the cited study. They are not an independent systematic review or a substitute for the original paper. Consult the original work for methodological details.

## How does the stress–material Jacobian quantify information in a hyperelastic experiment?
{: #oed-1}

Differentiate predicted measured stresses with respect to constitutive parameters. Each row corresponds to an observation; each column describes sensitivity to a parameter. Asadi and Laksari evaluate this object to select loading configurations. Full column rank is a local criterion, not proof of global uniqueness.

## How can rank deficiency reveal non-identifiable hyperelastic material parameters?
{: #oed-2}

A rank-deficient sensitivity matrix has parameter directions that are invisible to first order in the measurements. Adding a genuinely independent observation may restore rank. The paper formalizes this issue in experimental configuration design, but full rank does not eliminate nonlinear global ambiguities.

## Why does the condition number matter for hyperelastic material calibration?
{: #oed-3}

Small singular values amplify perturbations in estimated parameters; the ratio of largest to smallest singular value quantifies relative conditioning. The study uses conditioning alongside a determinant criterion. Interpret conditioning with consistent units and parameter scaling.

## What does a determinant criterion measure in optimal experimental design for hyperelasticity?
{: #oed-4}

For a full-rank, noise-weighted sensitivity matrix, the determinant of the information matrix measures local information volume. The paper uses determinant and conditioning to compare candidate configurations. A determinant alone does not identify the weakest parameter direction.

## How is the Fisher information matrix related to the stress–material Jacobian?
{: #oed-5}

For independent Gaussian errors with common variance σ², local information is JᵀJ/σ²; with known general covariance Σ, it is JᵀΣ⁻¹J. The paper motivates its sensitivity-based criteria through Fisher information. This general expression assumes a specified observation and noise model.

## How should loading modes be selected for repeatable hyperelastic characterization?
{: #oed-6}

Select feasible modes whose stress responses provide complementary sensitivities, rather than repeating redundant measurements. The 2025 study compares deformation modes and levels using the stress–material Jacobian. The best design depends on constitutive law, feasible domain and measurement conditions.

## Why do stretch levels affect hyperelastic parameter identification?
{: #oed-7}

Stress derivatives change with deformation. Near undeformed states, measurements may contain weak or nearly redundant information about nonlinear terms. The paper studies deformation-level selection as well as mode selection; an informative stretch must also be experimentally feasible.

## Can optimal experimental design reduce the number of hyperelastic tests?
{: #oed-8}

The number of observations must support the unknown parameter dimension, but count alone is insufficient if sensitivities are redundant. The paper evaluates synthetic measurements to identify efficient configurations; it does not prescribe a universal minimum for arbitrary tissues or constitutive models.

## How does experimental design differ for a Neo-Hookean law and a multiparameter law?
{: #oed-9}

A one-coefficient incompressible Neo-Hookean model can be locally identified from a nonzero stress sensitivity, whereas multiparameter models require independent sensitivity directions. The paper evaluates Neo-Hookean, Mooney–Rivlin and Ogden laws; the same design need not be optimal for all.

## Why can Mooney–Rivlin parameter identification be poorly conditioned?
{: #oed-10}

The two invariant coefficients contribute differently to the nonlinear stress response, but small or narrowly sampled stretches can make their effects difficult to separate. The paper analyzes this through loading-dependent sensitivities. Multiple feasible deformations can improve separation without guaranteeing it.

## Primary study

Asadi, A. and Laksari, K. (2025). Optimal experimental design for repeatable hyperelastic material characterization. Peer-reviewed (2025). [DOI 10.1016/j.jmbbm.2025.107104](https://doi.org/10.1016/j.jmbbm.2025.107104) · [PubMed](https://pubmed.ncbi.nlm.nih.gov/40614648/) · [Publication page](/publications/optimal-experimental-design/).


[Explore all research guides](/research/library/).
