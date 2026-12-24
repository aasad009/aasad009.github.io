---
layout: research-topic
permalink: /research/library/contact-onset-compression-calibration/
alternate_url: /fa/research/library/contact-onset-compression-calibration/
lang: en
dir: ltr
title: "Can contact onset be mistaken for hyperelastic strain stiffening in compression?"
description: "A worked annular compression example shows how casing clearance sets contact onset independently of the elastic modulus, and how to design calibration measurements around the transition."
kicker: Mechanics reference library
lede: "A change in slope of a compression curve can mark a new boundary condition rather than a new constitutive response. Measure the contact transition before attributing it to material stiffening."
---

## The geometry of the transition

Consider a short annular specimen with initial outer radius R, inner radius a and height H, compressed between lubricated rigid platens inside a rigid casing of inner radius B > R. Assume homogeneous, isotropic, incompressible elasticity, uniform axial stretch, free radial expansion before contact, negligible end effects and no contact with an inner mandrel. Define the axial stretch as λ = h/H. Before contact, the radial and circumferential stretches are both λ^(-1/2). The outer radius is therefore R/√λ. First casing contact occurs at

    λc = (R/B)^2,
    compression fraction at contact = 1 − λc.

This is a kinematic prediction under the stated assumptions, independent of the hyperelastic parameters. A September 2026 [analytical and finite-element study of annular rubber packers](https://doi.org/10.3390/ma19184010) derives this condition and distinguishes free expansion, outer casing contact and eventual inner mandrel contact (Sections 2.2 and 3.2). Its frictional examples show why the idealized uniform expansion cannot be assumed for a sticking specimen.

## Worked example: the same rubber, different clearance

Use R = 10 mm, a = 4 mm and H = 10 mm. For illustration only, let the material be incompressible Neo-Hookean with shear modulus μ = 0.1 MPa (0.1 N/mm²). Before contact, the signed nominal axial stress is P = μ(λ − λ^(-2)). The compressive force magnitude is A0 μ(λ^(-2) − λ), where A0 = π(R² − a²) is the original annular area.

| Casing inner radius | Stretch at contact | Axial compression at contact | Force magnitude at contact (free-expansion limit) |
| --- | ---: | ---: | ---: |
| 10.5 mm | 0.90703 | 9.30% | 8.14 N |
| 11.0 mm | 0.82645 | 17.36% | 16.83 N |

The material is identical. Changing clearance alone shifts the transition substantially. Changing μ instead would scale the pre-contact forces but would not move the predicted contact stretch in this idealization. For instance, doubling μ doubles both tabulated forces, with both stretches unchanged.

The formula is for the free-expansion limit at onset, not the post-contact response. After contact, the outer radial boundary is constrained and the deformation need not remain homogeneous. Fitting a free uniaxial stress equation across that regime can create misleading material coefficients. The existence of a change in measured force slope alone does not prove contact: friction, specimen buckling, constitutive stiffening and measurement artifacts can also affect it.

## What to measure, and when

The [published optimal experimental design paper by Asadi and Laksari (2025)](https://doi.org/10.1016/j.jmbbm.2025.107104), coauthored by this site's author, evaluates hyperelastic experiments through stress sensitivities to constitutive parameters. A contact experiment requires specifying the correct observation model for each regime before applying that design principle. The original paper does not validate the contact-onset experiment proposed here.

For a fixed known initial radius R, treat B and μ as unknowns in the simplified example. A measured contact stretch supplies sensitivity to B, because dλc/dB = −2R²/B³, and zero sensitivity to μ. A force measurement at a known pre-contact stretch λ0 < 1 but greater than λc supplies sensitivity to μ, because d&#124;F&#124;/dμ = A0(λ0^(-2) − λ0), and zero sensitivity to B while the free-expansion assumptions hold. Together the two observations have independent local sensitivities. Measuring the transition alone cannot identify μ.

A practical protocol is to measure unloaded specimen and casing dimensions, record synchronized force, axial stretch and radial motion, and use multiple clearances or a contact-free reference test to separate the material response from the transition. Record how contact was detected and its uncertainty; leave a margin around the predicted onset when selecting pre-contact samples. If post-contact data are needed, use a contact-capable forward model and validate against independent radial or contact observations. A contact-onset calibration is not a substitute for a multiaxial constitutive experiment when fitting several parameters.

## Limits and further reading

This is an educational calculation, not new experimental data, a validated packer design, or a safety assessment. Real compression can involve friction, finite compressibility, imperfect alignment, nonuniform contact, time dependence and uncertainty in specimen dimensions. In particular, if both R and B are unknown, the onset identifies their ratio rather than either radius separately. A nominal radius measured from images may itself be uncertain.

For the broader problem of restrained lateral motion, see [lateral constraints in soft-material compression](/research/library/lateral-constraint-soft-material-compression/). For the original constitutive calibration framework, see [Optimal experimental design for repeatable hyperelastic material characterization](/publications/optimal-experimental-design/) and its [published DOI](https://doi.org/10.1016/j.jmbbm.2025.107104).
