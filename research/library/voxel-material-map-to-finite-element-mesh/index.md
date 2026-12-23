---
layout: research-topic
permalink: /research/library/voxel-material-map-to-finite-element-mesh/
alternate_url: /fa/research/library/voxel-material-map-to-finite-element-mesh/
lang: en
dir: ltr
title: "Transferring voxel-wise material maps to a finite-element digital twin"
description: "A practical reference-coordinate mapping and mesh-verification workflow for hyperelastic coefficient fields, with a two-layer shear counterexample to naive averaging."
kicker: Mechanics reference library
lede: "An inverse imaging grid and a forward finite-element mesh need not coincide. Material-field transfer can change the predicted mechanics even when average coefficients are preserved."
---

## What needs to be transferred?

A mechanical digital twin may use voxel-wise constitutive estimates from an imaging-based inverse problem and a different discretization for predicting new loading conditions. A transfer operator must preserve the intended material distribution, not just its image appearance.

The [published PI-UNet work of Asadi and Laksari](https://doi.org/10.1007/s10439-026-04321-4) uses finite-element-generated deformation fields interpolated onto a regular evaluation grid and a physics-informed network to recover spatial Mooney–Rivlin coefficients. It enforces equilibrium and accessible boundary-reaction information on controlled synthetic cases. Its training and assessment used the same loading cases; prediction with a separately remeshed forward model under a withheld load was not validated. The workflow below addresses that subsequent step as a proposed extension.

## Three choices when the image grid and mesh differ

Start with the reference configuration. For each material point X in the forward model, map X into the coordinates of the reference image, accounting for voxel spacing, origin, axis orientation and registration. A material field attached to X must not be repeatedly sampled at the deformed spatial position as if it were fixed in the laboratory.

For a two-coefficient isotropic hyperelastic model, the forward solver evaluates W(F; C₁₀(X), C₀₁(X), K(X)) at its material integration points. Use the exact constitutive convention and bulk response specified by the inverse problem; a solver's similarly named model is not necessarily identical.

- Nearest-voxel sampling preserves discrete material labels but creates step changes and can miss small inclusions on a coarse mesh.
- Trilinear interpolation is useful for fields intended to vary continuously. It can smear a sharp interface and create artificial transition regions when the original material description is discontinuous.
- Interface-aware mapping or subcell integration retains the separate material regions inside an element. This can improve integration of the heterogeneous energy and residual, but a coarse displacement approximation may still fail to resolve the local deformation.

If the reference grid represents discrete voxel averages rather than point samples, document that interpretation. Missing data and points outside the segmented domain need an explicit mask or separately justified material assignment, not silent extrapolation. A mapped pair of coefficients should satisfy the intended model's admissibility checks over the deformation range; clipping alone can alter the inverse result.

## Why averaging alone is not a mechanical guarantee

Consider a simple educational limit of small-strain shear of two equal-thickness, perfectly bonded isotropic elastic layers stacked along the shear-gradient direction. Their positive shear moduli are 2 and 8 kPa. Assume uniform cross-section, no body forces and ideal simple shear, so the shear stress τ is constant across the layers. The mean engineering shear strain is

γ̄ = τ(0.5/2 + 0.5/8),

with the moduli in kPa. The effective modulus is the harmonic mean, 3.2 kPa. At γ̄ = 0.01, the true shear stress in this idealized layered problem is 0.032 kPa.

| Representation | Effective modulus (kPa) | Stress at mean shear strain 0.01 (kPa) |
| --- | ---: | ---: |
| Two layers resolved in series | 3.2 | 0.032 |
| Single homogeneous arithmetic-mean material | 5.0 | 0.050 |

The homogeneous arithmetic average overpredicts the stress by 56.25% relative to the layered solution. In this example both representations preserve the volume-average modulus; they do not preserve the same effective response. For Mooney–Rivlin materials in the incompressible infinitesimal-strain limit, the shear modulus is 2(C₁₀ + C₀₁), so the same issue can arise when averaging recovered coefficients.

This is an exact linearized layered example under the stated assumptions, not a finite-strain homogenization rule or a simulation result from PI-UNet. A different loading orientation can produce a different effective modulus. A general nonlinear heterogeneous material cannot be replaced by either mean without checking its response under the intended loading.

## Verification before using a transferred material field

1. Verify the image-to-mesh coordinate transformation with landmarks, material labels and a known inclusion; confirm dimensions, reference frame and physical units.
2. Report the fraction of the mesh outside the supported image mask, constituent volume fractions, and changes in the spatial coefficient fields. Compare mapped fields on the same physical reference coordinates.
3. Run a homogeneous patch test and a heterogeneous interface test. Refine quadrature while holding the mesh and material map fixed, then refine the mesh independently while holding the underlying material field fixed. These separate integration error from displacement approximation error.
4. Compare reaction forces, displacement fields, and region-level strain statistics across mapping methods and resolutions. Choose application-specific tolerances in advance; matching one global stiffness does not establish accurate local stresses.
5. Freeze the mapped coefficients and compare forward predictions against an independently measured loading case, without using that case to tune the map. Include uncertainty from registration, load measurement and constitutive assumptions as appropriate.

A practical stopping criterion is that relevant predictions become insensitive to further justified mapping and discretization refinement within the prespecified tolerance. This checks numerical consistency, not experimental validity.

## Related research

In a distinct bone mechanics setting, [Zojaji, Van Klei and Ploeg (2026)](https://doi.org/10.1088/1873-4030/ae5c09) compared mesh resolutions and voxel-density-derived material assignments. They reported that matching apparent modulus did not eliminate mesh-dependent differences in local stress and strain. The study uses bone models, not soft-tissue hyperelastic inversion.

[Christmann, Kopp and Kollmannsberger (2026)](https://doi.org/10.1007/s00366-026-02436-9) developed a quadrature approach for heterogeneous voxel information inside coarse elements. Their linear-elastic stiffness integration analysis highlights the separate numerical challenge of integrating material discontinuities. It does not establish exact integration of arbitrary finite-strain hyperelastic energies.

## Selected references

- Asadi, A., and Laksari, K. (2026). [Stress-Constrained Physics-Informed UNet for Voxel-Wise Multiparameter Hyperelastic Inversion in Volumetric Medical Imaging](https://doi.org/10.1007/s10439-026-04321-4). Annals of Biomedical Engineering. [Research overview](/publications/pi-unet/).
- Zojaji, M., Van Klei, M., and Ploeg, H.-L. (2026). [Heterogeneous material mapping of micro-finite element models of human trabecular bone cores](https://doi.org/10.1088/1873-4030/ae5c09). Medical Engineering & Physics, 147, 055005. [PubMed](https://pubmed.ncbi.nlm.nih.gov/41946369/).
- Christmann, M., Kopp, P., and Kollmannsberger, S. (2026). [Efficient finite element quadrature on immersed voxel data](https://doi.org/10.1007/s00366-026-02436-9). Engineering with Computers, 42, 204.

This educational guide is associated with the site author's coauthored research. The layered example is analytical, and the proposed transfer workflow is not an experimentally validated clinical application.

Related guides: [biomechanical imaging benchmarks](/research/library/biomechanical-imaging-benchmarks/), [predictive uncertainty](/research/library/digital-twin-predictive-uncertainty/), [registration and deformation gradients](/research/library/registration-displacement-to-deformation-gradient/), [all research guides](/research/library/).
