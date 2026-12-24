---
layout: research-topic
permalink: /research/library/spherical-indentation-radius-identifiability/
alternate_url: /fa/research/library/spherical-indentation-radius-identifiability/
lang: en
dir: ltr
title: "Can shallow spherical indentation distinguish modulus from probe radius?"
description: "An exact Hertz-regime identifiability example, contact-radius measurement, and limits for finite-strain hyperelastic calibration."
kicker: Mechanics reference library
lede: "A precise force–depth curve does not independently identify elastic modulus and an unknown spherical tip radius in the ideal shallow-contact regime."
---

## Why more force measurements may not resolve an unknown radius

For a rigid spherical indenter on a homogeneous isotropic elastic half-space, the nonadhesive, frictionless Hertz approximation at shallow depth is

    F = (4/3) E* sqrt(R) δ^(3/2),
    E* = E/(1 − ν²),
    a = sqrt(R δ).

Here F is normal force, δ is indentation depth measured from first contact, R is the spherical tip radius, E and ν are the specimen's Young's modulus and Poisson ratio, and a is the contact-patch radius. This is a small-strain contact model, not a finite-strain constitutive law. For the following argument, ν is known and fixed.

Force data at any number of depths in this regime identify the product E sqrt(R). Taking derivatives of log F with respect to log E and log R (using fixed reference units) gives the same sensitivity row [1, 1/2] at every depth. The force-only sensitivity matrix has rank one, regardless of the number of measurements. The unidentifiable local direction is Δlog E = −Δlog R/2.

Equivalently, if the actual radius is R_true but the fit assumes R_assumed, then

    E_fit/E_true = sqrt(R_true/R_assumed).

Noise reduction cannot remove this structural ambiguity. Accurate depth and force measurements are necessary but not sufficient when the physical radius is unknown.

## A reproducible numerical counterexample

Set ν = 0.5, the incompressible small-strain limit, and δ = 40 micrometres. Consider two hypothetical specimens and spherical probes:

| Input or predicted measurement | Case A | Case B |
| --- | ---: | ---: |
| Young's modulus E | 90 kPa | 60 kPa |
| Radius R | 4 mm | 9 mm |
| Depth δ | 40 µm | 40 µm |
| Force F | 2.56 mN | 2.56 mN |
| Contact radius a | 0.40 mm | 0.60 mm |
| Depth/radius | 0.010 | 0.00444 |

The force is identical at every depth for which the ideal model applies, because the products E sqrt(R) are identical. The contact sizes differ. The numbers are synthetic and calculated from the equations above; they are not measured material properties.

## What additional observation helps?

If a true contact radius is independently observable, the log a sensitivity to [log E, log R] is [0, 1/2]. The combined two-row matrix has determinant 1/2 and full rank in this ideal problem. Alternatively, measure the tip radius independently before testing. If ν is unknown, a contact-radius observation still does not separate E from ν; another independent observable or justified constraint is needed.

Do not compute a from the same assumed R and measured δ and count it as independent data. An optical estimate requires a calibrated imaging geometry and a definition of the actual contact boundary. If tip radius is estimated from a reference specimen, propagate the reference material's uncertainty into the target fit.

A practical protocol:

1. Measure and document tip geometry, zero-depth determination, force calibration and specimen thickness.
2. Select a shallow window in which δ/R and contact radius relative to thickness are small. Check sensitivity to changing the window and loading rate.
3. Fit the force in its measured units with an appropriate uncertainty model. Use radius uncertainty as a nuisance parameter or externally calibrated input rather than assuming exact manufacturer dimensions.
4. For a finite-strain model, compare independent loading modes or use a validated contact simulation at larger depths. Recompute sensitivities for the actual force, contact or displacement observations, not for an assumed homogeneous stress.
5. Reserve a separate measurement or specimen for validation and report uncertainty in predictions.

## Evidence and scope

Striska and colleagues, [Finite Element Analysis of Contact Radius and Young’s Modulus Bias in Polymer Indentation (Coatings, 2026)](https://doi.org/10.3390/coatings16020252), investigated probe geometry and contact evolution in AFM tests on PVC using finite-element analysis and a tensile reference. Their paper illustrates that geometry and contact-model assumptions can affect estimated modulus. Their actual non-spherical probes are not the ideal spherical half-space example above, and the simple radius correction is not a substitute for their contact analysis.

Shojaeifard and Bacca, [Hyperelastic characterization via deep indentation (Soft Matter, 2025)](https://doi.org/10.1039/D5SM00502G), describe shallow, intermediate and deep regimes and report that the deep force response can contain information about strain stiffening in their Ogden-based model. This is a distinct regime, not justification for using Hertz at large deformation; their published abstract also identifies friction as a potential confounder.

The related primary paper from this site's author, Amirreza Asadi, and coauthor Kaveh Laksari is [Optimal experimental design for repeatable hyperelastic material characterization (Journal of the Mechanical Behavior of Biomedical Materials, 170, 107104, 2025)](https://doi.org/10.1016/j.jmbbm.2025.107104). Its Methods 2.1–2.2 build stress sensitivities for selected constitutive loading configurations, with rank and conditioning used to evaluate parameter identification. The example here applies the same general sensitivity reasoning to a different observation operator, indentation force with uncertain probe radius. It is an educational extension, not a published indentation result of Asadi and Laksari or independent validation of that paper.

## Limitations

Hertz requires a sufficiently large specimen, smooth nonadhesive contact, small deformation, a rigid spherical probe and a correctly determined indentation depth. Finite thickness, adhesion, friction, probe compliance, viscoelasticity, damage, heterogeneity and large strains can invalidate the example. Measuring the contact patch does not guarantee that the assumed contact law is correct. Shallow indentation alone does not identify arbitrary multiparameter hyperelastic strain-stiffening behavior. No clinical diagnostic claims are made.

Related resources: [optimal experimental design](/research/library/optimal-experimental-design/), [stretch measurement uncertainty](/research/library/stretch-measurement-uncertainty/), and [the original OED publication record](/publications/optimal-experimental-design/).
