---
layout: research-topic
permalink: /research/library/reproducing-published-hyperelastic-experimental-design/
alternate_url: /fa/research/library/reproducing-published-hyperelastic-experimental-design/
lang: en
dir: ltr
title: "Reproducing the published hyperelastic experimental-design calculations"
description: "Find the original MATLAB scripts, archived supplementary example and numerical checks for the Asadi–Laksari stress–material Jacobian paper."
kicker: Mechanics reference library
lede: "A practical reading and verification route for the original publication, rather than another independent design calculator."
---

## Start with the published article and archived example

Asadi and Laksari (2025) investigate how deformation mode, level and measurement count affect the repeatability of hyperelastic parameter identification. The paper defines the stress–material Jacobian in Section 2.2, gives stress expressions in Table 2, and combines determinant and conditioning measures in its design procedure in Section 2.3. The site author is a coauthor of the study.

Use the [published DOI](https://doi.org/10.1016/j.jmbbm.2025.107104) for citation. The [NIH author manuscript in PubMed Central](https://pmc.ncbi.nlm.nih.gov/articles/PMC13128257/) provides a public reading route and three accompanying files in its supplementary-material section:

* [Example data (CSV)](https://pmc.ncbi.nlm.nih.gov/articles/instance/13128257/bin/NIHMS2148083-supplement-example_data.csv)
* [Example MATLAB live script (MLX)](https://pmc.ncbi.nlm.nih.gov/articles/instance/13128257/bin/NIHMS2148083-supplement-example.mlx)
* [Supplementary methods and figures (DOCX)](https://pmc.ncbi.nlm.nih.gov/articles/instance/13128257/bin/NIHMS2148083-supplement-supp_materials.docx)

These are links to existing archived materials, not new deposits or copies. The file listings were verified on December 15, 2026; their binary contents were not independently executed or audited for this guide.

## Which original script should I use?

The manuscript's data availability statement points to the [authors' MATLAB repository](https://github.com/klaksari/optimal_hyperelastic_parameter_ID). To make a computational record repeatable, record the exact revision: the repository head checked for this guide was [e804ecdcaba5c31f8e1ae5d501a237609a4bc98a](https://github.com/klaksari/optimal_hyperelastic_parameter_ID/tree/e804ecdcaba5c31f8e1ae5d501a237609a4bc98a), dated July 7, 2025.

| Research question | Source file | First check |
| --- | --- | --- |
| How do Mooney–Rivlin sensitivities vary across stretch pairs? | [MooneyRivlin.m](https://github.com/klaksari/optimal_hyperelastic_parameter_ID/blob/e804ecdcaba5c31f8e1ae5d501a237609a4bc98a/MooneyRivlin.m) | Compare the two reported matrix metrics against the singular values of the same stress Jacobian. |
| How does the one-parameter case behave? | NeoHookean.m | Confirm the meaning of conditioning for a nonzero single-column matrix. |
| What changes when Ogden exponents are varied? | Ogden.m | Record which exponents are fixed and which coefficients are fitted. |
| How do selected stretches compare with random or evenly spaced measurements? | [OptimalvsRandomvsLinear.m](https://github.com/klaksari/optimal_hyperelastic_parameter_ID/blob/e804ecdcaba5c31f8e1ae5d501a237609a4bc98a/OptimalvsRandomvsLinear.m) | Match observation count, stress-noise convention and random seeds. |
| What is predicted under a different loading mode? | Shaded_Figure.m | Keep the validation observations separate from the fitting data. |
| How are larger design grids audited? | Percentage_Table_MR.m | Reduce grid size for a smoke test; document the chosen resolution and selection settings. |

The first and fourth script descriptions above were checked against their source; the other file purposes follow the repository README and directory listing, not a fresh execution. No explicit repository license was returned by the GitHub repository metadata; check permissions before redistribution or adaptation beyond your authorized use.

## A minimal independent numerical check before running the larger sweeps

For the original uniaxial nominal-stress expression in the incompressible two-parameter Mooney–Rivlin model, the sensitivity row at stretch λ is

j(λ) = [2(λ − λ⁻²), 2(1 − λ⁻³)].

For two scalar observations, stack the rows as J. With consistent parameter and stress units, the unweighted metrics displayed in the mapping script satisfy

* √det(JᵀJ) = &#124;det(J)&#124; = s₁s₂;
* √cond₂(JᵀJ) = s₁/s₂ for full column rank,

where s₁ and s₂ are the singular values of J. A numerically stable check uses singular values directly rather than forming the Gram matrix for the condition number.

| Stretches | Unweighted volume metric | Jacobian condition number |
| --- | ---: | ---: |
| 1.2, 1.5 | 0.355761 | 22.920908 |
| 1.5, 1.5 | 0 | Rank deficient |
| 1.3, 2.0 | 1.334843 | 13.791701 |

These illustrative numbers were independently calculated with NumPy, not extracted from the published figures. The determinant identity agreed to within 4 × 10⁻¹⁵ in absolute error. A positive determinant below one is not exact rank deficiency: the first row of this table is full rank but relatively ill-conditioned. Numerical thresholds depend on units, scaling, observation count and the intended accuracy; they are not universal physical cutoffs.

A minimal independent Python check:

```python
import numpy as np

for pair in [(1.2, 1.5), (1.5, 1.5), (1.3, 2.0)]:
    J = np.array([[2*(x-x**-2), 2*(1-x**-3)] for x in pair])
    s = np.linalg.svd(J, compute_uv=False)
    rank = np.linalg.matrix_rank(J)
    print(pair, abs(np.linalg.det(J)),
          s[0]/s[1] if rank == 2 else np.inf)
```

## Reproduction checklist

1. Use a local copy of the pinned source and record the MATLAB version, required toolboxes, source revision and any modifications. Start with a small grid and a limited number of Monte Carlo realizations before expanding the computation.
2. Match the stress measure, material model convention and boundary conditions to the relevant equation in the article. Do not substitute Cauchy stress for nominal stress without changing sensitivities and the measurement-error model.
3. For the Monte Carlo script, note that the reviewed implementation scales Gaussian stress perturbations by the predicted stress and a percentage setting; this is not the same as constant absolute Gaussian noise. Its selected three-point design is hard-coded in that script. It is not a fresh optimizer on arbitrary user data.
4. Record the sampled stretch values, random seeds, selection criterion and whether a rank-deficient configuration was excluded. Compare parameter distributions and independent loading predictions separately.
5. Treat a successful synthetic calculation as computational verification under its assumptions, not evidence of laboratory repeatability, tissue validity or clinical performance.

For a complementary independent example of constitutive calibration using measured global force and local displacement data, see Abbasi et al. (2026), [Discovery of Hyperelastic Constitutive Laws from Experimental Data with EUCLID](https://doi.org/10.1007/s11340-026-01290-6), Experimental Mechanics 66, 877–908. That study compares parameter fitting and model discovery on natural-rubber experiments; it is not a reproduction of the Asadi–Laksari scripts.

## Citation and related resources

Amirreza Asadi and Kaveh Laksari (2025). Optimal experimental design for repeatable hyperelastic material characterization. Journal of the Mechanical Behavior of Biomedical Materials, 170, 107104. [https://doi.org/10.1016/j.jmbbm.2025.107104](https://doi.org/10.1016/j.jmbbm.2025.107104).

[Publication overview](/publications/optimal-experimental-design/) · [Independent two-test calculator](/research/library/mooney-rivlin-two-test-design-calculator/) · [Fisher information](/research/library/fisher-information-hyperelasticity/) · [Parameter scaling](/research/library/parameter-scaling-jacobian-conditioning/) · [Reference library](/research/library/).
