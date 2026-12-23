---
layout: research-topic
permalink: /research/library/boundary-nuisance-parameter-identifiability/
alternate_url: /fa/research/library/boundary-nuisance-parameter-identifiability/
lang: en
dir: ltr
title: "Boundary-condition uncertainty and nuisance parameters in inverse elasticity"
description: "A local information-matrix diagnostic for separating constitutive parameters from uncertain boundary conditions, with a reproducible two-parameter example."
kicker: Mechanics reference library
lede: "Material parameters can appear well identified when a boundary condition is treated as exact, even though the same measurements cannot reliably separate boundary and material effects."
---

## Why conditional parameter uncertainty can be misleading

In full-field inverse elasticity, uncertain contact, support motion or load transmission can change the measured deformation in ways that resemble a change in constitutive parameters. A displacement or force residual evaluated with fixed boundary conditions does not quantify this ambiguity. When the boundary model is parameterized, the unknown boundary quantities can be included as nuisance parameters: quantities necessary for predicting measurements but not the main material properties of interest.

The published [PI-UNet study by Asadi and Laksari (2026)](https://doi.org/10.1007/s10439-026-04321-4) estimates voxel-wise Mooney–Rivlin coefficients from multiple strain-derived volumes using a stress-equilibrium loss and accessible boundary reactions. Its reported benchmarks are controlled synthetic configurations. The authors identify imperfect boundary conditions and actuator misalignment as challenges for experimental validation. The following information-matrix diagnostic is a possible complementary analysis, not a reported PI-UNet experiment or an assertion that the published architecture already estimates boundary parameters.

## Local information after allowing boundary parameters to vary

Let θ contain material parameters and b contain boundary nuisance parameters. Linearize the observation model near a nominal solution, using observation uncertainties to whiten residuals and meaningful parameter scales to nondimensionalize the columns. In this local model,

    δy = A δθ + B δb + ε,     Cov(ε) = I.

Here A and B are the whitened sensitivity matrices, and I is the identity matrix. Under a locally linear Gaussian observation model, the joint information matrix is

    H = [[AᵀA, AᵀB],
         [BᵀA, BᵀB + R]],

where R is information from an independent boundary calibration (or Gaussian prior precision). If the lower-right block is invertible, eliminating the nuisance perturbations yields the material information

    H_eff = AᵀA − AᵀB (BᵀB + R)⁻¹ BᵀA.

This is the Schur complement. In the linear Gaussian case, its inverse is the material covariance when the joint information is positive definite; the same matrix describes local profile-likelihood curvature with independent Gaussian calibration data. With a prior, the covariance has a local posterior interpretation instead. Fixing b exactly would instead give AᵀA, ignoring the information lost to boundary ambiguity. For R = 0 and full-column-rank B, H_eff measures the material sensitivity orthogonal to the boundary-sensitivity subspace. If a material sensitivity lies entirely in that subspace, the data do not identify that direction locally.

## Worked example: two measurements and an uncertain boundary variable

Consider two dimensionless whitened observations, a scalar material perturbation θ and a scalar boundary perturbation b. Use A = (1, 1)ᵀ and B = (1, 0.8)ᵀ. These are hypothetical local sensitivities selected to illustrate near-collinearity; they are not computed finite-element sensitivities or experimental results.

The fixed-boundary information is 2. The cross-information is 1.8 and the boundary information is 1.64. If an independent calibration measures b with precision r (inverse variance in the same dimensionless parameter units), the effective information is 2 − 3.24/(1.64 + r).

| Boundary calibration precision r | Effective material information | Material standard deviation | SD relative to fixed boundary |
| ---: | ---: | ---: | ---: |
| 0 | 0.024390 | 6.4031 | 9.0554 |
| 1 | 0.772727 | 1.1376 | 1.6088 |
| 10 | 1.721649 | 0.7621 | 1.0778 |
| Exact boundary, limiting case | 2 | 0.7071 | 1 |

Without independent calibration, the two observations are formally sufficient for this linear two-parameter model, but their near-parallel sensitivities inflate the material standard deviation by roughly ninefold relative to the exact-boundary assumption. Calibration improves precision by providing information about the boundary variable; it does not add a direct material observation.

Reproduce the table with standard Python:

```python
from math import sqrt
A = (1.0, 1.0)
B = (1.0, 0.8)
aa = sum(x*x for x in A)
ab = sum(x*y for x, y in zip(A, B))
bb = sum(x*x for x in B)
for r in (0., 1., 10.):
    info = aa - ab*ab/(bb + r)
    sd = 1/sqrt(info)
    print(r, info, sd, sd*sqrt(aa))
```

## How to apply the diagnostic in a mechanics experiment

1. Define a forward or observation model with explicit, physically meaningful boundary uncertainties. Measure support displacement, contact geometry or load transmission independently where practical.
2. Perturb material and boundary parameters separately; verify sensitivity convergence and whiten using the measurement covariance. Keep parameter units and scales explicit.
3. Compare singular values of the joint sensitivity matrix with effective material information. Identify material directions that become poorly constrained when boundaries can vary.
4. Compare a new loading condition or an independent boundary calibration using its predicted contribution to the effective information. More measurements of the same nearly collinear response may be less useful than measurements sensitive to a different combination of parameters.
5. Check predictions under independently measured loading conditions and repeat the analysis over plausible nominal solutions. A narrow local covariance is not proof of global uniqueness.

This calculation assumes a correctly specified smooth local model, known noise covariance and independent calibration information. In nonlinear contact, slip or large-deformation problems, changing active constraints can invalidate a local derivative. For rank-deficient or large voxel-wise problems, examine null spaces and use stable linear solves or appropriate regularization; do not invert a singular matrix and report finite confidence intervals. Model discrepancy, biased calibration, unknown noise statistics and systematic errors require additional treatment. A prior can constrain a parameter direction without demonstrating that the experimental data identify it.

## Related literature and methods

- Asadi and Laksari (2026), *Stress-Constrained Physics-Informed UNet for Voxel-Wise Multiparameter Hyperelastic Inversion in Volumetric Medical Imaging*, Annals of Biomedical Engineering. [Original publication](https://doi.org/10.1007/s10439-026-04321-4). The stress and boundary-reaction constraints motivate checking how boundary uncertainty affects material recovery.
- *A Force-Based Identification Scheme for Constitutive Parameters Regularized by Admissible Elemental Internal Forces*, Engineering Reports (2026). [Independent research article](https://doi.org/10.1002/eng2.70767). The authors study force-based inverse formulations, including sensitivity to inaccurate prescribed displacement conditions; their results do not validate the hypothetical Schur-complement example above.

For complementary diagnostics, see [fixture compliance](/research/library/fixture-compliance-soft-material-digital-twin/), [profile likelihood](/research/library/hyperelastic-profile-likelihood/) and [correlated measurement noise](/research/library/correlated-measurement-noise-inverse-elasticity/).
