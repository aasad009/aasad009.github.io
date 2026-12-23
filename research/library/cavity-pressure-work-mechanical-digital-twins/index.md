---
layout: research-topic
permalink: /research/library/cavity-pressure-work-mechanical-digital-twins/
alternate_url: /fa/research/library/cavity-pressure-work-mechanical-digital-twins/
lang: en
dir: ltr
title: "Verifying follower pressure loads and cavity work in mechanical digital twins"
description: "A closed-cavity analytical verification of pressure traction, resultant cancellation, changing end-cap area and pressure–volume work in finite-deformation models."
kicker: Mechanics reference library
lede: "A pressure-loaded closed cavity can have zero net resultant force while doing nonzero mechanical work. A forward digital twin must account for the changing surface geometry."
---

## Why a net force check is insufficient

Pressure measured inside an inflatable phantom or an anatomical cavity is a load per current area. It is not a nominal stress or a fixed reference-direction force. In a finite-deformation forward model, the load must follow the surface. A global sum of the resulting force vectors can vanish even while the specimen is strongly loaded.

The [published PI-UNet study by Amirreza Asadi and Kaveh Laksari (2026)](https://doi.org/10.1007/s10439-026-04321-4) reconstructs voxel-wise Mooney–Rivlin coefficients from multi-loading volumetric strain inputs, interior equilibrium and boundary reaction constraints in synthetic 3D benchmarks. A closed-cavity pressure check is a proposed downstream verification of forward simulations using such calibrated material maps. The article did not validate pressure-driven organ models, fluid coupling or this verification example.

## Pressure traction and virtual work

Let n be the unit normal directed outward from the cavity fluid into the solid, and p a spatially uniform internal gauge pressure relative to a fixed zero exterior pressure. The pressure force applied to the solid per current area is p n. On a closed smooth or piecewise smooth cavity boundary, its integral is zero by the divergence theorem. Its moment about any fixed point is also zero for uniform pressure. Neither statement means that the local traction is zero.

For a virtual boundary motion v, the first variation of enclosed volume is the surface integral of v · n. Consequently the pressure virtual work is p δV. Along a prescribed deformation path, the external pressure work is the integral of p dV, not the product of the total vector resultant and a representative displacement. For constant p it equals p(Vfinal − Vinitial). A pressure-controlled conservative closed-cavity contribution to the potential is −pV at fixed p; pressure that depends on state or time requires the appropriate coupled formulation.

For a material surface with reference normal N chosen consistently with the cavity normal and orientation-preserving deformation gradient F, the reference-area pressure traction is p det(F) F⁻ᵀ N. A solid-domain outward normal on the inner wall points into the cavity instead, so the sign reverses when using that convention. A fixed nominal traction generally cannot reproduce this load as the surface rotates or stretches.

## Worked check: a closed cylindrical cavity

Prescribe a purely geometric path between two right circular cylinders. The initial radius and length are 10 and 20 mm; the final radius and length are 12 and 22 mm. Take a constant uniform internal pressure of 5 kPa (0.005 N/mm²). Include both end caps in the closed surface. These prescribed shapes are not predictions of equilibrium for a particular solid.

The volume is V = πr²L. The generalized pressure loads conjugate to radius and length are respectively Qr = 2πprL and QL = πpr², since δV = 2πrL δr + πr² δL. Here Qr sums local radial work contributions, not vector forces in a fixed Cartesian direction; QL is conjugate to the separation of the end caps.

| Check | Analytical value |
| --- | ---: |
| Net pressure force on complete closed surface | (0, 0, 0) N |
| Initial force magnitude on one end cap | 1.570796 N |
| Final force magnitude on one end cap | 2.261947 N |
| Final generalized radial load Qr | 8.293805 N |
| Increase in cavity volume | 3669.380219 mm³ |
| Total constant-pressure work | 18.346901 N·mm |

A model that holds the initial end-cap area fixed underestimates the final end-cap force by 30.56% relative to the correct final force. Both end-cap forces cancel in the total resultant, so cancellation alone would not detect this error.

To reproduce the derivative check, evaluate p[V(r+h,L) − V(r−h,L)]/(2h) and p[V(r,L+h) − V(r,L−h)]/(2h) at the final geometry, with h = 0.0001 mm. The values are 8.2938046054 N and 2.2619467105 N, consistent with the formulas to better than 10⁻⁹ N in double precision. This is an analytical geometry and arithmetic verification, not a physical test or finite-element simulation.

## Verification before inverse calibration

1. On a known deformed geometry, integrate the local pressure traction using current areas and normals; compare with the reference-surface cofactor expression under a consistent normal convention.
2. For a fully closed uniformly pressurized surface, check vector force and moment cancellation and the individual end-cap loads separately. For an open cavity use the actual loaded surface; an artificial closing cap may define a volume but need not carry physical traction.
3. Compare discrete pressure virtual work against a finite-difference derivative of the cavity volume for multiple independent perturbations. Refine the surface quadrature and mesh; test both axial and radial motions.
4. In a quasistatic reversible hyperelastic forward calculation, include work from every applied load and moving support when comparing external work to stored-energy change. Do not expect equality with pressure work alone if other loads do work, kinetic energy changes or dissipation occurs.
5. Validate predictions against independent synchronized pressure, cavity geometry/volume and, where available, regional displacement and reaction measurements. Hold these validation observations out of the material fit.

Pressure-driven models can be sensitive to reference shape, external constraints, wall thickness and residual stress. Fluid compressibility, leaks, nonuniform pressure, inertia, active stresses and poroelasticity can invalidate the simplified assumptions. A geometry-only manufactured check does not establish parameter identifiability or predictive accuracy, clinical validity, pressure-control stability or safe operating pressures.

## Independent context and original research

The October 7, 2026 published study [A Poroelastic Computational Modeling Framework Coupling Left Ventricular Cardiac Mechanics and Myocardial Perfusion](https://doi.org/10.1002/cnm.70219) couples ventricular mechanics and circulatory models, applying cavity pressure as an endocardial traction (Eq. 27b and the coupling description). Its poroelastic and circulatory physics are more extensive than this ideal closed-cylinder check. The December 1, 2026 [fully coupled inverse finite-element framework for hyperelastic membranes subjected to bulge test](https://doi.org/10.1016/j.ijengsci.2026.104661) describes calibration from pressure and pole-displacement measurements using an equilibrium-constrained inverse formulation, including clamping geometry. That independent study addresses a different geometry and inverse problem; neither publication validates the cylinder numbers above.

Related guides: [finite-strain boundary traction verification](/research/library/finite-strain-traction-benchmark/), [pressure–volume material identifiability](/research/library/spherical-inflation-pressure-volume-identifiability/), [held-out loading validation](/research/library/held-out-loading-validation-inverse-elasticity/) and [PI-UNet publication](/publications/pi-unet/).

Primary reference: Asadi, A., & Laksari, K. (2026). Stress-Constrained Physics-Informed UNet for Voxel-Wise Multiparameter Hyperelastic Inversion in Volumetric Medical Imaging. Annals of Biomedical Engineering. [DOI: 10.1007/s10439-026-04321-4](https://doi.org/10.1007/s10439-026-04321-4). Published journal article.

This educational guide is on the research website of Amirreza Asadi, a coauthor of the PI-UNet paper. It is not an independent peer-reviewed publication or a clinical recommendation.
