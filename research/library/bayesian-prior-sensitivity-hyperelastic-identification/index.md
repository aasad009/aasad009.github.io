---
layout: research-topic
permalink: /research/library/bayesian-prior-sensitivity-hyperelastic-identification/
alternate_url: /fa/research/library/bayesian-prior-sensitivity-hyperelastic-identification/
lang: en
dir: ltr
title: "Prior sensitivity in Bayesian hyperelastic parameter identification"
description: "Distinguish measurement-driven parameter information from prior-driven posterior precision using an exact Gaussian example and a prior sensitivity workflow."
kicker: Mechanics reference library
lede: "A narrow credible interval can reflect strong prior assumptions rather than a mechanically informative experiment. Compare the likelihood and posterior before interpreting material parameters."
---

This educational note on Amirreza Asadi's research website concerns calibration within a fixed constitutive family. It is a general inference tutorial, not a new experiment or a Bayesian reanalysis of the original paper.

## Why a proper posterior does not imply experimental identifiability

The [published optimal experimental design study by Asadi and Laksari (2025)](https://doi.org/10.1016/j.jmbbm.2025.107104), *Optimal experimental design for repeatable hyperelastic material characterization*, introduces the stress–material Jacobian for deformation-controlled experiments. Section 2.2 defines stress sensitivity to the material coefficients and connects it to Fisher information and the conditioning of the inverse problem. The study evaluates loading configurations for classical hyperelastic laws using synthetic data. The Bayesian calculations below are complementary general theory, not results reported by that study.

Let x be a vector of dimensionless local parameter perturbations, scaled relative to an admissible constitutive parameter vector. Let y = Jx + ε, with independent-of-x Gaussian observation error ε of covariance R. Suppose the prior on x is Gaussian with mean m and positive definite covariance C. For a linear observation model the posterior covariance is exactly

V = (JᵀR⁻¹J + C⁻¹)⁻¹,

and the posterior mean is V(JᵀR⁻¹y + C⁻¹m). In a nonlinear problem this expression can serve as a local approximation under additional assumptions, not a substitute for posterior exploration.

The likelihood information JᵀR⁻¹J can be singular even when V is positive definite. A proper prior makes the posterior proper in this Gaussian example; it does not change the rank of J. With correlated prior coordinates, observations can also update unmeasured quantities indirectly through the assumed correlation. Such updates should be interpreted in light of the prior.

## A two-direction calibration example

Suppose two material directions q and r are orthogonal in the chosen scaled coordinates. A particular load is sensitive to q but has zero first-order sensitivity to r. For example, in a two-coefficient material fit these may be locally observable and unobservable linear combinations of coefficients. The directions and noise levels below are hypothetical, not stress measurements or fitted values from the OED paper.

The first observation is y_q = 2 with noise standard deviation 0.1, and q has prior N(0, 2²). Take independent priors on r: model A uses N(1, 0.25²) and model B uses N(−1, 0.25²). Here N denotes a normal distribution specified by mean and variance. Both priors have the same precision; they express different assumed locations along the weak direction, not different constitutive families.

Under the first observation alone, q has posterior mean 1.9950 and SD 0.0999 in both analyses. The posterior on r is identical to its respective prior, including its narrow SD of 0.25. Every r gives the same likelihood, so the two sharply different posterior means cannot be resolved by this measurement.

Add a complementary experiment observing y_r = 0.3 directly, with Gaussian standard deviation s. For prior mean m_r and prior SD t = 0.25, the posterior variance and mean are

v = 1/(1/t² + 1/s²),

m_post = [s²/(s²+t²)]m_r + [t²/(s²+t²)]y_r.

| Complementary measurement SD | Posterior mean A | Posterior mean B | Posterior SD (both) | Prior mean weight |
| --- | ---: | ---: | ---: | ---: |
| No complementary measurement | 1.0000 | −1.0000 | 0.2500 | 1.0000 |
| 0.20 | 0.5732 | -0.2073 | 0.1562 | 0.3902 |
| 0.05 | 0.3269 | 0.2500 | 0.0490 | 0.0385 |

For s = 0.2, the two posterior means still differ by 0.7805. For s = 0.05, they differ by 0.0769. The stronger complementary observation reduces sensitivity to prior location; simply repeating the first load cannot identify r in this model.

The following Python snippet reproduces the scalar results without special packages:

```python
from math import sqrt
for s in (0.2, 0.05):
    t = 0.25
    v = 1 / (1/t**2 + 1/s**2)
    means = [v*(m/t**2 + 0.3/s**2) for m in (1, -1)]
    print(s, means, sqrt(v), v/t**2)
```

## Detect prior–data conflict before interpreting narrow intervals

A prior predictive distribution for y_r in the simple example is N(m_r, t²+s²). For s = 0.2, the standardized observed deviations are -2.19 for A and 4.06 for B. The latter is a strong conflict under the assumed prior and error model. A narrow posterior that compromises between inconsistent data and prior is not evidence that both are correct. Investigate specimen mismatch, units, observation noise, calibration errors, and constitutive inadequacy rather than merely tightening a prior or discarding inconvenient measurements.

For an actual hyperelastic inversion:

1. Specify parameter units, physical support, likelihood, prior origin and how independent the prior information is from the new observations. Do not reuse the calibration data as independent prior evidence.
2. Inspect data-only singular values or likelihood profiles in meaningful scaled coordinates. Include reaction or deformation observations that constrain distinct directions, rather than just more correlated samples.
3. Check prior predictive stress or force curves over the intended deformation range. Reject physically inadmissible parameter samples according to model-appropriate requirements, not a universal coefficient-sign rule.
4. Repeat inference with defensible alternative priors and report changes in marginal and joint posteriors, not just one credible interval. Compare predictive intervals for a genuinely withheld loading protocol.
5. If using sampling, assess chain mixing and convergence; if using a local Gaussian approximation, check nonlinearity, bounds and possible multiple modes.

For related independent primary research, Krijnen, Joshi, Kumar and Peirlinck (2026), [*Unsupervised full-field Bayesian inference of orthotropic hyperelasticity from a single biaxial test: a myocardial case study*](https://doi.org/10.1016/j.cma.2026.119034), examine Bayesian identification using synthetic myocardial slabs, heterogeneous kinematics and sparse reaction forces. Their reported uncertainty estimates motivate checking how loading information and observation quality affect posterior inference; their study does not validate the hypothetical example here or establish clinical performance.

The example assumes independent Gaussian priors and errors, known geometry and boundary conditions, a fixed law, and a linear observation map in scaled perturbations. Gaussian perturbations are not a universal admissible prior for real constitutive coefficients. Nonlinear models, uncertain deformation, correlated errors and model-form discrepancy require additional treatment. A credible interval is conditional on the stated model and probability assumptions.

## Related resources

- [Original optimal experimental design paper](https://doi.org/10.1016/j.jmbbm.2025.107104) — Asadi and Laksari, Journal of the Mechanical Behavior of Biomedical Materials, 170 (2025), 107104.
- [Fisher information and optimal loading](/research/library/fisher-information-hyperelasticity/) — experimental information without a prior.
- [Profile likelihood for hyperelastic parameters](/research/library/hyperelastic-profile-likelihood/) — likelihood-based parameter diagnostics.
- [Bayesian evidence versus bounded-error compatibility](/research/library/bayesian-evidence-versus-constitutive-compatibility/) — comparison between families, distinct from the within-family prior sensitivity considered here.
- [Mechanics reference library](/research/library/).
