---
layout: research-topic
permalink: /research/library/mooney-rivlin-two-test-design-calculator/
alternate_url: /fa/research/library/mooney-rivlin-two-test-design-calculator/
lang: en
dir: ltr
title: "Mooney–Rivlin two-test design calculator"
description: "Runnable grid search for two independent nominal-stress observations under uniaxial and equibiaxial tension, with noise-aware parameter uncertainty."
kicker: Reproducible mechanics tools
lede: "Compare candidate stretch pairs under explicit feasible stretch limits and stress noise, using a small executable teaching example."
---

## Run the calculator

This educational tool compares two scalar nominal-stress observations at prescribed stretches. It is an independently implemented example motivated by the published stress–material Jacobian study of [Asadi and Laksari (2025)](https://doi.org/10.1016/j.jmbbm.2025.107104), especially Table 2 and Section 2.2. It does not reproduce that study's optimization objective or reported numerical results.

<form id="mr-design-form">
  <p><label>Maximum uniaxial stretch <input id="mr-ut" type="number" min="1.01" max="3" step="0.01" value="1.50" required></label></p>
  <p><label>Maximum equibiaxial stretch <input id="mr-eb" type="number" min="1.01" max="3" step="0.01" value="1.30" required></label></p>
  <p><label>Uniaxial nominal-stress SD (kPa) <input id="mr-su" type="number" min="0.001" step="0.001" value="1" required></label></p>
  <p><label>Equibiaxial nominal-stress SD (kPa) <input id="mr-se" type="number" min="0.001" step="0.001" value="1" required></label></p>
  <p><label><input id="mr-allow" type="checkbox" checked> Allow equibiaxial observations</label></p>
  <button type="submit">Compare designs</button>
</form>
<pre id="mr-result" aria-live="polite">The default results are listed in the table below.</pre>
<script src="/research/library/mooney-rivlin-two-test-design-calculator/design.js"></script>
<script>
(function(){
 var form=document.getElementById("mr-design-form"), out=document.getElementById("mr-result");
 function read(id){return Number(document.getElementById(id).value);}
 function show(d){return d?d.tests.map(function(t){return t.mode+" "+t.stretch.toFixed(4);}).join(" + ")+"\nInformation determinant: "+d.det.toPrecision(5)+" kPa^-4\nWhitened Jacobian condition: "+d.condition.toPrecision(5)+"\nParameter SDs (kPa): "+d.sd10.toPrecision(5)+", "+d.sd01.toPrecision(5):"No numerically full-rank pair on this grid.";}
 form.addEventListener("submit",function(e){e.preventDefault();try{var r=window.MRDesign.design(read("mr-ut"),read("mr-eb"),read("mr-su"),read("mr-se"),document.getElementById("mr-allow").checked);out.textContent="Best allowed pair\n"+show(r.best)+"\n\nBest uniaxial-only pair\n"+show(r.ut);}catch(err){out.textContent=err.message;}});
})();
</script>

## What is computed

Use the incompressible isotropic energy W = C10(I1 − 3) + C01(I2 − 3). For traction-free lateral faces in uniaxial tension (UT), the axial nominal stress is P = 2(λ − λ⁻²)(C10 + C01/λ). For equibiaxial tension (EB), with two equal in-plane stretches and a traction-free thickness direction, each in-plane nominal stress is P = 2(λ − λ⁻⁵)(C10 + λ²C01). The two equal EB stress components are **not** counted as two independent observations.

Each scalar stress contributes its two parameter derivatives divided by its own stress standard deviation. For the two whitened rows a and b, the information determinant is (a₁b₂ − a₂b₁)². The code searches all distinct pairs on a uniform 30-interval stretch grid per enabled mode, excluding λ = 1 and numerically rank-deficient pairs. It maximizes this determinant; the condition number and marginal standard deviations from the inverse information matrix are reported separately. Both parameters are measured in kPa. A larger determinant minimizes the area of the local Gaussian covariance ellipse under the stated assumptions, not necessarily either individual marginal uncertainty.

## Reproduced example

For UT ≤ 1.50, EB ≤ 1.30 and independent 1 kPa nominal-stress errors, the executed default grid search gives:

| Design | det(info), kPa⁻⁴ | condition of whitened J | SD C10, kPa | SD C01, kPa |
| --- | ---: | ---: | ---: | ---: |
| UT 1.5000 + EB 1.3000 | 19.8315 | 4.9218 | 0.8437 | 0.6626 |
| UT 1.2000 + UT 1.5000 | 0.1266 | 22.9209 | 4.6108 | 6.5796 |

With EB stress SD increased to 4 kPa, the best permitted pair becomes UT 1.5000 + EB 1.3000 (determinant 1.2395). The examples are synthetic analytical calculations, not laboratory observations.

## Reproduce and check

Download [design.js](./design.js), then execute `node design.js` in Node.js. No packages are needed. The script runs self-tests before reporting the default example. Checks include finite differences of the energy along the prescribed loading paths, singular-row rejection, known orthogonal information, uniform noise scaling and feasible-set inclusion. The mathematical core was executed in a JavaScript environment; the site integration still requires deployment verification. [Code license](./LICENSE.txt) · [Citation metadata](./CITATION.cff).

## Assumptions and limits

This is a two-parameter, two-observation local Gaussian design calculation. Stretch is known exactly, errors are independent with known constant nominal-stress SD for each mode, loading is homogeneous and the material is incompressible, isotropic, elastic and described by this chosen family. No load history, force/area uncertainty, stress-dependent errors, correlated errors, grip effects, specimen failure, equipment cost or model mismatch are represented. Each observation is assigned equal cost; the search is discrete and does not guarantee a continuous optimum. Verify stretches and loading feasibility experimentally. No claim of clinical suitability or globally optimal multi-test design is made.

For full-field calibration, the observation operator and covariance differ. [Nikolov, Zhu and Estrada (2026)](https://doi.org/10.1111/str.70031) investigate sensitivity-based virtual fields using simulated volumetric measurements; this calculator does not implement their approach.

## Sources

- Amirreza Asadi and Kaveh Laksari (2025), [Optimal experimental design for repeatable hyperelastic material characterization](https://doi.org/10.1016/j.jmbbm.2025.107104), Journal of the Mechanical Behavior of Biomedical Materials 170, 107104. [Paper summary](/publications/optimal-experimental-design/).
- [Variation-matching sensitivity-based virtual fields for hyperelastic material model calibration](https://doi.org/10.1111/str.70031), Strain 62(1), e70031 (2026).

Related: [Fisher information](/research/library/fisher-information-hyperelasticity/), [reference library](/research/library/).
