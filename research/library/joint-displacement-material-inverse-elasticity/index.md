---
layout: research-topic
permalink: /research/library/joint-displacement-material-inverse-elasticity/
alternate_url: /fa/research/library/joint-displacement-material-inverse-elasticity/
lang: en
dir: ltr
title: "Joint displacement and material estimation versus fixed-kinematics inverse elasticity"
description: "Compare all-at-once state and parameter estimation with fixed observed kinematics and exact equilibrium calibration in inverse elasticity, using a reproducible two-load example."
kicker: Mechanics reference library
lede: "When displacement observations are noisy, allowing the mechanical state to change during inversion changes the objective and can also introduce new ambiguities."
---

## Should measured displacements be fixed during material inversion?

Dense displacement observations are valuable in inverse elastography because they permit direct stress evaluation for a candidate constitutive field. However, the measured displacement is not necessarily an equilibrium solution for any admissible material field. One alternative is to estimate a latent displacement field alongside the constitutive parameters, penalizing discrepancies with both measurements and mechanics.

For quasi-static elasticity, write the mechanical state as u, material coefficients as θ, observations as d, and an observation operator as H. Let R(u,θ) denote the force-balance residual including the appropriate boundary conditions. A generic all-at-once penalty objective is

**J(u,θ) = &#124;&#124;H u − d&#124;&#124;²_W + λ &#124;&#124;R(u,θ)&#124;&#124;²_V + regularization.**

Here W and V are positive weighting operators, and λ controls the mechanical penalty. Reaction measurements can enter as separate observation terms with their own uncertainties. In finite-strain mechanics the residual must be computed in a consistent configuration; a mixed formulation may also require a pressure field.

This is different from evaluating the mechanical residual at a fixed measured displacement and minimizing only over θ. It is also different from a reduced-space forward solver that imposes equilibrium exactly for each trial θ and fits the predicted observations. Finite penalty weights do not enforce exact equilibrium.

## Two-load spring example: profile out the unknown displacement

Consider a dimensionless linear spring with a common positive stiffness k and two known applied forces f = (1,2). Suppose noisy displacement observations are d = (1,3). These intentionally inconsistent observations are a teaching example, not tissue measurements.

If the measured displacements are fixed, minimize the sum of squared force residuals Σ(k dᵢ − fᵢ)². Differentiation gives k = (d·f)/(d·d) = 7/10 = 0.7.

If equilibrium is exact and displacement predictions are fᵢ/k, minimize Σ(fᵢ/k − dᵢ)². Fitting the compliance c = 1/k gives c = (f·d)/(f·f) = 7/5, or k = 5/7 ≈ 0.714286.

Now let the latent displacements uᵢ vary. Using equal numerical weights for these dimensionless quantities, minimize

J(u,k) = Σ[(uᵢ − dᵢ)² + (k uᵢ − fᵢ)²].

At fixed k, each latent displacement minimizing J is uᵢ = (dᵢ + k fᵢ)/(1 + k²). Substitution produces the profiled objective J(k) = (10k² − 14k + 5)/(1 + k²). Its stationary condition is 7k² + 5k − 7 = 0. The positive minimizer is (√221 − 5)/14 ≈ 0.704719, with latent displacements approximately (1.139039, 2.946247).

| Formulation | Estimated stiffness | How the state is handled |
| --- | ---: | --- |
| Fixed measured displacement | 0.700000 | d is unchanged |
| Joint displacement and stiffness | 0.704719 | u adjusts to both penalties |
| Exact equilibrium with displacement fit | 0.714286 | u = f/k |

The profiled objective at the joint solution is about 0.066966. A centered finite difference with stiffness step 0.000001 gives a derivative within 0.000000001 of zero. The example illustrates differing objectives; the small numerical differences are not evidence that one formulation is more accurate. There is no specified ground-truth stiffness.

For a general positive penalty λ the profiled joint loss is λ Σ(k dᵢ − fᵢ)²/(1 + λk²). At fixed positive k, dividing by λ and taking λ toward zero approaches the fixed-state force residual; taking λ toward infinity approaches the exact-equilibrium displacement discrepancy. These pointwise limits are not a general convergence theorem for nonlinear heterogeneous elasticity.

## Connection to published PI-UNet and all-at-once PINNs

In [Stress-Constrained Physics-Informed UNet for Voxel-Wise Multiparameter Hyperelastic Inversion in Volumetric Medical Imaging](https://doi.org/10.1007/s10439-026-04321-4), Asadi and Laksari (2026) estimate spatial Mooney–Rivlin coefficients using multi-loading deformation-derived input fields. The Methods describe first Piola stress equilibrium and face-averaged reaction losses. The reported optimization uses the supplied kinematic data rather than jointly learning a new displacement state; its noise experiments examine controlled displacement perturbations and smoothing. The paper evaluates synthetic benchmarks, not experimental or clinical accuracy.

A complementary study by [Caforio, Holler and Höfler (2026)](https://doi.org/10.1088/1361-6420/ae7f46), published July 13 in Inverse Problems, jointly estimates displacement and a spatial constitutive parameter in three-dimensional linear elasticity. Its Sections 2 and 3 develop stability and regularization arguments under specified domain, boundary and material assumptions, including prescribed displacement and traction data and displacement sufficiently distinct from rigid motion. Those estimates do not establish stability for finite-strain multiparameter Mooney–Rivlin inversion, arbitrary sparse imaging, or the PI-UNet architecture. The papers are complementary methodological references, not a direct performance comparison.

## Practical verification before allowing kinematics to move

- Characterize displacement observations and reaction uncertainties independently; use physically consistent units and weights rather than choosing equal numerical weights by default.
- Inspect changes to the measured displacement field separately from material changes. A flexible latent state can hide constitutive model error or incorrect boundary conditions.
- Apply admissible boundary constraints, exclude rigid-body null modes where appropriate, and test whether alternative state and material pairs explain the same observations.
- Compare held-out observed displacements and reactions from a converged forward model, including uncertainty and interface checks. A smaller joint training objective alone does not establish material accuracy.
- Report added state parameters, penalty sensitivity, computational cost and regularization; a stability estimate for one constitutive law cannot simply be transferred to another.

Related guides: [Differentiable finite elements versus stress-residual inversion](/research/library/differentiable-fem-versus-stress-residual-inversion/), [observation-operator mismatch](/research/library/observation-operator-mismatch-inverse-elasticity/), [equilibrium and traction loss balancing](/research/library/equilibrium-traction-loss-gradient-balancing/), and [held-out loading validation](/research/library/held-out-loading-validation-inverse-elasticity/).

This educational comparison is part of Amirreza Asadi's research reference library. The spring example is an independent analytical illustration, not new experimental evidence or a reported PI-UNet result.

## Selected reading

- Asadi, A., and Laksari, K. (2026). Annals of Biomedical Engineering. [Original PI-UNet article](https://doi.org/10.1007/s10439-026-04321-4).
- Caforio, F., Holler, M., and Höfler, M. (2026). On parameter identification in three-dimensional elasticity and discretisation with physics-informed neural networks. Inverse Problems 42, 075007. [Article](https://doi.org/10.1088/1361-6420/ae7f46).
