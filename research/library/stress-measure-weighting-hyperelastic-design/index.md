---
layout: research-topic
permalink: /research/library/stress-measure-weighting-hyperelastic-design/
alternate_url: /fa/research/library/stress-measure-weighting-hyperelastic-design/
lang: en
dir: ltr
title: "Does choosing nominal or Cauchy stress change a hyperelastic fit?"
description: "Convert stress observations and their uncertainties consistently when designing and fitting finite-strain experiments."
kicker: Mechanics reference library
lede: "A change of stress measure should not create new experimental information. Changing the residual weighting during that conversion, however, can change a fitted material parameter."
---

## Which stress is actually measured?

A tensile machine measures axial force, not a stress tensor. Divide the force by reference cross-sectional area to obtain nominal stress, or by the current area to obtain the axial Cauchy stress for a homogeneous specimen. For incompressible uniaxial deformation with axial stretch λ and traction-free lateral faces, the current area is A₀/λ. Thus σ = λP, where P is nominal stress and σ is Cauchy stress.

[Asadi and Laksari (2025)](https://doi.org/10.1016/j.jmbbm.2025.107104) derive both measures for several incompressible isotropic hyperelastic models (Table 2) and use stress–material sensitivities and an information matrix to design loading configurations (Section 2.2). The following example is a separate practical implication of these relations and not a numerical result from that paper.

## Transform the residual and the uncertainty together

Suppose stretch is known exactly, and the measured nominal stresses have independent, zero-mean errors with variance s². Let rᵢ be the nominal stress residual at stretch λᵢ. The nominal least-squares objective is the sum of rᵢ²/s². After conversion, the Cauchy stress residual becomes λᵢrᵢ and its variance becomes λᵢ²s². Dividing the transformed squared residual by the transformed variance gives exactly the original objective.

More generally, for fixed known positive stretches, define D as the diagonal matrix of λᵢ. For nominal stress covariance R and sensitivity matrix J, the converted covariance is DRD and sensitivity is DJ. The information matrix is unchanged:

(DJ)ᵀ(DRD)⁻¹(DJ) = JᵀR⁻¹J.

This equivalence holds for any positive-definite R, including correlated observations. Assigning equal variance to every converted Cauchy stress instead changes the statistical model, giving the larger stretches greater weight if the original errors were homoscedastic in nominal stress.

## Worked example: two tensile observations

For an incompressible Neo-Hookean specimen, P = μ(λ − λ⁻²). Take a hypothetical shear modulus of 20 kPa and add nominal stress errors of +1 and −1 kPa at two stretches. The errors are prescribed to illustrate the calculation, not sampled experimental data.

| Stretch | Noise-free nominal stress (kPa) | Observed nominal stress (kPa) | Converted Cauchy stress (kPa) |
| ---: | ---: | ---: | ---: |
| 1.1 | 5.471 | 6.471 | 7.118 |
| 1.5 | 21.111 | 20.111 | 30.167 |

Write gᵢ = λᵢ − λᵢ⁻². The nominal stress fit is μ̂ = ΣgᵢPᵢ / Σgᵢ². An unweighted Cauchy stress fit instead multiplies both numerator and denominator terms by λᵢ².

| Objective | Estimated μ (kPa) |
| --- | ---: |
| Equal-variance nominal residuals | 19.342 |
| Equal-variance Cauchy residuals | 19.213 |
| Cauchy residuals with variance proportional to λ² | 19.342 |

The properly weighted conversion reproduces the nominal fit. Neither estimate has to equal the prescribed 20 kPa for a particular noisy dataset.

## Implications for experimental design

1. Record the measured quantity, area convention, stress measure and stretch definition before fitting.
2. Estimate uncertainty in the actual observation space, then propagate it consistently through any conversion. If force noise dominates and the reference area is known, nominal stress is often a convenient observation.
3. Compare loading configurations using the same observation model and noise assumptions. An apparent improvement in the information determinant caused only by rescaling stress rows is not an increase in experimental information.
4. Treat measured stretch and area uncertainties separately. If stretch itself is noisy, converting with measured stretch creates coupled errors; the fixed-D equivalence above is no longer an adequate error model without accounting for the uncertain inputs.

The simple area relation also assumes incompressibility and homogeneous uniaxial deformation. For compressible materials or nonuniform cross sections, use the appropriate deformation and measurement model rather than substituting σ = λP universally.

## Sources and further reading

- Asadi, A., and Laksari, K. (2025). Optimal experimental design for repeatable hyperelastic material characterization. *Journal of the Mechanical Behavior of Biomedical Materials*, 170, 107104. [Original paper](https://doi.org/10.1016/j.jmbbm.2025.107104).
- [Calibration of hyperelastic constitutive models: the role of boundary conditions, search algorithms, and experimental variability](https://pubmed.ncbi.nlm.nih.gov/32140961/). Independent experimental calibration study illustrating why a good curve fit alone is insufficient; it is not a source for the worked conversion example.
- [Abaqus 2025 hyperelastic material calibration documentation](https://docs.software.vt.edu/abaqusv2025/English/SIMACAEMATRefMap/simamat-c-hyperelastic.htm). An example of a software-specific relative nominal-stress fitting objective; its weighting differs from the equal-variance illustration above.

[Optimal experimental design guide](/research/library/optimal-experimental-design/) · [Fisher information guide](/research/library/fisher-information-hyperelasticity/) · [Research reference library](/research/library/).

This author-associated educational guide is not a peer-reviewed publication. The site author coauthored the original experimental-design study.
