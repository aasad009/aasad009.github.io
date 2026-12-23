---
layout: research-topic
permalink: /research/library/fixed-design-bootstrap-hyperelastic-calibration/
alternate_url: /fa/research/library/fixed-design-bootstrap-hyperelastic-calibration/
lang: en
dir: ltr
title: "Fixed-design bootstrap for hyperelastic parameter uncertainty"
description: "Why resampling stress–stretch pairs can erase complementary loading information, and how to simulate repeated calibration under a fixed experimental design."
kicker: Mechanics reference library
lede: "A bootstrap should reproduce the experiment you intend to repeat. Resampling individually selected loading states can accidentally turn an informative protocol into a rank-deficient one."
---

This educational guide on Amirreza Asadi's research website addresses sampling uncertainty after a prescribed hyperelastic loading protocol. The site author coauthored the primary paper; the example here is independent explanatory mathematics, not an additional experimental result.

## Which experiment is being repeated?

In [Optimal experimental design for repeatable hyperelastic material characterization](https://doi.org/10.1016/j.jmbbm.2025.107104), Amirreza Asadi and Kaveh Laksari (2025), Journal of the Mechanical Behavior of Biomedical Materials 170, 107104, use stress sensitivities to study the informativeness of loading modes and levels. Section 2.2 and equations 5–7 connect linear least squares and local information to the measurement configuration. Their synthetic repetitions in Figure 5 compare selected stretch protocols under added stress noise. DOI: 10.1016/j.jmbbm.2025.107104.

The bootstrap distinction below complements that study; it is not a bootstrap procedure validated by the original article. For uncertainty conditional on prescribed loading states, keep those states fixed and regenerate the observations under an explicit noise model. A pairs bootstrap instead draws observed (loading, response) pairs with replacement and changes the realized design. That can be appropriate for a random-design estimand, but it need not reproduce a deliberately chosen fixed protocol.

## A three-observation Mooney–Rivlin example

For an incompressible isotropic Mooney–Rivlin material with energy W = A(I₁ − 3) + B(I₂ − 3), use nonzero simple shear and uniaxial tension at stretch 2. Normalize shear stress by twice the amount of shear, and nominal tensile stress by twice (λ − λ⁻²). The normalized responses are A + B and A + B/2, respectively.

Suppose two independent normalized shear measurements u₁, u₂ and one normalized tension measurement v are obtained. Assume exact deformation, known independent Gaussian errors with SD s = 0.1 kPa after normalization, and unrestricted coefficients in this local linear illustration. The fixed design has rows (1,1), (1,1), (1,1/2). Writing ū = (u₁ + u₂)/2, least squares gives:

- B̂ = 2(ū − v).
- Â = 2v − ū.
- Var(B̂) = 4(s²/2 + s²) = 6s², or SD 0.244949 kPa.
- Var(Â) = 4s² + s²/2 = 4.5s²; Cov(Â,B̂) = −5s².

These are exact sampling moments under the stated model. They do not describe a particular tissue or instrument.

If three pairs are drawn with replacement from the three recorded observations, the probability of drawing only shear rows is (2/3)³ and of drawing only tension rows is (1/3)³. Their sum is 1/3: nine of the 27 equally likely ordered draws have rank one. In those draws no unique two-coefficient fit exists. A pseudoinverse or a penalty can return a number, but that number depends on the imposed convention. Silently removing the singular draws changes the bootstrap distribution. This is not evidence that the original full-rank prescribed design is singular.

## A fixed-design parametric procedure

1. Fit the model to all observations under the original weighting and constraints.
2. Compute predicted observations at the original deformation states; retain the same observation operator.
3. Draw a new noise vector from the calibrated joint distribution and add it to these predictions. Do not redraw the loading rows.
4. Refit using the original solver, bounds and stopping criteria. Record failures and active bounds as well as estimates.
5. Summarize the empirical distribution of the coefficients and of any predicted stress at a prespecified new deformation. Report the noise assumptions and the number of successful and failed refits.

For this linear Gaussian example, the following minimal Python illustration checks the fixed-design result; simulation is unnecessary for obtaining the exact moments.

```python
import numpy as np
rng = np.random.default_rng(21)
J = np.array([[1., 1.], [1., 1.], [1., .5]])
y = np.array([5.1, 4.9, 4.5])  # illustrative normalized stresses, kPa
theta = np.linalg.lstsq(J, y, rcond=None)[0]
noise = rng.normal(0, .1, (10000, 3))
y_star = J @ theta + noise
fits = np.linalg.lstsq(J, y_star.T, rcond=None)[0].T
print(fits.std(axis=0, ddof=1))  # approximately [0.212, 0.245]
```

The fixed-design refits remain full rank in this example. For nonlinear or constrained inversion, neither full rank at the original optimum nor a large number of resamples guarantees reliable coverage. Report multimodality, failed fits and sensitivity to the assumed noise law; a bootstrap at an active boundary requires special care.

## When independent Gaussian draws are not enough

A common calibration offset, shared area estimate, spatially correlated image errors, or repeated observations from one specimen can create dependence. Use a justified joint noise model, or resample independent experimental units with enough genuine replicates. For example, if whole specimens are independent and each has a complete protocol, resampling specimens preserves the within-specimen loading schedule; the resulting target may include between-specimen variability rather than just instrument noise. Residual resampling is not automatically valid when residuals have differing variances or leverage, and a two-parameter fit to three scalar data has only one residual degree of freedom.

Independent mechanical metrology work illustrates why the resampling unit matters: Giacomo Maculotti, Lorenzo Giorio, Gianfranco Genta and Maurizio Galetto (2025), [Metrological Comparison of Indirect Calibration Methods for Nanoindentation: A Bootstrap-Based Approach](https://doi.org/10.3390/ma18184382), Materials 18(18), 4382, describes resampling paired force and penetration data in Section 2.2. That is a different instrument-calibration problem and does not validate the hyperelastic procedure above.

A separate preprint by Saadi, Kölzow, Kontermann, Oechsner and Gottschalk (2024), [Uncertainty quantification for damage mechanics models using the bootstrap method](https://arxiv.org/abs/2405.17858), studies block resampling of fatigue-cycle data. It is an example of a dependence-aware resampling strategy for history-dependent damage, not evidence that its block construction transfers to hyperelastic experiments.

Neither resampling method identifies systematic model-form error by itself. Use independent validation, physical checks, and an appropriate observation model; report whether the interval conditions on a single specimen, protocol, and constitutive family. Do not interpret parameter uncertainty alone as clinical validation.

Related guides: [Fisher information](/research/library/fisher-information-hyperelasticity/), [residual degrees of freedom](/research/library/residual-degrees-of-freedom-hyperelastic-calibration/), [active parameter bounds](/research/library/active-parameter-bounds-hyperelastic-calibration/), and [correlated measurement noise](/research/library/correlated-measurement-noise-inverse-elasticity/).
