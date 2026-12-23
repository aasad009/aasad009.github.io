---
layout: research-topic
permalink: /research/library/fixed-shape-hyperelastic-scale-feasibility/
alternate_url: /fa/research/library/fixed-shape-hyperelastic-scale-feasibility/
lang: en
dir: ltr
title: "Testing hyperelastic stiffness-scale feasibility without a nonlinear optimizer"
description: "A reciprocal-scale interval test for candidate-centered bounded stress discrepancy, with a reproducible example and explicit limits."
kicker: Mechanics reference library
lede: "For a fixed constitutive shape, a positive stiffness scale can sometimes be eliminated exactly from a bounded-error feasibility calculation."
---

This author-associated educational note accompanies Asadi and Laksari (2026), [Noise-Aware Constitutive Compatibility Atlas for Hyperelastic Material Characterization](https://doi.org/10.64898/2026.10.12.758616), a bioRxiv preprint posted October 14, 2026 (not peer reviewed). The calculation below is an illustrative algebraic implementation for a fixed response shape, not a claim about the solver used in the original study or a new experimental result.

## Why separate scale and shape?

For a homogeneous deformation with known kinematics, many hyperelastic laws have an overall modulus multiplying their stress response. Holding the remaining shape parameters fixed gives a stress vector r(s) = s f, where s > 0 is a modulus in kPa and f is a dimensionless fingerprint at the specified deformation states. A bound on stress mismatch may then be tested without iteratively fitting s.

Sections 2.1 and 2.3–2.4 of the [public preprint](https://pmc.ncbi.nlm.nih.gov/articles/PMC13742692/) distinguish stiffness from shape, use a candidate-centered normalized maximum discrepancy for observation inference, and fit within declared parameter support. The following reduction applies whenever the normalization also scales linearly with positive s. It does not determine which nonlinear shape coordinates to test.

## Interval reduction

Let yᵢ be measured stress component i, and let hᵢ ≥ 0 be its dimensionless allowance scale for the fixed fingerprint f. Define the tolerance ε ≥ 0. Require every component to satisfy

|yᵢ − s fᵢ| ≤ ε s hᵢ.

The reciprocal x = 1/s is positive and has units of inverse kPa. Dividing by s yields

fᵢ − εhᵢ ≤ yᵢ x ≤ fᵢ + εhᵢ.

For each nonzero yᵢ, divide the two endpoints by yᵢ and sort them into increasing order (essential for negative stress). Intersect these closed intervals with [1/s_max, 1/s_min] for the declared bounds 0 < s_min ≤ s_max. For yᵢ = 0, retain the whole interval only if &#124;fᵢ&#124; ≤ εhᵢ; otherwise reject the fixed shape.

If the final reciprocal interval is [L, U] with L ≤ U, the exact feasible modulus interval is [1/U, 1/L]. If L > U, no allowed modulus works for this particular shape under the stated inequalities. When hᵢ = 0 the inequality convention used here requires exact equality; a numerical implementation of a normalized ratio must handle that case explicitly instead of dividing by zero.

## Worked example: individually feasible, jointly infeasible

At a hypothetical deformation take two dimensionless pressure-free stress components f = (2, 1). For illustration adopt the local scale form in the preprint's Eq. (7): add one sixth of the largest component magnitude at this deformation to each component's own magnitude. This gives h = (7/3, 4/3). Use ε = 0.03 and an illustrative modulus support of [1, 10] kPa. The data here are manufactured and do not represent a measured material.

| Observation (kPa) | Modulus interval from first component (kPa) | Modulus interval from second component (kPa) | Joint result |
| --- | --- | --- | --- |
| (10, 5.40) | 4.8309–5.1813 | 5.1923–5.6250 | Empty |
| (10, 5.35) | 4.8309–5.1813 | 5.1442–5.5729 | 5.1442–5.1813 |

For the first row, the second component requires a modulus above the maximum permitted by the first. In the second row the two ranges overlap. The interval is a feasibility result, not a statistical confidence interval.

## Reproduce the interval check

The following dependency-free JavaScript evaluates fixed shapes without a nonlinear optimizer. It assumes finite inputs, matching array lengths, nonnegative h and ε, and positive ordered modulus bounds.

```javascript
function scaleInterval(f, y, h, eps, sMin, sMax) {
  let L = 1 / sMax, U = 1 / sMin;
  for (let i = 0; i < f.length; i++) {
    const a = f[i] - eps * h[i], b = f[i] + eps * h[i];
    if (y[i] === 0) {
      if (a > 0 || b < 0) return null;
      continue;
    }
    L = Math.max(L, Math.min(a / y[i], b / y[i]));
    U = Math.min(U, Math.max(a / y[i], b / y[i]));
    if (L > U) return null;
  }
  return [1 / U, 1 / L];
}
console.log(scaleInterval([2,1], [10,5.4], [7/3,4/3], .03, 1,10));
// null
console.log(scaleInterval([2,1], [10,5.35], [7/3,4/3], .03, 1,10));
// approximately [5.14423, 5.18135]
```

The example was cross-checked against direct stress inequalities on 100,001 uniformly spaced modulus values. Floating-point arithmetic near an interval boundary still needs an explicit numerical policy or higher-precision verification. One can use this interval test as an inner calculation while searching over admissible shape parameters; a failure for sampled shapes alone is not a certificate that the continuous family is incompatible.

## When the shortcut does not apply

The scaling must hold in the observation space, including the tolerance scale. For example, prescribed homogeneous kinematics can yield a linear modulus scaling, but deformation under force-controlled heterogeneous boundary conditions can itself change with material properties. An absolute instrument noise floor, uncertain deformation, coupled parameters, and history-dependent observations may require a different reduction. The interval calculation does not establish stability, clinical applicability, or uniqueness of the constitutive family. The preprint also uses a distinct symmetric response metric when constructing the atlas; this note addresses only the candidate-centered inequality.

## Original research and related resources

- Asadi, A., and Laksari, K. (2026). Noise-Aware Constitutive Compatibility Atlas for Hyperelastic Material Characterization. bioRxiv preprint. [DOI 10.64898/2026.10.12.758616](https://doi.org/10.64898/2026.10.12.758616) · [Public full text](https://pmc.ncbi.nlm.nih.gov/articles/PMC13742692/) · [Publication and code records](/publications/constitutive-compatibility-atlas/).
- [Stress discrepancy normalization](/research/library/stress-discrepancy-normalization/) explains near-zero stress scales. [Bounded-error parameter feasibility](/research/library/bounded-error-parameter-feasibility/) treats two coefficients under fixed absolute stress bounds rather than the positive scale and candidate-centered allowances used here.

[All research guides](/research/library/).
