---
layout: research-topic
permalink: /research/library/equibiaxial-tension-uniaxial-compression-equivalence/
alternate_url: /fa/research/library/equibiaxial-tension-uniaxial-compression-equivalence/
lang: en
dir: ltr
title: "Is equibiaxial tension equivalent to uniaxial compression?"
description: "Convert nominal stresses between matched equibiaxial and uniaxial deformation states and understand why repeated deformation paths cannot supply new independent constitutive constraints."
kicker: Mechanics reference library
lede: "Different testing machines can impose the same principal stretches, and therefore sample the same incompressible isotropic constitutive response."
---

## Match the deformation, not the test name

For a homogeneous, incompressible, isotropic hyperelastic material, a uniaxial test at axial stretch a has principal stretches (a, a⁻¹/², a⁻¹/²). Equibiaxial loading at in-plane stretch b has stretches (b, b, b⁻²). Set a = b⁻². The two triples then differ only by permutation. In particular, equibiaxial tension (b greater than one) corresponds to uniaxial compression (a less than one), not uniaxial tension at the same numerical stretch.

For a symmetric principal-stretch energy W, define qᵢ = λᵢ ∂W/∂λᵢ. The principal Cauchy stresses are qᵢ − p, with p enforcing incompressibility. At the matched state, let q_a and q_b denote the responses in the single and repeated stretch directions, respectively. Uniaxial loading has free lateral faces, so its axial Cauchy stress is σ_U = q_a − q_b. Equibiaxial loading has a free thickness face, so its in-plane Cauchy stress is σ_B = q_b − q_a. Thus σ_B = −σ_U. The hydrostatic reaction differs, but the pressure-free response is identical up to orientation and sign.

The same equivalence is described in the [Abaqus 2026 hyperelastic material documentation, Equivalent Experimental Tests](https://docs.software.vt.edu/abaqusv2026/English/SIMACAEMATRefMap/simamat-c-hyperelastic.htm).

## Convert the actual measured stress

Nominal stress P is force divided by the undeformed loaded area. In the homogeneous incompressible principal directions, P = σ/λ. Consequently, the matched nominal stresses satisfy

P_B(b) = −b⁻³ P_U(b⁻²),

or P_U(a) = −b³ P_B(b).

The minus sign assumes tensile-positive stress. When a compression instrument reports a positive compressive magnitude, convert that convention first. Apply the scaling to both data and uncertainty. For example, if b is exactly known and the biaxial nominal stress has standard deviation s_B, its converted uniaxial equivalent has standard deviation b³ s_B. If b is measured with appreciable error, propagate the stretch uncertainty as well.

A second derivation uses virtual work. Along the two matched paths the reduced energies satisfy W_B(b) = W_U(b⁻²). The uniaxial nominal stress is dW_U/da, whereas the nominal stress per equibiaxial axis is (1/2)dW_B/db. Applying the chain rule gives the same conversion. The factor of two is essential because both in-plane axes do work.

## Worked Mooney–Rivlin example

Consider W = C10(I1 − 3) + C01(I2 − 3), with C10 = 3 kPa and C01 = 2 kPa. For incompressible free-lateral uniaxial and free-thickness equibiaxial loading, respectively,

- P_U(a) = 2(C10 + C01/a)(a − a⁻²).
- P_B(b) = 2(C10 + C01 b²)(b − b⁻⁵).

| Biaxial stretch b | Matched axial stretch a | P_B (kPa) | P_U (kPa) | Converted −b³ P_B (kPa) |
| ---: | ---: | ---: | ---: | ---: |
| 1.10 | 0.826446 | 5.1932 | −6.9122 | −6.9122 |
| 1.20 | 0.694444 | 9.3859 | −16.2189 | −16.2189 |
| 1.30 | 0.591716 | 13.1514 | −28.8935 | −28.8935 |

These are hypothetical material calculations, not experimental measurements. Central differences of the separately reduced energies W_U(a) and W_B(b), using a stretch step of 10⁻⁵, verified the conversion over b = 1.01 to 1.50 and coefficient pairs (3,2), (1,0), and (0,1) kPa. The maximum absolute difference was approximately 5.7 × 10⁻⁸ kPa.

## What does this imply for experimental design?

At an exactly matched state, let j_U be the row of nominal-stress derivatives with respect to the material parameters. Then j_B = −b⁻³ j_U. The two rows are proportional even for a nonlinear parameterization, provided the material model satisfies the assumptions above. Together they add at most one independent row direction. With independent Gaussian stress errors of variances s_U² and s_B², the contribution to local Fisher information is (1/s_U² + b⁻⁶/s_B²) j_Uᵀj_U. This can improve precision along the measured direction but cannot remove an unobserved parameter direction. Multiple distinct stretches can still yield additional independent directions; the argument is about matched states, not entire datasets with different stretch ranges.

The published [Asadi and Laksari (2025) experimental-design study](https://doi.org/10.1016/j.jmbbm.2025.107104) develops the stress–material Jacobian for loading type, stretch and observation count. Sections 2.2 and 2.5 and Table 2 explain how measured stress components and deformation configurations enter that framework. The matched-test equivalence and example here are an educational application, not a new finding attributed to their study. The website author coauthored that article.

To plan a complementary measurement, compare actual principal stretches rather than counting test labels. Uniaxial tension and equibiaxial tension at tensile stretches generally sample different states. Unequal biaxial stretches, planar deformation or shear can provide other directions, but check their sensitivities for the specific model. A recent independent study, [Discovery of Hyperelastic Constitutive Laws from Experimental Data with EUCLID (2026)](https://doi.org/10.1007/s11340-026-01290-6), illustrates the use of multiple specimen geometries and full-field observations in a different constitutive-learning approach; it does not establish this conversion experimentally.

## When the equivalence should not be used

The result assumes isotropy, exact incompressibility, homogeneous deformation and history-independent response. Friction and barreling in compression, grip constraints and nonuniform strain in a biaxial sheet, finite compressibility, anisotropy, viscoelasticity or damage can invalidate the equivalence. Matched tests on independent specimens can also provide useful replication and reveal apparatus or material effects. Do not discard them merely because the ideal constitutive sensitivities coincide. Measure lateral stretches and verify the assumptions before treating one test as a substitute for the other.

## Selected reading

- Asadi, A., and Laksari, K. (2025). [Optimal experimental design for repeatable hyperelastic material characterization](https://doi.org/10.1016/j.jmbbm.2025.107104). Journal of the Mechanical Behavior of Biomedical Materials 170, 107104. [Paper overview](/publications/optimal-experimental-design/).
- [Abaqus 2026: Hyperelastic Behavior of Rubberlike Materials](https://docs.software.vt.edu/abaqusv2026/English/SIMACAEMATRefMap/simamat-c-hyperelastic.htm), equivalent experimental tests.
- [Discovery of Hyperelastic Constitutive Laws from Experimental Data with EUCLID](https://doi.org/10.1007/s11340-026-01290-6), 2026.

Related: [Unequal biaxial stretch identifiability](/research/library/unequal-biaxial-stretch-identifiability/), [Pressure-free stress fingerprints](/research/library/pressure-free-stress-fingerprints/), [Fisher information and loading](/research/library/fisher-information-hyperelasticity/), [All research guides](/research/library/).
