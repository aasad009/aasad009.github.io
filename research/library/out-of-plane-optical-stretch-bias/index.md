---
layout: research-topic
permalink: /research/library/out-of-plane-optical-stretch-bias/
alternate_url: /fa/research/library/out-of-plane-optical-stretch-bias/
lang: en
dir: ltr
title: "Can out-of-plane motion bias optical stretch measurements in tensile tests?"
description: "A pinhole-camera calculation and rigid-body translation check for systematic stretch errors in single-camera tensile testing and hyperelastic calibration."
kicker: Mechanics reference library
lede: "An accurately tracked image feature is not necessarily an accurately measured material stretch if its distance from the camera changes."
---

## Separate physical extension from optical magnification

A single-camera planar optical extensometer or two-dimensional digital image correlation (2D DIC) system generally assumes that the measured specimen surface remains in its calibrated plane. Consider two material markers on a homogeneous tensile specimen, at the same camera-axis depth Z in each image and separated by a physical distance L parallel to the image plane. In an ideal pinhole camera their projected separation is q = f L/Z, where f is the focal length expressed in pixels.

If the reference image has depth Z₀ and marker spacing L₀, the true axial stretch is λ = L/L₀. A fixed-scale measurement instead returns

    λ_image = q/q₀ = λ Z₀/Z.

This is a systematic magnification effect, even with perfect marker localization. Moving toward the camera causes apparent extension; moving away causes apparent contraction. For a small depth change ΔZ = Z − Z₀, the relative stretch error is approximately −ΔZ/Z₀. The equation assumes a stationary camera, unchanged intrinsics, negligible lens distortion, equal marker depths and no specimen rotation. A tilted or curved surface needs a more general projection model.

The published [optimal experimental design study by Asadi and Laksari (2025)](https://doi.org/10.1016/j.jmbbm.2025.107104), coauthored by this site's author, derives stress equations under prescribed deformation modes and uses their material-parameter sensitivities to assess experimental configurations (Section 2.2 and Table 2). Correctly measuring those deformation states is an experimental prerequisite. The camera model and example below are educational extensions, not experiments reported in that paper.

## Worked hyperelastic example

Assume homogeneous incompressible neo-Hookean uniaxial tension with traction-free lateral faces, independently known reference cross-sectional area and shear modulus μ = 10 kPa. The nominal stress is P = μ(λ − λ⁻²).

Suppose the true stretch is 1.10, reference camera depth is 300 mm and the specimen translates 15 mm toward the camera while stretching, so Z = 285 mm. The force measurement is assumed exact.

| Quantity | True or correctly measured | Fixed-scale optical estimate |
| --- | ---: | ---: |
| Stretch | 1.10000 | 1.15789 |
| Nominal stress (kPa) | 2.73554 | 2.73554 |
| Shear modulus fitted to this point (kPa) | 10.000 | 6.639 |

The inferred modulus is about 33.6% too low if the erroneous stretch is treated as exact. Even a rigid translation with no real stretch would give λ_image = 300/285 ≈ 1.05263, an apparent 5.26% extension. The deliberately selected depth change illustrates the mechanism; it is not a typical camera error or a measured value.

In a multiparameter calibration, each stress residual is affected according to the local stress–stretch derivative and depth at that state. A systematic projection error can persist across a well-conditioned set of loading levels and need not be cured by repetition. It may also mimic nonlinear stiffening or softening when the depth change depends on applied load.

## A measurable acceptance check before testing

1. Calibrate pixel scale and lens distortion at the specimen plane. Use an unchanged camera setup, focus and zoom during the test.
2. Translate a rigid patterned target over the expected depth range without deforming it. Repeat the complete stretch-extraction procedure and record apparent stretch versus depth; a translation test at one depth alone cannot characterize scale drift.
3. Set a maximum acceptable stretch error based on the intended parameter accuracy. In the simple pinhole case the exact relative stretch error is &#124;Z₀/Z − 1&#124;. At Z₀ = 300 mm, an allowed relative stretch error of 0.5% limits motion toward the camera to about 1.49 mm and away to about 1.51 mm.
4. If out-of-plane motion is appreciable, measure it with calibrated stereo imaging or a separately validated depth measurement. Where the simplified assumptions hold, correct λ = λ_image Z/Z₀. A suitable telecentric optical setup may reduce depth-dependent magnification over its validated working range, but does not by itself resolve arbitrary rotations or three-dimensional deformation.
5. With corrected local stretch, force and reference area, refit the constitutive model and validate on independent loading states. Propagate shared depth or calibration uncertainties jointly; do not assume they are independent random noise on every frame.

For the one-parameter example, a small relative stretch bias b produces a first-order relative modulus bias of approximately −λ(1 + 2λ⁻³)b/(λ − λ⁻²). The factor becomes large near the undeformed state. Use this local approximation only when the error is small relative to the extension; the table uses the exact nonlinear equation instead.

## Independent evidence and scope

Sutton and colleagues (2008) studied the effect of out-of-plane motion on DIC using projection theory and comparisons of single-camera, telecentric and stereo measurements. Surlis, Carr and Moerman (2026) describe a 3D DIC framework for skin strain measurement, including rigid-body and uniaxial validation. These independent studies support checking optical geometry and measurement accuracy; neither establishes the illustrative modulus bias as an experimental finding.

This guide concerns depth-induced scale errors in a planar optical measurement, not grip compliance, tracking variance, ultrasound slice loss or clinical diagnostic performance. Real specimens may rotate, bend, have heterogeneous deformation or exhibit rate-dependent response. These require additional measurements or a more complete forward observation model.

## References and related resources

- Asadi, A., and Laksari, K. (2025). Optimal experimental design for repeatable hyperelastic material characterization. Journal of the Mechanical Behavior of Biomedical Materials, 170, 107104. [Original article](https://doi.org/10.1016/j.jmbbm.2025.107104).
- Sutton, M. A., Yan, J. H., Tiwari, V., Schreier, H. W., and Orteu, J. J. (2008). The effect of out-of-plane motion on 2D and 3D digital image correlation measurements. Optics and Lasers in Engineering, 46(10), 746–757. [Original article](https://doi.org/10.1016/j.optlaseng.2008.05.005).
- Surlis, R., Carr, P. J., and Moerman, K. (2026). A 3D digital image correlation framework for skin strain analysis with application to the peripheral intravenous catheter interface. Journal of the Mechanical Behavior of Biomedical Materials, 181, 107520. [Original article](https://doi.org/10.1016/j.jmbbm.2026.107520).
- [Stretch measurement uncertainty](/research/library/stretch-measurement-uncertainty/).
- [Fixture compliance and measured specimen deformation](/research/library/fixture-compliance-soft-material-digital-twin/).
- [Original experimental-design publication](/publications/optimal-experimental-design/).
- [Research library](/research/library/).
