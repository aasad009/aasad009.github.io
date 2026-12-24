---
layout: research-topic
permalink: /research/library/digital-twin-predictive-uncertainty/
alternate_url: /fa/research/library/digital-twin-predictive-uncertainty/
lang: en
dir: ltr
title: "Propagating hyperelastic parameter uncertainty into mechanical digital twin predictions"
description: "A worked Mooney–Rivlin example and practical workflow for propagating correlated material uncertainty into independent mechanical predictions."
kicker: Mechanics reference library
lede: "A reconstructed parameter map is a calibration result. Predictive uncertainty requires propagating plausible parameter fields, loads and model assumptions through a forward solver."
---

## From inverse calibration to a predictive distribution

A mechanical digital twin intended to predict an unmeasured load response needs more than a single best-fit material map. Let θ describe the inferred constitutive coefficients, and let b describe geometry, loading and boundary conditions. A forward model predicts an observable quantity q = g(θ,b), such as the reaction force under an independently specified displacement. The accuracy needed for q depends on the proposed use of the model. A small calibration residual alone is not a predictive uncertainty estimate.

For a differentiable forward model, small perturbations about a nominal state give the first-order approximation

Var(q) ≈ J Σ Jᵀ,

where J is the row vector of sensitivities of q to the uncertain inputs and Σ is their joint covariance. This expression includes correlations between parameters and between uncertain model inputs when these are known. For a vector of outputs, J is a matrix and the result is an output covariance matrix. Finite differences must use consistent units and independently converged forward solutions. If the response is strongly nonlinear or contact changes, use a constrained ensemble of forward simulations and check convergence of the output statistics instead.

## Worked example: covariance matters even at identical marginal uncertainty

Consider a homogeneous incompressible isotropic Mooney–Rivlin material with energy W = C₁₀(I₁ − 3) + C₀₁(I₂ − 3). Under homogeneous uniaxial stretch λ and traction-free lateral surfaces, the axial nominal stress is

P = 2(λ − λ⁻²)(C₁₀ + C₀₁/λ).

Here nominal stress is axial force divided by reference area, not current area. At prescribed λ = 1.5, the sensitivities to C₁₀ and C₀₁ are respectively 2.11111 and 1.40741. Suppose both coefficients have mean 10 kPa and standard deviation 2 kPa. The stress mean is 35.185 kPa for each of the following hypothetical covariance structures.

| Correlation between coefficients | Predicted stress standard deviation (kPa) |
| --- | ---: |
| −0.9 | 2.088 |
| 0 | 5.074 |
| +0.9 | 6.866 |

The calculation uses Var(P) = 4(a² + b² + 2ρab) kPa², where a and b are the dimensionless sensitivities above and ρ is the assumed correlation. Because stress at fixed stretch is affine in these two coefficients, propagation of their first two moments is exact under these assumptions. These are illustrative input moments, not estimated properties of a tissue, a fitted posterior or outputs of PI-UNet. No particular distribution is required for this moment calculation; if generating samples, enforce admissibility over the intended deformation domain. A force prediction with known reference area A₀ is F = A₀P, with standard deviation A₀ times the stress standard deviation in consistent units.

Treating correlated estimates as independent could overestimate or underestimate predictive uncertainty. The example does not establish that negative correlations always reduce uncertainty: the sign of each sensitivity matters. In a spatially heterogeneous model the covariance between regions also matters, and individual voxel standard deviations alone generally do not determine uncertainty in a global reaction force.

## A workflow for volumetric inverse imaging

1. Define the intended prediction and reserve a physical loading condition or measurement for testing it. Specify the force, displacement or region-level strain quantity and a meaningful error tolerance before fitting.
2. Generate plausible material fields using an uncertainty method appropriate to the inverse problem: for example, repeat acquisitions and refits, a documented noise-propagation ensemble, or a validated probabilistic inversion. Include uncertainty from load calibration and registration, and preserve correlations or use a justified low-dimensional field representation. Varying network initialization alone does not quantify all these uncertainties.
3. Freeze each admissible field and run the forward model at the withheld loading, without fitting to that validation measurement. Check mesh and solver convergence, numerical failures and sensitivity to boundary conditions.
4. Compare predicted distributions with independent measurements and their uncertainty. Report the central prediction, interval construction, width and empirical coverage across independent validation cases when enough are available. One successful test cannot establish calibrated 95% coverage.
5. Test plausible constitutive alternatives where the data cannot identify the law. A within-family covariance does not represent model-form uncertainty; conditional predictions from different compatible laws may diverge under new loads.

The [published PI-UNet study by Asadi and Laksari](https://doi.org/10.1007/s10439-026-04321-4) reconstructs two spatial Mooney–Rivlin coefficients using multiaxial synthetic deformation fields, equilibrium and boundary-reaction constraints. Its Discussion and Limitations identify uncertainty estimation, repeat training and experimental phantom validation as areas for further work. The study does not provide a calibrated joint posterior for its voxel-wise coefficients or independent clinical predictive intervals. The procedure above is a proposed extension for a future forward-prediction workflow, not a reported experiment or evidence of clinical reliability.

A separate 2026 study on [uncertain cartilage modulus–MRI relationships](https://doi.org/10.1080/10255842.2026.2658122) by Donabedian and Chan reports sensitivity of high local stress and strain estimates to assumed material mapping. Another study, [Rapid personalized computational modeling of the wrist](https://doi.org/10.1088/1873-4030/ae8542), demonstrates Monte Carlo analysis of joint contact pressure for a distinct wrist-modeling problem. These illustrate why the output and uncertain inputs must be specified; neither validates PI-UNet or the example above.

## Selected references

- Asadi, A., and Laksari, K. (2026). [Stress-Constrained Physics-Informed UNet for Voxel-Wise Multiparameter Hyperelastic Inversion in Volumetric Medical Imaging](https://doi.org/10.1007/s10439-026-04321-4). Annals of Biomedical Engineering. [Research overview](/publications/pi-unet/).
- Donabedian, A. A., and Chan, D. D. (2026). [Sensitivity of finite element models to relationship between T2 relaxation and modulus in articular cartilage](https://doi.org/10.1080/10255842.2026.2658122). Computer Methods in Biomechanics and Biomedical Engineering. [PubMed](https://pubmed.ncbi.nlm.nih.gov/41983328/).
- Andreassen and colleagues (2026). [Rapid personalized computational modeling of the wrist](https://doi.org/10.1088/1873-4030/ae8542). Medical Engineering & Physics. [PubMed](https://pubmed.ncbi.nlm.nih.gov/42392143/).

This educational guide is associated with the site author's coauthored research; the worked example is analytical, not a new peer-reviewed study or medical recommendation.

Related guides: [imaging benchmarks and calibration](/research/library/biomechanical-imaging-benchmarks/), [measurement uncertainty in inversion](/research/library/noise-aware-inversion/), [all research guides](/research/library/).
