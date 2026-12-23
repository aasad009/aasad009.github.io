---
layout: research-topic
permalink: /research/library/unequal-biaxial-stretch-identifiability/
alternate_url: /fa/research/library/unequal-biaxial-stretch-identifiability/
lang: en
dir: ltr
title: "Can a single unequal biaxial test identify two Mooney–Rivlin parameters?"
description: "Derive the two nominal-stress sensitivities of a homogeneous biaxial test and examine when measuring both axes can identify two hyperelastic coefficients."
kicker: Mechanics reference library
lede: "Two force channels at the same deformation state need not supply two independent material constraints. Unequal in-plane stretches can change that."
---

## One loading state, two measured stresses

In a biaxial test with independent displacement control along two orthogonal axes, the two reaction forces may be recorded at the same deformation state. The relevant question for calibration is whether their material sensitivities are linearly independent, not simply how many channels were recorded.

The [published experimental-design study by Asadi and Laksari (2025)](https://doi.org/10.1016/j.jmbbm.2025.107104) explicitly permits multiple stress observations at a single loading state in Section 2.2 and considers general biaxial configurations in Section 2.5. The following is a self-contained teaching derivation and numerical illustration of that principle, rather than a reproduction of the paper's optimization maps or an experimental validation. The site author is a coauthor of the paper.

## Derive the nominal-stress sensitivity matrix

Consider a homogeneous incompressible isotropic Mooney–Rivlin material with W = C10(I1 − 3) + C01(I2 − 3). Prescribe the in-plane principal stretches x and y and take the thickness stretch z = 1/(xy), with traction-free thickness faces. The reduced energy per reference volume is

W(x,y) = C10(x² + y² + z² − 3) + C01(x⁻² + y⁻² + z⁻² − 3).

Differentiating with respect to x and y (including the dependence of z on both) gives the principal nominal stresses:

- P1 = A(C10 + y² C01), where A = 2(x − z²/x).
- P2 = B(C10 + x² C01), where B = 2(y − z²/y).

Here P1 and P2 are forces normalized by their respective undeformed loaded areas in the homogeneous idealization. The stress-material Jacobian J has rows (A, Ay²) and (B, Bx²). Its determinant is

det J = AB(x² − y²).

Thus the two coefficients are uniquely identifiable in this exact linear observation model if A and B are nonzero and x ≠ y (positive stretches). When x = y, the two rows coincide: recording both force channels can improve precision along the observable parameter direction, but cannot separate the coefficients at that single state. Unequal stretches alone are insufficient if one stress row vanishes, for instance on the traction-free lateral direction of a uniaxial state.

## Numerical illustration

Assume independent, zero-mean nominal-stress errors of known standard deviation 1 kPa per channel and exactly known stretches. The local information is F = JᵀJ/(1 kPa)² and the parameter covariance for an unconstrained linear least-squares estimator is F⁻¹ when full rank. Both parameters are measured in kPa.

| x | y | det J | det F (kPa⁻⁴) | SD C10 (kPa) | SD C01 (kPa) |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 1.30 | 1.30 | 0 | 0 | Not identifiable | Not identifiable |
| 1.40 | 1.20 | 2.1584 | 4.6585 | 2.2455 | 1.3536 |
| 1.50 | 1.20 | 3.9535 | 15.6299 | 1.4285 | 0.8100 |
| 1.50 | 1.00 | 3.3436 | 11.1798 | 1.0380 | 0.7930 |

The last row describes a plane-strain-like deformation with a measured constraint reaction on the y axis, not an ordinary uniaxial test with a free lateral surface. The example also shows that a larger determinant does not necessarily minimize every marginal parameter variance. No optimum over a feasible continuous stretch domain is claimed.

To reproduce the table, evaluate A and B, build J, and compute the determinant. For the stated noise SD, the marginal standard deviations equal the Euclidean norms of the second and first columns of J, respectively, divided by &#124;det J&#124;, with the stress SD restored as a multiplicative factor. Independent central differences of the reduced energy for unit coefficient vectors check all sixteen sensitivities in this table; the maximum absolute discrepancy is below 5 × 10⁻¹⁰ using a stretch step of 10⁻⁵.

## Practical interpretation and limitations

A real cruciform specimen is not generally in homogeneous biaxial deformation throughout its gauge region. Verify local deformation with imaging, check grip and boundary effects, establish force-to-stress conversion, and estimate the cross-channel covariance R before using F = JᵀR⁻¹J. Correlated errors can change the uncertainty; unknown stretch, area or material anisotropy can introduce additional parameters. Two independent rows for two chosen coefficients do not validate the constitutive family, predict failure or establish identifiability for models with more parameters. Add held-out loading states and independent specimens for model adequacy and reproducibility.

A [September 2026 preprint by Friedrichs and colleagues](https://arxiv.org/abs/2609.13001) examines full-field neural hyperelastic calibration and reports limitations of extrapolating to biaxial deformation without relevant calibration states. Its richer inverse problem is distinct from this homogeneous two-channel derivation; the preprint's abstract motivates deformation coverage, not the numerical values above.

For a different protocol using scalar observations at separate uniaxial and equibiaxial states, see the [two-test design calculator](/research/library/mooney-rivlin-two-test-design-calculator/). For more than two observations subject to a cost constraint, see [measurement allocation](/research/library/cost-constrained-hyperelastic-test-allocation/).

## References

- Amirreza Asadi and Kaveh Laksari (2025). [Optimal experimental design for repeatable hyperelastic material characterization](https://doi.org/10.1016/j.jmbbm.2025.107104). Journal of the Mechanical Behavior of Biomedical Materials, 170, 107104. Published journal article.
- Konrad Friedrichs, Franz Dammaß, Karl A. Kalina and Markus Kästner (2026). [Reliable training of neural hyperelastic models via full-field data](https://arxiv.org/abs/2609.13001). arXiv preprint, v1, September 11, 2026; not treated here as peer-reviewed.

[All research guides](/research/library/)
