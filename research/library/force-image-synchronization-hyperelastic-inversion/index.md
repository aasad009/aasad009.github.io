---
layout: research-topic
permalink: /research/library/force-image-synchronization-hyperelastic-inversion/
alternate_url: /fa/research/library/force-image-synchronization-hyperelastic-inversion/
lang: en
dir: ltr
title: "Are the force and image measurements from the same loading state?"
description: "Quantify how timing offsets between deformation images and boundary reactions bias quasi-static hyperelastic inversion, with a worked example and synchronization checks."
kicker: Mechanics reference library
lede: "A force sensor and an image registration can each be accurate and still produce an inconsistent inverse problem when they describe different instants."
---

## Pair observables by mechanical state, not file order

An imaging-based inverse experiment often records displacement fields and boundary force on separate instruments. Even in a slow experiment, the specimen may continue deforming while images are acquired. If the image represents time t but the reaction belongs to t + δt, a stress-based inverse solver compares two different configurations. A time stamp on a reconstructed volume may also represent a scan start or completion rather than the instant of acquisition of every voxel.

For a known loading face, a consistent comparison uses the measured resultant and the integral of nominal traction over the same reference face, evaluated at the deformation state represented by that measurement. The timing problem is distinct from a constant force offset, an unknown reference area, or genuine material relaxation during a fixed-displacement hold.

## Worked example: a timing error without any viscoelasticity

Assume a homogeneous incompressible neo-Hookean specimen in uniaxial tension with free lateral surfaces, known reference area and negligible inertia. Its nominal stress is

P(λ) = μ g(λ), with g(λ) = λ − λ⁻².

Let the imaged stretch be λ and let stretch increase at a constant rate of 0.02 per second. If the force sample is taken 0.5 s too early or too late, the corresponding stretch differs by 0.01. Fitting a modulus from the mispaired force and exact imaged stretch gives

μ_fit / μ = g(λ + 0.02 δt) / g(λ).

The following ratios are dimensionless. Positive δt means the force is sampled later than the image, during the loading ramp.

| Imaged stretch | Force 0.5 s early | Force 0.5 s late |
| --- | ---: | ---: |
| 1.05 | 0.8075 | 1.1891 |
| 1.15 | 0.9408 | 1.0583 |
| 1.30 | 0.9729 | 1.0268 |

At 1.05 stretch, the same absolute clock error produces a much larger relative modulus error than at 1.30 stretch. The first-order relative error is approximately (1 + 2/λ³) × (0.02 δt) / g(λ). This follows by Taylor expansion, assuming a small stretch mismatch and nonzero nominal stress. Near the unloaded state the denominator is small; absolute stress residuals or a noise-aware fit across multiple states are more informative than a single relative ratio.

The numbers are hypothetical, not measurements from tissue or a result of the PI-UNet paper. Under unloading the sign of the timing error reverses for a monotonic elastic ramp. In a real experiment relaxation, load-cell drift, contact changes and hysteresis may also affect the force; time alignment alone will not correct these effects.

## Practical synchronization and quality control

1. Record raw force, actuator position, trigger events, and image acquisition times with their original clock units and sampling rates. Use a shared hardware trigger or independently calibrated time base when available.
2. With separate clocks, use repeated common events to estimate offset and clock-rate drift; check residual event misalignment at the end of the recording. Do not infer an arbitrary time shift by minimizing the constitutive residual alone.
3. Associate a measured force with the actual image exposure or scan interval. For a volume assembled sequentially, check motion during acquisition; an average force cannot establish that the whole volume represents one mechanical state.
4. Interpolate force to image time only within the measured time range; account for delays introduced by filtering. Retain raw measurements and distinguish acquisition timing from processing latency.
5. For quasi-static phantom measurements, use stable holds when possible and verify both deformation and force are stable over the acquisition interval. If force relaxes during a hold, a time-independent hyperelastic law may not be adequate. Repeat at two loading rates and perturb the estimated timing offset to report its effect on inferred parameters.

## Relation to existing research

[Asadi and Laksari (2026)](https://doi.org/10.1007/s10439-026-04321-4) (University of California, Riverside) use multiple synthetic finite-element loading cases to reconstruct spatial Mooney–Rivlin parameters from strain-derived voxel inputs and boundary reactions. Their stress-based loss combines interior equilibrium with boundary force consistency. Those computational benchmarks use matching simulated observables; experimental clock alignment and scan-time motion are not demonstrated by the study. The workflow above is a proposed measurement-quality check before transferring a related method to physical phantoms, not a claim of experimental or clinical validation.

A separate, published study by [Urevc and colleagues (2026)](https://doi.org/10.1007/s10439-026-04362-9) measures compression force and vein cross-sectional area using ultrasound and a force-sensing probe. The experimental methods describe retrospective alignment of independently clocked signals using recorded start markers and loading events. One recording was excluded because alignment was unsuccessful. The study concerns force–area modeling, rather than voxel-wise hyperelastic reconstruction; it does not establish the performance of PI-UNet.

For complementary experimental checks, see [hold time and material relaxation](/research/library/hold-time-hyperelastic-calibration/), [force zero offset](/research/library/force-zero-offset-hyperelastic-calibration/), and [registration-to-deformation-gradient conversion](/research/library/registration-displacement-to-deformation-gradient/). Dynamic magnetic resonance elastography involves wave propagation and additional frequency-dependent and inertial considerations; this quasi-static example is not a dynamic MRE inversion method.

## References

- Asadi, A., and Laksari, K. (2026). Stress-Constrained Physics-Informed UNet for Voxel-Wise Multiparameter Hyperelastic Inversion in Volumetric Medical Imaging. *Annals of Biomedical Engineering*. [DOI](https://doi.org/10.1007/s10439-026-04321-4) · [Paper overview](/publications/pi-unet/).
- Urevc, J., Kovšca, D., Maček, A., Halilovič, M., Goswami, N., and Bergauer, A. (2026). Quantitative Compression Ultrasound via a Force–Area Digital Twin for Mechanistic Assessment of Venous Thrombosis. *Annals of Biomedical Engineering*. Published September 29, 2026. [DOI](https://doi.org/10.1007/s10439-026-04362-9).

This educational guide is associated with the site author's coauthored research. Its calculation is an illustrative mechanical example, not a peer-reviewed study or clinical recommendation.
