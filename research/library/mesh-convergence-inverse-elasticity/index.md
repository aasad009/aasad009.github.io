---
layout: research-topic
permalink: /research/library/mesh-convergence-inverse-elasticity/
alternate_url: /fa/research/library/mesh-convergence-inverse-elasticity/
lang: en
dir: ltr
title: "Mesh convergence of identified material parameters in inverse elasticity"
description: "How finite-element discretization errors can bias identified stiffness even when displacement residuals vanish, with a reproducible tapered-bar calculation."
kicker: Mechanics reference library
lede: "A converged optimizer does not establish that the recovered material parameters are independent of the numerical discretization."
---

## Why check convergence of the inverse solution?

A finite-element model can fit measured forces or displacements closely while returning biased constitutive parameters. An optimizer may compensate for the discretization error of the forward solver by changing the material properties. Convergence of the nonlinear solver, convergence of a forward displacement field, and convergence of the identified parameters are three different checks.

The [published PI-UNet study by Asadi and Laksari (2026)](https://doi.org/10.1007/s10439-026-04321-4) uses finite-element-generated displacement data interpolated to a regular grid, then estimates voxel-wise Mooney–Rivlin coefficients using mechanical equilibrium and boundary reactions. Its synthetic-data generation describes the mesh and element order; its stress-residual implementation uses finite differences on a regular grid. This makes it important to distinguish convergence of the forward mesh from convergence of the inverse-grid derivatives. The paper is a controlled synthetic demonstration, not an experimental mesh-convergence study of all recovered material parameters.

## Worked example: exact displacement fit, biased modulus

Consider a straight, slender tapered bar of length L with known area A(x) = A₀(1 + x/L), positive Young's modulus E, a fixed left end, and an applied axial force F at the right end. Assume one-dimensional small-strain elasticity and no body forces. This is a deliberately simple limiting-case verification example, not a finite-strain tissue model.

Axial equilibrium gives a constant force, so the exact displacement at the loaded end is

u = F L ln(2)/(E A₀).

Now discretize the bar into n uniform linear displacement elements. The axial stiffness of element i, with i = 0, ..., n−1, is E times its exact average cross-sectional area divided by its length. The series compliance is therefore

uₙ = F L qₙ/(E A₀), where qₙ = Σᵢ 1/(n + i + 1/2).

This expression uses exact element integration for the linear area function; the approximation arises from the constant strain within each linear element. The coarse model is too stiff because it cannot represent the spatial variation of strain.

Suppose noise-free data are generated from the exact solution using E = 100 kPa. Fitting the end displacement alone with the n-element model gives

Eₙ/E = qₙ/ln(2).

The optimizer can achieve a zero displacement residual on every mesh. Nevertheless, the estimated modulus changes:

| Linear elements | Inferred modulus (kPa) | Relative parameter bias |
|---:|---:|---:|
| 1 | 96.180 | −3.820% |
| 2 | 98.928 | −1.072% |
| 4 | 99.722 | −0.278% |
| 8 | 99.930 | −0.070% |
| 16 | 99.982 | −0.018% |

The finer mesh reduces this particular bias. The trend is not a general guarantee of monotonic convergence in nonlinear multiparameter inversion. Reproduce the calculation with the following standard Python code (no external packages):

```python
from math import log
for n in (1, 2, 4, 8, 16):
    q = sum(1 / (n + i + 0.5) for i in range(n))
    ratio = q / log(2)
    print(n, 100 * ratio, 100 * (ratio - 1))
```

The example has known geometry and force, a single unknown modulus, exact integration and a unique positive fit for each mesh. The percentages are illustrative computations, not errors reported in the PI-UNet article.

## A practical convergence study for inverse finite-strain mechanics

1. Fix the observations, observation operator, physical domain, constitutive law, parameterization and objective. Verify equilibrium and solver tolerances at each refinement.
2. Refine the forward discretization at fixed material parameters first. Compare predicted displacements and reactions at the actual observation locations, not merely at the finite-element nodes.
3. Repeat identification on successively refined meshes. Compare inferred parameters or physically defined region averages and contrasts; for spatial fields use common physical coordinates and an explicitly documented projection.
4. Keep regularization physically consistent when the mesh changes. If the unknown material field also changes dimension, test refinement of the parameter representation separately. For nearly incompressible models check for volumetric locking and the appropriateness of the displacement-pressure formulation.
5. Test the inverse discretization separately when equilibrium is enforced using a grid-based stress residual. Refine at fixed measurement resolution rather than assuming more interpolated samples imply more independent data.
6. Compare changes in inferred parameters and held-out predictions against the required uncertainty or accuracy of the intended use. A small change in a global force is not a sufficient check for a voxel-wise parameter map.

An independent treatment is [Nguyen and Chamoin (2025)](https://doi.org/10.1007/s00466-025-02598-1), who distinguish errors associated with the constitutive model class from those associated with the numerical mesh and develop an adaptive identification framework using the modified constitutive relation error. Their numerical examples cover anisotropic linear elasticity and elastoplasticity, not the PI-UNet hyperelastic inversion setting. The work supports treating mesh and model error explicitly, rather than adopting its particular indicators as validated for volumetric hyperelastic imaging.

## Limitations and related reading

Even a mesh-independent estimate can be wrong if the constitutive law, boundary data, observation operator or measurement uncertainty is incorrect. Mesh refinement cannot create missing experimental information or resolve structural non-identifiability. For synthetic verification, avoid using identical forward and inverse discretizations as the only test, since shared numerical approximations can hide errors.

- Asadi, A., and Laksari, K. (2026). Stress-Constrained Physics-Informed UNet for Voxel-Wise Multiparameter Hyperelastic Inversion in Volumetric Medical Imaging. *Annals of Biomedical Engineering*. [Original article](https://doi.org/10.1007/s10439-026-04321-4).
- Nguyen, H. N., and Chamoin, L. (2025). Model and mesh selection from a mCRE functional in the context of parameter identification with full-field measurements. *Computational Mechanics*, 76, 251–277. [Original article](https://doi.org/10.1007/s00466-025-02598-1).
- [Observation-operator mismatch in full-field inverse elasticity](/research/library/observation-operator-mismatch-inverse-elasticity/).
- [Centered stress-divergence verification benchmark](/research/library/centered-stress-divergence-checkerboard-benchmark/).
- [Regularization bias and spatial resolution](/research/library/regularization-resolution-inverse-elasticity/).
- [Differentiable finite elements versus stress-residual inversion](/research/library/differentiable-fem-versus-stress-residual-inversion/).

This educational guide belongs to Amirreza Asadi's author-associated research library. The tapered-bar example is a general verification calculation, not new experimental evidence or a published result of the cited PI-UNet study.
