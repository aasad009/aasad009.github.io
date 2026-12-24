---
layout: research-topic
permalink: /research/library/finite-difference-stress-material-jacobian/
alternate_url: /fa/research/library/finite-difference-stress-material-jacobian/
lang: en
dir: ltr
title: "Checking finite-difference stress–material Jacobians before experimental design"
description: "Choose a parameter perturbation using a step-size sweep, solver accuracy and independent derivative checks before ranking hyperelastic loading protocols."
kicker: Mechanics reference library
lede: "A computed sensitivity matrix is useful for experiment design only if its weak directions are resolved numerically."
---

## Why a derivative check belongs before protocol selection

[Asadi and Laksari (2025)](https://doi.org/10.1016/j.jmbbm.2025.107104) compare loading modes and levels using derivatives of stress with respect to material parameters (Methods §2.2 and Table 2). Their determinant and conditioning criteria motivate checking the accuracy of the sensitivity matrix before applying them to a numerical forward model. The step-size exercise below is an educational implementation example, not an experiment or finding reported in that paper.

For an observation vector y(θ), a central difference for column k of its Jacobian is

J[:,k] ≈ [y(θ + h eₖ) − y(θ − h eₖ)]/(2h).

Here eₖ is the coordinate direction for parameter k and h is a perturbation in that parameter's units. Hold the prescribed loading, boundary conditions, observation operator and other parameters fixed. In a finite element problem, re-equilibrate both perturbed models; differentiating a stress at fixed deformation is not generally the total derivative of a measured reaction or displacement.

## A reproducible Ogden example

Use a homogeneous incompressible one-term Ogden material with energy W = (2μ/α²)(λ₁^α + λ₂^α + λ₃^α − 3), where μ is the infinitesimal shear modulus and α is dimensionless. Under uniaxial stretch λ with traction-free transverse faces, the axial nominal stress is

P(α) = (2μ/α)[λ^(α−1) − λ^(−α/2−1)].

Define A = λ^(α−1), B = λ^(−α/2−1). Then

∂P/∂α = (2μ/α²){α ln(λ)(A + B/2) − (A − B)}.

Set μ = 5 kPa, α = 4, λ = 1.3. The analytical derivative is 0.50166371785 kPa per unit α. To illustrate an imperfect forward computation, also round every predicted stress to the nearest 0.00001 kPa before differencing. This artificial rounding is not experimental noise and is not a measured finite element solver tolerance.

| Perturbation h | Central difference, full precision | Central difference, rounded stresses |
| ---: | ---: | ---: |
| 0.1 | 0.501698745 | 0.5017 |
| 0.01 | 0.501664068 | 0.502 |
| 0.001 | 0.501663721 | 0.505 |
| 0.0001 | 0.501663718 | 0.500 |
| 0.00001 | 0.501663718 | 0.500 |
| 0.000001 | 0.501663717 | 5.000 |

All derivative values are in kPa per unit α. In exact smooth arithmetic, the central-difference truncation error is O(h²). With stress evaluations each uncertain by at most δ, an additional worst-case derivative error is δ/h. For the rounded column δ = 0.000005 kPa. A smaller perturbation therefore does not always improve the derivative.

To reproduce, run this Python example (standard library only):

```python
import math
mu, alpha, lam = 5.0, 4.0, 1.3
def stress(a):
    return 2*mu/a*(lam**(a-1)-lam**(-a/2-1))
A, B = lam**(alpha-1), lam**(-alpha/2-1)
reference = 2*mu/alpha**2*(alpha*math.log(lam)*(A+B/2)-(A-B))
print(reference)
for h in [1e-1, 1e-2, 1e-3, 1e-4, 1e-5, 1e-6]:
    p, m = stress(alpha+h), stress(alpha-h)
    print(h, (p-m)/(2*h), (round(p,5)-round(m,5))/(2*h))
```

## From one derivative to a reliable information matrix

1. Scale parameters with fixed, physically meaningful reference magnitudes and test perturbations across several orders of magnitude. Do not cross admissibility bounds; near a bound use an appropriate one-sided derivative or a smooth admissible parameterization.
2. Compare a representative derivative with an analytic solution, automatic differentiation, or an independently implemented directional derivative where possible. In an equilibrium-constrained model, verify that the derivative includes the state response.
3. Tighten solver and discretization settings and repeat the sweep. A stable interval of derivative estimates is more convincing than a single chosen step. A stable bias is still possible.
4. Whiten rows with the specified measurement covariance before comparing singular values. For a whitened sensitivity matrix A and numerical error E, each singular value can change by at most the spectral norm of E. If the smallest singular value is comparable to that error bound, its apparent nonzero value is not reliable evidence of local identifiability.
5. Recompute design rankings across reasonable perturbations and solver settings. Report any rankings that change. A derivative test is a numerical reliability check, not a substitute for model validation or an experimental uncertainty assessment.

These steps assume a smooth response on the same equilibrium branch. Contact transitions, instability, discontinuous constitutive switches and solver nonconvergence can invalidate a central difference. An automatic derivative also requires a correct implementation and a suitable differentiable solution map.

## Sources and related reading

- Asadi, A., and Laksari, K. (2025). Optimal experimental design for repeatable hyperelastic material characterization. *Journal of the Mechanical Behavior of Biomedical Materials*, 170, 107104. [DOI: 10.1016/j.jmbbm.2025.107104](https://doi.org/10.1016/j.jmbbm.2025.107104). The site author is a coauthor of this peer-reviewed study.
- Regazzoni, F. (2026). Hyperelastic constitutive model discovery with differentiable finite elements and structure-preserving neural networks. *Computational Mechanics*. [DOI: 10.1007/s00466-026-02850-2](https://doi.org/10.1007/s00466-026-02850-2). This independent study embeds equilibrium in a differentiable inverse framework and tests synthetic partial observations; it does not establish the perturbation sizes in the example above.

[Optimal experimental design](/research/library/optimal-experimental-design/) · [Parameter scaling and conditioning](/research/library/parameter-scaling-jacobian-conditioning/) · [Fisher information](/research/library/fisher-information-hyperelasticity/) · [Research reference library](/research/library/).
