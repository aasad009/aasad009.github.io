---
layout: research-topic
permalink: /research/library/joint-stress-projection-separation-benchmark/
alternate_url: /fa/research/library/joint-stress-projection-separation-benchmark/
lang: en
dir: ltr
title: "Joint stress projection separation: a runnable hyperelastic compatibility benchmark"
description: "Verify why overlapping marginal stress intervals need not imply overlapping joint observations, using an exact linear projection of a two-test hyperelastic response."
kicker: Reproducible mechanics tools
lede: "Two candidate material sets may agree on each stress measurement separately but cannot produce the same pair within the declared errors."
---

## Why compare the complete observation vector?

Asadi and Laksari (2026), [Noise-Aware Constitutive Compatibility Atlas for Hyperelastic Material Characterization](https://doi.org/10.64898/2026.10.12.758616), is a bioRxiv preprint posted October 14, 2026, not peer reviewed. Its Methods §§2.1–2.4 define constitutive response vectors, parameter supports, and distinct metrics for comparing predictions and testing measured responses. This educational benchmark by the site author (a coauthor of that preprint) illustrates a separate bounded-error vector separation calculation. It does not reproduce the atlas's response-dependent normalization or reported experiments.

If every marginal interval from candidate A overlaps the corresponding interval from candidate B, one cannot conclude that their joint observation sets overlap. Parameter sharing links the coordinates. A linear contrast can sometimes certify separation without searching over two nonlinear response spaces.

## Manufactured two-stretch example

Consider homogeneous incompressible isotropic uniaxial tension with traction-free transverse faces, known stretch λ and nominal axial stress P. Write the Mooney–Rivlin energy as W = C₁₀(I₁ − 3) + C₀₁(I₂ − 3). The axial stress is P = 2(λ − λ⁻²)(C₁₀ + C₀₁/λ). At each λ > 1 define normalized stress z = P/[2(λ − λ⁻²)] in kPa. This is an algebraic transformation of a nominal stress measurement, not a dimensionless strain or an Atlas fingerprint.

Use λ₁ = 1.25 and λ₂ = 2 (illustrative stretches, not the Atlas uniaxial protocol). Compare NH with C₁₀ ∈ [1,8], C₀₁ = 0, and a deliberately restricted MR support with C₁₀ ∈ [1,6], C₀₁ ∈ [2,4], all in kPa. Assume the two normalized stress measurements each have a fixed absolute error bound of 0.1 kPa. For raw stress errors divide each bound by its own known stress normalization factor.

The contrast d = z₁ − z₂ = 0.3 C₀₁ cancels C₁₀. Each individual coordinate can overlap between candidates, but the contrast is bounded independently of C₁₀.

| Measurement or contrast | NH possible observation (kPa) | Restricted MR possible observation (kPa) |
| --- | ---: | ---: |
| z₁ | [0.9, 8.1] | [2.5, 9.3] |
| z₂ | [0.9, 8.1] | [1.9, 8.1] |
| z₁ − z₂ | [−0.2, 0.2] | [0.4, 1.4] |

The last intervals have a positive 0.2 kPa gap. Therefore no possible pair can be explained by both restricted candidates under these assumptions. The pair can also be incompatible with both; separation is not a goodness-of-fit test for a particular observation.

At a normalized error of 0.15 kPa per observation, the contrast intervals touch. In this particular example an explicit shared observation is (4.45, 4.15), from NH with C₁₀ = 4.3 and MR with (C₁₀,C₀₁) = (3,2), each using errors of magnitude 0.15. Larger bounds eliminate this contrast certificate. For arbitrary candidate sets, a failed projection separation test alone does not prove joint overlap.

## General calculation and execution

For a linear observation map y = Aθ + e with θ restricted to a coefficient box, project with a real weight vector w. The extrema of wᵀAθ are obtained by selecting the appropriate endpoint of each coefficient interval according to the sign of its coefficient in wᵀA. Independent box-bounded errors &#124;eᵢ&#124; ≤ εᵢ enlarge that scalar interval by Σ &#124;wᵢ&#124; εᵢ at each end. A strictly positive gap between two such projected intervals is a sufficient certificate of disjoint joint observation sets. This implementation evaluates a supplied projection; it does not search for all separating directions.

Download [projection-separation.js](projection-separation.js) and run with Node.js, without third-party dependencies:

```sh
node projection-separation.js
node projection-separation.js 0.15
node projection-separation.js --test
```

The mathematical core passed 16 executed checks, including signed projections, analytic intervals, explicit touching threshold, an independent enumeration of parameter/error-box corners, and invalid input rejection. Node CLI invocation and rendered-site integration remain to be verified. [README](README.txt) · [MIT license](LICENSE.txt) · [Citation metadata](CITATION.cff).

## Limitations and related research

Unrestricted MR includes NH when C₀₁ = 0 and compatible C₁₀ values are allowed; then the family-wide separation claim would be false. The lower bound on C₀₁ here is illustrative, not evidence for excluding nesting in a real material. If stretches are uncertain or near unity, normalized stress errors may be large or correlated; a box model may be overly conservative or miss systematic errors if wrongly specified. The chosen contrast need not separate nonlinear, nonconvex or unbounded candidate sets. Floating-point results near zero gap require numerical tolerance or rigorous arithmetic. This example is not a material stability, clinical or experimental validation claim.

For a complementary uncertainty framework, Rodríguez-Sánchez, Plascencia-Mora and Acevedo-Alvarado (2026), [Uncertainty quantification of hyperelastic models for polystyrene and polypropylene foams via conformal prediction](https://doi.org/10.1088/2053-1591/ae638f), Materials Research Express 13, 095301, studies prediction intervals from foam compression data. Statistical coverage intervals and the deterministic joint-error bounds assumed here are different concepts; that study does not validate this synthetic example.

Related: [original Atlas publication and code](/publications/constitutive-compatibility-atlas/), [bounded-error parameter feasibility](/research/library/bounded-error-parameter-feasibility/), [robust separating deformations](/research/library/robust-separating-deformation/), [pairwise compatibility](/research/library/pairwise-constitutive-compatibility/). This is author-associated educational software, not a separate peer-reviewed publication.
