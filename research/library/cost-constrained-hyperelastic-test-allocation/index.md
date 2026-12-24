---
layout: research-topic
permalink: /research/library/cost-constrained-hyperelastic-test-allocation/
alternate_url: /fa/research/library/cost-constrained-hyperelastic-test-allocation/
lang: en
dir: ltr
title: "Allocating hyperelastic measurements under unequal test costs"
description: "A worked two-mode Mooney–Rivlin design showing how a finite budget and unequal measurement costs change the optimal number of uniaxial and equibiaxial observations."
kicker: Mechanics reference library
lede: "A scarce biaxial observation can be worth more than several inexpensive uniaxial observations, but repeating only the expensive mode can also leave parameters unidentified."
---

## From measurement count to experimental cost

An experimental design may be constrained by instrument time, specimen availability or operator effort rather than the number of recorded observations alone. It is useful to distinguish selecting the most informative stretch and loading mode from allocating a fixed budget among already selected configurations.

The [published study by Asadi and Laksari (2025)](https://doi.org/10.1016/j.jmbbm.2025.107104) studies the effect of loading mode, level and measurement number on the stress–material Jacobian (Table 2 and Section 2.2). The following example adds an explicit unequal-cost constraint to a two-parameter, two-mode information calculation. It is a tutorial extension, not a result or experimental cost estimate reported in the original article. The website author is a coauthor of that article.

## Information from two fixed configurations

Consider an incompressible isotropic Mooney–Rivlin solid with energy W = C₁₀(I₁ − 3) + C₀₁(I₂ − 3). For uniaxial tension (UT), with traction-free transverse faces, the axial nominal stress is

Pᵤ = 2(λ − λ⁻²)(C₁₀ + C₀₁/λ).

For equibiaxial tension (EB), with equal in-plane stretches and a traction-free thickness direction, each in-plane nominal stress is

Pₑ = 2(λ − λ⁻⁵)(C₁₀ + λ²C₀₁).

Choose one fixed stretch for each mode and let a and b be the corresponding parameter sensitivity vectors divided by the standard deviation of the scalar nominal-stress observation. If n independent UT observations and m independent EB observations are collected, the local Fisher information for the two parameters is

F = n aaᵀ + m bbᵀ.

The vectors are columns here. Direct expansion of the two-by-two determinant gives

det F = nm(a₁b₂ − a₂b₁)².

If the two vectors are linearly independent, both modes must be represented for full rank. Repeating the same fixed configuration cannot supply the missing parameter direction.

## Derive the continuous budget allocation

Let cᵤ and cₑ be positive incremental costs per independent observation, in the same units, and B the total available budget. The feasible counts satisfy cᵤn + cₑm ≤ B.

With the sensitivity vectors and noise fixed, maximizing det F is equivalent to maximizing nm. In the continuous relaxation with positive counts, using the entire budget and differentiating n(B − cᵤn)/cₑ gives

n* = B/(2cᵤ),   m* = B/(2cₑ).

Thus, for exactly two fixed independent sensitivity directions and this determinant objective, the continuous solution allocates equal **expenditure**, not equal observation counts, to the two modes. For integer counts, enumerate feasible values of m and take n = floor((B − cₑm)/cᵤ), comparing determinants. If B cannot purchase at least one observation of each mode, no full-rank design is feasible under these assumptions.

This result is specific to the two-direction problem. With more candidate configurations, correlated errors, nonlinear costs or another design objective, equal expenditure is not a general rule.

## Worked example: a 16-unit budget

Fix UT at λ = 1.50 and EB at λ = 1.30, with independent nominal-stress errors of standard deviation 1 kPa in both modes. The whitened sensitivity vectors, in inverse kPa, are approximately a = (2.1111, 1.4074) and b = (2.0613, 3.4837). Assign hypothetical costs of 1 unit per UT observation and 4 units per EB observation. These cost values are illustrative only.

| UT count | EB count | Cost | det F (kPa⁻⁴) | SD C₁₀ (kPa) | SD C₀₁ (kPa) |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 16 | 0 | 16 | 0 | Not identifiable | Not identifiable |
| 12 | 1 | 16 | 237.9785 | 0.3884 | 0.4925 |
| 8 | 2 | 16 | 317.3047 | 0.3556 | 0.3730 |
| 4 | 3 | 16 | 237.9785 | 0.4316 | 0.3584 |
| 0 | 4 | 16 | 0 | Not identifiable | Not identifiable |

The 8-UT, 2-EB design maximizes the determinant on this integer feasible set. Its determinant is one-third larger than that of the 12-UT, 1-EB or 4-UT, 3-EB designs. However, the 4-UT, 3-EB design has a smaller marginal standard deviation for C₀₁. The determinant minimizes joint covariance-ellipse area under the model assumptions; it does not minimize every individual parameter variance. If a particular material parameter or a predicted stress is the principal quantity of interest, compare the corresponding marginal or prediction variance instead.

The table is a synthetic analytical example. It can be reproduced by differentiating the two stress expressions with respect to C₁₀ and C₀₁, assembling F, and computing the diagonal of F⁻¹ for nonsingular cases.

## Practical use and limitations

Start with a list of feasible loading configurations, actual force or stress measurement uncertainty, specimen and instrument cost estimates, and the prediction or parameter that matters to the study. The [two-test design calculator](/research/library/mooney-rivlin-two-test-design-calculator/) addresses the complementary task of selecting two configurations when their measurement costs are equal. If stretch, configuration and count are all selectable, optimize them jointly rather than assuming the fixed stretches used here are optimal.

Independent observations are a strong assumption. Repeated readings on a single specimen can share calibration errors, specimen-specific variation and loading history. Additional biaxial measurements may have a one-time setup cost rather than a constant incremental cost. If the expense is per specimen, build the information matrix and cost model at the specimen level. If uncertainty is correlated, use the actual observation covariance rather than the independent-count formula. Account for safe deformation limits, grip effects, model mismatch and parameter constraints. Hold out independent loads or specimens to check predictions. The [general OED guide](/research/library/optimal-experimental-design/) discusses shared measurement errors.

A different way to reduce test burden is to collect more informative spatial measurements from one setup. Makhool, Cloidt and Balzani (2026) investigated an inhomogeneous full-field experiment for coated woven fabrics using the equilibrium gap method and compared its predictions with conventional calibration. Their anisotropic full-field problem is not the two-mode homogeneous scalar-stress problem above; its cost, observation operator and information model must be assessed separately.

## References

- Amirreza Asadi and Kaveh Laksari (2025). [Optimal experimental design for repeatable hyperelastic material characterization](https://doi.org/10.1016/j.jmbbm.2025.107104). Journal of the Mechanical Behavior of Biomedical Materials, 170, 107104. [PubMed](https://pubmed.ncbi.nlm.nih.gov/40614648/).
- L. Makhool, D.-O. Cloidt and D. Balzani (2026). [Efficient Identification of Stiffness Parameters in Hyperelastic Models for Coated Woven Fabrics Based on a Single Experiment - Comparative Study Using Real Experiment](https://doi.org/10.1007/s11340-025-01257-z). Experimental Mechanics, 66, 529–549.

Related: [Fisher information in hyperelastic calibration](/research/library/fisher-information-hyperelasticity/), [research reference library](/research/library/).
