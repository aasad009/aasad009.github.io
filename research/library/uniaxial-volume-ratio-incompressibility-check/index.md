---
layout: research-topic
permalink: /research/library/uniaxial-volume-ratio-incompressibility-check/
alternate_url: /fa/research/library/uniaxial-volume-ratio-incompressibility-check/
lang: en
dir: ltr
title: "How can transverse stretch measurements test the incompressibility assumption?"
description: "Use independently measured axial, width and thickness stretches to test volume preservation and quantify uncertainty in inferred Cauchy stress before hyperelastic fitting."
kicker: Mechanics reference library
lede: "A tensile experiment that assumes volume preservation to calculate thickness cannot independently verify that assumption."
---

## Check kinematics before selecting a constitutive model

In a homogeneous uniaxial test with traction-free sides, incompressibility and isotropy commonly motivate equal lateral stretches of λ₁⁻¹/². Incompressibility alone requires the product of the three principal stretches to equal one; it does not require equal lateral contractions. In anisotropic tissue, the two transverse stretches can differ even at constant volume.

The [published experimental-design study by Asadi and Laksari (2025)](https://doi.org/10.1016/j.jmbbm.2025.107104) uses incompressible isotropic models and prescribed deformation states to construct stress–material sensitivities (Section 2.2 and Table 2). The site author coauthored that study. The following diagnostic is an educational extension for assessing whether those kinematic assumptions are appropriate for a particular experiment, not a result reported in the paper.

## An independent volume measurement

For an approximately homogeneous rectangular gauge region with negligible shear and three mutually orthogonal measured stretches λ₁, λ₂, λ₃, the volume ratio is

J = λ₁ λ₂ λ₃.

More generally J = det F for the full deformation gradient F; three normal displacement ratios are insufficient in the presence of shear or nonuniform deformation. Measuring only axial stretch and width does not determine J. A thickness computed from λ₃ = 1/(λ₁ λ₂) enforces J = 1 by construction.

Consider a hypothetical tensile state with independently measured stretches 1.30, 0.90 and 0.80. The measured volume ratio is 0.936, corresponding to a 6.4% decrease in volume relative to the reference. Enforcing volume preservation would instead give a thickness stretch of 0.8547, concealing the discrepancy.

For small measurement errors with covariance matrix Σλ, first-order propagation gives

Var(J) ≈ gᵀ Σλ g, where g = (λ₂λ₃, λ₁λ₃, λ₁λ₂)ᵀ.

If the three stretch measurements each have independent standard uncertainty 0.005, the propagated standard uncertainty is 0.00862. A nominal Gaussian 95% interval is approximately 0.919–0.953. Under this hypothetical uncertainty model the interval excludes unity; this is not a universal rejection threshold. Shared calibration, reference errors, correlations, optical distortion and nonuniform deformation may change the result. Repeat the diagnostic with independent acquisitions and include systematic uncertainties before concluding that the material changes volume.

## Why it matters for stress and experimental design

Assume the current gauge cross-section is A = A₀ λ₂ λ₃ and the axial force is F₁. For uniform axial traction the actual mean Cauchy stress is F₁/A. If instead area is inferred from incompressibility, Ainc = A₀/λ₁, the inferred Cauchy stress divided by the stress using measured area is J. The example therefore underestimates the Cauchy stress by 6.4% relative to the measured-area value. Nominal stress F₁/A₀ does not require current area, but the incompressible constitutive prediction itself can still be inappropriate. Do not correct a model simply by rescaling stress.

Before ranking experimental configurations by sensitivity:

1. Define the reference state, measure all three gauge dimensions, and verify that tracking follows the same material region.
2. Acquire independent transverse measurements with calibrated views or an appropriate volumetric technique. Assess the ability to resolve thickness changes, including out-of-plane motion and refraction where relevant.
3. Record force, all deformation components and time at matched states. Repeat at relevant rates and hold times when fluid transport may matter.
4. Compute J and its uncertainty across the loading range. Where the strain field is nonuniform, use local deformation gradients or an independently measured volume; do not multiply unrelated spatial averages.
5. If a repeatable departure from J = 1 exceeds the uncertainty budget, investigate boundary effects, damage, drainage and model assumptions before selecting a compressible, anisotropic or time-dependent law. Design new observations for the extra parameters and validate on held-out loading states.

## Related experimental evidence and limits

Filho and Nunes (2024) report uniaxial tests of silicone and soft composites using digital image correlation to obtain longitudinal and both transverse stretches for large-deformation Poisson functions and volume ratios. Muntz and colleagues (2026) experimentally investigate how fluid pressurization affects the compression response of model tissues over different timescales. These are independent examples of why transverse measurement and experimental timing matter; neither validates the hypothetical numerical example above or establishes volume change in every tissue.

A measured J near unity does not establish isotropy, rate independence or a unique bulk modulus. Conversely, apparent volume change can reflect measurement or boundary errors rather than intrinsic compressibility. This guide is a model-assumption diagnostic, not a bulk-modulus identification protocol.

## References and related resources

- Asadi, A., and Laksari, K. (2025). Optimal experimental design for repeatable hyperelastic material characterization. Journal of the Mechanical Behavior of Biomedical Materials, 170, 107104. [Original article](https://doi.org/10.1016/j.jmbbm.2025.107104).
- Filho, J. C. A. D., and Nunes, L. C. S. (2024). Poisson function and volume ratio of soft anisotropic materials under large deformations. Journal of the Mechanical Behavior of Biomedical Materials, 158, 106689. [Original article](https://doi.org/10.1016/j.jmbbm.2024.106689).
- Muntz, I., Arents, M., Houtzager, D., Rodrigues de Mercado, R., MacKintosh, F. C., and Koenderink, G. H. (2026). Poroelasticity influences the compression stiffening of model soft tissues. Soft Matter, 22, 6077–6084. [Original article](https://doi.org/10.1039/d6sm00307a).
- [Bulk-modulus identifiability](/research/library/bulk-modulus-identifiability/).
- [Stretch measurement uncertainty](/research/library/stretch-measurement-uncertainty/).
- [Experimental-design research overview](/publications/optimal-experimental-design/).
- [Research library](/research/library/).
