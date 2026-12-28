---
layout: research-topic
permalink: /research/library/tension-only-fiber-activation-identifiability/
alternate_url: /fa/research/library/tension-only-fiber-activation-identifiability/
lang: en
dir: ltr
title: "When does a tension-only fiber become invisible to hyperelastic calibration?"
description: "Derive the fiber activation threshold under prescribed incompressible extension and calculate the exact loss of stiffness sensitivity below recruitment."
kicker: Mechanics reference library
lede: "Stretching a specimen does not necessarily stretch every embedded fiber. A tension-only constitutive law can make an entire stiffness coefficient invisible to a test."
library_added: "2026-12-24"
library_order: 90
library_topic: models
library_title: "When is a tension-only fiber invisible to calibration?"
library_summary: "Compute the recruitment threshold and the resulting zero sensitivity to fiber stiffness."
title_fa: "چه زمانی الیافِ فقط‌کششی در شناسایی پارامترها نامرئی می‌شوند؟"
summary_fa: "آستانهٔ فعال‌شدن الیاف و حساسیت صفر به سختی آن‌ها را محاسبه کنید."
library_diagram:
  steps:
    - [stretch, "Imposed stretch", "کشش اعمال‌شده"]
    - [parameters, "Fiber activation", "فعال‌شدن الیاف"]
    - [sensitivity, "Zero or nonzero sensitivity", "حساسیت صفر یا غیرصفر"]
  takeaway: "For the illustrative 60-degree fiber, prescribed axial stretch below 1.3028 gives no fiber-stiffness information."
  takeaway_fa: "در مثال الیاف با زاویهٔ ۶۰ درجه، نسبت کشش محوری کمتر از ۱٫۳۰۲۸ هیچ اطلاعاتی دربارهٔ سختی الیاف نمی‌دهد."
---

## Why specimen tension is not fiber tension

[Asadi and Laksari (2025)](https://doi.org/10.1016/j.jmbbm.2025.107104) use stress sensitivities to material coefficients to evaluate experimental configurations. Their published Section 2.2 considers different imposed deformations and stress observations, with a Jacobian and information matrix for parameter identification. Their examples concern isotropic incompressible models. Here the same sensitivity principle is applied to a separate anisotropic teaching model; this calculation is not a reported result of that paper. The website author is a coauthor of the original study.

For an aligned reinforcing family with reference unit vector a, define C = FᵀF and I₄ = a · C a. Its stretch is √I₄. A specimen may elongate axially while an oblique fiber shortens because of lateral contraction. Switching according to axial stretch alone can therefore activate the wrong fibers.

## Derive the activation boundary

Consider a prescribed, homogeneous, incompressible deformation and a single fiber direction in the reference 1–2 plane:

F = diag(λ, λ⁻¹ᐟ², λ⁻¹ᐟ²), a = (cos θ, sin θ, 0), λ > 1.

Here θ is known and is measured from the extension axis. These kinematics are imposed, not the solution of a general traction-free anisotropic tensile test. The fiber invariant is

I₄ = λ² cos²θ + λ⁻¹ sin²θ.

Use the illustrative strain energy per reference volume

W = μ(I₁ − 3)/2 + k max(0, I₄ − 1)²/2,

where I₁ = tr C, μ > 0 and k > 0 are in kPa. This model excludes compressive fiber stress; that is an assumption, not a universal property of real fibers. For λ > 1, I₄ > 1 exactly when

cos²θ > (1 − λ⁻¹)/(λ² − λ⁻¹) = 1/(λ² + λ + 1).

For θ = 60°, recruitment begins above λ = (√13 − 1)/2 ≈ 1.302776. At λ = 1 the fiber is at its reference length and contributes no stress in this model.

## What the sensitivity actually measures

Differentiating W gives the Cauchy stress

σ = −p I + μ FFᵀ + 2k max(0, I₄ − 1)(Fa) ⊗ (Fa).

For the prescribed diagonal F, the isotropic matrix and pressure make no contribution to the signed shear σ₁₂. Thus

σ₁₂ = 2k max(0, I₄ − 1) √λ cosθ sinθ.

Its stress-material Jacobian entry with respect to k is

g = ∂σ₁₂/∂k = 2 max(0, I₄ − 1) √λ cosθ sinθ.

If I₄ ≤ 1, every stress component is independent of k at that fixed deformation. Under independent additive Gaussian shear noise of known variance s², this observation adds g²/s² to the scalar Fisher information for k when the other quantities are known. Repeating inactive observations adds zero information about k, although it may improve estimates of other parameters. Active fibers do not guarantee that every chosen stress channel is informative; the shear channel also vanishes for an axial or transverse fiber.

## Worked numerical comparison

Set θ = 60° and k = 10 kPa. Compare the tension-only law against the otherwise identical energy with the max operation omitted. The latter permits compressive fiber stresses.

| Axial stretch λ | I₄ | Switched σ₁₂ (kPa) | Unswitched σ₁₂ (kPa) | g |
| ---: | ---: | ---: | ---: | ---: |
| 1.1 | 0.984318 | 0.000000 | -0.142437 | 0.000000 |
| 1.2 | 0.985000 | 0.000000 | -0.142302 | 0.000000 |
| 1.4 | 1.025714 | 0.263493 | 0.263493 | 0.026349 |
| 1.6 | 1.108750 | 1.191297 | 1.191297 | 0.119130 |

The sensitivity g is dimensionless (kPa/kPa). The negative unswitched shear is not experimental evidence of compression-bearing fibers; it is a consequence of the alternative assumed energy. At the first two states the switched model cannot recover k from shear, even with a perfect instrument. The last two states provide different nonzero sensitivities. The following code reproduces the table.

```python
from math import cos, sin, pi, sqrt

theta, k = pi/3, 10.0
c, s = cos(theta), sin(theta)
for lam in (1.1, 1.2, 1.4, 1.6):
    I4 = lam**2*c*c + s*s/lam
    g = 2*max(0., I4-1)*sqrt(lam)*c*s
    shear = k*g
    unswitched = 2*k*(I4-1)*sqrt(lam)*c*s
    print(f"{lam:.1f} {I4:.6f} {shear:.6f} "
          f"{unswitched:.6f} {g:.6f}")
```

## Implications and limitations

A practical design should first evaluate the fiber invariant across the intended deformations and orientations, then calculate sensitivities of the actual measured reactions. If the fiber angle is uncertain, evaluate multiple plausible angles rather than treating the activation threshold as known. Near the threshold, small deformation or orientation errors can change the active branch; a fixed-branch linear uncertainty approximation may be unreliable. The quadratic positive-part energy has continuous stress but a discontinuous second derivative across I₄ = 1; a consistent tangent or carefully validated smoothing is needed in numerical implementations.

The prescribed diagonal deformation may require shear reactions at the boundaries. A conventional tensile machine with free shear cannot automatically realize it or measure the shear stress. Design the fixture and solve the actual boundary-value problem before using this sensitivity. Real materials can have multiple fiber families, dispersion, prestrain, crimp, bending stiffness, viscoelasticity, or compressive reinforcement; neither this model nor its threshold is a tissue-specific estimate or a proof of material stability.

Independent literature: [Holzapfel and Ogden (2015), On the tension–compression switch in soft fibrous solids](https://doi.org/10.1016/j.euromechsol.2014.09.005), European Journal of Mechanics - A/Solids 49, 561–569 (institutional abstract checked), discusses how switching criteria can change predicted responses. [Li and Zhou (2026), The influence of tension-compression switches on brain anisotropic modelling](https://doi.org/10.1016/j.ijengsci.2026.104596), International Journal of Engineering Science 227, 104596 (published metadata and public preprint abstract checked), studies switching schemes in computational head models. A related experimental study, [Ingalkar et al. (2026)](https://doi.org/10.1016/j.jbiomech.2026.113532), Journal of Biomechanics 206, 113532 (institutional and PubMed abstracts checked), reports that including compression data improves identification of dispersion parameters in their ovine right-ventricle model compared with tensile-only calibration. That is a different material, model and observation set. None of these references validates the manufactured values above or establishes that all biological fibers carry no compression.

## Original publication and related reading

Amirreza Asadi and Kaveh Laksari (2025). *Optimal experimental design for repeatable hyperelastic material characterization*. Journal of the Mechanical Behavior of Biomedical Materials, 170, 107104. Published article DOI: [10.1016/j.jmbbm.2025.107104](https://doi.org/10.1016/j.jmbbm.2025.107104).

- [Biaxial normal stresses and unknown fiber direction](/research/library/fiber-direction-biaxial-identifiability/)
- [Fisher information in hyperelasticity](/research/library/fisher-information-hyperelasticity/)
