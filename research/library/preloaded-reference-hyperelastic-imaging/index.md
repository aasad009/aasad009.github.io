---
layout: research-topic
permalink: /research/library/preloaded-reference-hyperelastic-imaging/
alternate_url: /fa/research/library/preloaded-reference-hyperelastic-imaging/
lang: en
dir: ltr
title: "When the baseline image is already loaded: reference configurations in hyperelastic inversion"
description: "Distinguish image-to-image deformation from deformation relative to an unloaded configuration, with a worked preload example and phantom validation checks."
kicker: Mechanics reference library
lede: "An accurate registration between two images need not identify the deformation relative to the stress-free material configuration."
---

## Two references, different mechanical meaning

In a quasi-static imaging experiment, the first acquired image may already reflect gravity, fixture compression, probe contact or physiological loading. Call its material position X_b and let X_0 denote an idealized stress-free material position. Assume initially that a compatible stress-free configuration exists. If the baseline map is X_b = χ_b(X_0), and the measured forward registration to a second image is x = φ(X_b), the total deformation gradient is

F = G F_b, where G = ∂φ/∂X_b and F_b = ∂χ_b/∂X_0.

The factors are evaluated at corresponding material points. G alone does not generally determine F. For a conventional stress-free hyperelastic law the energy is evaluated using F, not merely G. In a model formulated on the baseline geometry, both the constitutive response and stress measure must be transformed consistently. Some tissues have residual stresses even without external loading, and may not admit a single globally compatible stress-free configuration; simply removing an applied load is not a universal solution.

## An illustrative force-tared tensile experiment

Take a homogeneous incompressible neo-Hookean bar, with shear modulus μ, free lateral faces and uniform uniaxial stretch λ. Its axial force divided by the stress-free area A_0 is P(λ) = μ(λ − λ⁻²). Suppose the first image is acquired under a maintained axial stretch λ_b. The area in that image is A_b = A_0/λ_b. The subsequent image gives a relative stretch r, so the true total stretch is λ_b r.

If the load cell is tared at the baseline, the recorded force change divided by A_b is

ΔT_b = λ_b [P(λ_b r) − P(λ_b)].

This is an incremental resultant per baseline area, not the total nominal stress relative to the stress-free configuration. Even with exact measurements, fitting ΔT_b = μ_fit(r − r⁻²) as if the baseline were stress-free can bias the inferred modulus. The table gives the dimensionless force change and the fitted-to-true modulus ratio for a single relative stretch r = 1.10.

| Baseline stretch λ_b | ΔT_b / μ | μ_fit / μ |
| --- | ---: | ---: |
| 0.90 | 0.27384 | 1.00104 |
| 1.00 | 0.27355 | 1.00000 |
| 1.20 | 0.28863 | 1.05511 |

The tensile-preload case gives about 5.5% overestimation here. The near agreement in the compressed case is particular to this loading and constitutive law, not proof that preload is negligible. This example assumes no residual stress, no friction, a known baseline area, and a single measurement. Bias can differ in magnitude or sign for other laws, loading paths and force conventions. A zeroed force transducer does not remove material prestress.

## Checks for an imaging-based inverse workflow

- Record fixture loads, gravity orientation, contact forces, and whether recorded reactions are absolute or baseline-subtracted.
- In a phantom, acquire an unloaded geometry when feasible and record a separate baseline under the imaging fixture. Estimate both maps, compare their composition with a direct unloaded-to-final map, and report registration uncertainty.
- If a stress-free geometry is unavailable, treat preload or unloading geometry as an uncertain model input. Test sensitivity to plausible baseline states; do not interpret a good fit as proof that these unknowns were uniquely recovered.
- Use additional, independent loading configurations and appropriately transformed absolute or incremental reactions. A holdout test should compare measured observables with a forward calculation at the same reference state.
- Distinguish finite quasi-static inversion from wave-based dynamic elastography, where small oscillations probe the incremental response about a loaded state and inertia and possibly viscosity also matter.

## Relation to published PI-UNet

The 2026 study by Amirreza Asadi and Kaveh Laksari (University of California, Riverside) obtains strain-derived volumetric inputs and reactions from controlled finite-element loading cases and uses stress equilibrium to recover spatial Mooney–Rivlin parameters. MRI supplies anatomy in the anatomically derived examples; the mechanical observations are simulated. The published benchmarks do not demonstrate recovery of unknown in vivo prestress or an unknown stress-free geometry. The checks on this page are proposed experimental extensions, not tests performed in that study.

An independent September 2026 preprint by Bae, Hu, Tepole and Gomez addresses a different inverse problem: simultaneous estimation of unloaded geometry and constitutive parameters using a differentiable finite-element formulation and multiple loaded observations. It explicitly distinguishes an arbitrary computational reference from the unloaded configuration. The authors report numerical studies including MRI-derived geometry under gravity loading. This is preprint evidence, not validation of PI-UNet or proof that arbitrary voxel-wise constitutive fields and prestress are jointly identifiable.

For an upstream coordinate check, see [registration displacement to deformation gradient](/research/library/registration-displacement-to-deformation-gradient/). For distinguishing image geometry errors from a force calibration ambiguity, see [reference-area uncertainty](/research/library/reference-area-stiffness-identifiability/).

## References

- Asadi, A., and Laksari, K. (2026). Stress-Constrained Physics-Informed UNet for Voxel-Wise Multiparameter Hyperelastic Inversion in Volumetric Medical Imaging. *Annals of Biomedical Engineering*. [DOI](https://doi.org/10.1007/s10439-026-04321-4) · [Paper overview](/publications/pi-unet/).
- Bae, H., Hu, T., Buganza Tepole, A., and Gomez, H. (2026). Fully differentiable framework for inverse identification of geometry and material parameters with application to determining stress-free configuration of soft tissues. *arXiv preprint*, 2609.18109. [Preprint and full text](https://arxiv.org/abs/2609.18109).

This educational resource is associated with the site author's coauthored research. The bar calculation is an analytical teaching example, not an experimental result or a peer-reviewed study.

[All research guides](/research/library/)
