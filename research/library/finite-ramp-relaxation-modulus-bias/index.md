---
layout: research-topic
lang: en
dir: ltr
permalink: /research/library/finite-ramp-relaxation-modulus-bias/
alternate_url: /fa/research/library/finite-ramp-relaxation-modulus-bias/
title: "How does finite ramp duration bias relaxation modulus estimates?"
description: "A standard linear solid example quantifies the loss of observable relaxation amplitude during a finite strain ramp."
kicker: "Mechanics reference library"
lede: "Even an exact hold-phase fit can underestimate the relaxing modulus if the preceding loading ramp is treated as an instantaneous step."
library_added: "2026-12-26"
library_order: 1
library_topic: design
library_title: "Finite ramp bias in relaxation tests"
library_summary: "Compare three ramp durations and recover the relaxing modulus using the measured loading history."
title_fa: "خطای ناشی از مدت بارگذاری در آزمون آسایش تنش"
summary_fa: "سه مدت بارگذاری را مقایسه کنید و مدول وابسته به زمان را با تاریخچهٔ واقعی کرنش بازیابی کنید."
library_diagram:
  steps:
    - [stretch, "Finite ramp", "بارگذاری تدریجی"]
    - [time, "Hold and relax", "نگه‌داری و آسایش"]
    - [fit, "Correct amplitude", "اصلاح دامنه"]
  takeaway: "For this linear model, a ramp lasting one relaxation time leaves 63.21% of the step-response transient amplitude."
  takeaway_fa: "در این مدل خطی، اگر مدت بارگذاری برابر زمان مشخصهٔ آسایش باشد، ۶۳٫۲۱ درصد دامنهٔ گذرای پاسخ پله‌ای باقی می‌ماند."
---

## Why the ramp matters

The strain in a real relaxation test changes over a finite interval. Part of the transient stress may already decay before the hold begins. A fit can therefore have a tiny residual but return a biased material parameter if the loading history is wrong.

[Asadi and Laksari (2025), Optimal experimental design for repeatable hyperelastic material characterization](https://doi.org/10.1016/j.jmbbm.2025.107104), uses sensitivities of stresses to material parameters to evaluate loading configurations (Methods 2.1–2.2 and Table 2). The site author is a coauthor. That work concerns hyperelastic characterization; the linear viscoelastic example below is an educational extension of the experimental-design principle, not a result from that paper.

## Derivation for a standard linear solid

Assume a homogeneous, initially relaxed, small-strain uniaxial test with relaxation modulus E(t) = E∞ + ΔE exp(−t/τ), where E∞ and ΔE are positive moduli and τ is a positive relaxation time. Ramp strain linearly from zero to ε₀ over duration T, then hold. Let s ≥ 0 be time measured from the end of the ramp. Integrating the relaxation kernel against the constant strain rate ε₀/T gives:

    σ(T+s) = ε₀ E∞ + ε₀ ΔE f(T/τ) exp(−s/τ)
    f(x) = (1 − exp(−x))/x, f(0) = 1.

The limit T → 0 is the step response. If the exact hold data are instead fitted with a step-response formula, the inferred relaxing modulus is ΔE_app = ΔE f(T/τ). The equilibrium modulus and exponential time constant are unchanged in this ideal noiseless single-mode fit when the amplitude is free.

## Worked comparison

Set E∞ = 10 kPa, ΔE = 20 kPa, τ = 5 s and ε₀ = 0.01. The actual instantaneous modulus is 30 kPa. All three ramps reach the same final strain.

| Ramp duration T (s) | T/τ | Fraction f | Step-fit ΔE_app (kPa) |
| ---: | ---: | ---: | ---: |
| 0.5 | 0.1 | 0.9516 | 19.033 |
| 5 | 1 | 0.6321 | 12.642 |
| 15 | 3 | 0.3167 | 6.335 |

At T = τ the relaxing modulus is underestimated by 36.79%. The model predicts the same equilibrium stress of 0.100 kPa for all ramps. The apparent instantaneous modulus for the middle ramp is 22.642 kPa, not 30 kPa. These values are analytical illustrations, not specimen data.

## How to design and analyze the experiment

1. Record actual local strain and synchronized force throughout the ramp and hold, not just the commanded actuator motion.
2. Fit the measured history, or use the finite-ramp expression only when the ramp is linear. For the single exponential example, divide the fitted transient modulus by f(T/τ).
3. Repeat at a different ramp duration using controlled temperature and preconditioning. Test the same material parameters against the second history without refitting. Compare residuals to measurement uncertainty.
4. Avoid ramps so slow that fast modes become undetectable. Dividing by a small f amplifies noise; the algebraic correction does not restore lost information.

For a sum of exponential modes each mode has its own f(T/τᵢ). A single universal amplitude correction is therefore inappropriate. Nonlinear viscoelasticity, slip, poroelasticity, inertia and damage require separate models or checks. This is not a finite-strain constitutive law or a clinical protocol.

## Evidence and related reading

- Asadi, A., and Laksari, K. (2025). Optimal experimental design for repeatable hyperelastic material characterization. Journal of the Mechanical Behavior of Biomedical Materials, 170, 107104. [Published original](https://doi.org/10.1016/j.jmbbm.2025.107104).
- [Constitutive equations for stress relaxation and creep with finite loading rate](https://doi.org/10.3390/polym14102124), Polymers (2022), Section 2.2, derives finite-rate standard-linear-solid relations and compares simulated parameter recovery. The example here uses the ordinary exponential case.
- Wang et al. (2026), [Nonlinear hyper-viscoelastic constitutive modeling and PRF parameter identification of rubber materials](https://doi.org/10.3390/polym18141687), combines tensile relaxation experiments with nonlinear rubber constitutive calibration. It motivates recording time-dependent loading but does not validate this small-strain toy example.
- [Hold-time effects in hyperelastic calibration](/research/library/hold-time-hyperelastic-calibration/) and [single-frequency viscoelastic identifiability](/research/library/single-frequency-viscoelastic-identifiability/).
