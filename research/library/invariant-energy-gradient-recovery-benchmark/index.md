---
layout: research-topic
permalink: /research/library/invariant-energy-gradient-recovery-benchmark/
alternate_url: /fa/research/library/invariant-energy-gradient-recovery-benchmark/
lang: en
dir: ltr
title: "Can principal stress differences recover both invariant energy derivatives?"
description: "A runnable local inversion for incompressible isotropic hyperelasticity, with an exact rank condition and a noise amplification example."
kicker: Reproducible mechanics tools
lede: "Two pressure-free stress differences can recover two local energy derivatives only at a suitable deformation."
library_added: "2026-12-25"
library_order: 1
library_topic: computation
library_title: "Recovering two invariant energy derivatives"
library_summary: "Compare distinct and nearly repeated principal stretches with a local inverse calculation."
title_fa: "بازیابی دو مشتق انرژی نسبت به ناورداها"
summary_fa: "مقایسهٔ کشیدگی‌های اصلی متمایز و تقریباً برابر با یک محاسبهٔ معکوس موضعی."
library_diagram:
  steps:
    - [stretch, "Principal stretches", "کشیدگی‌های اصلی"]
    - [biaxial, "Two stress differences", "دو اختلاف تنش"]
    - [mesh, "Local inversion", "وارون‌سازی موضعی"]
  takeaway: "For this isotropic incompressible example, repeated principal stretches destroy local rank; near repetition amplifies noise."
  takeaway_fa: "در این مثال همسانگرد تراکم‌ناپذیر، برابری کشیدگی‌های اصلی رتبهٔ موضعی را کاهش می‌دهد و نزدیکی آن‌ها نویز را تقویت می‌کند."
---

This author-associated educational benchmark accompanies Amirreza Asadi and Kaveh Laksari (2026), [Noise-Aware Constitutive Compatibility Atlas for Hyperelastic Material Characterization](https://doi.org/10.64898/2026.10.12.758616), bioRxiv preprint posted October 14, 2026 (not peer reviewed). The public Methods, Sections 2.1–2.2, define invariant coordinates and retain two pressure-free principal Kirchhoff stress differences at each parent-domain state. The inversion below is a separate manufactured calculation, not an algorithm or experimental result reported in that study.

## Local inversion

Assume a homogeneous, exactly incompressible isotropic material with differentiable energy W(I₁,I₂), known principal stretches λᵢ, and bᵢ = λᵢ² so b₁b₂b₃ = 1. Define w₁ = ∂W/∂I₁ and w₂ = ∂W/∂I₂ at this particular state, in kPa. Principal Kirchhoff and Cauchy stresses coincide; up to a common pressure they are 2w₁bᵢ − 2w₂/bᵢ.

Subtract stress 3 from stresses 1 and 2. Then

d₁ = 2(b₁ − b₃)(w₁ + b₂w₂),

d₂ = 2(b₂ − b₃)(w₁ + b₁w₂).

The resulting two-by-two matrix M has determinant 4(b₁ − b₃)(b₂ − b₃)(b₁ − b₂). It is invertible exactly when all three squared stretches differ. At a nontrivial axisymmetric state the rank is one; at the reference state it is zero. Two stress differences can still encode the deviatoric stress at repeated stretches, but they cannot independently recover both invariant derivatives there. This does not imply that a parametric energy cannot be calibrated from multiple axisymmetric states.

## Manufactured example

Set w₁ = 3 kPa and w₂ = 2 kPa. These are the constant derivatives of an illustrative Mooney–Rivlin energy. With stretches (1.25, 1, 0.8), the differences are 9.225 and 4.41 kPa; solving M w = d returns (3, 2) kPa. Compare three states with the same known derivatives:

| State | Principal stretches | Result |
| --- | --- | --- |
| Distinct | (1.25, 1, 0.8) | Two derivatives identifiable |
| Nearly repeated | (1.25, 1.249, 1/(1.25×1.249)) | Invertible but noise-sensitive |
| Axisymmetric | (1.25, 1/√1.25, 1/√1.25) | Rank one |

For independent errors of standard deviation 0.02 kPa in the **differences themselves**, the propagated derivative covariance is 0.02² M⁻¹M⁻ᵀ. In the nearly repeated example both derivative standard deviations exceed ten times their values at the distinct state. This is a comparison of two manufactured states, not a general optimality claim. If differences are formed from noisy principal stresses sharing a reference channel, use their actual correlated covariance instead.

## Run the benchmark

Download [invariant-gradient.js](/research/library/invariant-energy-gradient-recovery-benchmark/invariant-gradient.js) and run with Node.js (no dependencies).

```sh
node invariant-gradient.js
```

The code reports both estimates, propagated standard deviations and 17 verification checks, including invalid inputs and permutation of principal labels. The determinant cutoff is a floating-point rank heuristic, not a statistical identifiability threshold. The mathematical functions were executed in V8 during staging. A subsequent Node.js v22.16.0 run of the identical script passed all 17 checks, including a separate CommonJS import check. Rendered-site validation remains pending.

[README](/research/library/invariant-energy-gradient-recovery-benchmark/README.txt) · [Software license](/research/library/invariant-energy-gradient-recovery-benchmark/LICENSE.txt) · [Citation metadata](/research/library/invariant-energy-gradient-recovery-benchmark/CITATION.cff)

## Limits and original research

Local recovery of derivatives is not recovery of the full energy surface, an additive energy constant, or a unique constitutive family. Kinematic noise, inaccessible local stresses, anisotropy, compressibility, and history dependence can invalidate this inversion. Near degeneracy, inspect singular values and uncertainty instead of dividing by a small determinant indiscriminately.

For independent contemporary context, Awada et al. (2026), *Inverse Finite Elastostatics for Isotropic Models Formulated in Principal Stretches*, International Journal for Numerical Methods in Engineering 127(6), e70311, [DOI](https://doi.org/10.1002/nme.70311), develops principal-stretch inverse elastostatic formulations; it is not validation of this benchmark.

Original research: [Asadi and Laksari (2026), public preprint DOI 10.64898/2026.10.12.758616](https://doi.org/10.64898/2026.10.12.758616) · [PubMed](https://pubmed.ncbi.nlm.nih.gov/42999324/) · [Publication overview](/publications/constitutive-compatibility-atlas/).

Related: [Pressure-free stress fingerprints](/research/library/pressure-free-stress-fingerprints/) · [All guides](/research/library/).
