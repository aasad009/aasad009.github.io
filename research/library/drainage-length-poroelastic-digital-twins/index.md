---
layout: research-topic
permalink: /research/library/drainage-length-poroelastic-digital-twins/
alternate_url: /fa/research/library/drainage-length-poroelastic-digital-twins/
lang: en
dir: ltr
title: "How drainage length changes calibration of hydrated mechanical digital twins"
description: "A pressure-diffusion benchmark and multi-scale experimental protocol distinguish fluid drainage from intrinsic solid relaxation in hydrated soft materials."
kicker: Mechanics reference library
lede: "Identical material and identical elapsed hold time do not imply identical drainage state. Check specimen size and hydraulic boundary conditions before transferring a hyperelastic calibration."
---

## A distinction that matters for hydrogel phantoms

A hydrated material can carry part of a load through transient pore pressure. Under otherwise identical loading, the measured response may therefore depend on how far fluid must travel and whether the contacting surfaces allow drainage. This differs from intrinsic viscoelastic relaxation of a homogeneous solid, whose constitutive time constants do not explicitly depend on specimen size. Both mechanisms may coexist. A force plateau or a good hyperelastic fit alone cannot establish which mechanism dominates.

[Asadi and Laksari (2026), Stress-Constrained Physics-Informed UNet for Voxel-Wise Multiparameter Hyperelastic Inversion in Volumetric Medical Imaging](https://doi.org/10.1007/s10439-026-04321-4), published in Annals of Biomedical Engineering, recover spatially varying Mooney–Rivlin coefficients from synthetic multi-load volumetric deformation and boundary reaction data. Their Methods impose static stress balance; their limitations identify poroelasticity and other time-dependent constitutive effects as future extensions. The study does not estimate permeability, model fluid transport, or validate a clinical digital twin. The diagnostic below is general theory and a proposed phantom-validation extension, not a result of PI-UNet. This educational resource is in Asadi's author-maintained research library.

## Exact pressure-diffusion benchmark

Consider a homogeneous slab of full thickness H with lateral flow excluded. Assume a linear diffusion approximation for excess pore pressure p, constant effective diffusivity D (m²/s), and initially uniform pressure p₀ above bath pressure. After the initial loading event there is no continuing source. The scalar equation is

```text
∂p/∂t = D ∂²p/∂x²,     0 < x < H.
```

Compare two boundary conditions: (A) both faces freely drained, p(0,t) = p(H,t) = 0; (B) one face drained and one impermeable, p(0,t) = 0 and ∂p/∂x(H,t) = 0. The initial condition holds in the interior; the drained boundary changes instantaneously in this idealization. For a spatial mean of the excess pressure, separation of variables gives

```text
mean(p)/p₀ = (8/π²) Σ[m = 1,3,5,...] exp(−m² t/τ)/m²
τ_A = H²/(π²D)
τ_B = 4H²/(π²D)
```

The second case can also be obtained by reflecting the sealed end to form a slab of thickness 2H with two drained faces. The slowest pressure decay is four times longer when one drainage face is closed, or when thickness doubles under two-face drainage. At long times the leading term dominates, but it is not the complete early-time response.

Use hypothetical H = 2 mm and D = 10⁻⁸ m²/s. These are illustrative, not measured material properties. Summing the series gives:

| Condition | Slowest decay time | Mean excess pressure remaining at 60 s |
| --- | ---: | ---: |
| 2 mm, two drained faces | 40.53 s | 18.44% |
| 2 mm, one drained face | 162.11 s | 56.31% |
| 4 mm, two drained faces | 162.11 s | 56.31% |

The mean pressure in the latter cases at 240 s equals that in the first case at 60 s. This follows from scaling time by H²/D for unchanged boundary conditions. The calculation does **not** predict reaction force, apparent modulus or a universal safe waiting time: relating pressure to displacement and reaction requires a coupled solid–fluid model, actual loading conditions and a measurement operator. In particular the incompressibility multiplier in a single-phase hyperelastic formulation is not automatically a physical pore pressure.

## Proposed calibration and independent prediction protocol

1. Characterize a repeatable hydrated phantom batch, equilibrate it in a specified bath, record temperature, dimensions and fluid exposure, and control strain amplitude and loading ramp. Use identical contact and friction conditions where feasible.
2. Repeat a displacement hold on at least two thicknesses or indentation contact sizes. If possible, vary drainage while preserving the mechanical boundary condition: porous versus impermeable platens can also alter friction, so measure or model that change.
3. Record force and volumetric displacement together, not just peak stiffness. Check apparatus drift, slip, evaporation, swelling and inertia. Use a sufficiently long window to characterize the relaxed response; do not assume the last measured point is equilibrium.
4. Compare normalized force transients (F(t) − F∞)/(F_initial − F∞) on both ordinary time and dimensionless time axes. For the slab diffusion model use Dt/H²; for thick specimens under local indentation, an appropriate contact length may instead govern drainage. A collapse supports a drainage hypothesis under controlled conditions, but is not unique proof of it. Do not divide by a transient amplitude indistinguishable from noise.
5. Fit candidate drained hyperelastic, viscoelastic, poroelastic or coupled models using consistent observation uncertainty. Estimate transport properties only when the experiment supports them. Predict a held-out thickness or drainage configuration without refitting the material coefficients; compare full force histories and displacement fields. Report uncertainty in diffusivity, fluid boundary conditions and constitutive coefficients separately.

A static hyperelastic map may be useful for a documented near-equilibrium protocol even if the same material behaves differently during rapid loading. For a patient-specific model the drainage geometry, physiological pressures and coupling may be unknown, and the proposed phantom protocol does not demonstrate clinical accuracy.

## Independent evidence and further reading

- Shaffer et al. (2026), *Neutron Reflectometry and Compression of Graded Hydrogel Surfaces*, Advanced Materials Interfaces 13, e70580. [DOI 10.1002/admi.70580](https://doi.org/10.1002/admi.70580). Section 2.2.3 reports microindentation relaxation at different depths and approximate alignment after contact-scale time normalization, with deviations in graded samples. This is evidence from their particular gels, not validation of the slab example.
- Muntz et al. (2026), *Poroelasticity influences the compression stiffening of model soft tissues*, Soft Matter 22, 6077–6084. [DOI 10.1039/d6sm00307a](https://doi.org/10.1039/d6sm00307a). The published abstract reports transient compression stiffening associated with fluid pressure in fibrous model materials. It does not establish a universal drainage timescale.
- Asadi, A. and Laksari, K. (2026), *Stress-Constrained Physics-Informed UNet for Voxel-Wise Multiparameter Hyperelastic Inversion in Volumetric Medical Imaging*, Annals of Biomedical Engineering. [Original published article, DOI 10.1007/s10439-026-04321-4](https://doi.org/10.1007/s10439-026-04321-4).
- [PI-UNet publication and scope](/publications/pi-unet/).
- [Hold time and hyperelastic calibration](/research/library/hold-time-hyperelastic-calibration/).
- [Single-frequency viscoelastic identifiability](/research/library/single-frequency-viscoelastic-identifiability/).
- [Inertial bias in quasi-static mechanical twins](/research/library/inertia-quasistatic-mechanical-digital-twins/).
- [Independent held-out loading validation](/research/library/held-out-loading-validation-inverse-elasticity/).
